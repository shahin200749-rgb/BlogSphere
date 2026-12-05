
import React, { useState } from 'react';
import './App.css';

import Register from './components/Register';
import Login from './components/Login';
import BlogList from './components/BlogList';
import CreateBlog from './components/CreateBlog';
import BlogDetails from './components/BlogDetails';
import MyBlogs from './components/MyBlogs';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedBlogId, setSelectedBlogId] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const goHome = () => {
    setCurrentPage('home');
    setSelectedBlogId(null);
  };

  const openBlog = (blogId) => {
    setSelectedBlogId(blogId);
    setCurrentPage('details');
  };

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setCurrentPage('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    goHome();
    alert('Logged out successfully!');
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <h2 className="logo" onClick={goHome}>
          BlogSphere<span>.</span>
        </h2>

        <div className="nav-links">
          <button onClick={goHome}>Home</button>
          <button onClick={goHome}>Explore Blogs</button>
          <button onClick={goHome}>About</button>
        </div>

        <div className="nav-buttons">
          {user ? (
            <>
              <span className="welcome-user">
                Hi, {user.name || user.email}!
              </span>

              <button
                className="my-blogs-btn"
                onClick={() => setCurrentPage('myblogs')}
              >
                My Blogs
              </button>

              <button
                className="write-btn"
                onClick={() => setCurrentPage('create')}
              >
                + Write Blog
              </button>

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => setCurrentPage('login')}
              >
                Login
              </button>

              <button
                className="register-btn"
                onClick={() => setCurrentPage('register')}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </nav>

      {/* PAGE CONTENT */}

      {currentPage === 'register' ? (
        <Register />

      ) : currentPage === 'login' ? (
        <Login onLoginSuccess={handleLoginSuccess} />

      ) : currentPage === 'create' ? (
        <CreateBlog onPostCreated={goHome} />

      ) : currentPage === 'details' ? (
        <BlogDetails
          postId={selectedBlogId}
          onBack={goHome}
        />

      ) : currentPage === 'myblogs' ? (
        <MyBlogs
          user={user}
          onSelectBlog={openBlog}
        />

      ) : (
        <>
          <header className="hero" id="home">
            <div className="hero-content">
              <p className="tagline">
                WELCOME TO BLOGSPHERE
              </p>

              <h1>
                Your thoughts.
                <br />
                Your stories.
                <br />
                <span>Your world.</span>
              </h1>

              <p className="hero-description">
                Share your ideas, express your thoughts, and connect
                with people through the power of writing.
              </p>

              <button
                className="start-btn"
                onClick={() => {
                  setCurrentPage(user ? 'create' : 'register');
                }}
              >
                Start Writing →
              </button>
            </div>
          </header>

          <BlogList onSelectBlog={openBlog} />

          <footer id="about">
            <h2>BlogSphere.</h2>
            <p>Share your story with the world.</p>
            <p>© 2026 BlogSphere. All rights reserved.</p>
          </footer>
        </>
      )}
    </div>
  );
}

export default App;
