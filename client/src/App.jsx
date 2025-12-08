import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import "./index.css"

/** Components **/
import Profile from "./components/Profile";
import AssignmentList from "./components/AssignmentList";
import AddAssignment from "./components/AddAssignments";
import StudentsAssignments from "./components/StudentAssignments";

/** Redux selector **/
import { selectIsLoggedIn } from "./features/users/userDetailsSlice";

function App() {
  const isLoggedIn = useSelector(selectIsLoggedIn);

  return (
    <Routes>
      <Route path="/" element={isLoggedIn ? <Navigate to="/assignments" /> : <Profile />} />
      <Route path="/assignments" element={isLoggedIn ? <AssignmentList /> : <Navigate to="/" />} />
      <Route path="*" element={<Navigate to="/" />} />
      <Route path="/add-assignment" element={<AddAssignment />} />
      <Route path="/students-assignments" element={<StudentsAssignments />} />
    </Routes>
  );
}

export default App;
