import React, { useEffect, useState } from "react";
import api from "../utils/api";

export default function Clients() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionStatus, setActionStatus] = useState({});

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = () => {
    setLoading(true);
    api.get("/connections/mine")
      .then(res => {
        console.log("All connections:", res.data.connections);
        setConnections(res.data.connections || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Could not load clients");
        setLoading(false);
      });
  };

  // Only show connections where the logged-in user is the lawyer
  const lawyerId = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "null")?.id : null;
  console.log("Current lawyer ID:", lawyerId);
  const myClients = connections.filter(c => {
    // c.lawyer can be an object with _id or a string
    if (!c.lawyer) return false;
    if (typeof c.lawyer === "string") return String(c.lawyer) === String(lawyerId);
    if (typeof c.lawyer === "object" && c.lawyer._id) return String(c.lawyer._id) === String(lawyerId);
    return false;
  });
  console.log("Filtered clients for this lawyer:", myClients);

  const handleStatus = async (id, status) => {
    setActionStatus(s => ({ ...s, [id]: "pending" }));
    try {
      await api.patch(`/connections/${id}/status`, { status });
      setActionStatus(s => ({ ...s, [id]: "success" }));
      fetchConnections();
    } catch (err) {
      setActionStatus(s => ({ ...s, [id]: err.response?.data?.message || "Failed" }));
    }
  };

  const statusColor = (status) => {
    if (status === "accepted") return "text-green-400";
    if (status === "rejected") return "text-red-400";
    if (status === "requested") return "text-yellow-400";
    return "text-gray-400";
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Manage Client Requests</h1>
      {loading && <div className="mb-4 text-gray-400">Loading...</div>}
      {error && <div className="mb-4 text-red-400">{error}</div>}
      <div className="space-y-4">
        {myClients.length === 0 && !loading && (
          <div className="text-gray-400">No client requests found. You will see pending requests here once users request to connect with you.</div>
        )}
        {myClients.map((c) => (
          <div key={c._id} className="bg-gray-900 rounded-xl p-6 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold mb-1">{c.user?.name || "Unknown User"}</div>
              <div className="text-gray-400 mb-1">Email: {c.user?.email || "Unknown"}</div>
              <div className="mb-1">Status: <span className={`font-bold ${statusColor(c.status)}`}>{c.status.charAt(0).toUpperCase() + c.status.slice(1)}</span></div>
              <div className="text-gray-400">Requested: {c.createdAt ? new Date(c.createdAt).toLocaleString() : "Unknown"}</div>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2 items-center">
              {c.status === "requested" && (
                <>
                  <button
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50"
                    onClick={() => handleStatus(c._id, "accepted")}
                    disabled={actionStatus[c._id] === "pending"}
                  >
                    Accept
                  </button>
                  <button
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50"
                    onClick={() => handleStatus(c._id, "rejected")}
                    disabled={actionStatus[c._id] === "pending"}
                  >
                    Reject
                  </button>
                </>
              )}
              {actionStatus[c._id] && actionStatus[c._id] !== "pending" && (
                <span className={actionStatus[c._id] === "success" ? "text-green-400" : "text-red-400"}>{actionStatus[c._id]}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
