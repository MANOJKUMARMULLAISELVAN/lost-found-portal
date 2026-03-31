import React, { useEffect, useState } from "react";
import { getItems } from "../services/api";
import ItemCard from "../components/ItemCard";

const Home = () => {
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const [lostRes, foundRes] = await Promise.all([
          getItems({ type: "lost" }),
          getItems({ type: "found" }),
        ]);
        setLostItems(lostRes.data.slice(0, 3));
        setFoundItems(foundRes.data.slice(0, 3));
      } catch (err) {
        console.error(err);
      }
    };
    fetchItems();
  }, []);

  return (
    <div className="container animate-fade-in">
      <div className="page-header" style={{ textAlign: "center", padding: "60px 0 40px" }}>
        <h1 style={{ fontSize: "3rem", marginBottom: "15px" }}>Lost & Found Portal</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto" }}>
          Report lost items or help reunite found items with their rightful owners in a secure and modern way.
        </p>
      </div>

      <div className="neu-box" style={{ padding: "30px", marginBottom: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ color: "var(--danger)", margin: 0 }}>Recently Lost</h2>
        </div>
      <div className="card-grid">
        {lostItems.length > 0
          ? lostItems.map((item) => <ItemCard key={item._id} item={item} />)
          : <p>No lost items reported yet.</p>}
      </div>
      </div>

      <div className="neu-box" style={{ padding: "30px", marginBottom: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ color: "var(--success)", margin: 0 }}>Recently Found</h2>
        </div>
        <div className="card-grid" style={{ paddingTop: 0 }}>
          {foundItems.length > 0
            ? foundItems.map((item) => <ItemCard key={item._id} item={item} />)
            : <p>No found items reported yet.</p>}
        </div>
      </div>
    </div>
  );
};

export default Home;
