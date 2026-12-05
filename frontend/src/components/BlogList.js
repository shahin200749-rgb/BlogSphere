
import React, { useEffect, useState } from 'react';

function BlogList({ onSelectBlog }) {
    const [blogs, setBlogs] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        try {
            const response = await fetch(
                'https://blogsphere-api-jri3.onrender.com/api/posts'
            );

            const data = await response.json();

            if (response.ok) {
                setBlogs(data.posts || []);
            } else {
                setError(data.message || 'Unable to fetch blogs.');
            }
        } catch (err) {
            setError('Unable to connect to server.');
        } finally {
            setLoading(false);
        }
    };

    const filteredBlogs = blogs.filter((blog) => {
        const searchText = search.toLowerCase();

        return (
            blog.title.toLowerCase().includes(searchText) ||
            blog.content.toLowerCase().includes(searchText) ||
            blog.author.toLowerCase().includes(searchText)
        );
    });

    return (
        <section className="blog-list-section" id="blogs">

            <p className="section-tag">DISCOVER STORIES</p>

            <h2>Explore Latest Blogs</h2>

            <p className="blog-subtitle">
                Fresh ideas and stories from our community.
            </p>

            <input
                type="text"
                className="blog-search"
                placeholder="Search blogs by title, content or author..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {loading && <p>Loading blogs...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && filteredBlogs.length === 0 && (
                <p>No matching blogs found.</p>
            )}

            <div className="blog-grid">
                {filteredBlogs.map((blog) => (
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

export default BlogList;
