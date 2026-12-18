import mongoose from "mongoose";
import {
  createStudentRecord,
  getStudentRecordById,
  getStudentRecords,
} from "../services/studentService.js";

export async function createStudent(request, response) {
  const studentData = request.body;

  if (!studentData || typeof studentData !== "object" || Array.isArray(studentData)) {
    return response.status(400).json({
      message: "Request body must be a student object.",
    });
  }

  try {
    const student = await createStudentRecord(studentData);
    return response.status(201).json(student);
  } catch (error) {
    if (error instanceof Error && error.name === "ValidationError") {
      return response.status(400).json({ message: error.message });
    }

    console.error("Student creation failed:", error);
    return response.status(500).json({
      message: "Unable to create student.",
    });
  }
}

export async function getStudents(request, response) {
  const { name = "" } = request.query;

  if (typeof name !== "string") {
    return response.status(400).json({ message: "Name must be a string." });
  }

  try {
    const students = await getStudentRecords(name);
    return response.json(students);
  } catch (error) {
    console.error("Student listing failed:", error);
    return response.status(500).json({ message: "Unable to retrieve students." });
  }
}

export async function getStudentById(request, response) {
  const { id } = request.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ message: "Invalid student ID." });
  }

  try {
    const student = await getStudentRecordById(id);

    if (!student) {
      return response.status(404).json({ message: "Student not found." });
    }

    return response.json(student);
  } catch (error) {
    console.error("Student retrieval failed:", error);
    return response.status(500).json({ message: "Unable to retrieve student." });
  }
}
