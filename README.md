# CodeLens – AI-Assisted Peer Code Review and Code Quality Assessment Platform

CodeLens is a web-based educational platform designed to enhance programming education through automated code execution, AI-assisted code analysis, anonymous peer review, and instructor evaluation.

Built using the MERN stack, CodeLens provides a collaborative learning environment where students can submit programming assignments, execute code, receive AI-generated feedback, participate in anonymous peer reviews, and improve their programming skills.

## Key Features

### 1. Role-Based Authentication
- Secure user authentication.
- JWT-based authentication.
- Role-based access control.
- Separate Admin, Instructor, and Student dashboards.

### 2. Admin Module
- Administrative dashboard.
- Teacher management.
- Overview of platform activities.
- Centralized management of platform users.

### 3. Instructor Module
- Create and manage courses.
- Manage enrolled students.
- Create and manage programming assignments.
- Monitor student submissions.
- Review AI-generated code analysis and peer-review evaluations.
- Assign marks and provide instructor feedback.

### 4. Student Module
- Access enrolled courses.
- View programming assignments.
- Submit code in supported programming languages.
- View code execution results.
- Receive AI-generated code reviews.
- Participate in anonymous peer reviews.
- View grades and instructor feedback.

### 5. Docker-Based Code Execution
- Execute JavaScript, Python, and C++ programs.
- Use Docker-based execution environments.
- Validate submissions using test cases.
- Apply execution timeouts and resource restrictions where configured.
- Handle compilation and execution errors.

### 6. AI-Assisted Code Review
- Integration with Google Gemini API.
- Automated code analysis.
- Identification of potential bugs and programming issues.
- Code readability and quality suggestions.
- Best-practice recommendations.
- AI-generated code quality scores.

### 7. Anonymous Peer Review
- Students review anonymized code submissions.
- Reviewers provide ratings, strengths, improvements, and suggestions.
- AI-generated follow-up questions evaluate reviewers' understanding.
- AI evaluates peer-review quality and generates an evaluation score.

### 8. Privacy and Evaluation
- AI review results are available to the submitting student and authorized instructor.
- Peer-review activities are designed to preserve reviewer and submitter anonymity.
- Instructors can evaluate submissions and provide final marks and feedback.
- Students can access their permitted results and feedback.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, Bootstrap 5 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Code Execution | Docker |
| AI Integration | Google Gemini API |
| Programming Languages | JavaScript, Python, C++ |
| API Communication | REST APIs, Axios |

## Project Architecture

```text
CodeLens/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   └── server.js
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

Before running the application, make sure the following tools and services are available:

- Node.js and npm
- MongoDB Atlas account or local MongoDB installation
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/HuzaifaSoomro99/CodeLens.git
cd CodeLens
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory and configure the required environment variables:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend development server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

### 4. Docker Setup

Make sure Docker Desktop is installed and running.

Pull the required Docker execution images:

```bash
docker pull node:22-alpine
docker pull python:3.12-alpine
docker pull gcc:13
```

These images provide the execution environments used for JavaScript, Python, and C++ submissions.

## Application Workflow

1. An administrator manages platform users and oversees platform activities.
2. Instructors create courses and programming assignments.
3. Students access their enrolled courses and submit programming solutions.
4. Submitted code is executed using the configured Docker environments.
5. The platform uses Google Gemini AI to analyze submitted code and generate feedback.
6. Students participate in anonymous peer-review activities.
7. AI-generated follow-up questions help evaluate the quality and understanding of peer reviews.
8. Instructors review submissions and evaluation results, assign marks, and provide feedback.
9. Students access their permitted results and instructor feedback.

## Demo Video

**Project Demonstration:**  
https://lnkd.in/p/dQ5mVYAu

## Important Notes

- Configure your own environment variables before running the application.
- Never commit API keys, database credentials, JWT secrets, or `.env` files.
- Docker Desktop must be running for Docker-based code execution.
- AI functionality depends on Google Gemini API availability and quota.
- The actual execution restrictions depend on the Docker configuration implemented in the project.
- This project is developed for academic and educational purposes. It should not be considered a production-grade code execution sandbox without additional security hardening.

## Project Purpose

CodeLens aims to improve programming education by combining automated code execution, AI-powered code feedback, anonymous peer assessment, and instructor evaluation in a single web-based platform.

The platform encourages students to improve their programming skills through practical assignments, structured feedback, and collaborative learning.

## Author

**Huzaifa Soomro**

GitHub: https://github.com/HuzaifaSoomro99

Project Repository: https://github.com/HuzaifaSoomro99/CodeLens

---

*Developed as a Final Year Project.*
