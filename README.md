# Student Management

A beginner-friendly MERN application built incrementally. This branch contains
Stage 3: MongoDB integration and the create-student flow from the React form to
the Express API. Student listing, search, update, and delete are later stages.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run the client

```powershell
cd client
npm install
$env:VITE_API_URL = "http://localhost:5000/api"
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
succeeds. Submit the student form in the client to create a record.

