import { createStudentRecord } from "../services/studentService.js";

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
