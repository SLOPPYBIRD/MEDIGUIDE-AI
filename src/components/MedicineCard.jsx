import React, { useState, useMemo } from "react";
import { medicines, categories } from "../data/medicines";

const MedicineCard = ({ medicine, onSelect }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`medicine-card ${hovered ? "hovered" : ""}`}
      style={{ "--card-color": medicine.color }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(medicine.name)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect(medicine.name)}
      aria-label={`Select ${medicine.name}`}
      id={`medicine-card-${medicine.id}`}
    >
      <div className="card-accent-bar" />
      <div className="card-top">
        <span className="card-icon">{medicine.icon}</span>
        <div className="card-category-badge" style={{ color: medicine.color }}>
          {medicine.category}
        </div>
      </div>

      <h3 className="card-name">{medicine.name}</h3>
      <p className="card-brand">{medicine.brand}</p>

      <div className="card-use">
        <span className="card-use-label">✅ Used for</span>
        <p className="card-use-text">{medicine.commonUse}</p>
      </div>

      <div className="card-warning">
        <span className="warning-icon">⚠️</span>
        <p className="card-warning-text">{medicine.warnings}</p>
      </div>

      <div className="card-tags">
        {medicine.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="card-tag">{tag}</span>
        ))}
      </div>

      <div className="card-select-hint">
        <span>Click to explain →</span>
      </div>
    </div>
  );
};

const MedicineCardGrid = ({ onSelect }) => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(9);

  const filtered = useMemo(() => {
    return medicines.filter((m) => {
      const matchSearch =
        !search.trim() ||
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.brand.toLowerCase().includes(search.toLowerCase()) ||
        m.category.toLowerCase().includes(search.toLowerCase()) ||
        m.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      const matchCat = activeCategory === "All" || m.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [search, activeCategory]);

  const visible = filtered.slice(0, visibleCount);

  return (
    <section className="medicine-grid-section" id="medicines-section">
      <div className="section-header">
        <div className="section-label">Medicine Library</div>
        <h2 className="section-title">Browse Our Medicine Database</h2>
        <p className="section-subtitle">
          Click any medicine card to instantly generate an AI explanation
        </p>
      </div>

      {/* Search + Filter Bar */}
      <div className="grid-controls">
        <div className="grid-search-wrapper">
          <span className="grid-search-icon">🔍</span>
          <input
            type="text"
            className="grid-search-input"
            placeholder="Search medicines, brands, conditions..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisibleCount(9); }}
            id="medicine-search-input"
            aria-label="Search medicines"
          />
          {search && (
            <button className="clear-btn" onClick={() => setSearch("")} aria-label="Clear search">✕</button>
          )}
        </div>

        <div className="category-filters" role="group" aria-label="Category filters">
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat}
              className={`category-filter-btn ${activeCategory === cat ? "active" : ""}`}
              onClick={() => { setActiveCategory(cat); setVisibleCount(9); }}
              id={`cat-${cat.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`}
            >
              {cat === "All" ? "🗂️ All" : cat.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="results-count">
        Showing <strong>{visible.length}</strong> of <strong>{filtered.length}</strong> medicines
        {search && <span className="results-query"> for "<em>{search}</em>"</span>}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="no-results">
          <span>🔍</span>
          <p>No medicines found. Try a different search term.</p>
        </div>
      ) : (
        <>
          <div className="medicine-grid">
            {visible.map((med) => (
              <MedicineCard key={med.id} medicine={med} onSelect={onSelect} />
            ))}
          </div>
          {visibleCount < filtered.length && (
            <div className="load-more-wrapper">
              <button
                className="load-more-btn"
                onClick={() => setVisibleCount((v) => v + 6)}
                id="load-more-medicines-btn"
              >
                Load More Medicines ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export { MedicineCard };
export default MedicineCardGrid;
