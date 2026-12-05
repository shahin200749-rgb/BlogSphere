
import React, { useEffect, useState } from 'react';

function MyBlogs({ user, onSelectBlog }) {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const userId = user?.id;

    useEffect(() => {
        const fetchMyBlogs = async () => {
            if (!userId) {
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    'https://blogsphere-api-jri3.onrender.com/api/posts'
                );

                const data = await response.json();

                if (response.ok) {
                    const myPosts = (data.posts || []).filter(
                        (post) => String(post.user_id) === String(userId)
                    );

                    setBlogs(myPosts);
                } else {
                    setError(data.message || 'Unable to fetch your blogs.');
                }
            } catch (err) {
                setError('Unable to connect to the server.');
            } finally {
                setLoading(false);
            }
        };

        fetchMyBlogs();
    }, [userId]);

    return (
        <section className="blog-list-section">
            <p className="section-tag">YOUR WRITING SPACE</p>

            <h2>My Blogs</h2>

            <p className="blog-subtitle">
                All the stories you have shared with BlogSphere.
            </p>

            {loading && <p>Loading your blogs...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && blogs.length === 0 && (
                <p>You haven't published any blogs yet. Start writing!</p>
            )}

            <div className="blog-grid">
                {blogs.map((blog) => (
                    <article className="blog-card" key={blog.id}>
                        <p className="blog-author">
                            By {blog.author}
                        </p>

                        <h3>{blog.title}</h3>

                        <p className="blog-content">
                            {blog.content}
                        </p>

                        <p className="blog-date">
                            {new Date(
                                blog.created_at
                            ).toLocaleDateString()}
                        </p>

                        <button
                            className="read-more-btn"
                            onClick={() => onSelectBlog(blog.id)}
                        >
                            Read More →
                        </button>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default MyBlogs;
