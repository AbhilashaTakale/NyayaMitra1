import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";

export default function Lawyers() {
  const [loadingId, setLoadingId] = useState(null);
  const [feedback, setFeedback] = useState({});
  const [lawyers, setLawyers] = useState([]);
  const [search, setSearch] = useState("");
  const [connections, setConnections] = useState([]);
  const user = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/users/lawyers").then(res => {
      setLawyers(res.data.lawyers || []);
    }).catch(() => {
      setLawyers([]);
    });
    // Fetch my connections to determine connect button state
    if (user) {
      api.get("/connections/mine").then(res => {
        setConnections(res.data.connections || []);
      }).catch(() => {
        setConnections([]);
      });
    }
  }, []);

  const handleConnect = async (lawyer) => {
    setLoadingId(lawyer._id);
    setFeedback((f) => ({ ...f, [lawyer._id]: null }));
    try {
      console.log("Sending connection request to lawyer:", lawyer._id);
      const response = await api.post("/connections/request", { lawyerId: lawyer._id });
      console.log("Connection request response:", response.data);
      setFeedback((f) => ({ ...f, [lawyer._id]: "Request sent! Go to Connections to chat once accepted." }));
      // Refresh connections
      const res = await api.get("/connections/mine");
      setConnections(res.data.connections || []);
    } catch (err) {
      console.error("Error sending connection request:", err);
      setFeedback((f) => ({ ...f, [lawyer._id]: err.response?.data?.message || "Could not send request" }));
    } finally {
      setLoadingId(null);
    }
  };

  // Find connection status for a lawyer
  const getConnectionStatus = (lawyerId) => {
    if (!user) return null;
    const conn = connections.find(c => String(c.lawyer?._id || c.lawyer) === String(lawyerId) && String(c.user?._id || c.user) === String(user.id));
    if (!conn) return null;
    if (conn.status === "requested") return "Requested";
    if (conn.status === "accepted") return "Connected";
    if (conn.status === "closed") return "Closed";
    if (conn.status === "rejected") return null; // allow new request if rejected
    return conn.status;
  };

  // Filter lawyers by name, location, or language
  const filteredLawyers = lawyers.filter(lawyer => {
    const q = search.toLowerCase();
    return (
      lawyer.name?.toLowerCase().includes(q) ||
      lawyer.location?.toLowerCase().includes(q) ||
      (lawyer.language && lawyer.language.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-8">
      <h1 className="text-4xl font-bold mb-8">Our Lawyers</h1>
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by name, location, or language"
        className="mb-8 px-4 py-2 rounded-lg bg-gray-800 text-white w-full max-w-md border border-gray-700"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl">
        {filteredLawyers.map(lawyer => {
          const status = getConnectionStatus(lawyer._id);
          return (
            <div key={lawyer._id} className="bg-gray-900 rounded-xl p-6 shadow-lg flex flex-col">
              <h2 className="text-2xl font-semibold mb-2">{lawyer.name}</h2>
              <p className="text-indigo-400 font-medium mb-1">{lawyer.role}</p>
              <p className="text-yellow-400 mb-1">⭐ {lawyer.rating}</p>
              <p className="mb-1"><span className="font-semibold">Location:</span> {lawyer.location}</p>
              <p className="mb-1"><span className="font-semibold">Languages:</span> {lawyer.language}</p>
              <button
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50"
                onClick={() => handleConnect(lawyer)}
                disabled={loadingId === lawyer._id || !!status}
              >
                {loadingId === lawyer._id ? "Connecting..." : status ? status : "Connect"}
              </button>
              {feedback[lawyer._id] && (
                <div className="mt-2 text-sm text-green-400">{feedback[lawyer._id]}</div>
              )}
            </div>
          );
        })}
        {filteredLawyers.length === 0 && (
          <div className="col-span-full text-gray-400 text-center">No lawyers found matching your search.</div>
        )}
      </div>
    </div>
  );
}
