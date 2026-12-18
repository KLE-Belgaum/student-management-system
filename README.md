# Student Management

A beginner-friendly MERN application built incrementally. This branch contains
Stage 1 only: the Vite React client and Express server run independently. There
is no database connection or student CRUD functionality yet.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run the client

```powershell
cd client
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Run the server

In a second terminal:

```powershell
cd server
npm install
npm run dev
```

The server listens on port 5000 by default. Check `http://localhost:5000/` for
its JSON status response. Set the `PORT` environment variable to use another
port.

