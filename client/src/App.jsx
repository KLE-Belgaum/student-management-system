import React, { useState } from "react";
import Header, { appName } from "./components/Header.jsx";
import StudentForm from "./components/StudentForm.jsx";

const apiUrl = import.meta.env.VITE_API_URL;

function App() {
  const [feedback, setFeedback] = useState(null);

  async function handleCreateStudent(student) {
    setFeedback(null);

    if (!apiUrl) {
      setFeedback({
        type: "error",
        message: "Set VITE_API_URL in the client environment to connect to the API.",
      });
      return false;
    }

    try {
      const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(student),
      });
      const createdStudent = await response.json();

      if (!response.ok) {
        throw new Error(
          createdStudent.message || `Request failed with status ${response.status}.`,
        );
      }

      setFeedback({
        type: "success",
        message: `${createdStudent.name} was added successfully.`,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      setFeedback({
        type: "error",
        message: `Unable to add student: ${message}`,
      });
      return false;
    }
  }

  return (
    <div className="app-shell">
      <Header title={appName} />
      <main className="main-content">
        <p className="eyebrow">Student management</p>
        <h2>Add a student</h2>
        <p className="description">
          Enter a student&apos;s details to save them to the database.
        </p>
        {feedback && (
          <p
            className={`feedback feedback--${feedback.type}`}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </p>
        )}
        <StudentForm onSubmit={handleCreateStudent} />
      </main>
    </div>
  );
}

export default App;

