import express from "express";

const app = express();
const port = process.env.PORT || 5000;

app.get("/", (request, response) => {
  response.json({ message: "Student Management API is running." });
});

app.listen(port, function () {
  console.log(`Server is listening on port ${port}.`);
});

