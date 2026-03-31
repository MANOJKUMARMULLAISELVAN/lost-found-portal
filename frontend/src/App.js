import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import ItemsList from "./pages/ItemsList";
import ItemDetail from "./pages/ItemDetail";
import PostItem from "./pages/PostItem";
import MyMatches from "./pages/MyMatches";
import AdminPanel from "./pages/AdminPanel";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import ImageSearch from "./pages/ImageSearch";
import bgLoggedOut from "./assets/bg-logged-out.png";


// Protected route wrapper
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  const location = useLocation();

  React.useEffect(() => {
    document.body.style.backgroundImage = `url(${bgLoggedOut})`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundAttachment = "fixed";
    document.body.style.backgroundPosition = "center center";
    document.body.style.backgroundColor = "transparent";
  }, [user]);
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
    <Route path="/login" element={<Auth />} />
    <Route path="/register" element={<Auth />} />
    <Route path="/items" element={<ProtectedRoute><ItemsList /></ProtectedRoute>} />
    <Route path="/items/:id" element={<ProtectedRoute><ItemDetail /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
    <Route path="/post" element={<ProtectedRoute><PostItem /></ProtectedRoute>} />
    <Route path="/my-matches" element={<ProtectedRoute><MyMatches /></ProtectedRoute>} />
    <Route path="/image-search" element={<ProtectedRoute><ImageSearch /></ProtectedRoute>} />
    <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />
      </Routes>
    </AnimatePresence>
  );
};

const Footer = () => (
  <footer className="site-footer">
    <div className="container footer-inner">
      <div className="footer-brand">
        <span className="footer-logo">🔍 Lost &amp; Found</span>
        <p className="footer-tagline">Reuniting people with their belongings, one match at a time.</p>
      </div>
      <div className="footer-links">
        <Link to="/items?type=lost">Lost Items</Link>
        <Link to="/items?type=found">Found Items</Link>
        <Link to="/post">Post Item</Link>
        <Link to="/my-matches">My Matches</Link>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© {new Date().getFullYear()} Lost &amp; Found Portal. All rights reserved.</p>
    </div>
  </footer>
);

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Navbar />
        <ToastContainer position="top-right" autoClose={3000} />
        <div style={{ flex: 1 }}>
          <AppRoutes />
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
