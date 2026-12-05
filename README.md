# BlogSphere – Blogging Platform

A full-stack blogging platform where users can create, explore, edit, and delete blog posts, share comments, and connect through their stories.

## About the Project

BlogSphere is a full-stack web application developed to provide users with a simple and interactive blogging experience. Users can register, log in securely, publish blog posts, manage their own blogs, and interact with other users through comments.

## Features

### User Authentication
- User registration
- Secure login using JWT authentication
- Password hashing using bcrypt
- Logout functionality

### Blog Management
- Create new blog posts
- View all published blogs
- View individual blog details
- Edit your own blog posts
- Delete your own blog posts
- Search blogs by title, content, and author
- View your published blogs under My Blogs

### Comment Management
- Add comments to blog posts
- View comments
- Delete your own comments

### User Interface
- Modern and responsive design
- Mobile-friendly layout
- Interactive blog cards
- Search functionality
- Easy navigation

## Tech Stack

**Frontend**
- React.js (Create React App)
- JavaScript
- HTML5
- CSS3

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- TiDB Cloud
- MySQL-compatible database

**Authentication and Security**
- JSON Web Token (JWT)
- bcryptjs

**Development Tools**
- Visual Studio Code
- Postman
- Git and GitHub

## Project Structure

```text
BlogSphere/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Register.js
│   │   │   ├── Login.js
│   │   │   ├── BlogList.js
│   │   │   ├── CreateBlog.js
│   │   │   ├── BlogDetails.js
│   │   │   └── MyBlogs.js
│   │   ├── App.js
│   │   └── App.css
│   └── package.json
│
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── db.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd BlogSphere
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DB_HOST=your_tidb_host
DB_PORT=4000
DB_USER=your_tidb_username
DB_PASSWORD=your_tidb_password
DB_NAME=blogsphere_db
JWT_SECRET=your_secure_jwt_secret
```

Replace the example values with your own TiDB credentials and a secure JWT secret.

### 3. Start Backend

```bash
npm run dev
```

Backend runs at:

`https://blogsphere-api-jri3.onrender.com`

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs at:

`http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register user |
| POST | /api/login | User login |
| GET | /api/posts | Get all blogs |
| GET | /api/posts/:id | Get a single blog |
| POST | /api/posts | Create blog |
| PUT | /api/posts/:id | Update blog |
| DELETE | /api/posts/:id | Delete blog |
| POST | /api/posts/:id/comments | Add comment |
| GET | /api/posts/:id/comments | Get comments |
| DELETE | /api/comments/:id | Delete comment |

Protected endpoints require a valid JWT Bearer token.

## Database

The application uses TiDB Cloud with the following tables:

- `users` – Stores user account information.
- `posts` – Stores blog posts.
- `comments` – Stores comments associated with blog posts and users.

## Future Enhancements

- User profile management
- Blog categories and tags
- Image uploads
- Blog likes and bookmarks
- Pagination
- Password reset functionality

## Author

**Shahin**

B.E. Electronics and Communication Engineering  
Full Stack Development Enthusiast

## License

This project is developed for educational and learning purposes.
