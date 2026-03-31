import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getItems } from "../services/api";
import ItemCard from "../components/ItemCard";

const categories = ["all", "electronics", "documents", "clothing", "accessories", "pets", "keys", "bags", "other"];

const ItemsList = () => {
  const [searchParams] = useSearchParams();
  const typeFromUrl = searchParams.get("type") || "";
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({
    type: typeFromUrl,
    category: "",
    location: "",
    search: "",
  });

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const params = {};
        if (filters.type) params.type = filters.type;
        if (filters.category && filters.category !== "all") params.category = filters.category;
        if (filters.location) params.location = filters.location;
        if (filters.search) params.search = filters.search;
        const { data } = await getItems(params);
        setItems(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchItems();
  }, [filters]);

  useEffect(() => {
    setFilters((f) => ({ ...f, type: typeFromUrl }));
  }, [typeFromUrl]);

  return (
    <div className="container">
      <div className="page-header">
        <h1>{filters.type === "lost" ? "Lost Items" : filters.type === "found" ? "Found Items" : "All Items"}</h1>
      </div>

      <div className="filters-bar animate-slide-up">
        <select className="neu-input" style={{ width: "auto", marginBottom: 0 }} value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">All Types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select className="neu-input" style={{ width: "auto", marginBottom: 0 }} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {categories.filter(c => c !== "all").map((c) => (
            <option key={c} value={c}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
        <input className="neu-input" style={{ width: "auto", marginBottom: 0, flex: 1, minWidth: "200px" }} placeholder="Filter by location..." value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
        <input className="neu-input" style={{ width: "auto", marginBottom: 0, flex: 1, minWidth: "200px" }} placeholder="Search keywords..." value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
      </div>

      <div className="card-grid">
        {items.length > 0
          ? items.map((item) => <ItemCard key={item._id} item={item} />)
          : <p>No items found.</p>}
      </div>
    </div>
  );
};

export default ItemsList;
