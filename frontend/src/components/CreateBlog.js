
import React, { useState } from 'react';

function CreateBlog({ onPostCreated }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMessage('Please login before creating a blog.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('https://blogsphere-api-jri3.onrender.com/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    content
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Blog published successfully!');
                setTitle('');
                setContent('');

                if (onPostCreated) {
                    onPostCreated();
                }
            } else {
                setMessage(data.message || 'Unable to publish blog.');
            }
        } catch (error) {
            setMessage('Server connection failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-form create-blog-form" onSubmit={handleSubmit}>
                <h2>Create Your Blog</h2>

                <p>Share your thoughts with the world.</p>

                <input
                    type="text"
                    placeholder="Enter blog title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    placeholder="Write your blog content here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows="8"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Publishing...' : 'Publish Blog'}
                </button>

                {message && (
                    <p className="auth-message">{message}</p>
                )}
            </form>
        </div>
    );
}

export default CreateBlog;
