import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../features/users/userDetailsSlice";
import { useNavigate } from "react-router-dom";
import logo from "../assets/EduSpark.png";


export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      localStorage.setItem("token", data.token);

      const userRes = await fetch("/api/user/me", {
        headers: { Authorization: data.token },
      });

      const userData = await userRes.json();
      dispatch(setUser(userData));

      navigate("/assignments");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <img src={logo} alt="EduSpark Logo" className="profile-logo" />

        <h2 className="profile-title">
          Welcome to <span>EduSpark</span>!
        </h2>

        <form onSubmit={handleLogin}>
          <div className="profile-field">
            <label>Username</label>
            <input
              className="profile-input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="profile-field">
            <label>Password</label>
            <input
              className="profile-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="profile-error">{error}</p>}

          <button type="submit" className="profile-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
