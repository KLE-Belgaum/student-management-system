import React, { useEffect, useRef, useState } from "react";
import Header, { appName } from "./components/Header.jsx";
import StudentForm from "./components/StudentForm.jsx";
import ConceptExplorer from "./learning/ConceptExplorer.jsx";

const apiUrl = import.meta.env.VITE_API_URL;

function App() {
  const [feedback, setFeedback] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const pendingChanges = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const savedDuringLoad = [];
    pendingChanges.current = savedDuringLoad;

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
            ...loadedStudents.map(
              (student) => savedDuringLoad.find((saved) => saved._id === student._id) || student,
            ),
            ...savedDuringLoad.filter(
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
        if (pendingChanges.current === savedDuringLoad) {
          pendingChanges.current = null;
        }
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStudents();
    return () => controller.abort();
  }, [reloadCount]);

  async function handleSaveStudent(student) {
    setFeedback(null);

    if (!apiUrl) {
      setFeedback({
        type: "error",
        message: "Set VITE_API_URL in the client environment to connect to the API.",
      });
      return false;
    }

    setIsSaving(true);
    const action = editingStudent ? "update" : "add";

    try {
      const studentPath = editingStudent ? `/${editingStudent._id}` : "";
      const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/students${studentPath}`, {
        method: editingStudent ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(student),
      });
      const savedStudent = await response.json();

      if (!response.ok) {
        throw new Error(
          savedStudent.message || `Request failed with status ${response.status}.`,
        );
      }

      if (pendingChanges.current) {
        const index = pendingChanges.current.findIndex((saved) => saved._id === savedStudent._id);
        if (index === -1) {
          pendingChanges.current.push(savedStudent);
        } else {
          pendingChanges.current[index] = savedStudent;
        }
      }
      setStudents((currentStudents) =>
        currentStudents.find((current) => current._id === savedStudent._id)
          ? currentStudents.map((current) =>
              current._id === savedStudent._id ? savedStudent : current,
            )
          : [...currentStudents, savedStudent],
      );
      setFeedback({
        type: "success",
        message: `${savedStudent.name} was ${editingStudent ? "updated" : "added"} successfully.`,
      });
      setEditingStudent(null);
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      setFeedback({
        type: "error",
        message: `Unable to ${action} student: ${message}`,
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  function handleEditStudent(student) {
    setFeedback(null);
    setEditingStudent(student);
  }

  function handleCancelEdit() {
    setFeedback(null);
    setEditingStudent(null);
  }

  async function handleDeleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}? This cannot be undone.`)) {
      return;
    }

    setFeedback(null);

    if (!apiUrl) {
      setFeedback({
        type: "error",
        message: "Set VITE_API_URL in the client environment to connect to the API.",
      });
      return;
    }

    setDeletingId(student._id);

    try {
      const response = await fetch(
        `${apiUrl.replace(/\/+$/, "")}/students/${student._id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || `Request failed with status ${response.status}.`);
      }

      setStudents((currentStudents) =>
        currentStudents.filter((current) => current._id !== student._id),
      );
      if (editingStudent && editingStudent._id === student._id) {
        setEditingStudent(null);
      }
      setFeedback({ type: "success", message: `${student.name} was deleted successfully.` });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      setFeedback({ type: "error", message: `Unable to delete student: ${message}` });
    } finally {
      setDeletingId(null);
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
        <h2>{editingStudent ? "Edit student" : "Add a student"}</h2>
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
        <StudentForm
          key={editingStudent ? editingStudent._id : "new"}
          initialStudent={editingStudent}
          isDisabled={Boolean(deletingId)}
          isSubmitting={isSaving}
          onCancel={handleCancelEdit}
          onSubmit={handleSaveStudent}
        />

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
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((student) => (
                      <tr key={student._id}>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.course}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleEditStudent(student)}
                            disabled={isSaving || Boolean(deletingId)}
                            aria-label={`Edit ${student.name}`}
                          >
                            Edit
                          </button>
                          {" "}
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(student)}
                            disabled={isSaving || Boolean(deletingId)}
                            aria-label={`Delete ${student.name}`}
                          >
                            {deletingId === student._id ? "Deleting..." : "Delete"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </section>
        <ConceptExplorer />
      </main>
    </div>
  );
}

export default App;

