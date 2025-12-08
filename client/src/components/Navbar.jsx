import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearUser } from "../features/users/userDetailsSlice";
import { useNavigate } from "react-router-dom";
import logo from "../assets/EduSpark.png";

const selectUser = (state) => state.userDetails;

export default function Navbar({ searchParameter, setSearchParameter }) {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(clearUser());
    navigate("/");
  };

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 30px",
        background: "linear-gradient(90deg, #4c7df0, #70a1ff)", 
        marginBottom: "25px",
        borderRadius: "12px",
        height: "100px", 
      }}
    >
     
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src={logo}
          alt="EduSpark Logo"
          style={{
            height: "125px", 
            objectFit: "contain",
          }}
        />
      </div>

      <div style={{ flex: 0.5, margin: "0 20px" }}> 
        <input
          type="text"
          placeholder="Search assignments..."
          value={searchParameter}
          onChange={(e) => setSearchParameter(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "10px",
            border: "1px solid #ccc",
            fontSize: "15px",
          }}
        />
      </div>

      <button
        onClick={handleLogout}
        style={{
          background: "#ff4d4d",
          color: "white",
          border: "none",
          padding: "8px 14px",  
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "14px",  
        }}
      >
        Logout
      </button>
    </nav>
  );
}
