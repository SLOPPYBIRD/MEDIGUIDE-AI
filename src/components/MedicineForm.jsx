import React, { useState, useRef, useEffect } from "react";
import { medicines } from "../data/medicines";

const AGE_GROUPS = ["Child", "Adult", "Senior"];
const LANGUAGES = ["English", "Telugu", "Hindi"];
const EXPLANATION_TYPES = ["Simple", "Detailed", "Pharmacist-style"];

const MedicineForm = ({ onSubmit, isLoading }) => {
  const [medicineName, setMedicineName] = useState("");
  const [ageGroup, setAgeGroup] = useState("Adult");
  const [language, setLanguage] = useState("English");
  const [explanationType, setExplanationType] = useState("Simple");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedSuggestion, setFocusedSuggestion] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target) &&
        !inputRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (value) => {
    setMedicineName(value);
    setFocusedSuggestion(-1);
    if (value.trim().length > 0) {
      const filtered = medicines.filter(
        (m) =>
          m.name.toLowerCase().includes(value.toLowerCase()) ||
          m.brand.toLowerCase().includes(value.toLowerCase()) ||
          m.tags.some((t) => t.toLowerCase().includes(value.toLowerCase()))
      );
      setSuggestions(filtered.slice(0, 6));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (name) => {
    setMedicineName(name);
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedSuggestion((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedSuggestion((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && focusedSuggestion >= 0) {
      e.preventDefault();
      handleSelectSuggestion(suggestions[focusedSuggestion].name);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!medicineName.trim()) return;
    onSubmit({ medicineName: medicineName.trim(), ageGroup, language, explanationType });
  };

  const isValid = medicineName.trim().length > 0;

  return (
    <form className="medicine-form glass-card" onSubmit={handleSubmit} id="medicine-form">
      <div className="form-header">
        <span className="form-icon">🔍</span>
        <div>
          <h2 className="form-title">Find Medicine Information</h2>
          <p className="form-subtitle">Enter a medicine name and personalize your explanation</p>
        </div>
      </div>

      {/* Medicine Name */}
      <div className="form-group">
        <label className="form-label" htmlFor="medicine-input">
          💊 Medicine Name
        </label>
        <div className="autocomplete-wrapper">
          <input
            id="medicine-input"
            ref={inputRef}
            type="text"
            className="form-input"
            placeholder="e.g. Paracetamol, Metformin, Omeprazole..."
            value={medicineName}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => medicineName && setShowSuggestions(suggestions.length > 0)}
            autoComplete="off"
            aria-label="Medicine name input"
            aria-autocomplete="list"
          />
          {medicineName && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => { setMedicineName(""); setSuggestions([]); setShowSuggestions(false); }}
              aria-label="Clear medicine name"
            >
              ✕
            </button>
          )}
          {showSuggestions && suggestions.length > 0 && (
            <ul className="suggestions-list" ref={suggestionsRef} role="listbox">
              {suggestions.map((med, i) => (
                <li
                  key={med.id}
                  className={`suggestion-item ${i === focusedSuggestion ? "focused" : ""}`}
                  onClick={() => handleSelectSuggestion(med.name)}
                  role="option"
                  aria-selected={i === focusedSuggestion}
                >
                  <span className="suggestion-icon">{med.icon}</span>
                  <div className="suggestion-info">
                    <span className="suggestion-name">{med.name}</span>
                    <span className="suggestion-brand">{med.brand} · {med.category}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Three selectors in a row */}
      <div className="form-row">
        {/* Age Group */}
        <div className="form-group">
          <label className="form-label">👤 Age Group</label>
          <div className="toggle-group" role="group" aria-label="Age group">
            {AGE_GROUPS.map((ag) => (
              <button
                key={ag}
                type="button"
                className={`toggle-btn ${ageGroup === ag ? "active" : ""}`}
                onClick={() => setAgeGroup(ag)}
                id={`age-${ag.toLowerCase()}`}
              >
                {ag === "Child" ? "👶" : ag === "Adult" ? "🧑" : "👴"} {ag}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="form-group">
          <label className="form-label">🌐 Language</label>
          <div className="toggle-group" role="group" aria-label="Language">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`toggle-btn ${language === lang ? "active" : ""}`}
                onClick={() => setLanguage(lang)}
                id={`lang-${lang.toLowerCase()}`}
              >
                {lang === "English" ? "🇬🇧" : lang === "Telugu" ? "🇮🇳" : "🇮🇳"} {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Explanation Type */}
      <div className="form-group">
        <label className="form-label">📝 Explanation Style</label>
        <div className="toggle-group style-group" role="group" aria-label="Explanation style">
          {EXPLANATION_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`toggle-btn style-btn ${explanationType === type ? "active" : ""}`}
              onClick={() => setExplanationType(type)}
              id={`style-${type.toLowerCase().replace("-", "")}`}
            >
              {type === "Simple" ? "🧒 Simple" : type === "Detailed" ? "📚 Detailed" : "🧪 Pharmacist"}
            </button>
          ))}
        </div>
        <p className="style-hint">
          {explanationType === "Simple" && "Easy-to-understand language for patients"}
          {explanationType === "Detailed" && "Thorough information for educated readers"}
          {explanationType === "Pharmacist-style" && "Clinical counseling style for pharmacy use"}
        </p>
      </div>

      <button
        type="submit"
        className={`submit-btn ${isLoading ? "loading" : ""}`}
        disabled={!isValid || isLoading}
        id="generate-explanation-btn"
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Generating Explanation...
          </>
        ) : (
          <>
            <span>✨</span>
            Generate AI Explanation
          </>
        )}
      </button>
    </form>
  );
};

export default MedicineForm;
