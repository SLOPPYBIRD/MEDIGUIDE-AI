import React, { useState, useRef } from "react";
import MedicineForm from "./components/MedicineForm";
import MedicineExplanation from "./components/MedicineExplanation";
import MedicineCardGrid from "./components/MedicineCard";
import RecentExplanations, { saveToRecents } from "./components/RecentExplanations";
import DisclaimerBox from "./components/DisclaimerBox";
import { generateExplanation } from "./services/gemini";
import "./App.css";

const HowItWorks = () => (
  <section className="how-it-works" id="how-it-works">
    <div className="section-header">
      <div className="section-label">Guide</div>
      <h2 className="section-title">How MediGuide AI Works</h2>
      <p className="section-subtitle">Three simple steps to get AI-powered medicine information</p>
    </div>
    <div className="steps-grid">
      {[
        { step: "01", icon: "💊", title: "Enter Medicine", desc: "Type any medicine name or choose from our curated library of 18+ medicines." },
        { step: "02", icon: "⚙️", title: "Personalise", desc: "Select your age group, preferred language (English, Telugu, Hindi), and explanation style." },
        { step: "03", icon: "✨", title: "Get AI Explanation", desc: "Gemini AI generates a safe, clear explanation tailored to your needs in seconds." },
      ].map(({ step, icon, title, desc }) => (
        <div className="step-card" key={step}>
          <div className="step-number">{step}</div>
          <div className="step-icon">{icon}</div>
          <h3 className="step-title">{title}</h3>
          <p className="step-desc">{desc}</p>
        </div>
      ))}
    </div>
  </section>
);

