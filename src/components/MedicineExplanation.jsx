import React, { useState } from "react";

const parseMarkdown = (text) => {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br/>")
    .replace(/^(?!<)(.+)$/gm, "<p>$1</p>");
};

const Section = ({ text }) => (
  <div
    className="explanation-content"
    dangerouslySetInnerHTML={{ __html: parseMarkdown(text) }}
  />
);

const MedicineExplanation = ({ explanation, medicineName, language, ageGroup, explanationType, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!explanation) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = explanation;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => window.print();

  const badgeColor = {
    Simple: "#10b981",
    Detailed: "#3b82f6",
    "Pharmacist-style": "#8b5cf6",
  };

  return (
    <div className="explanation-card glass-card" id="explanation-output">
      {/* Header */}
      <div className="explanation-header">
        <div className="explanation-meta">
          <div className="explanation-icon-title">
            <span className="exp-icon">💊</span>
            <div>
              <h2 className="explanation-medicine-name">{medicineName}</h2>
              <div className="explanation-badges">
                <span className="badge badge-age">
                  {ageGroup === "Child" ? "👶" : ageGroup === "Adult" ? "🧑" : "👴"} {ageGroup}
                </span>
                <span className="badge badge-lang">🌐 {language}</span>
                <span
                  className="badge badge-style"
                  style={{ backgroundColor: badgeColor[explanationType] + "22", color: badgeColor[explanationType], borderColor: badgeColor[explanationType] + "44" }}
                >
                  {explanationType === "Simple" ? "🧒" : explanationType === "Detailed" ? "📚" : "🧪"} {explanationType}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="explanation-actions">
          <button
            className={`action-btn copy-btn ${copied ? "copied" : ""}`}
            onClick={handleCopy}
            id="copy-explanation-btn"
            title="Copy explanation"
          >
            {copied ? "✅ Copied!" : "📋 Copy"}
          </button>
          <button
            className="action-btn print-btn"
            onClick={handlePrint}
            title="Print explanation"
          >
            🖨️ Print
          </button>
          {onClose && (
            <button
              className="action-btn close-btn"
              onClick={onClose}
              title="Close"
              aria-label="Close explanation"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* AI indicator */}
      <div className="ai-indicator">
        <span className="ai-dot"></span>
        <span>AI-Generated Medical Information</span>
      </div>

      {/* Content */}
      <div className="explanation-body">
        <Section text={explanation} />
      </div>

      {/* Disclaimer footer */}
      <div className="explanation-disclaimer">
        <span>🛡️</span>
        <span>
          <strong>Disclaimer:</strong> This information is for educational purposes only and does
          not replace advice from a licensed doctor or pharmacist. Always consult your healthcare
          provider before taking any medication.
        </span>
      </div>
    </div>
  );
};

export default MedicineExplanation;
