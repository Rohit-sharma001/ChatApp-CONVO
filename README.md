# 💬 Realtime Chat Application

A full-stack **real-time chat application** built with React.js, Node.js, Express.js, MongoDB, and Clerk. The application provides secure authentication, persistent user and message data, a modular REST API, and a responsive frontend designed for real-time communication.

The project follows a **separated frontend-backend architecture**, with the React client communicating with an Express API backed by MongoDB. Authentication and user management are handled through Clerk.

## 🚀 Features

* 🔐 **Secure Authentication** — Sign-up, sign-in, and session management using Clerk.
* 💬 **Real-Time Messaging** — Built for responsive user-to-user communication.
* 👤 **User Management** — Persistent user profiles and authentication data stored in MongoDB.
* 🗄️ **MongoDB Persistence** — Mongoose-based data models for users and messages.
* 🔌 **REST API** — Modular backend API built with Express.js.
* 🏗️ **MVC Architecture** — Controllers, models, routes, and middleware organized for maintainability.
* 🛡️ **Protected Routes** — Authentication middleware ensures protected resources are accessible only to authenticated users.
* 🌐 **CORS Configuration** — Controlled frontend-backend communication using environment-based configuration.
* ❤️ **Health Check** — Backend exposes a `/health` endpoint for service availability checks.
* 🐳 **Dockerized Deployment** — Multi-stage Docker build combining the React frontend and Express backend into a production-ready image.
* ⚡ **Production Serving** — Express serves the compiled React frontend alongside the backend API in production.

---

# 🏗️ Architecture

```text
                         ┌──────────────────────┐
                         │      React.js        │
                         │      Frontend        │
                         │                      │
                         │  Vite + Clerk React  │
                         └──────────┬───────────┘
                                    │
                                    │ REST API
                                    ▼
                         ┌──────────────────────┐
                         │     Express.js       │
                         │       Backend        │
                         │                      │
                         │  Routes / Controllers│
                         │  Middleware / Auth   │
                         └──────────┬───────────┘
                                    │
                           Mongoose │
                                    ▼
                         ┌──────────────────────┐
                         │       MongoDB        │
                         │                      │
                         │   Users + Messages   │
                         └──────────────────────┘

                         ┌──────────────────────┐
                         │       Clerk          │
                         │ Authentication/Auth  │
                         └──────────────────────┘
```

---

# 🛠️ Tech Stack

## Frontend

* **React.js**
* **Vite**
* **Clerk React**
* HTML5 / CSS3

## Backend

* **Node.js**
* **Express.js**
* REST APIs
* CORS
* Environment-based configuration

## Database

* **MongoDB**
* **Mongoose**

## Authentication

* **Clerk**
* Clerk Express middleware
* Clerk webhooks

## DevOps

* **Docker**
* Multi-stage Docker builds
* Git / GitHub

---

# 📁 Project Structure

```text
ChatApp/
│
├── Backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── auth.controller.js
│   │   │
│   │   ├── lib/
│   │   │   ├── cron.js
│   │   │   └── db.js
│   │   │
│   │   ├── middleware/
│   │   │
│   │   ├── models/
│   │   │   ├── message.model.js
│   │   │   └── user.model.js
│   │   │
│   │   ├── routes/
│   │   │   └── auth.route.js
│   │   │
│   │   ├── webhooks/
│   │   │   └── clerk.webhook.js
│   │   │
│   │   └── index.js
│   │
│   ├── package.json
│   └── package-lock.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── eslint.config.js
│
├── Dockerfile
├── .dockerignore
└── .gitignore
```

The repository intentionally separates frontend and backend concerns, while the backend follows a modular structure for controllers, models, routes, middleware, libraries, and webhooks.

---

# ⚙️ Local Development

## Prerequisites

Make sure you have:

* Node.js 22+
* npm
* MongoDB
* A Clerk application

---

## 1. Clone the Repository

```bash
git clone https://github.com/Rohit-sharma001/ChatApp.git
cd ChatApp
```

---

# 🔧 Backend Setup

Open a terminal:

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend` directory.

Example:

```env
PORT=3001
FRONTEND_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

> Never commit API keys, database credentials, or other secrets to GitHub.

