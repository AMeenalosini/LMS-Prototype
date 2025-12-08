import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectUser } from "../features/users/userDetailsSlice";
import { useCreateAssignmentMutation } from "../api/lmsApi";

export default function AddAssignment() {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  // RTK Mutation hook
  const [createAssignment, { isLoading }] = useCreateAssignmentMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const newAssignment = await createAssignment({
        title,
        description,
        due_date: dueDate,
        class_code: user.class_code,
        created_by: user.id,
      }).unwrap(); // unwrap throws on error

      alert("Assignment created successfully!");
      navigate("/assignments"); // assignment list will auto-refetch
    } catch (err) {
      console.error("Failed to create assignment:", err);
      alert("Failed to create assignment: " + (err?.data?.error || err.message));
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
      <h2 style={{ textAlign: "center" }}>Add New Assignment</h2>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <input
          type="text"
          placeholder="Assignment Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ padding: "8px" }}
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          style={{ padding: "8px" }}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          required
          style={{ padding: "8px" }}
        />
        <button
          type="submit"
          disabled={isLoading}
          style={{
            padding: "8px 16px",
            backgroundColor: "#3498db",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          {isLoading ? "Creating..." : "Create Assignment"}
        </button>
      </form>
    </div>
  );
}
