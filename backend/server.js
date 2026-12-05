
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const db = require('./db');
const verifyToken = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json());

// HOME API
app.get('/', (req, res) => {
    res.send('BlogSphere API is running!');
});

// HEALTH API
app.get('/api/health', (req, res) => {
    res.json({
        message: 'BlogSphere Backend Connected Successfully!'
    });
});

// DATABASE TEST
app.get('/api/db-test', (req, res) => {
    db.query('SELECT 1 AS test', (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Database connection failed',
                error: err.message
            });
        }

        res.json({
            message: 'BlogSphere Database Connected!',
            results
        });
    });
});

// USER REGISTRATION
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required!'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters!'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name.trim(), email.trim().toLowerCase(), hashedPassword],
            (err, result) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(409).json({
                            message: 'Email already registered!'
                        });
                    }

                    return res.status(500).json({
                        message: 'Registration failed!',
                        error: err.message
                    });
                }

                res.status(201).json({
                    message: 'User registered successfully!',
                    userId: result.insertId
                });
            }
        );

    } catch (error) {
        res.status(500).json({
            message: 'Server error!',
            error: error.message
        });
    }
});

// USER LOGIN
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Email and password are required!'
        });
    }

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email.trim().toLowerCase()],
        async (err, results) => {
            if (err) {
                console.error('LOGIN DATABASE ERROR:', err);

                return res.status(500).json({
                    message: 'Database error!',
                    error: err.message
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: 'Invalid email or password!'
                });
            }

            const user = results[0];

            try {
                const isMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!isMatch) {
                    return res.status(401).json({
                        message: 'Invalid email or password!'
                    });
                }

                if (!process.env.JWT_SECRET) {
                    return res.status(500).json({
                        message: 'JWT_SECRET is missing!'
                    });
                }

                const token = jwt.sign(
                    {
                        id: user.id,
                        email: user.email
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: '1d' }
                );

                res.json({
                    message: 'Login successful!',
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                });

            } catch (error) {
                res.status(500).json({
                    message: 'Login failed!',
                    error: error.message
                });
            }
        }
    );
});

// CREATE BLOG POST
app.post('/api/posts', verifyToken, (req, res) => {
    const { title, content } = req.body;

    if (!title || !content || !title.trim() || !content.trim()) {
        return res.status(400).json({
            message: 'Title and content are required!'
        });
    }

    db.query(
        'INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)',
        [title.trim(), content.trim(), req.user.id],
        (err, result) => {
            if (err) {
                console.error('CREATE POST ERROR:', err);

                return res.status(500).json({
                    message: 'Failed to create blog post!',
                    error: err.message
                });
            }

            res.status(201).json({
                message: 'Blog post created successfully!',
                postId: result.insertId
            });
        }
    );
});

// VIEW ALL BLOG POSTS
app.get('/api/posts', (req, res) => {
    const sql = `
        SELECT
            posts.id,
            posts.title,
            posts.content,
            posts.user_id,
            users.name AS author,
            posts.created_at,
            posts.updated_at
        FROM posts
        JOIN users ON posts.user_id = users.id
        ORDER BY posts.created_at DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Failed to fetch blog posts!',
                error: err.message
            });
        }

        res.json({
            message: 'Blog posts fetched successfully!',
            posts: results
        });
    });
});

// VIEW SINGLE BLOG POST
app.get('/api/posts/:id', (req, res) => {
    db.query(
        `SELECT posts.*, users.name AS author
         FROM posts
         JOIN users ON posts.user_id = users.id
         WHERE posts.id = ?`,
        [req.params.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: 'Database error!'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: 'Blog post not found!'
                });
            }

            res.json({
                message: 'Blog post fetched successfully!',
                post: results[0]
            });
        }
    );
});

// EDIT BLOG POST
app.put('/api/posts/:id', verifyToken, (req, res) => {
    const { title, content } = req.body;

    if (!title || !content || !title.trim() || !content.trim()) {
        return res.status(400).json({
            message: 'Title and content are required!'
        });
    }

    db.query(
        `UPDATE posts
         SET title = ?, content = ?
         WHERE id = ? AND user_id = ?`,
        [title.trim(), content.trim(), req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to update blog post!',
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Post not found or you are not the owner!'
                });
            }

            res.json({
                message: 'Blog post updated successfully!'
            });
        }
    );
});

// DELETE BLOG POST
app.delete('/api/posts/:id', verifyToken, (req, res) => {
    db.query(
        'DELETE FROM posts WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to delete blog post!',
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Post not found or you are not the owner!'
                });
            }

            res.json({
                message: 'Blog post deleted successfully!'
            });
        }
    );
});

// ADD COMMENT
app.post('/api/posts/:id/comments', verifyToken, (req, res) => {
    const { content } = req.body;
    const postId = req.params.id;

    if (!content || !content.trim()) {
        return res.status(400).json({
            message: 'Comment content is required!'
        });
    }

    // Check whether blog post exists
    db.query(
        'SELECT id FROM posts WHERE id = ?',
        [postId],
        (err, posts) => {
            if (err) {
                return res.status(500).json({
                    message: 'Database error!',
                    error: err.message
                });
            }

            if (posts.length === 0) {
                return res.status(404).json({
                    message: 'Blog post not found!'
                });
            }

            db.query(
                'INSERT INTO comments (content, user_id, post_id) VALUES (?, ?, ?)',
                [content.trim(), req.user.id, postId],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            message: 'Failed to add comment!',
                            error: err.message
                        });
                    }

                    res.status(201).json({
                        message: 'Comment added successfully!',
                        commentId: result.insertId
                    });
                }
            );
        }
    );
});

// VIEW COMMENTS FOR A BLOG POST
app.get('/api/posts/:id/comments', (req, res) => {
    const sql = `
        SELECT
            comments.id,
            comments.content,
            comments.user_id,
            comments.post_id,
            users.name AS author,
            comments.created_at
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.post_id = ?
        ORDER BY comments.created_at DESC
    `;

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Failed to fetch comments!',
                error: err.message
            });
        }

        res.json({
            message: 'Comments fetched successfully!',
            comments: results
        });
    });
});

// DELETE OWN COMMENT
app.delete('/api/comments/:id', verifyToken, (req, res) => {
    db.query(
        'DELETE FROM comments WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to delete comment!',
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Comment not found or you are not the owner!'
                });
            }

            res.json({
                message: 'Comment deleted successfully!'
            });
        }
    );
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`BlogSphere Server running on port ${PORT}`);
});