Start the backend:

```bash
npm start
```

The backend will run on the configured port.

Health check:

```text
http://localhost:3001/health
```

A successful response should indicate that the service is running.

---

# 🎨 Frontend Setup

Open a second terminal:

```bash
cd Frontend
npm install
```

Configure the Clerk publishable key as required by the frontend environment.

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at the URL shown by Vite, typically:

```text
http://localhost:5173
```

---

# 🔐 Authentication Flow

The application uses **Clerk** for authentication.

```text
User
 │
 ▼
React Frontend
 │
 │ Sign In / Sign Up
 ▼
Clerk
 │
 │ Authenticated Session
 ▼
Protected Frontend Resources
 │
 ▼
Express Backend
 │
 │ Clerk Middleware
 ▼
Authorized API Request
```

The backend uses Clerk's Express middleware to authenticate requests, while Clerk webhooks synchronize user-related events with the application's MongoDB data.

---

# 🗄️ Database Design

MongoDB is used as the application's persistent data store, with Mongoose providing schema-based modeling.

Current models include:

### User

Stores application-level user information associated with authenticated Clerk users.

### Message

Stores persistent message data used by the chat system.

The backend keeps database models separate from controllers and routes, making the application easier to maintain and extend.

---

# 🔌 Backend API

The backend is organized around modular Express routes and controllers.

Current API organization includes:

```text
/api/auth
/api/webhooks/clerk
/health
```

The Clerk webhook endpoint uses raw request-body handling because webhook signature verification requires the original request payload.

---

# 🐳 Docker Deployment

The project includes a **multi-stage Dockerfile** that builds both applications and packages them into a single production image.

### Build the image

From the repository root:

```bash
docker build -t chatapp .
```

### Run the container

```bash
docker run -p 3001:3001 chatapp
```

The Docker build performs three stages:

```text
Frontend Build
     │
     ▼
Vite Production Assets
     │
     ├───────────────┐
     │               │
     ▼               ▼
Backend Build    Frontend Build
     │               │
     └───────┬───────┘
             ▼
      Production Image
             │
             ▼
        Node.js Server
             │
             ├── REST API
             └── React Static Files
```

The production image uses Node.js 22, serves the compiled frontend through Express, exposes port `3001`, and runs as the non-root `node` user.

---

# 🔄 Development vs Production

### Development

```text
React + Vite
     │
     ▼
Express API
     │
     ▼
MongoDB
```

Frontend and backend run independently, making development and debugging easier.

### Production

```text
             Docker Container
                   │
          ┌────────┴────────┐
          │                 │
     React Static       Express API
       Assets                │
          │                  │
          └────────┬─────────┘
                   │
                MongoDB
```

The Docker configuration builds the React application first and then serves its compiled assets from the Express server.

---

# 🧪 Development Commands

## Frontend

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

Preview the production build:

```bash
npm run preview
```

These scripts are defined in the current Vite frontend configuration.

## Backend

Start the backend:

```bash
npm start
```

Build the backend:

```bash
npm run build
```

The backend build copies the source into the production `dist` directory.

---

# 🔒 Security Considerations

The project follows several security practices:

* Authentication handled through Clerk
* Protected backend routes using Clerk middleware
* Environment variables for sensitive configuration
* CORS restricted through the configured frontend URL
* Raw request handling for Clerk webhook verification
* Production Docker container runs as a non-root user

Sensitive credentials should always remain outside version control.

---

# 🚧 Future Improvements

Planned improvements include:

* Enhanced real-time communication infrastructure
* Message delivery and read-status indicators
* Typing indicators
* Media and file sharing
* Improved conversation management
* Message search and pagination
* Automated backend and frontend testing
* CI/CD pipeline
* Production monitoring and observability
* Cloud deployment with managed MongoDB

---

# 👨‍💻 Author

**Rohit Sharma**

B.Tech Software Engineering
Delhi Technological University

* [GitHub](https://github.com/Rohit-sharma001)

---

## ⭐ Project Highlights

This project demonstrates hands-on experience with:

**Full-Stack Development · REST APIs · Authentication · MongoDB · Mongoose · React · Express · MVC Architecture · Docker · Backend Development · Database Design**
