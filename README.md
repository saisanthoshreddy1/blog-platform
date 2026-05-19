# ✍️ Blogify — Full-Stack Blog Platform with Comments

A simple, beginner-friendly, and production-ready Full-Stack Blog Platform built using **HTML, CSS, Vanilla JavaScript** on the frontend, and **Node.js, Express, and PostgreSQL (using raw SQL)** on the backend.

---

## 🌟 Key Application Features

1. **User Authentication & Authorization**:
   - Secure User Registration and Login endpoints.
   - Password hashing using `bcrypt`.
   - JWT authentication via state stored on client.
   - Protected API routes (requires authorization headers).
   - Logout functionality with state clearance.

2. **Blog Post Management**:
   - Create new blog posts with titles, descriptions, and optional cover image URLs.
   - View a home feed of all published posts with author name and publication date.
   - View single post details.
   - Authors can edit and delete their own blog posts.

3. **Comment System**:
   - Logged-in users can write comments under any blog post.
   - View all comments left on a post in chronological order.
   - Users can delete their own comments.

4. **Modern UI/UX**:
   - Clean, modern layout using CSS variables, flexbox, and grids.
   - Responsive and mobile-friendly design with responsive hamburger menu.
   - User dashboard panel to manage and edit authored articles.

---

## 📂 Project Structure

```
project/
├── public/                 # Client side assets (Frontend)
│   ├── index.html          # Main blog feed
│   ├── login.html          # Login portal
│   ├── register.html       # Register page
│   ├── post.html           # Post details & comments section
│   ├── dashboard.html      # Create, update, delete user posts
│   ├── style.css           # Styling with CSS custom variables
│   └── script.js           # API communications, dynamic rendering & routing
│
├── routes/                 # Express API routes
│   ├── auth.js             # POST /api/register, POST /api/login
│   ├── posts.js            # CRUD /api/posts
│   └── comments.js         # comments CRUD & getters
│
├── middleware/             # Express middlewares
│   └── authMiddleware.js   # Protects endpoints via JWT token verification
│
├── db.js                   # PostgreSQL client connection pool using 'pg'
├── server.js               # Entry point of the Express application
├── schema.sql              # Clean PostgreSQL table schemas
├── seed.sql                # Initial data (users, posts, comments)
├── package.json            # Configuration and script file
├── .env.example            # Environment variables template
└── README.md               # Setup and development instructions
```

---

## 🛠️ Step-by-Step Local Setup

### 1. Install Dependencies
Run the command below in the project root directory:
```bash
npm install
```

### 2. Configure Environment Variables
Create a file named `.env` by copying `.env.example` and fill in your connection details:
```bash
cp .env.example .env
```
Ensure your configuration has:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` or `DATABASE_URL`.
- `JWT_SECRET` (A strong private key).
- `PORT` (Defaults to `3000`).

### 3. Setup PostgreSQL Database
Connect to your local PostgreSQL server manually and create the tables:
```bash
# Create database
psql -U postgres -c "CREATE DATABASE app_db;"

# Initialize schema (Warning: this resets existing tables)
psql -U postgres -d app_db -f schema.sql

# Seed initial posts and comments
psql -U postgres -d app_db -f seed.sql
```

### 4. Running the Project
```bash
# Start server in production mode
npm start

# Start server in development mode (with watchers)
npm run dev
```
Open **http://localhost:3000** in your browser.

---

## 📡 REST API Documentation

### Authentication Endpoints
- **POST** `/api/register`
  - Body: `{ "username": "jane", "email": "jane@demo.com", "password": "password123" }`
- **POST** `/api/login`
  - Body: `{ "email": "jane@demo.com", "password": "password123" }`
  - Returns: `{ "user": { "id": 1, ... }, "token": "JWT_TOKEN_STRING" }`

### Blog Post Endpoints
- **GET** `/api/posts` - Returns list of all posts with author name.
- **GET** `/api/posts/:id` - Returns single post with author.
- **POST** `/api/posts` - Creates a blog post. (Protected)
  - Body: `{ "title": "Title", "content": "Text", "image_url": "URL" }`
- **PUT** `/api/posts/:id` - Updates a blog post. (Protected - Owner only)
  - Body: `{ "title": "New Title", "content": "New Content" }`
- **DELETE** `/api/posts/:id` - Deletes a blog post and its comments. (Protected - Owner only)

### Comment Endpoints
- **GET** `/api/posts/:id/comments` - Fetch comments for a post.
- **POST** `/api/posts/:id/comments` - Create a comment on a post. (Protected)
  - Body: `{ "comment": "This is a comment" }`
- **DELETE** `/api/comments/:id` - Deletes a comment. (Protected - Owner only)

---

## 🚀 Deployment Instructions

### Deployment to Render / Railway
1. Push your repository code to GitHub/GitLab.
2. Link the repository to your host provider (e.g. Render / Railway).
3. Set the **Build Command** to `npm install`.
4. Set the **Start Command** to `node server.js` (or `npm start`).
5. Provision a managed PostgreSQL instance and copy the connection URI to the service's environment variables as `DATABASE_URL` (the `pg` package handles connection string parsing automatically). Add other environment variables like `JWT_SECRET`.
6. Trigger the deployment.

---

## 📝 License
This project is licensed under the MIT License.
