import React, { useEffect, useState } from "react";
import { getMyMatches, requestClaim } from "../services/api";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

const MyMatches = () => {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = () => {
    getMyMatches().then((res) => setMatches(res.data)).catch(console.error);
  };

  const handleClaim = async (matchId) => {
    try {
      await requestClaim(matchId);
      toast.success("Claim requested! Awaiting admin approval.");
      fetchMatches(); // refresh
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to claim");
    }
  };

  const placeholder = "https://via.placeholder.com/300?text=No+Image";

  return (
    <motion.div 
      className="container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="page-header" style={{ padding: "40px 0 20px" }}>
        <h1>My Matches</h1>
        <p>Review potential matches for your items and request claims.</p>
      </div>

      {matches.length === 0 ? (
        <p style={{ textAlign: "center", marginTop: "40px" }}>No matches found yet. Post an item and we'll try to find matches!</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "30px", marginTop: "20px" }}>
          <AnimatePresence>
            {matches.map((m, idx) => (
              <motion.div 
                key={m._id} 
                className="neu-box" 
                style={{ padding: "20px" }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", borderBottom: "1px solid rgba(0,0,0,0.05)", paddingBottom: "10px" }}>
                  <h3 style={{ margin: 0, color: "var(--accent)" }}>{m.score}% Match</h3>
                  <span className={`badge ${m.status === 'approved' ? 'badge-found' : 'badge-lost'}`}>
                    {m.status.toUpperCase().replace("_", " ")}
                  </span>
                </div>
                
                <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "stretch" }}>
                  {/* Lost Item Side */}
                  <div style={{ flex: "1 1 300px", display: "flex" }}>
                    <div style={{ width: "120px", height: "120px", flexShrink: 0, borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                      <img 
                        src={m.lostItem?.image ? (m.lostItem.image.startsWith("http") ? m.lostItem.image : `http://localhost:5000${m.lostItem.image}`) : placeholder} 
                        alt="Lost Item" 
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ paddingLeft: "15px", flex: 1 }}>
                      <span className="badge badge-lost" style={{ fontSize: "0.65rem", padding: "4px 8px" }}>LOST</span>
                      <h4 style={{ margin: "5px 0" }}>{m.lostItem?.title || "Deleted Item"}</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: "5px 0" }}>📍 {m.lostItem?.location}</p>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>📅 {m.lostItem?.date ? new Date(m.lostItem.date).toLocaleDateString() : ""}</p>
                    </div>
                  </div>

                  {/* Divider / Icon */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px" }}>
                    <div style={{ fontSize: "2rem", opacity: 0.3 }}>🔗</div>
                  </div>

                  {/* Found Item Side */}
                  <div style={{ flex: "1 1 300px", display: "flex" }}>
                    <div style={{ width: "120px", height: "120px", flexShrink: 0, borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                      <img 
                        src={m.foundItem?.image ? (m.foundItem.image.startsWith("http") ? m.foundItem.image : `http://localhost:5000${m.foundItem.image}`) : placeholder} 
                        alt="Found Item" 
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ paddingLeft: "15px", flex: 1 }}>
                      <span className="badge badge-found" style={{ fontSize: "0.65rem", padding: "4px 8px" }}>FOUND</span>
                      <h4 style={{ margin: "5px 0" }}>{m.foundItem?.title || "Deleted Item"}</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: "5px 0" }}>📍 {m.foundItem?.location}</p>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>📅 {m.foundItem?.date ? new Date(m.foundItem.date).toLocaleDateString() : ""}</p>
                    </div>
                  </div>
                </div>

                {/* Actions / Contact Info */}
                <div style={{ marginTop: "20px", paddingTop: "15px", borderTop: "1px solid rgba(0,0,0,0.05)", textAlign: "right" }}>
                  {m.status === "pending" && (
                    <button className="neu-btn primary" onClick={() => handleClaim(m._id)}>
                      Request Claim
                    </button>
                  )}
                  {m.status === "claim_requested" && (
                    <p style={{ color: "var(--text-secondary)", fontStyle: "italic", margin: 0 }}>Waiting for admin review...</p>
                  )}
                  {m.status === "approved" && (
                    <div style={{ textAlign: "left", background: "rgba(104, 211, 145, 0.1)", padding: "15px", borderRadius: "8px" }}>
                      <h4 style={{ color: "var(--success)", margin: "0 0 10px 0" }}>Match Approved! Contact Info Revealed:</h4>
                      <p style={{ margin: "0 0 5px 0" }}><strong>Finder Name:</strong> {m.foundItem?.user?.name || "Unknown"}</p>
                      {m.foundItem?.user?.email && (
                        <p style={{ margin: "0 0 5px 0" }}>
                          <strong>Email:</strong> <a href={`mailto:${m.foundItem.user.email}`}>{m.foundItem.user.email}</a>
                        </p>
                      )}
                      {m.foundItem?.user?.phone && (
                        <p style={{ margin: 0 }}>
                          <strong>Phone:</strong> <a href={`tel:${m.foundItem.user.phone}`}>{m.foundItem.user.phone}</a>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};

export default MyMatches;
