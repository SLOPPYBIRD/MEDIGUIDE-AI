import React, { useState } from "react";

const DisclaimerBox = ({ compact = false }) => {
  const [expanded, setExpanded] = useState(!compact);

  return (
    <div className={`disclaimer-box ${compact ? "compact" : ""}`}>
      <div className="disclaimer-header" onClick={() => compact && setExpanded(!expanded)}>
        <div className="disclaimer-icon-title">
          <span className="disclaimer-shield">🛡️</span>
          <div>
            <h3 className="disclaimer-title">Medical Disclaimer</h3>
            {!expanded && compact && (
              <p className="disclaimer-preview">Click to read important safety information</p>
            )}
          </div>
        </div>
        {compact && (
          <button className="disclaimer-toggle" aria-label="Toggle disclaimer">
            {expanded ? "▲" : "▼"}
          </button>
        )}
      </div>

      {expanded && (
        <div className="disclaimer-body">
          <div className="disclaimer-main-text">
            <strong>
              ⚠️ This information is for educational purposes only and does not replace advice
              from a licensed doctor or pharmacist.
            </strong>
          </div>
          <ul className="disclaimer-points">
            <li>🚫 Do not self-diagnose or self-medicate based on this information.</li>
            <li>👨‍⚕️ Always consult a qualified healthcare professional before starting any medication.</li>
            <li>📋 Dosage and usage may vary based on individual health conditions.</li>
            <li>🚨 In case of a medical emergency, call your local emergency services immediately.</li>
            <li>💊 Never stop or change medication without your doctor's approval.</li>
            <li>🔬 This AI-generated content may not reflect the latest clinical guidelines.</li>
          </ul>
          <div className="disclaimer-footer-note">
            MediGuide AI is designed for patient education and pharmacy staff training only.
            It is not a diagnostic tool.
          </div>
        </div>
      )}
    </div>
  );
};

export default DisclaimerBox;
