import React, { useState } from "react";

const emptyStudent = {
  name: "",
  email: "",
  course: "",
};

function StudentForm({ onSubmit }) {
  const [student, setStudent] = useState(emptyStudent);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setStudent((currentStudent) => ({
      ...currentStudent,
      [name]: value,
    }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const wasCreated = await onSubmit(student);
      if (wasCreated) {
        setStudent(emptyStudent);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        name="name"
        type="text"
        value={student.name}
        onChange={handleChange}
        autoComplete="name"
        required
      />

      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        value={student.email}
        onChange={handleChange}
        autoComplete="email"
        required
      />

      <label htmlFor="course">Course</label>
      <input
        id="course"
        name="course"
        type="text"
        value={student.course}
        onChange={handleChange}
        required
      />

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Add student"}
      </button>
    </form>
  );
}

export default StudentForm;
