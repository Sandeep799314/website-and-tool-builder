// src/pages/AuthPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup, currentUser } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (currentUser) {
      navigate("/");
    }
  }, [currentUser, navigate]);

  if (currentUser) return null;

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) return setError("Please fill in all fields.");
    if (mode === "signup" && password !== confirm)
      return setError("Passwords do not match.");
    if (password.length < 6)
      return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      if (mode === "login") await login(email, password);
      else await signup(email, password);
      navigate("/");
    } catch (e) {
      const msg =
        e.code === "auth/user-not-found" || e.code === "auth/wrong-password"
          ? "Invalid email or password."
          : e.code === "auth/email-already-in-use"
          ? "Email already in use. Please log in."
          : e.message;
      setError(msg);
    }
    setLoading(false);
  };

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white";

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "linear-gradient(135deg, #1a2540 0%, #E8960C 100%)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Logo */}
        <div className="text-center mb-6">
          <span
            className="text-3xl font-black tracking-tight"
            style={{ color: "#E8960C", fontFamily: "Georgia, serif" }}
          >
            travsplatform
          </span>
          <p className="text-gray-500 text-sm mt-1">Travel Agent Portal</p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-lg overflow-hidden border border-gray-200 mb-6">
          {["login", "signup"].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(""); }}
              className="flex-1 py-2.5 text-sm font-semibold capitalize transition-colors"
              style={{
                background: mode === m ? "#E8960C" : "#fff",
                color: mode === m ? "#fff" : "#6b7280",
              }}
            >
              {m === "login" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Form */}
        <div className="flex flex-col gap-3">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          {mode === "signup" && (
            <input
              type="password"
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          )}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 rounded-lg text-white font-bold text-sm mt-2 transition-all disabled:opacity-60"
            style={{ background: "#E8960C" }}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In to Dashboard"
              : "Create Agent Account"}
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
            className="font-semibold"
            style={{ color: "#E8960C" }}
          >
            {mode === "login" ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}
