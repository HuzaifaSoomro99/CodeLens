# CodeLens – AI-Assisted Peer Code Review Platform

## Project Overview

CodeLens is a web-based AI-assisted code review and programming assignment platform developed using the MERN stack.

It allows instructors to create courses and programming assignments, while students can enroll in courses, submit code, view execution results, and receive AI-generated code reviews.

## Technologies Used

### Frontend
- React.js
- Vite
- Bootstrap 5
- React Router DOM
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### Code Execution
- Docker
- JavaScript (Node.js)
- Python
- C++ (G++)

### AI Integration
- Google Gemini API

## Main Features

### Authentication
- Student registration
- User login and logout
- JWT-based authentication
- Role-based access control

### Instructor Module
- Create and manage courses
- View enrolled students
- Create programming assignments
- Publish and close assignments
- View student submissions
- Review submitted code and execution results
- Grade completed submissions
- Provide instructor feedback

### Student Module
- View enrolled courses
- View published assignments
- Submit programming code
- Select supported programming languages
- View code execution results
- View AI-generated code reviews
- View instructor grades and feedback
- View submission history

### Code Execution
- JavaScript execution
- Python execution
- C++ compilation and execution
- Docker-based isolated execution
- Execution timeout and resource restrictions

### AI Code Review
- Code quality analysis
- Bug and error identification
- Readability suggestions
- Best-practice recommendations
- Performance analysis
- Security observations

## Supported Programming Languages

- JavaScript
- Python
- C++

## Project Structure

```text
CodeLens/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
├── docs/
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB server
- Docker Desktop
- Git

### 1. Clone or Open the Project

Open the CodeLens project directory.

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open the application:

http://localhost:5173

### 4. Docker Setup

Make sure Docker Desktop is running.

Required execution images:

```bash
docker pull node:22-alpine
docker pull python:3.12-alpine
docker pull gcc:13
```

## Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| API Base URL | http://localhost:5000/api/v1 |

## Important Notes

- Student registration creates student accounts.
- Instructor accounts must be created or configured separately.
- Gemini API availability depends on the applicable API quota and limits.
- Code execution uses Docker containers with resource restrictions. This is a development and academic project implementation, not a production-grade sandbox.
- Never commit `.env` files or expose API keys, database credentials, or JWT secrets.

## Project Purpose

CodeLens aims to improve programming education by combining automated code execution, AI-assisted feedback, and instructor-based assessment in one platform.