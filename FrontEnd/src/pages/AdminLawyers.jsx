import React, { useEffect, useState } from "react";
import api from "../utils/api";

export default function AdminLawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [status, setStatus] = useState({});

  const fetchLawyers = () => {
    setLoading(true);
    api.get("/users/lawyers?all=true")
      .then(res => {
        setLawyers(res.data.lawyers || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Could not load lawyers");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLawyers();
  }, []);

  const handleVerify = async (lawyerId) => {
    setStatus(s => ({ ...s, [lawyerId]: "verifying" }));
    try {
      await api.patch(`/users/${lawyerId}/verify`, { adminPassword });
      setStatus(s => ({ ...s, [lawyerId]: "success" }));
      fetchLawyers();
    } catch (err) {
      setStatus(s => ({ ...s, [lawyerId]: err.response?.data?.message || "Failed" }));
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Admin: Lawyer Verification</h1>
      <div className="mb-6">
        <input
          type="password"
          value={adminPassword}
          onChange={e => setAdminPassword(e.target.value)}
          placeholder="Enter admin password"
          className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 w-full max-w-xs"
        />
      </div>
      {loading && <div className="mb-4 text-gray-400">Loading...</div>}
      {error && <div className="mb-4 text-red-400">{error}</div>}
      <div className="space-y-4">
        {lawyers.length === 0 && !loading && (
          <div className="text-gray-400">No lawyers found.</div>
        )}
        {lawyers.map(lawyer => (
          <div key={lawyer._id} className="bg-gray-900 rounded-xl p-6 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold mb-1">{lawyer.name}</div>
              <div className="text-gray-400 mb-1">Email: {lawyer.email}</div>
              <div className="text-gray-400 mb-1">Verified: <span className={lawyer.verified ? "text-green-400" : "text-yellow-400"}>{lawyer.verified ? "Yes" : "No"}</span></div>
              <div className="text-gray-400 mb-1">Location: {lawyer.location}</div>
              <div className="text-gray-400 mb-1">Language: {lawyer.language}</div>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2 items-center">
              {!lawyer.verified && (
                <button
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50"
                  onClick={() => handleVerify(lawyer._id)}
                  disabled={status[lawyer._id] === "verifying" || !adminPassword}
                >
                  {status[lawyer._id] === "verifying" ? "Verifying..." : "Verify"}
                </button>
              )}
              {status[lawyer._id] && status[lawyer._id] !== "verifying" && (
                <span className={status[lawyer._id] === "success" ? "text-green-400" : "text-red-400"}>{status[lawyer._id]}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}




