# Student Management

A beginner-friendly MERN application built incrementally. This branch contains
Stage 6: create, list, search, update, and delete students.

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
succeeds. Submit the student form to create a record. The student list loads
automatically, and the search field filters it by name. Select Edit to update a
student using the same form, or Delete and confirm to remove a student.

## Student API

- `POST /api/students` creates a student.
- `GET /api/students` returns all students.
- `GET /api/students?name=Rahul` searches names, ignoring case.
- `GET /api/students/:id` returns one student.
- `PUT /api/students/:id` updates a student using name, email, and course.
- `DELETE /api/students/:id` deletes a student.

The name search matches the supplied text literally, including punctuation.
Invalid student IDs return HTTP 400; valid IDs that are not found return 404.
Updates require non-empty name, email, and course fields.

Run the API route tests with `npm test` from the server folder. The tests use
in-memory test data and do not require a MongoDB connection.

