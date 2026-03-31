import React, { useEffect, useState } from "react";
import { getAdminMatches, getAdminStats, approveMatch, rejectMatch } from "../services/api";
import { toast } from "react-toastify";

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [matches, setMatches] = useState([]);

  const fetchData = async () => {
    try {
      const [statsRes, matchesRes] = await Promise.all([
        getAdminStats(),
        getAdminMatches(),
      ]);
      setStats(statsRes.data);
      setMatches(matchesRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (id) => {
    await approveMatch(id, "Approved by admin");
    toast.success("Match approved — contact info revealed to both parties");
    fetchData();
  };

  const handleReject = async (id) => {
    await rejectMatch(id, "Rejected by admin");
    toast.info("Match rejected");
    fetchData();
  };

  return (
    <div className="container">
      <div className="page-header"><h1>Admin Dashboard</h1></div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card"><h3>{stats.totalLost}</h3><p>Lost Items</p></div>
          <div className="stat-card"><h3>{stats.totalFound}</h3><p>Found Items</p></div>
          <div className="stat-card"><h3>{stats.totalMatches}</h3><p>Total Matches</p></div>
          <div className="stat-card"><h3>{stats.pendingMatches}</h3><p>Pending Review</p></div>
          <div className="stat-card"><h3>{stats.totalUsers}</h3><p>Users</p></div>
        </div>
      )}

      <h2 style={{ marginBottom: 16 }}>Match Reviews</h2>
      {matches.length === 0 ? (
        <p>No matches to review.</p>
      ) : (
        <table className="match-table">
          <thead>
            <tr>
              <th>Lost Item</th>
              <th>Lost By</th>
              <th>Found Item</th>
              <th>Found By</th>
              <th>Score</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((m) => (
              <tr key={m._id}>
                <td>{m.lostItem?.title}</td>
                <td>{m.lostItem?.user?.name}<br/><small>{m.lostItem?.user?.email}</small></td>
                <td>{m.foundItem?.title}</td>
                <td>{m.foundItem?.user?.name}<br/><small>{m.foundItem?.user?.email}</small></td>
                <td>{m.score}%</td>
                <td>
                  <span className={`badge ${m.status === "approved" ? "badge-found" : m.status === "rejected" ? "badge-lost" : ""}`}>
                    {m.status}
                  </span>
                </td>
                <td>
                  {m.status === "pending" && (
                    <>
                      <button onClick={() => handleApprove(m._id)} className="btn btn-success btn-sm" style={{ marginRight: 6 }}>
                        Approve
                      </button>
                      <button onClick={() => handleReject(m._id)} className="btn btn-danger btn-sm">
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminPanel;
