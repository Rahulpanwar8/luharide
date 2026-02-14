import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../constants";
import Hero from "./Hero"; // ✅ Import Hero component

const NewPage = () => {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const email = typeof window !== "undefined" ? localStorage.getItem("userEmail") : null;

  // Admin bypass - allow admin emails to access ride creation directly
  const adminEmails = new Set([
    "purolataxi@luharide.in",
    "techmcu@luharide.in", 
    "uttarakhandtechnology@gmail.com",
  ]);

  useEffect(() => {
    const check = async () => {
      if (!email) {
        setError("Please log in to continue.");
        setLoading(false);
        return;
      }

      // Admin bypass - skip union check for admin emails
      if (adminEmails.has(email)) {
        setAllowed(true);
        setError("");
        setLoading(false);
        return;
      }

      try {
        const resp = await axios.get(`${API_BASE}/get_union_status.php`, { params: { email } });
        const st = resp.data?.union_status;
        if (st === "accepted") {
          setAllowed(true);
          setError("");
        } else if (st === "declined") {
          setError("Your union registration was declined. Ride creation is disabled.");
        } else {
          setError("Your union registration is pending. Please wait for approval.");
        }
      } catch (e) {
        setError("Unable to verify union status. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    check();
  }, [email]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-4">
      <div className="bg-neutral-900 p-8 rounded-xl shadow-md w-full max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center text-white">Welcome 🎉</h1>
        {loading ? (
          <p className="text-neutral-300 text-center mb-6">Checking permission...</p>
        ) : allowed ? (
          <>
            <p className="text-neutral-300 text-center mb-6">Fill your ride details below to proceed.</p>
            <Hero />
          </>
        ) : (
          <div className="text-center text-amber-300 font-medium">{error}</div>
        )}
      </div>
    </div>
  );
};

export default NewPage;
