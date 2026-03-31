import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getItemById, deleteItem } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const ItemDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);

  useEffect(() => {
    getItemById(id).then((res) => setItem(res.data)).catch(() => toast.error("Item not found"));
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm("Delete this item?")) {
      await deleteItem(id);
      toast.success("Item deleted");
      navigate("/items");
    }
  };

  if (!item) return <div className="container"><p>Loading...</p></div>;

  const isOwner = user && (user._id === item.user?._id || user._id === item.user);

  return (
    <div className="container" style={{ maxWidth: 700, margin: "40px auto" }}>
      <div className="card">
        <img 
          src={item.image ? (item.image.startsWith("http") ? item.image : `http://localhost:5000${item.image}`) : "/placeholder.png"} 
          alt={item.title} 
          style={{ width: "100%", maxHeight: "400px", objectFit: "cover", borderTopLeftRadius: "var(--radius)", borderTopRightRadius: "var(--radius)" }} 
        />
        <div className="card-body">
          <span className={`badge ${item.type === "lost" ? "badge-lost" : "badge-found"}`}>
            {item.type}
          </span>
          <h2 style={{ margin: "12px 0" }}>{item.title}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{item.description}</p>
          <div className="card-meta" style={{ marginTop: 16 }}>
            <span>📍 {item.location}</span>
            <span>📅 {new Date(item.date).toLocaleDateString()}</span>
            <span>📂 {item.category}</span>
          </div>
          {item.contactVisible && item.user?.email && (
            <div className="alert alert-success" style={{ marginTop: 16 }}>
              <strong>Contact:</strong> {item.user.name} — {item.user.email}
              {item.user.phone && ` — ${item.user.phone}`}
            </div>
          )}
          {!item.contactVisible && (
            <div className="alert alert-info" style={{ marginTop: 16 }}>
              Contact info is hidden until an admin approves a match.
            </div>
          )}
          {isOwner && (
            <button onClick={handleDelete} className="btn btn-danger btn-sm" style={{ marginTop: 12 }}>
              Delete Item
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
