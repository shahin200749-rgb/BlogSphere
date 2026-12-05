
import React, { useEffect, useState, useCallback } from 'react';

const API_URL = 'https://blogsphere-api-jri3.onrender.com/api';

function BlogDetails({ postId, onBack }) {
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');

    const currentUser = JSON.parse(
        localStorage.getItem('user') || 'null'
    );

    const fetchBlogDetails = useCallback(async () => {
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/posts/${postId}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Blog not found');
            }

            const blog = data.post || data;
            setPost(blog);
            setEditTitle(blog.title);
            setEditContent(blog.content);

            const commentResponse = await fetch(
                `${API_URL}/posts/${postId}/comments`
            );

            const commentData = await commentResponse.json();

            if (commentResponse.ok) {
                setComments(commentData.comments || []);
            }
        } catch (error) {
            setMessage(error.message || 'Unable to load blog.');
        } finally {
            setLoading(false);
        }
    }, [postId]);

    useEffect(() => {
        fetchBlogDetails();
    }, [fetchBlogDetails]);

    // UPDATE BLOG
    const handleUpdateBlog = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${API_URL}/posts/${postId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: editTitle,
                    content: editContent
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Blog updated successfully!');
                setIsEditing(false);
                await fetchBlogDetails();
            } else {
                setMessage(data.message || 'Unable to update blog.');
            }
        } catch (error) {
            setMessage('Server connection failed.');
        }
    };

    // DELETE BLOG
    const handleDeleteBlog = async () => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this blog?'
        );

        if (!confirmDelete) return;

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${API_URL}/posts/${postId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                alert('Blog deleted successfully!');
                onBack();
            } else {
                setMessage(data.message || 'Unable to delete blog.');
            }
        } catch (error) {
            setMessage('Server connection failed.');
        }
    };

    // ADD COMMENT
    const handleAddComment = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');

        if (!token) {
            setMessage('Please login to add a comment.');
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/posts/${postId}/comments`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        content: newComment
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setNewComment('');
                setMessage('Comment added successfully!');
                await fetchBlogDetails();
            } else {
                setMessage(data.message || 'Unable to add comment.');
            }
        } catch (error) {
            setMessage('Server connection failed.');
        }
    };

    // DELETE COMMENT
    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('Delete this comment?')) return;

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(
                `${API_URL}/comments/${commentId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage('Comment deleted successfully!');
                await fetchBlogDetails();
            } else {
                setMessage(data.message || 'Unable to delete comment.');
            }
        } catch (error) {
            setMessage('Server connection failed.');
        }
    };

    if (loading) return <h3>Loading blog...</h3>;

    if (!post) {
        return (
            <div className="blog-details">
                <p>{message || 'Blog not found.'}</p>
                <button onClick={onBack}>Back to Blogs</button>
            </div>
        );
    }

    const isOwner = currentUser &&
        String(currentUser.id) === String(post.user_id);

    return (
        <div className="blog-details">

            <button className="back-btn" onClick={onBack}>
                ← Back to Blogs
            </button>

            <div className="blog-detail-card">

                {isEditing ? (
                    <form onSubmit={handleUpdateBlog}>
                        <h2>Edit Your Blog</h2>

                        <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            required
                        />

                        <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            rows="8"
                            required
                        />

                        <button type="submit">
                            Save Changes
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setIsEditing(false);
                                setEditTitle(post.title);
                                setEditContent(post.content);
                            }}
                        >
                            Cancel
                        </button>
                    </form>
                ) : (
                    <>
                        <p className="blog-author">
                            Written by {post.author}
                        </p>

                        <h1>{post.title}</h1>

                        <p className="blog-date">
                            {new Date(post.created_at).toLocaleDateString()}
                        </p>

                        <div className="full-blog-content">
                            {post.content}
                        </div>

                        {isOwner && (
                            <div className="blog-actions">
                                <button
                                    className="edit-blog-btn"
                                    onClick={() => setIsEditing(true)}
                                >
                                    Edit Blog
                                </button>

                                <button
                                    className="delete-blog-btn"
                                    onClick={handleDeleteBlog}
                                >
                                    Delete Blog
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {message && <p className="blog-message">{message}</p>}

            <div className="comments-section">
                <h2>Comments ({comments.length})</h2>

                <form onSubmit={handleAddComment}>
                    <textarea
                        placeholder="Write your comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        required
                    />

                    <button type="submit">Add Comment</button>
                </form>

                {comments.length === 0 ? (
                    <p>No comments yet. Be the first to comment!</p>
                ) : (
                    comments.map((comment) => (
                        <div className="comment-card" key={comment.id}>
                            <h4>{comment.author}</h4>
                            <p>{comment.content}</p>

                            <small>
                                {new Date(
                                    comment.created_at
                                ).toLocaleDateString()}
                            </small>

                            {currentUser &&
                                String(currentUser.id) === String(comment.user_id) && (
                                    <button
                                        className="delete-comment-btn"
                                        onClick={() =>
                                            handleDeleteComment(comment.id)
                                        }
                                    >
                                        Delete Comment
                                    </button>
                                )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default BlogDetails;
