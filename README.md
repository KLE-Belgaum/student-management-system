# Student Management

A beginner-friendly MERN application built incrementally. This branch contains
Stage 2: the Vite React client and Express server, MongoDB connection, and
student model. Student CRUD functionality has not been added yet.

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
$env:MONGODB_URI = "your_mongodb_connection_string"
npm run dev
```

The server connects to MongoDB before listening on port 5000. Configure
`MONGODB_URI` in the server environment before starting it. Check
`http://localhost:5000/` for its JSON status response after the connection
succeeds.

