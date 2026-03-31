import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logoutUser } = useAuth();

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="logo">🔍 Lost & Found</Link>
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/items?type=lost">Lost Items</Link></li>
          <li><Link to="/items?type=found">Found Items</Link></li>
          <li><Link to="/image-search">🔍 Image Search</Link></li>
          {user ? (
            <>
              <li><Link to="/post">Post Item</Link></li>
              <li><Link to="/my-matches">My Matches</Link></li>
              {user.role === "admin" && <li><Link to="/admin">Admin</Link></li>}
              <li>
                <Link to="/profile">
                  <img 
                    src={user.profileImage ? `http://localhost:5000${user.profileImage}` : (user.gender === "female" ? "/female.png" : "/men.png")} 
                    alt="Profile" 
                    className="avatar" 
                    title="Edit Profile"
                  />
                </Link>
              </li>
              <li>
                <a href="#" className="neu-btn" style={{padding: '6px 16px', fontSize: '0.9rem'}} onClick={(e) => { e.preventDefault(); logoutUser(); }}>
                  Logout
                </a>
              </li>
            </>
          ) : (
            <>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
