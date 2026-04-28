# DevColab

DevColab is a JIRA-inspired collaboration platform for developer teams. It includes JWT authentication, role-based project access, task assignment with deadline and priority management, and project-scoped realtime chat powered by Socket.IO.

## Stack

- MongoDB (local Compass-friendly connection)
- Express.js + Node.js
- React + Vite
- Socket.IO
- JWT + bcrypt

## Features

- Register and log in securely with JWTs
- Create projects with generated join codes
- Join projects as a member using an invite code
- Role-aware project membership (`owner`, `admin`, `member`)
- Create and manage tasks inside a project
- Restrict task status updates to the assigned user
- View all joined projects and assigned tasks on a personal dashboard
- Project-only realtime chat with sender name and timestamp
- Live task and chat updates via Socket.IO

## Project Structure

```text
client/   React frontend
server/   Express API + Socket.IO backend
```

## Local Setup

1. Install dependencies:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

2. Create a server env file from the example:

```bash
cp server/.env.example server/.env
```

3. Make sure MongoDB is running locally. The default connection string is:

```text
mongodb://127.0.0.1:27017/devcolab
```

4. Start both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5001`

## Default RBAC Rules

- `owner`: can manage roles, edit project metadata, and create tasks
- `admin`: can edit project metadata and create tasks
- `member`: can collaborate inside the project and chat
- only the assigned user can update a task status

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/projects`
- `POST /api/projects`
- `POST /api/projects/join`
- `GET /api/projects/:projectId`
- `PATCH /api/projects/:projectId`
- `PATCH /api/projects/:projectId/members/:memberId/role`
- `POST /api/projects/:projectId/tasks`
- `PATCH /api/tasks/:taskId`
- `GET /api/tasks/assigned`
- `GET /api/projects/:projectId/messages`