const App = () => {
  const [explanation, setExplanation] = useState("");
  const [currentMeta, setCurrentMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [recentsKey, setRecentsKey] = useState(0);
  const explanationRef = useRef(null);

  const handleFormSubmit = async ({ medicineName, ageGroup, language, explanationType }) => {
    setIsLoading(true);
    setError("");
    setExplanation("");
    setCurrentMeta({ medicineName, ageGroup, language, explanationType });

    try {
      const result = await generateExplanation(medicineName, ageGroup, language, explanationType);
      setExplanation(result);
      saveToRecents({ medicineName, ageGroup, language, explanationType, explanation: result });
      setRecentsKey((k) => k + 1);
      setTimeout(() => {
        explanationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardSelect = (medicineName) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      const input = document.getElementById("medicine-input");
      if (input) {
        input.value = medicineName;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      }
    }, 400);
  };

  const handleRestore = (item) => {
    setCurrentMeta({
      medicineName: item.medicineName,
      ageGroup: item.ageGroup,
      language: item.language,
      explanationType: item.explanationType,
    });
    setExplanation(item.explanation);
    setTimeout(() => {
      explanationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 300);
  };

  const hasApiKey = !!import.meta.env.VITE_GEMINI_API_KEY;

  return (
    <div className="app">
      {/* ── NAV ── */}
      <nav className="navbar" id="navbar">
        <div className="nav-container">
          <a href="#" className="nav-brand">
            <span className="nav-logo">⚕️</span>
            <span className="nav-title">MediGuide AI</span>
          </a>
          <div className="nav-links">
            <a href="#medicine-form" className="nav-link">Explain</a>
            <a href="#medicines-section" className="nav-link">Browse</a>
            <a href="#how-it-works" className="nav-link">How it works</a>
            <a href="#recent-explanations" className="nav-link">History</a>
          </div>
          {!hasApiKey && (
            <div className="nav-api-badge" title="API key not configured — using fallback">
              ⚠️ Demo Mode
            </div>
          )}
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="hero" id="hero">
        <div className="hero-bg">
          <div className="hero-orb orb-1" />
          <div className="hero-orb orb-2" />
          <div className="hero-orb orb-3" />
          <div className="hero-grid" />
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            AI-Powered · Multilingual · Safe for Patients
          </div>
          <h1 className="hero-title">
            <span className="hero-title-icon">⚕️</span>
            MediGuide AI
          </h1>
          <p className="hero-subtitle">
            AI-powered medicine information assistant for safe patient education
          </p>
          <p className="hero-desc">
            Get clear, personalised medicine explanations in English, Telugu, or Hindi —
            tailored for children, adults, and seniors. Powered by Google Gemini AI.
          </p>
          <div className="hero-cta">
            <a href="#medicine-form" className="btn-primary">
              ✨ Get Medicine Explanation
            </a>
            <a href="#medicines-section" className="btn-secondary">
              📚 Browse Medicines
            </a>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><strong>18+</strong><span>Medicines</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><strong>3</strong><span>Languages</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><strong>3</strong><span>Explanation Styles</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><strong>AI</strong><span>Powered</span></div>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <main className="main-content">
        {/* Top disclaimer */}
        <div className="disclaimer-wrapper">
          <DisclaimerBox compact={true} />
        </div>

        {/* API key warning */}
        {!hasApiKey && (
          <div className="api-warning" id="api-warning">
            <span className="api-warning-icon">⚠️</span>
            <div>
              <strong>Demo Mode Active</strong>
              <p>
                No <code>VITE_GEMINI_API_KEY</code> detected. The app will use built-in fallback explanations.
                To enable AI-powered responses, create a <code>.env</code> file with your Gemini API key.
              </p>
            </div>
          </div>
        )}

        {/* Form */}
        <section className="form-section" id="medicine-form">
          <MedicineForm onSubmit={handleFormSubmit} isLoading={isLoading} />
        </section>

        {/* Error */}
        {error && (
          <div className="error-card" id="error-message" role="alert">
            <span>❌</span>
            <div>
              <strong>Error generating explanation</strong>
              <p>{error}</p>
            </div>
            <button className="error-dismiss" onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="loading-card" id="loading-state" aria-live="polite">
            <div className="loading-header">
              <div className="loading-spinner-large">
                <div className="spinner-ring"></div>
              </div>
              <div>
                <p className="loading-title">Generating your explanation...</p>
                <p className="loading-subtitle">
                  Gemini AI is analysing {currentMeta?.medicineName} for you
                </p>
              </div>
            </div>
            <div className="skeleton-lines">
              <div className="skeleton-line long" />
              <div className="skeleton-line medium" />
              <div className="skeleton-line long" />
              <div className="skeleton-line short" />
              <div className="skeleton-line medium" />
              <div className="skeleton-line long" />
            </div>
          </div>
        )}

        {/* Explanation output */}
        {explanation && !isLoading && (
          <div ref={explanationRef}>
            <MedicineExplanation
              explanation={explanation}
              medicineName={currentMeta?.medicineName}
              language={currentMeta?.language}
              ageGroup={currentMeta?.ageGroup}
              explanationType={currentMeta?.explanationType}
              onClose={() => { setExplanation(""); setCurrentMeta(null); }}
            />
          </div>
        )}

        {/* How it works */}
        <HowItWorks />

        {/* Medicine grid */}
        <MedicineCardGrid onSelect={handleCardSelect} />

        {/* Recent explanations */}
        <RecentExplanations key={recentsKey} onRestore={handleRestore} />

        {/* Full disclaimer */}
        <div className="full-disclaimer-wrapper">
          <DisclaimerBox compact={false} />
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer" id="footer">
        <div className="footer-container">
          <div className="footer-brand">
            <span className="footer-logo">⚕️</span>
            <div>
              <div className="footer-name">MediGuide AI</div>
              <div className="footer-tagline">Safe patient education, powered by AI</div>
            </div>
          </div>
          <div className="footer-disclaimer">
            🛡️ For educational purposes only. Not a substitute for professional medical advice.
          </div>
          <div className="footer-tech">
            Built with React · Vite · Google Gemini AI
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
