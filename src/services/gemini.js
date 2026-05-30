const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const localFallback = (medicineName, ageGroup, explanationType) => {
  const intro =
    explanationType === "Pharmacist-style"
      ? `As a pharmacist, here is the clinical overview of ${medicineName}:`
      : explanationType === "Detailed"
      ? `Here is a detailed explanation of ${medicineName}:`
      : `Here is a simple explanation of ${medicineName}:`;

  return `${intro}

**What is it used for?**
${medicineName} is a commonly prescribed medication used to treat specific medical conditions. Please consult the medicine package insert or your healthcare provider for its exact indications.

**How is it usually taken?**
Follow your doctor's or pharmacist's instructions precisely. Do not self-adjust the dose. Take with water. ${
    ageGroup === "Child"
      ? "Pediatric dosing is weight-based — always confirm with a pediatrician."
      : ageGroup === "Senior"
      ? "Elderly patients may require dose adjustment. Monitor for side effects closely."
      : "Adults should follow standard prescribed dosing."
  }

**Common Side Effects**
Side effects vary by individual and medication. Common possibilities include nausea, dizziness, headache, or allergic reactions. Read the package leaflet for the complete list.

**Precautions**
- Inform your doctor about all other medications you take.
- Mention any known allergies.
- Do not share your prescription with others.
- Keep out of reach of children.
- Store as directed on the label.

**When to Consult a Doctor**
Seek immediate medical attention if you experience severe allergic reaction (rash, swelling, difficulty breathing), severe dizziness, or any unusual symptoms after taking this medicine.

**⚠️ Important Safety Disclaimer**
This is a general overview and NOT a substitute for professional medical advice. Always consult a licensed doctor or pharmacist before starting, stopping, or changing any medication.

---
*Note: This explanation was generated locally because the Gemini API key is not configured. For AI-powered explanations, please add your VITE_GEMINI_API_KEY to the .env file.*`;
};

export const generateExplanation = async (
  medicineName,
  ageGroup,
  language,
  explanationType
) => {
  if (!GEMINI_API_KEY) {
    await new Promise((res) => setTimeout(res, 1200));
    return localFallback(medicineName, ageGroup, explanationType);
  }

  const styleGuide = {
    Simple: "Use very simple, easy-to-understand language, avoid medical jargon. Explain as if talking to a patient with no medical background.",
    Detailed: "Provide a thorough, medically accurate explanation with appropriate terminology, but still accessible to educated non-professionals.",
    "Pharmacist-style": "Explain in a professional, clinical manner as a licensed pharmacist would counsel a patient — covering pharmacology, drug interactions, and counseling points.",
  };

  const ageContext = {
    Child: "The patient is a child. Highlight pediatric dosing cautions, age restrictions, and parental supervision requirements.",
    Adult: "The patient is an adult. Provide standard adult dosing information and typical considerations.",
    Senior: "The patient is a senior citizen (65+). Emphasize geriatric considerations, polypharmacy risks, fall risk, and renal/hepatic adjustments.",
  };

  const prompt = `You are MediGuide AI, a responsible medical education assistant for pharmacies and patient education.

Medicine: ${medicineName}
Patient Age Group: ${ageGroup} — ${ageContext[ageGroup]}
Explanation Style: ${explanationType} — ${styleGuide[explanationType]}
Response Language: ${language}

Please provide a complete medicine explanation in ${language} language with the following sections. Use markdown formatting with bold headers (** **):

**What is ${medicineName} used for?**
[Explain primary indications and therapeutic use]

**How is it usually taken?**
[Dosage form, route, timing, food interactions, duration — with ${ageGroup}-specific guidance]

**Common Side Effects**
[List the most common side effects patients should know about]

**Precautions**
[Key warnings, contraindications, drug interactions, lifestyle advice]

**When to Consult a Doctor**
[Red flag symptoms, emergency situations, when to seek immediate help]

**⚠️ Important Safety Disclaimer**
Always include: "This information is for educational purposes only and does not replace advice from a licensed doctor or pharmacist. Do not self-medicate. Always consult your healthcare provider before starting, stopping, or changing any medication."

Keep the tone: ${styleGuide[explanationType]}
Respond entirely in ${language}.`;

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1500,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || "Gemini API request failed");
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
};
