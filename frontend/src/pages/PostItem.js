import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../services/api";
import { toast } from "react-toastify";

const categories = ["electronics", "documents", "clothing", "accessories", "pets", "keys", "bags", "other"];

const PostItem = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    type: "lost", title: "", description: "", category: "other",
    location: "", date: "", howLost: ""
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = React.useRef(null);
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image too large (max 5MB)");
        return;
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    if (image) formData.append("image", image);

    try {
      await createItem(formData);
      toast.success("Item posted! We'll look for matches.");
      navigate("/items");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to post item");
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: "40px 20px" }}>
      <div className="neu-box" style={{ maxWidth: "700px", margin: "0 auto", padding: "40px" }}>
        <h2 style={{ textAlign: "center", marginBottom: "30px", fontSize: "2rem" }}>Report an Item</h2>
        <form onSubmit={handleSubmit}>
          
          <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>What are you reporting?</label>
          <select className="neu-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="lost">I Lost Something</option>
            <option value="found">I Found Something</option>
          </select>
          
          <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>Title</label>
          <input className="neu-input" type="text" required maxLength={200} value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Black leather wallet" />

          <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>Description</label>
          <textarea className="neu-input" rows={4} required maxLength={2000} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the item in detail..." style={{ resize: "vertical", minHeight: "100px" }} />
            
          {form.type === "lost" && (
            <>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>How was it lost?</label>
              <textarea className="neu-input" rows={3} maxLength={2000} value={form.howLost}
                onChange={(e) => setForm({ ...form, howLost: e.target.value })}
                placeholder="Share any details of how or where you think you lost it to help us match..." style={{ resize: "vertical", minHeight: "80px" }} />
            </>
          )}

          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "20px" }}>
            <div style={{ flex: 1, minWidth: "200px" }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>Category</label>
              <select className="neu-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ marginBottom: 0 }}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            
            <div style={{ flex: 1, minWidth: "200px" }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>Date {form.type === "lost" ? "Lost" : "Found"}</label>
              <input className="neu-input" type="date" required value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
          </div>

          <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>Location</label>
          <input className="neu-input" type="text" required maxLength={300} value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Where exactly was it?" />

          <label style={{ display: "block", marginBottom: 8, color: "var(--text-secondary)", fontWeight: 500 }}>Photo (Optional but highly recommended)</label>
          <div 
            className="upload-zone" 
            onClick={() => fileInputRef.current.click()}
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            {preview ? (
              <img src={preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>📸</div>
                <p>Click to upload image</p>
                <p style={{ fontSize: "0.85rem", opacity: 0.7, marginTop: 5 }}>Drag and drop support active</p>
              </div>
            )}
            <input type="file" accept="image/*" style={{ display: "none" }}
              ref={fileInputRef} onChange={handleImageChange} />
          </div>
          
          {preview && (
            <div style={{ textAlign: "right", marginTop: "-10px", marginBottom: "20px" }}>
              <button type="button" onClick={() => { setPreview(null); setImage(null); }} className="neu-btn danger" style={{ padding: "6px 14px", fontSize: "0.85rem" }}>
                Remove Image
              </button>
            </div>
          )}

          <button type="submit" className="neu-btn primary" style={{ width: "100%", marginTop: "10px" }}>Submit Report</button>
        </form>
      </div>
    </div>
  );
};

export default PostItem;
