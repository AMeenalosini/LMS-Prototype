import React, { useEffect, useState } from "react";
import { useFetchStudentAssignmentsStatusQuery } from "../api/lmsApi";

export default function StudentsAssignments() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [assignmentsData, setAssignmentsData] = useState([]);

  const {
    data: assignments,
    isLoading: loadingAssignments,
    refetch: refetchAssignments,
  } = useFetchStudentAssignmentsStatusQuery(selectedStudent?.id, {
    skip: !selectedStudent,
  });

  useEffect(() => {
    const fetchStudents = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch("/api/users/students", {
          headers: { Authorization: token },
        });
        if (!res.ok) throw new Error("Failed to fetch students");
        const data = await res.json();
        setStudents(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  useEffect(() => {
    if (assignments) setAssignmentsData(assignments);
  }, [assignments]);

  if (loading) return <p>Loading students...</p>;

  const openStudentAssignments = (student) => {
    setSelectedStudent(student);
    refetchAssignments();
  };

  const closeModal = () => setSelectedStudent(null);

  const handleMarkCompleted = (assignmentId) => {
    setAssignmentsData((prev) =>
      prev.map((a) =>
        a.assignment_id === assignmentId ? { ...a, status: "completed" } : a
      )
    );
    // TODO: Call API to update status in backend
    console.log(`Marked assignment ${assignmentId} as completed`);
  };

  const handleAddAssignment = () => {
    alert("Add Assignment clicked!");
    // TODO: Implement add assignment functionality
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Students Details</h2>

      {students.length === 0 ? (
        <p style={{ textAlign: "center" }}>No students found.</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            justifyContent: "center",
          }}
        >
          {students.map((s) => (
            <div
              key={s.id}
              onClick={() => openStudentAssignments(s)}
              style={{
                border: "1px solid #ccc",
                borderRadius: "10px",
                padding: "15px",
                width: "220px",
                textAlign: "center",
                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                cursor: "pointer",
                transition: "0.2s",
              }}
            >
              <img
                src={s.image_url || "/default-avatar.png"}
                alt={`${s.first_name} ${s.last_name}`}
                style={{
                  width: "100px",
                  height: "100px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  marginBottom: "10px",
                }}
              />
              <h3 style={{ margin: "10px 0 5px" }}>
                {s.first_name} {s.last_name}
              </h3>
              <p style={{ color: "#555" }}>Code: {s.student_code}</p>
              <p style={{ color: "#777" }}>Class: {s.class_code}</p>
            </div>
          ))}
        </div>
      )}

      {/*Student card*/}
      {selectedStudent && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              width: "450px",
              background: "white",
              borderRadius: "10px",
              padding: "20px",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ textAlign: "center", marginBottom: "15px" }}>
              {selectedStudent.first_name} {selectedStudent.last_name}
            </h2>

            <div style={{ textAlign: "center", marginBottom: "15px" }}>
              <button
                onClick={handleAddAssignment}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#3498db",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Add Assignment
              </button>
            </div>

            <h3 style={{ marginBottom: "10px", textAlign: "center" }}>
              Assignment Status
            </h3>

            {loadingAssignments ? (
              <p>Loading assignments...</p>
            ) : assignmentsData?.length === 0 ? (
              <p>No assignments found.</p>
            ) : (
              <ul style={{ listStyle: "none", padding: 0 }}>
                {assignmentsData.map((a) => (
                  <li
                    key={a.assignment_id}
                    style={{
                      padding: "10px",
                      borderBottom: "1px solid #eee",
                      marginBottom: "10px",
                    }}
                  >
                    <strong>{a.title}</strong>
                    <br />
                    <span style={{ color: "#555" }}>Due: {a.due_date}</span>
                    <br />
                    <span
                      style={{
                        fontWeight: "bold",
                        color:
                          a.status === "completed"
                            ? "green"
                            : a.status === "submitted"
                            ? "blue"
                            : "red",
                      }}
                    >
                      Status: {a.status}
                    </span>
                    {a.status !== "completed" && (
                      <div style={{ marginTop: "10px", textAlign: "right" }}>
                        <button
                          onClick={() => handleMarkCompleted(a.assignment_id)}
                          style={{
                            padding: "6px 12px",
                            backgroundColor: "#2ecc71",
                            color: "#fff",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                        >
                          Mark as Completed
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={closeModal}
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "20px",
                background: "#333",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
