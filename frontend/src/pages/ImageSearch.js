import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "";

const colorMap = {
  success: { bg: "rgba(72,199,116,0.15)", border: "#48c774", text: "#2d8a56" },
  warning: { bg: "rgba(255,193,7,0.15)",  border: "#ffc107", text: "#9a7800" },
  info:    { bg: "rgba(56,189,248,0.15)", border: "#38bdf8", text: "#0369a1" },
  danger:  { bg: "rgba(239,68,68,0.15)",  border: "#ef4444", text: "#b91c1c" },
};

const AccuracyRing = ({ score }) => {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color =
    score >= 80 ? "#48c774" : score >= 55 ? "#ffc107" : score >= 30 ? "#38bdf8" : "#ef4444";

  return (
    <svg width="100" height="100" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
      <circle
        cx="50" cy="50" r={r} fill="none"
        stroke={color} strokeWidth="10"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dashoffset 1s ease" }}
      />
      <text x="50" y="46" textAnchor="middle" fontSize="18" fontWeight="bold" fill={color}>{score}%</text>
      <text x="50" y="62" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.5)">match</text>
    </svg>
  );
};

const ResultCard = ({ result, index, uploadedPreview }) => {
  const [zoomed, setZoomed] = useState(false);
  const c = colorMap[result.color] || colorMap.danger;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        style={{
          background: "rgba(255,255,255,0.08)",
          backdropFilter: "blur(16px)",
          border: `1px solid ${c.border}`,
          borderRadius: 20,
          padding: 24,
          display: "flex",
          gap: 20,
          alignItems: "center",
          flexWrap: "wrap",
          boxShadow: `0 4px 24px ${c.bg}`,
          cursor: "pointer",
          position: "relative",
          overflow: "hidden",
        }}
        whileHover={{ scale: 1.01 }}
        onClick={() => setZoomed(true)}
      >
        {/* Best match banner */}
        {index === 0 && result.score >= 50 && (
          <div style={{
            position: "absolute", top: 12, right: 12,
            background: "linear-gradient(135deg,#a78bfa,#f472b6)",
            color: "#fff", padding: "4px 14px", borderRadius: 20, fontSize: "0.75rem", fontWeight: 700,
          }}>
            ⭐ Best Match
          </div>
        )}

        {/* Uploaded image */}
        <div style={{ flex: "0 0 auto" }}>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem", marginBottom: 6, textAlign: "center" }}>Your Image</p>
          <img
            src={uploadedPreview}
            alt="uploaded"
            style={{ width: 110, height: 110, objectFit: "cover", borderRadius: 12, border: "2px solid rgba(255,255,255,0.2)" }}
          />
        </div>

        {/* Arrow */}
        <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "2rem" }}>⟶</div>

        {/* Matched image */}
        <div style={{ flex: "0 0 auto" }}>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem", marginBottom: 6, textAlign: "center" }}>Matched Item</p>
          <img
            src={result.imageUrl.startsWith("http") ? result.imageUrl : `${API}${result.imageUrl}`}
            alt={result.name}
            style={{ width: 110, height: 110, objectFit: "cover", borderRadius: 12, border: `2px solid ${c.border}` }}
          />
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 180 }}>
          <h3 style={{ color: "#fff", marginBottom: 6 }}>{result.name}</h3>
          {result.description && (
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.85rem", marginBottom: 6 }}>
              {result.description.length > 80 ? result.description.slice(0, 80) + "…" : result.description}
            </p>
          )}
          {result.location && (
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>📍 {result.location}</p>
          )}
          {result.source === "database" && (
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>📂 {result.category}</p>
          )}
          <div style={{
            marginTop: 10, display: "inline-block",
            background: c.bg, border: `1px solid ${c.border}`,
            color: c.text, padding: "4px 14px", borderRadius: 20, fontSize: "0.78rem", fontWeight: 600,
          }}>
            {result.label}
          </div>
          {result.score >= 80 && (
            <p style={{ color: "#48c774", marginTop: 8, fontSize: "0.85rem", fontWeight: 600 }}>
              ✅ This item is likely your product!
            </p>
          )}
          {result.itemId && (
            <Link
              to={`/items/${result.itemId}`}
              style={{ display: "inline-block", marginTop: 10, color: "#a78bfa", textDecoration: "none", fontSize: "0.85rem" }}
              onClick={(e) => e.stopPropagation()}
            >
              View Details →
            </Link>
          )}
        </div>

        {/* Accuracy ring */}
        <div style={{ flex: "0 0 auto" }}>
          <AccuracyRing score={result.score} />
        </div>
      </motion.div>

      {/* Zoom modal */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            onClick={() => setZoomed(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{
              position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
              zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", gap: 30,
              backdropFilter: "blur(8px)",
            }}
          >
            <img src={uploadedPreview} alt="yours" style={{ maxHeight: "70vh", maxWidth: "40vw", borderRadius: 16, objectFit: "contain" }} />
            <div style={{ color: "#fff", fontSize: "2rem" }}>vs</div>
            <img
              src={result.imageUrl.startsWith("http") ? result.imageUrl : `${API}${result.imageUrl}`}
              alt="match"
              style={{ maxHeight: "70vh", maxWidth: "40vw", borderRadius: 16, objectFit: "contain" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const ImageSearch = () => {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) return toast.error("Max 10MB allowed");
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResults(null);
  };

  const handleSearch = async () => {
    if (!file) return toast.error("Please upload an image first");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await axios.post(`${API}/api/search/image`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResults(data);
      if (data.results.length === 0) toast.info("No images found in database to compare.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setFile(null); setPreview(null); setResults(null); };

  const hasHighMatch = results?.results?.some((r) => r.score >= 80);
  const hasAnyMatch = results?.results?.some((r) => r.score >= 30);

  return (
    <div style={{ minHeight: "80vh", padding: "40px 20px" }}>
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: "center", marginBottom: 40 }}
        >
          <h1 style={{
            fontSize: "2.8rem", fontWeight: 800, marginBottom: 12,
            background: "linear-gradient(135deg, #a78bfa, #38bdf8, #f472b6)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            🔍 Image Search
          </h1>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "1.1rem", maxWidth: 540, margin: "0 auto" }}>
            Upload a photo of your lost item. We'll compare it with all found items and show you matches with accuracy scores.
          </p>
        </motion.div>

        {/* Upload zone */}
        {!results && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            style={{ maxWidth: 560, margin: "0 auto 40px" }}
          >
            <div
              onClick={() => fileRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
              style={{
                border: `2px dashed ${dragging ? "#a78bfa" : "rgba(255,255,255,0.25)"}`,
                borderRadius: 20, padding: 40, textAlign: "center", cursor: "pointer",
                background: dragging ? "rgba(167,139,250,0.1)" : "rgba(255,255,255,0.05)",
                backdropFilter: "blur(12px)", transition: "all 0.3s",
              }}
            >
              {preview ? (
                <img src={preview} alt="preview" style={{ maxHeight: 240, maxWidth: "100%", borderRadius: 12, objectFit: "contain" }} />
              ) : (
                <>
                  <div style={{ fontSize: "4rem", marginBottom: 12 }}>📸</div>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.1rem", fontWeight: 600 }}>
                    Drop your image here or click to browse
                  </p>
                  <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", marginTop: 8 }}>
                    JPG, PNG, WEBP • Max 10MB
                  </p>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 20, justifyContent: "center" }}>
              {preview && (
                <button onClick={reset} style={{
                  padding: "12px 28px", borderRadius: 30, border: "1px solid rgba(255,255,255,0.2)",
                  background: "transparent", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontWeight: 600,
                }}>
                  Clear
                </button>
              )}
              <motion.button
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={handleSearch}
                disabled={loading || !file}
                style={{
                  padding: "12px 36px", borderRadius: 30, border: "none", cursor: file ? "pointer" : "not-allowed",
                  background: "linear-gradient(135deg, #a78bfa, #38bdf8)",
                  color: "#fff", fontWeight: 700, fontSize: "1rem",
                  opacity: !file ? 0.5 : 1, boxShadow: "0 4px 20px rgba(167,139,250,0.35)",
                }}
              >
                {loading ? "⏳ Searching…" : "🔍 Find Matches"}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Loading spinner */}
        {loading && (
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.6)", marginBottom: 30 }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              style={{ display: "inline-block", fontSize: "2.5rem" }}>⚙️</motion.div>
            <p style={{ marginTop: 10 }}>Comparing images… this may take a few seconds</p>
          </div>
        )}

        {/* Results */}
        {results && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Summary banner */}
            <div style={{
              textAlign: "center", marginBottom: 30, padding: "18px 30px", borderRadius: 16,
              background: hasHighMatch ? "rgba(72,199,116,0.15)" : hasAnyMatch ? "rgba(255,193,7,0.12)" : "rgba(239,68,68,0.12)",
              border: `1px solid ${hasHighMatch ? "#48c774" : hasAnyMatch ? "#ffc107" : "#ef4444"}`,
            }}>
              <p style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 700 }}>
                {hasHighMatch
                  ? "🎉 Great news! We found a highly similar item in our records."
                  : hasAnyMatch
                  ? "🔎 We found some possible matches. Review below."
                  : "😕 No matching item found. Try a clearer photo."}
              </p>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.85rem", marginTop: 6 }}>
                Compared against {results.totalCompared} items • Showing top {results.results.length} results
              </p>
            </div>

            {/* Result cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 900, margin: "0 auto" }}>
              {results.results.map((r, i) => (
                <ResultCard key={i} result={r} index={i} uploadedPreview={preview} />
              ))}
            </div>

            <div style={{ textAlign: "center", marginTop: 32 }}>
              <button onClick={reset} style={{
                padding: "12px 32px", borderRadius: 30, border: "none",
                background: "linear-gradient(135deg, #a78bfa, #f472b6)",
                color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem",
              }}>
                🔁 Search Again
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ImageSearch;
