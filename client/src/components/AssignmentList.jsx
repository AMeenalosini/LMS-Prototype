import React, { useMemo, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  useStudentAssignmentsQuery,
  useTeacherAssignmentsQuery,
  useUpdateTeacherAssignmentStatusMutation,
  useUpdateStudentAssignmentStatusMutation,
  useFetchAssignmentStudentsQuery,
  useCreateUserMutation,
  useCreateStudentMutation
} from "../api/lmsApi";
import { useNavigate } from "react-router-dom"; 
import Navbar from "./Navbar";

const selectUser = (state) => state.userDetails;

// Assignment card component
const AssignmentCard = ({ assignment, role, onStatusChange, updating, statusOptions, onDueDateChange }) => {
  const [showStudents, setShowStudents] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const { data: studentsByStatus } = useFetchAssignmentStudentsQuery(
    showStudents ? assignment.id : null,
    { skip: !showStudents }
  );

  const displayStatus = assignment.localStatus || assignment.status;
  const dueDateOnly = assignment.due_date ? assignment.due_date.split("T")[0] : "";

  const handleCardClick = (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT" || e.target.tagName === "BUTTON") return;

    if (role === "teacher") setShowStudents(prev => !prev);
    else if (role === "student") setShowMessage(prev => !prev);
  };

  const handleDateChange = (e) => { if (onDueDateChange) onDueDateChange(assignment.id, e.target.value); };

  return (
    <div
      className="assignment-card"
      onClick={handleCardClick}
      style={{
        cursor: role === "student" ? "pointer" : "default",
        border: "1px solid #ccc",
        padding: "12px",
        marginBottom: "12px",
        borderRadius: "8px"
      }}
    >
      <div style={{ fontWeight: "bold", fontSize: "16px" }}>{assignment.title}</div>
      <div style={{ margin: "8px 0" }}>{assignment.description}</div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <strong>Due:</strong>{" "}
          {role === "teacher" ? (
            <input
              type="date"
              className="due-date-input"
              value={dueDateOnly}
              onChange={handleDateChange}
              style={{ padding: "4px 6px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
          ) : dueDateOnly}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <strong>Status:</strong>
          <select
            className="status-select"
            value={displayStatus}
            onChange={(e) => onStatusChange(assignment.id, e.target.value)}
            disabled={!!updating[assignment.id]}
            style={{ padding: "6px 8px" }}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      {role === "teacher" && (
        <button
          onClick={() => setShowStudents(prev => !prev)}
          style={{ marginTop: "10px", padding: "4px 8px", borderRadius: "4px", border: "1px solid #ccc", cursor: "pointer" }}
        >
          {showStudents ? "Hide Students" : "Show Students"}
        </button>
      )}

      {showStudents && studentsByStatus && (
        <div
          className="students-by-status"
          style={{ marginTop: "12px", padding: "10px", border: "1px dashed #999", borderRadius: "6px" }}
        >
          {["pending", "submitted"].map((status) => (
            <div key={status}>
              <strong>{status.charAt(0).toUpperCase() + status.slice(1)}:</strong>
              {studentsByStatus[status].length ? (
                <ul>
                  {studentsByStatus[status].map((s) => (
                    <li key={s.student_code}>{s.student_name} ({s.student_code})</li>
                  ))}
                </ul>
              ) : (<span> None</span>)}
            </div>
          ))}
        </div>
      )}

      {role === "student" && showMessage && (
        <div
          className="student-message"
          style={{
            marginTop: "12px",
            padding: "10px",
            border: "1px dashed #999",
            borderRadius: "6px",
            display: "flex",
            gap: "20px",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <span><strong>Grade:</strong> A</span>
          <span><strong>Status:</strong> Completed</span>
          <span><strong>Badges Earned:</strong> 4/5</span>
          <span><strong>Comments:</strong> Good job</span>
        </div>
      )}
    </div>
  );
};

export default function AssignmentList() {
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const [searchParameter, setSearchParameter] = useState("");
  const [updating, setUpdating] = useState({});
  const [assignmentStatuses, setAssignmentStatuses] = useState({});
  const [adminUsers, setAdminUsers] = useState([]);

  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);

  // Form state
  const [newUser, setNewUser] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    email_address: "",
    role: "teacher",
    class_code: "",
    image_url: ""
  });

  const [newStudent, setNewStudent] = useState({
    first_name: "",
    last_name: "",
    student_code: "",
    image_url: "",
    class_code: ""
  });

  const [createUser] = useCreateUserMutation();
  const [createStudent] = useCreateStudentMutation();

  // Queries
  const { data: studentAssignments = [], isLoading: studentLoading } =
    useStudentAssignmentsQuery(undefined, { skip: !user?.isLoggedIn || user.role !== "student" });

  const { data: teacherAssignments = [], isLoading: teacherLoading } =
    useTeacherAssignmentsQuery(undefined, { skip: !user?.isLoggedIn || user.role !== "teacher" });

  const [updateStudentStatus] = useUpdateStudentAssignmentStatusMutation();
  const [updateTeacherStatus] = useUpdateTeacherAssignmentStatusMutation();

  // Admin fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      if (user?.role === "admin") {
        try {
          const token = user.token || localStorage.getItem("token");
          const res = await fetch("/api/users/list", {
            headers: { Authorization: token },
          });
          if (!res.ok) throw new Error(`Error ${res.status}`);
          const data = await res.json();
          setAdminUsers(data);
        } catch (err) {
          console.error("Failed to fetch users:", err);
        }
      }
    };
    fetchUsers();
  }, [user]);

  const handleStatusChange = async (assignmentId, newStatus) => {
    if (!assignmentId) return;
    setAssignmentStatuses((prev) => ({ ...prev, [assignmentId]: newStatus }));
    setUpdating((prev) => ({ ...prev, [assignmentId]: true }));

    try {
      if (user.role === "student") await updateStudentStatus({ assignment_id: assignmentId, status: newStatus }).unwrap();
      else if (user.role === "teacher") await updateTeacherStatus({ assignment_id: assignmentId, status: newStatus }).unwrap();
    } catch (err) {
      console.error("Failed to update status", err);
      setAssignmentStatuses((prev) => { const copy = { ...prev }; delete copy[assignmentId]; return copy; });
    } finally {
      setUpdating((prev) => { const copy = { ...prev }; delete copy[assignmentId]; return copy; });
    }
  };

  const handleDueDateChange = async (assignmentId, newDate) => {
    setUpdating((prev) => ({ ...prev, [assignmentId]: true }));
    try {
      await updateTeacherStatus({ assignment_id: assignmentId, due_date: newDate }).unwrap();
    } catch (err) {
      console.error("Failed to update due date", err);
    } finally {
      setUpdating((prev) => { const copy = { ...prev }; delete copy[assignmentId]; return copy; });
    }
  };

  const handleCreateUser = async () => {
    try {
      const payload = { ...newUser, name: `${newUser.first_name} ${newUser.last_name}` };
      await createUser(payload).unwrap();

      setNewUser({
        first_name: "",
        last_name: "",
        username: "",
        password: "",
        email_address: "",
        role: "teacher",
        class_code: "",
        image_url: ""
      });
      setShowAddUserForm(false);

      const res = await fetch("/api/users/list", { headers: { Authorization: user.token || localStorage.getItem("token") } });
      const data = await res.json();
      setAdminUsers(data);
    } catch (err) {
      console.error("Failed to create user:", err);
    }
  };

  const handleCreateStudent = async () => {
    try {
      await createStudent(newStudent).unwrap();

      setNewStudent({
        first_name: "",
        last_name: "",
        student_code: "",
        image_url: "",
        class_code: ""
      });
      setShowAddStudentForm(false);

      const res = await fetch("/api/users/list", { headers: { Authorization: user.token || localStorage.getItem("token") } });
      const data = await res.json();
      setAdminUsers(data);
    } catch (err) {
      console.error("Failed to create student:", err);
    }
  };

  const filteredStudentAssignments = useMemo(() => {
    const q = (searchParameter || "").toLowerCase();
    return studentAssignments
      .filter((a) => a.status === "open")
      .filter((a) => (a.title || "").toLowerCase().includes(q));
  }, [studentAssignments, searchParameter]);

  const filteredTeacherAssignments = useMemo(() => {
    const q = (searchParameter || "").toLowerCase();
    return teacherAssignments.filter((a) => (a.title || "").toLowerCase().includes(q));
  }, [teacherAssignments, searchParameter]);

  if (studentLoading || teacherLoading) return <p>Loading assignments...</p>;

  const studentStatusOptions = ["pending", "submitted"];
  const teacherStatusOptions = ["open", "archived"];

  return (
    <div style={{ padding: "20px" }}>
      <Navbar searchParameter={searchParameter} setSearchParameter={setSearchParameter} />

      {user?.name && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "20px 0", maxWidth: "900px", marginLeft: "auto", marginRight: "auto" }}>
          <h2 style={{ color: "#2c3e50" }}>Welcome, {user.name}!</h2>
          {user.role === "student" && (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", backgroundColor: "#ce5d20ff", padding: "6px 12px", borderRadius: "12px", fontWeight: "bold", color: "#fff" }}>
              <span>🏅</span>
              <span>Badges Earned: 30</span>
            </div>
          )}
        </div>
      )}

      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Student View */}
        {user.role === "student" && (
          <div>
            <h2 style={{ textAlign: "center" }}>Your Assignments</h2>
            {!filteredStudentAssignments.length ? (
              <p style={{ textAlign: "center" }}>No open assignments found.</p>
            ) : (
              filteredStudentAssignments.map((a) => (
                <AssignmentCard
                  key={a.id}
                  assignment={{ ...a, localStatus: assignmentStatuses[a.id] }}
                  role="student"
                  onStatusChange={handleStatusChange}
                  updating={updating}
                  statusOptions={studentStatusOptions}
                />
              ))
            )}
          </div>
        )}

        {/* Teacher View */}
        {user.role === "teacher" && (
          <div>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "20px" }}>
              <button onClick={() => navigate("/add-assignment")} style={{ padding: "8px 16px", backgroundColor: "#3498db", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Add Assignment</button>
              <button onClick={() => navigate("/students-assignments")} style={{ padding: "8px 16px", backgroundColor: "#2ecc71", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>View Students</button>
            </div>

            <h2 style={{ textAlign: "center" }}>Assignments You Created</h2>
            {!filteredTeacherAssignments.length ? (
              <p style={{ textAlign: "center" }}>No assignments found.</p>
            ) : (
              filteredTeacherAssignments.map((a) => (
                <AssignmentCard
                  key={a.id}
                  assignment={{ ...a, localStatus: assignmentStatuses[a.id] }}
                  role="teacher"
                  onStatusChange={handleStatusChange}
                  updating={updating}
                  statusOptions={teacherStatusOptions}
                  onDueDateChange={handleDueDateChange}
                />
              ))
            )}
          </div>
        )}

        {/* Admin View */}
        {user.role === "admin" && (
          <div>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "20px" }}>
              <button onClick={() => setShowAddUserForm(prev => !prev)} style={{ padding: "8px 16px", backgroundColor: "#3498db", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Add New User</button>
              <button onClick={() => setShowAddStudentForm(prev => !prev)} style={{ padding: "8px 16px", backgroundColor: "#2ecc71", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Add New Student</button>
            </div>

            {/* Add User Form */}
            {showAddUserForm && (
              <div style={{ marginBottom: "20px", padding: "10px", border: "1px solid #ccc", borderRadius: "6px" }}>
                <input type="text" placeholder="First Name" value={newUser.first_name} onChange={e => setNewUser({ ...newUser, first_name: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Last Name" value={newUser.last_name} onChange={e => setNewUser({ ...newUser, last_name: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Username" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Email" value={newUser.email_address} onChange={e => setNewUser({ ...newUser, email_address: e.target.value })} style={{ marginRight: "8px" }} />
                <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })} style={{ marginRight: "8px" }}>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                  <option value="student">Student</option>
                </select>
                <input type="text" placeholder="Class Code" value={newUser.class_code} onChange={e => setNewUser({ ...newUser, class_code: e.target.value })} style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Image URL" value={newUser.image_url} onChange={e => setNewUser({ ...newUser, image_url: e.target.value })} style={{ marginRight: "8px" }} />
                <button onClick={handleCreateUser} style={{ padding: "6px 12px", backgroundColor: "#3498db", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Create User</button>
              </div>
            )}

            {/* Add Student Form */}
            {showAddStudentForm && (
              <div style={{ marginBottom: "20px", padding: "10px", border: "1px solid #ccc", borderRadius: "6px" }}>
                <input type="text" placeholder="First Name" value={newStudent.first_name} onChange={e => setNewStudent({ ...newStudent, first_name: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Last Name" value={newStudent.last_name} onChange={e => setNewStudent({ ...newStudent, last_name: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Student Code" value={newStudent.student_code} onChange={e => setNewStudent({ ...newStudent, student_code: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Class Code" value={newStudent.class_code} onChange={e => setNewStudent({ ...newStudent, class_code: e.target.value })} required style={{ marginRight: "8px" }} />
                <input type="text" placeholder="Image URL" value={newStudent.image_url} onChange={e => setNewStudent({ ...newStudent, image_url: e.target.value })} required style={{ marginRight: "8px" }} />
                <button onClick={handleCreateStudent} style={{ padding: "6px 12px", backgroundColor: "#2ecc71", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Create Student</button>
              </div>
            )}

            <h2 style={{ textAlign: "center" }}>All Users</h2>
            {!adminUsers.length ? (
              <p style={{ textAlign: "center" }}>No users found.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ border: "1px solid #ccc", padding: "8px" }}>Name</th>
                    <th style={{ border: "1px solid #ccc", padding: "8px" }}>Username</th>
                    <th style={{ border: "1px solid #ccc", padding: "8px" }}>Email</th>
                    <th style={{ border: "1px solid #ccc", padding: "8px" }}>Role</th>
                    <th style={{ border: "1px solid #ccc", padding: "8px" }}>Class Code</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((u) => (
                    <tr key={u.id}>
                      <td style={{ border: "1px solid #ccc", padding: "8px" }}>{u.name}</td>
                      <td style={{ border: "1px solid #ccc", padding: "8px" }}>{u.username}</td>
                      <td style={{ border: "1px solid #ccc", padding: "8px" }}>{u.email_address}</td>
                      <td style={{ border: "1px solid #ccc", padding: "8px" }}>{u.role}</td>
                      <td style={{ border: "1px solid #ccc", padding: "8px" }}>{u.class_code}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
