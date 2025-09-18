import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../constants";

const allowedEmails = new Set([
  "purolataxi@luharide.in",
  "techmcu@luharide.in",
  "uttarakhandtechnology@gmail.com",
]);

const DeveloperLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Use the backend API for authentication
      const response = await fetch(`${API_BASE}/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.status === "success") {
        // Save email in localStorage
        localStorage.setItem("userEmail", email);
        
        // Redirect to developer zone
        navigate("/dev/union-registrations");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isAllowed = email && allowedEmails.has(email);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white px-4">
      <div className="bg-gray-800 p-8 rounded-xl shadow-md w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold mb-2">Developer Zone</h1>
          <p className="text-gray-400">Admin access required</p>
        </div>

        {/* Show error if exists */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded-lg">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Admin Email"
              className="w-full px-4 py-3 rounded-xl text-black bg-white border border-gray-300 focus:border-blue-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl text-black bg-white border border-gray-300 focus:border-blue-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
          >
            {loading ? "Logging in..." : "Login to Developer Zone"}
          </button>
        </form>

        {/* Developer Zone Button - Outside the form */}
        <div className="mt-6 text-center">
          <Link
            to="/dev/union-registrations"
            className="inline-block bg-purple-700 hover:bg-purple-600 px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            🚀 Access Developer Zone
          </Link>
        </div>

        {/* Back to main login */}
        <div className="mt-4 text-center">
          <Link
            to="/contactpage"
            className="text-gray-400 hover:text-white text-sm underline"
          >
            ← Back to Main Login
          </Link>
        </div>

        {/* Admin info */}
        {isAllowed && (
          <div className="mt-4 p-3 bg-green-900/30 border border-green-500 rounded-lg">
            <p className="text-green-300 text-sm">
              ✅ Admin access confirmed for: {email}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeveloperLogin;
