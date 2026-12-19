import assert from "node:assert/strict";
import { once } from "node:events";
import { after, test } from "node:test";
import express from "express";
import Student from "../models/studentModel.js";
import studentRoutes from "../routes/studentRoutes.js";

const students = [
  { _id: "507f1f77bcf86cd799439011", name: "Rahul", email: "r@example.test", course: "Math" },
  { _id: "507f1f77bcf86cd799439012", name: "A.* Student", email: "a@example.test", course: "Art" },
];
const originalFind = Student.find;
const originalFindById = Student.findById;

Student.find = async (filter) =>
  filter.name ? students.filter((student) => filter.name.test(student.name)) : students;
Student.findById = async (id) => students.find((student) => student._id === id) || null;

const app = express();
app.use(express.json());
app.use("/api/students", studentRoutes);
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
const baseUrl = `http://127.0.0.1:${server.address().port}/api/students`;

after(async () => {
  Student.find = originalFind;
  Student.findById = originalFindById;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("lists students and searches names case-insensitively and literally", async () => {
  let response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, 2);

  response = await fetch(`${baseUrl}?name=rah`);
  assert.deepEqual((await response.json()).map((student) => student.name), ["Rahul"]);

  response = await fetch(`${baseUrl}?name=${encodeURIComponent("A.*")}`);
  assert.deepEqual((await response.json()).map((student) => student.name), ["A.* Student"]);

  response = await fetch(`${baseUrl}?name=NoMatch`);
  assert.deepEqual(await response.json(), []);

  response = await fetch(`${baseUrl}?name=Rahul&name=Other`);
  assert.equal(response.status, 400);
});

test("retrieves a student by ID and handles invalid or missing IDs", async () => {
  let response = await fetch(`${baseUrl}/${students[0]._id}`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).name, "Rahul");

  response = await fetch(`${baseUrl}/invalid`);
  assert.equal(response.status, 400);

  response = await fetch(`${baseUrl}/507f1f77bcf86cd799439099`);
  assert.equal(response.status, 404);
});

test("keeps the existing create route available", async () => {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(response.status, 400);
});
