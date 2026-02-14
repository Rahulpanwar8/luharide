import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../constants";

const Hero = () => {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [rides, setRides] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // IMPORTANT: We still need the email to know who is logged in
  // It will be used for fetching and deleting rides, but not for creating new ones.
  const email = localStorage.getItem("userEmail");

  useEffect(() => {
    if (!email) {
      setError("Please log in to access this page.");
      navigate("/contactpage");
      return;
    }
    // Load cached rides instantly for better UX when revisiting
    try {
      const cached = localStorage.getItem(`myRides:${email}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setRides(parsed);
        }
      }
    } catch {}
    // Always refresh in background
    fetchRides();
  }, [navigate, email]);

  const fetchRides = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/get_rides.php`, {
        params: { email }, // email is still needed here to get the correct user's rides
      });
      if (response.data.status === "success") {
        const list = response.data.rides || [];
        setRides(list);
        setSelectedIds([]);
        setError("");
        try {
          localStorage.setItem(`myRides:${email}`, JSON.stringify(list));
        } catch {}
      } else {
        if (response.data.message && !response.data.message.includes("success")) {
          setError(response.data.message);
        }
      }
    } catch (error) {
      console.error("Fetch rides error:", error.message, error.response);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === rides.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rides.map((r) => r.id));
    }
  };

  const handleDeleteOne = async (id) => {
    if (!confirm("Delete this ride?")) return;
    setLoading(true);
    try {
      // email is still needed here for backend authorization (to confirm you own the ride)
      const resp = await axios.post(`${API_BASE}/delete_ride.php`, { id, email });
      if (resp.data && resp.data.status === "success") {
        setRides((prev) => {
          const next = prev.filter((r) => r.id !== id);
          try { localStorage.setItem(`myRides:${email}`, JSON.stringify(next)); } catch {}
          return next;
        });
        setSelectedIds((prev) => prev.filter((rid) => rid !== id));
        setTimeout(() => fetchRides(), 100);
      } else {
        setError(resp.data?.message || "Failed to delete ride.");
      }
    } catch (err) {
      setError("Failed to delete ride. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Delete ${selectedIds.length} selected ride(s)?`)) return;
    setLoading(true);
    try {
      // email is still needed here for backend authorization
      for (const id of selectedIds) {
        try {
          await axios.post(`${API_BASE}/delete_ride.php`, { id, email });
        } catch (e) {
          // Log or handle single delete failure, but continue
          console.error(`Failed to delete ride with id: ${id}`, e);
        }
      }

      setRides((prev) => {
        const setSel = new Set(selectedIds);
        const next = prev.filter((r) => !setSel.has(r.id));
        try { localStorage.setItem(`myRides:${email}`, JSON.stringify(next)); } catch {}
        return next;
      });
      setSelectedIds([]);
      setTimeout(() => fetchRides(), 100);
    } catch (err) {
      setError("Failed to delete selected rides. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validation including email (required by backend and DB schema)
    if (!email) {
      setError("Session expired. Please log in again.");
      navigate("/contactpage");
      return;
    }
    if (!name || !contact || !from || !to || !date || !time || !vehicle) {
      setError("Please fill all required fields!");
      return;
    }

    setLoading(true);
    setError(""); // Clear previous errors on new submission
    try {
      const response = await axios.post(`${API_BASE}/submit_ride.php`, {
        name,
        email,
        from_place: from,
        to_place: to,
        ride_date: date,
        ride_time: time,
        contact_number: contact,
        whatsapp_number: whatsapp,
        vehicle_number: vehicle,
      });

      if (response.data && response.data.status === "success") {
        if (response.data.message) {
          alert(response.data.message);
        }

        const optimisticRide = {
          id: response.data.id,
          name,
          contact_number: contact,
          whatsapp_number: whatsapp,
          vehicle_number: vehicle,
          from_place: from,
          to_place: to,
          ride_date: date,
          ride_time: time,
          email,
        };

        setRides((prev) => {
          const next = [optimisticRide, ...prev];
          try {
            localStorage.setItem(`myRides:${email}`, JSON.stringify(next));
          } catch {}
          return next;
        });

        // Clear the form fields
        setName("");
        setContact("");
        setWhatsapp("");
        setVehicle("");
        setFrom("");
        setTo("");
        setDate("");
        setTime("");

        // Refresh from server in the background to ensure data is in sync
        setTimeout(() => fetchRides(), 200);
      } else {
        setError(response.data.message || "Failed to submit ride.");
      }
    } catch (error) {
      const serverMsg = error?.response?.data?.message || error.message;
      setError(serverMsg || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 font-semibold";

  return (
    // The JSX for the form remains the same, no changes needed here.
    <div className="min-h-screen w-full bg-neutral-950 text-white">
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-center text-3xl sm:text-4xl font-extrabold mb-6 bg-gradient-to-r from-cyan-400 to-fuchsia-500 bg-clip-text text-transparent">
          Create Your Ride
      </h2>

        {error && (
          <div className="w-full mb-6 bg-red-900/20 border border-red-500/30 rounded-xl p-4">
            <p className="text-red-300 text-sm text-center">{error}</p>
          </div>
        )}

        <div className="w-full space-y-4 bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">Driver Name *</label>
            <input
              type="text"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">Contact Number *</label>
            <input
              type="tel"
              placeholder="9876543210"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">WhatsApp (Optional)</label>
            <input
              type="tel"
              placeholder="9876543210"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">Vehicle Number *</label>
            <input
              type="text"
              placeholder="UK07AB1234"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">From *</label>
            <input
              type="text"
              placeholder="e.g., Dehradun ISBT"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="relative flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">To *</label>
            <input
              type="text"
              placeholder="e.g., Delhi Airport"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className={inputClass}
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm font-semibold text-white/80">Time *</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full inline-flex items-center justify-center bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white py-3 rounded-xl font-semibold transition duration-200 disabled:opacity-60"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Submitting...
            </span>
          ) : (
            "🚀 Submit Ride"
          )}
        </button>
      </div>

        <div className="mt-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-white mb-3 sm:mb-0">
            Your Rides ({rides.length})
          </h3>
          {rides.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={handleSelectAll}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition"
              >
                {selectedIds.length === rides.length ? "Unselect All" : "Select All"}
              </button>
              <button
                onClick={handleDeleteSelected}
                disabled={loading || selectedIds.length === 0}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium text-white transition ${
                  loading || selectedIds.length === 0 
                    ? "bg-gray-600 opacity-50 cursor-not-allowed" 
                    : "bg-red-600 hover:bg-red-500"
                }`}
              >
                🗑️ Delete ({selectedIds.length})
              </button>
            </div>
          )}
        </div>

        {loading && rides.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin"></div>
              <span className="text-gray-400 text-sm">Loading rides...</span>
            </div>
          </div>
        ) : rides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rides.map((ride) => (
              <div 
                key={ride.id} 
                className={`bg-gradient-to-br from-neutral-900 to-neutral-800 border border-white/10 p-4 rounded-xl shadow-lg hover:shadow-cyan-500/10 transition-all duration-200 ${
                  selectedIds.includes(ride.id) 
                    ? "border-cyan-400 bg-cyan-500/10" 
                    : "hover:border-white/20"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(ride.id)}
                      onChange={() => handleToggleSelect(ride.id)}
                      className="w-4 h-4 rounded border-2 border-gray-400 text-cyan-500 focus:ring-cyan-400 focus:ring-1"
                    />
                    <div>
                      <h4 className="font-bold text-white text-lg">{ride.name}</h4>
                      <p className="text-gray-400 text-sm">Driver</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteOne(ride.id)}
                    className="p-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 transition"
                  >
                    🗑️
                  </button>
                </div>

                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">📍 From:</span>
                      <span className="text-white font-medium">{ride.from_place}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">📍 To:</span>
                      <span className="text-white font-medium">{ride.to_place}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">📅 Date:</span>
                      <span className="text-white font-medium">{ride.ride_date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">⏰ Time:</span>
                      <span className="text-white font-medium">{ride.ride_time}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">🚗 Vehicle:</span>
                      <span className="text-white font-medium">{ride.vehicle_number}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">📞 Contact:</span>
                      <span className="text-white font-medium">{ride.contact_number}</span>
                    </div>
                  </div>
                  {ride.whatsapp_number && (
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">📱 WhatsApp:</span>
                      <span className="text-white font-medium">{ride.whatsapp_number}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🚗</div>
            <h3 className="text-lg font-semibold text-gray-300 mb-1">No rides yet</h3>
            <p className="text-gray-400 text-sm">Create your first ride to get started!</p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default Hero;