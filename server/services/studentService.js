import Student from "../models/studentModel.js";

export async function createStudentRecord(studentData) {
  return Student.create(studentData);
}
