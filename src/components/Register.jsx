import { useState } from "react";
import axios from "axios";
import { API_BASE } from "../constants";

const RegisterUnion = () => {
  const [formData, setFormData] = useState({
    leader_name: "",
    union_name: "",
    email: "",
    phone: "",
    address: "",
    notes: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmitBoth = async (e) => {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    // Basic validation
    if (!formData.union_name || !formData.leader_name || !formData.email || !formData.phone) {
      setMessage("Please fill all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      // Submit to backend DB only (no third-party redirect)
      const resp = await axios.post(`${API_BASE}/union_register.php`, {
        leader_name: formData.leader_name,
        union_name: formData.union_name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        notes: formData.notes
      });

      if (!(resp.data && resp.data.status === "success")) {
        throw new Error(resp.data?.message || "Failed to save registration");
      }

      // Success UI: show message and scroll to top
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      // Optionally clear form
      setFormData({
        leader_name: "",
        union_name: "",
        email: "",
        phone: "",
        address: "",
        notes: "",
      });
    } catch (err) {
      setMessage(err.message || "Failed to submit registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 px-4">
      <div className="max-w-xl mx-auto bg-gray-900 shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-6 text-center">
          🚖 Taxi Union Registration
        </h2>

        {/* Success banner */}
        {success && (
          <div className="mb-4 rounded-lg border border-green-500/40 bg-green-500/10 p-4 text-green-200">
            <div className="font-semibold mb-1">Submission received ✅</div>
            <div className="text-sm">
              Your submission has been received. We will verify all details and reach out soon.
              For any queries, contact: <span className="underline">8126474905</span> or
              <span className="underline"> uttarakhandtechnology@gmail.com</span>.
            </div>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmitBoth}>

          <input
            type="text"
            name="union_name"
            required
            placeholder="Taxi Union Name"
            value={formData.union_name}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="text"
            name="leader_name"
            required
            placeholder="Union Leader's Full Name"
            value={formData.leader_name}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="email"
            name="email"
            required
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="tel"
            name="phone"
            required
            placeholder="Contact Number"
            value={formData.phone}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="text"
            name="address"
            required
            placeholder="Full Address"
            value={formData.address}
            onChange={handleChange}
            className={inputClass}
          />
          <textarea
            name="notes"
            placeholder="Notes (e.g., City / Location or additional info)"
            value={formData.notes}
            onChange={handleChange}
            className={inputClass}
            rows="3"
          ></textarea>

          {message && (
            <div className="text-sm text-center text-red-400">{message}</div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-2 rounded font-semibold transition duration-300"
          >
            {submitting ? "Submitting..." : "🚀 Submit Registration"}
          </button>
        </form>
      </div>
    </div>
  );
};

const inputClass =
  "w-full p-3 rounded bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500";

export default RegisterUnion;