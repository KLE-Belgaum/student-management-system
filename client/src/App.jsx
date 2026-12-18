import React, { useEffect, useRef, useState } from "react";
import Header, { appName } from "./components/Header.jsx";
import StudentForm from "./components/StudentForm.jsx";

const apiUrl = import.meta.env.VITE_API_URL;

function App() {
  const [feedback, setFeedback] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const pendingCreations = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const createdDuringLoad = [];
    pendingCreations.current = createdDuringLoad;

    async function loadStudents() {
      setLoading(true);
      setListError("");

      try {
        if (!apiUrl) {
          throw new Error("Set VITE_API_URL in the client environment to connect to the API.");
        }

        const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/students`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}.`);
        }

        const loadedStudents = await response.json();

        if (!Array.isArray(loadedStudents)) {
          throw new Error("The server returned an invalid student list.");
        }

        if (!controller.signal.aborted) {
          setStudents([
            ...loadedStudents,
            ...createdDuringLoad.filter(
              (student) => !loadedStudents.find((loaded) => loaded._id === student._id),
            ),
          ]);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          const message =
            error instanceof Error ? error.message : "An unexpected error occurred.";
          setListError(`Unable to load students: ${message}`);
        }
      } finally {
        if (pendingCreations.current === createdDuringLoad) {
          pendingCreations.current = null;
        }
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStudents();
    return () => controller.abort();
  }, [reloadCount]);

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

      if (pendingCreations.current) {
        pendingCreations.current.push(createdStudent);
      }
      setStudents((currentStudents) =>
        currentStudents.find((current) => current._id === createdStudent._id)
          ? currentStudents
          : [...currentStudents, createdStudent],
      );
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

  const visibleStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchName.trim().toLowerCase()),
  );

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

        <section className="student-list" aria-labelledby="student-list-heading">
          <h2 id="student-list-heading">Students</h2>
          <label htmlFor="search-name">Search by name</label>
          <input
            id="search-name"
            type="search"
            value={searchName}
            onChange={(event) => setSearchName(event.target.value)}
            placeholder="Enter a student name"
          />
          {loading && <p role="status">Loading students...</p>}
          {listError && (
            <div role="alert">
              <p>{listError}</p>
              <button type="button" onClick={() => setReloadCount((count) => count + 1)}>
                Retry
              </button>
            </div>
          )}
          {!loading && !listError && (
            visibleStudents.length === 0 ? (
              <p>{searchName.trim() ? "No students match your search." : "No students yet."}</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Email</th>
                      <th scope="col">Course</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((student) => (
                      <tr key={student._id}>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.course}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </section>
      </main>
    </div>
  );
}

export default App;

