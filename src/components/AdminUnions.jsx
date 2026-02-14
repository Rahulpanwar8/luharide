// AdminUnions.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../constants";

const allowedEmails = new Set([
  "purolataxi@luharide.in",
  "techmcu@luharide.in",
  "uttarakhandtechnology@gmail.com",
]);

const StatusBadge = ({ status }) => {
  const color = status === "accepted" ? "bg-green-700" : status === "declined" ? "bg-red-700" : "bg-yellow-700";
  return <span className={`px-2 py-0.5 text-xs rounded ${color}`}>{status}</span>;
};

const AdminUnions = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  const email = typeof window !== "undefined" ? localStorage.getItem("userEmail") : null;

  useEffect(() => {
    if (!email || !allowedEmails.has(email)) {
      setError("Unauthorized. Admin access only.");
      return;
    }
    fetchList();
  }, [email, filter]);

  const fetchList = async () => {
    setLoading(true);
    setError(""); // Clear previous errors
    try {
      // ✅ FIXED: Calling the correct backend file 'union_list.php'
      const resp = await axios.get(`${API_BASE}/union_list.php`, {
        params: {
          ...(filter ? { status: filter } : {}),
          admin_email: email, // Pass email as a param for auth
        },
        headers: { 'X-Admin-Email': email }, // Also pass as a header for auth
      });
      
      console.log("API Response:", resp.data);
      
      if (resp.data && resp.data.status === "success") {
        setList(resp.data.registrations || []);
      } else {
        setError(resp.data?.message || "Failed to load registrations");
      }
    } catch (e) {
      console.error("Error fetching union list:", e);
      const msg = e?.response?.data?.message || e?.message || "Network error while loading.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const resp = await axios.post(`${API_BASE}/union_update_status.php`, 
        { id, status }, // Send data in the request body
        {
          headers: { 'X-Admin-Email': email },
        }
      );
      if (resp.data && resp.data.status === "success") {
        setList((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      } else {
        // Optionally show an error if the update fails
        alert(resp.data?.message || "Failed to update status.");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      alert("An error occurred while updating the status.");
    }
  };

  if (!email || !allowedEmails.has(email)) {
    return (
      <div className="min-h-screen bg-black text-white pt-24 px-4">
        <div className="max-w-3xl mx-auto bg-gray-900 p-6 rounded-xl">
          <p className="text-red-400">Access denied.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 px-4">
      <div className="max-w-5xl mx-auto bg-gray-900 p-6 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Union Registrations</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="bg-gray-800 p-2 rounded">
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="declined">Declined</option>
          </select>
        </div>
        
        {error && (<div className="mb-4 p-3 bg-red-900/50 border border-red-700 text-red-300 text-sm rounded-lg">{error}</div>)}
        
        {loading ? (
          <div className="text-center py-4">Loading...</div>
        ) : list.length === 0 && !error ? (
          <div className="text-center text-gray-400 py-4">No registrations found for the selected filter.</div>
        ) : (
          <div className="space-y-3">
            {list.map((r) => (
              <div key={r.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex-grow">
                    <div className="font-semibold">{r.union_name}</div>
                    <div className="text-sm text-gray-300">Leader: {r.leader_name}</div>
                    <div className="text-sm text-gray-300">Email: {r.email} • Phone: {r.phone}</div>
                    {r.address && <div className="text-sm text-gray-400">Address: {r.address}</div>}
                    {r.notes && <div className="text-xs text-gray-500 mt-1">Notes: {r.notes}</div>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <StatusBadge status={r.status} />
                    <button onClick={() => updateStatus(r.id, "accepted")} className="px-3 py-1 text-sm rounded bg-green-700 hover:bg-green-600 transition-colors">Accept</button>
                    <button onClick={() => updateStatus(r.id, "declined")} className="px-3 py-1 text-sm rounded bg-red-700 hover:bg-red-600 transition-colors">Decline</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUnions;