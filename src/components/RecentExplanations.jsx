import React, { useState } from "react";

const RecentExplanations = ({ onRestore }) => {
  const [recents, setRecents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mediguide_recents") || "[]");
    } catch {
      return [];
    }
  });
  const [expanded, setExpanded] = useState(null);

  if (recents.length === 0) return null;

  const handleDelete = (e, index) => {
    e.stopPropagation();
    const updated = recents.filter((_, i) => i !== index);
    setRecents(updated);
    localStorage.setItem("mediguide_recents", JSON.stringify(updated));
    if (expanded === index) setExpanded(null);
  };

  const handleClearAll = () => {
    setRecents([]);
    localStorage.removeItem("mediguide_recents");
    setExpanded(null);
  };

  const handleRestore = (item) => {
    onRestore(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleString("en-IN", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <section className="recents-section" id="recent-explanations">
      <div className="section-header">
        <div className="section-label">History</div>
        <div className="recents-title-row">
          <h2 className="section-title">Recent Explanations</h2>
          <button
            className="clear-all-btn"
            onClick={handleClearAll}
            id="clear-recents-btn"
          >
            🗑️ Clear All
          </button>
        </div>
        <p className="section-subtitle">
          Your last {recents.length} explanation{recents.length !== 1 ? "s" : ""} — stored locally on your device
        </p>
      </div>

      <div className="recents-list">
        {recents.map((item, i) => (
          <div
            key={i}
            className={`recent-item ${expanded === i ? "expanded" : ""}`}
            id={`recent-item-${i}`}
          >
            <div
              className="recent-header"
              onClick={() => setExpanded(expanded === i ? null : i)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setExpanded(expanded === i ? null : i)}
            >
              <div className="recent-meta">
                <span className="recent-icon">💊</span>
                <div className="recent-info">
                  <span className="recent-medicine">{item.medicineName}</span>
                  <div className="recent-badges">
                    <span className="recent-badge">{item.ageGroup}</span>
                    <span className="recent-badge">{item.language}</span>
                    <span className="recent-badge">{item.explanationType}</span>
                  </div>
                </div>
                <span className="recent-time">{formatTime(item.timestamp)}</span>
              </div>
              <div className="recent-controls">
                <button
                  className="recent-restore-btn"
                  onClick={(e) => { e.stopPropagation(); handleRestore(item); }}
                  title="Restore this explanation"
                  id={`restore-recent-${i}`}
                >
                  🔄 Restore
                </button>
                <button
                  className="recent-delete-btn"
                  onClick={(e) => handleDelete(e, i)}
                  title="Delete"
                  id={`delete-recent-${i}`}
                  aria-label="Delete recent explanation"
                >
                  ✕
                </button>
                <span className="recent-chevron">{expanded === i ? "▲" : "▼"}</span>
              </div>
            </div>

            {expanded === i && (
              <div className="recent-preview">
                <div className="recent-explanation-text">
                  {item.explanation.slice(0, 400)}
                  {item.explanation.length > 400 && (
                    <span className="recent-ellipsis">
                      ... <button className="recent-restore-link" onClick={() => handleRestore(item)}>View full explanation →</button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export const saveToRecents = (entry) => {
  try {
    const existing = JSON.parse(localStorage.getItem("mediguide_recents") || "[]");
    const updated = [{ ...entry, timestamp: Date.now() }, ...existing.slice(0, 9)];
    localStorage.setItem("mediguide_recents", JSON.stringify(updated));
  } catch {
    /* ignore */
  }
};

export default RecentExplanations;
