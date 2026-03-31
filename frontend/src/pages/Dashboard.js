import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getItems } from "../services/api";
import { motion } from "framer-motion";

const Dashboard = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    getItems({}).then((res) => {
      // Show up to 15 items on dashboard
      setItems(res.data.slice(0, 15));
    }).catch(console.error);
  }, []);

  const placeholderImg = "https://via.placeholder.com/600x600?text=No+Image";

  return (
    <motion.div 
      className="container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header" style={{ padding: "40px 0 20px" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "10px" }}>Discover</h1>
        <p style={{ color: "var(--text-secondary)" }}>Recent lost and found items in your community</p>
      </div>

      {items.length === 0 ? (
        <p style={{ textAlign: "center", marginTop: "40px" }}>No items reported yet. Be the first!</p>
      ) : (
        <div className="instagram-grid">
          {items.map((item, index) => (
            <motion.div 
              key={item._id}
              className="insta-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <img 
                src={item.image ? (item.image.startsWith("http") ? item.image : `http://localhost:5000${item.image}`) : placeholderImg} 
                alt={item.title} 
                className="insta-img"
              />
              <Link to={`/items/${item._id}`}>
                <div className="insta-overlay">
                  <h3>{item.title}</h3>
                  <p>📍 {item.location}</p>
                  <span className={`badge ${item.type === "lost" ? "badge-lost" : "badge-found"}`} style={{ marginTop: '10px' }}>
                    {item.type}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default Dashboard;
