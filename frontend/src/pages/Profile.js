import React, { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { uploadProfileImage } from "../services/api";
import { toast } from "react-toastify";

const Profile = () => {
  const { user, loginUser } = useAuth();
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleUpload = async () => {
    if (!imageFile) return toast.error("Please select an image first");

    const formData = new FormData();
    formData.append("image", imageFile);

    setLoading(true);
    try {
      const { data } = await uploadProfileImage(formData);
      loginUser(data); // update the stored user in context
      toast.success("Profile picture updated!");
      setPreview(null);
      setImageFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: "40px 20px", display: "flex", justifyContent: "center" }}>
      <div className="neu-box" style={{ width: "100%", maxWidth: "500px", padding: "40px", textAlign: "center" }}>
        <h2 style={{ marginBottom: "20px" }}>My Profile</h2>
        
        <div style={{ marginBottom: "30px", position: "relative", display: "inline-block" }}>
          <img 
            src={preview || (user.profileImage ? `http://localhost:5000${user.profileImage}` : (user.gender === "female" ? "/female.png" : "/men.png"))} 
            alt="User profile" 
            style={{ 
              width: "150px", height: "150px", borderRadius: "50%", 
              objectFit: "cover", boxShadow: "var(--neu-light-shadow)",
              border: "4px solid var(--bg-color)"
            }} 
          />
          <button 
            type="button" 
            className="neu-btn" 
            style={{ position: "absolute", bottom: "0", right: "0", padding: "8px", borderRadius: "50%" }}
            onClick={() => fileInputRef.current.click()}
          >
            ✏️
          </button>
        </div>

        <input 
          type="file" 
          accept="image/*" 
          style={{ display: "none" }} 
          ref={fileInputRef} 
          onChange={handleImageChange} 
        />

        {imageFile && (
          <div style={{ marginBottom: "20px" }}>
            <button className="neu-btn primary" onClick={handleUpload} disabled={loading}>
              {loading ? "Uploading..." : "Save Image"}
            </button>
            <button 
              className="neu-btn" 
              style={{ marginLeft: "10px" }} 
              onClick={() => { setPreview(null); setImageFile(null); }}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        )}

        <div style={{ textAlign: "left", marginTop: "20px" }}>
          <div className="form-group">
            <label style={{ display: "block", color: "var(--text-secondary)", marginBottom: "5px" }}>Full Name</label>
            <div className="neu-inner" style={{ padding: "12px 20px" }}>{user.name}</div>
          </div>
          <div className="form-group" style={{ marginTop: "15px" }}>
            <label style={{ display: "block", color: "var(--text-secondary)", marginBottom: "5px" }}>Email</label>
            <div className="neu-inner" style={{ padding: "12px 20px" }}>{user.email}</div>
          </div>
          <div className="form-group" style={{ marginTop: "15px" }}>
            <label style={{ display: "block", color: "var(--text-secondary)", marginBottom: "5px" }}>Role</label>
            <div className="neu-inner" style={{ padding: "12px 20px", textTransform: "capitalize" }}>{user.role}</div>
          </div>
          <div className="form-group" style={{ marginTop: "15px" }}>
            <label style={{ display: "block", color: "var(--text-secondary)", marginBottom: "5px" }}>Gender</label>
            <div className="neu-inner" style={{ padding: "12px 20px", textTransform: "capitalize" }}>{user.gender || "Not specified"}</div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
