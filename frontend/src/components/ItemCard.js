import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const ItemCard = ({ item }) => {
  const placeholderImg = "/placeholder.png";

  return (
    <motion.div 
      className="card animate-fade-in"
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <div className="card-img-wrapper">
        <img
          src={item.image ? (item.image.startsWith("http") ? item.image : `http://localhost:5000${item.image}`) : placeholderImg}
          alt={item.title}
        />
      </div>
      <div className="card-body">
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
          <span className={`badge ${item.type === "lost" ? "badge-lost" : "badge-found"}`}>
            {item.type}
          </span>
        </div>
        <h3>{item.title}</h3>
        <p>{item.description.length > 100 ? item.description.substring(0, 100) + "..." : item.description}</p>
        <div className="card-meta">
          <span>📍 {item.location}</span>
          <span>📅 {new Date(item.date).toLocaleDateString()}</span>
        </div>
        <Link to={`/items/${item._id}`} className="neu-btn primary" style={{ marginTop: 20, textAlign: "center" }}>
          View Details
        </Link>
      </div>
    </motion.div>
  );
};

export default ItemCard;
