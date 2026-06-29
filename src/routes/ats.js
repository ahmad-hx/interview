import express from "express";
import openai from "../utils/openai.js";

const router = express.Router();

router.post("/score", async (req, res) => {
  try {
    const { role, resumeText } = req.body;

    if (!role || !resumeText) {
      return res.status(400).json({ error: "Missing data" });
    }

    const prompt = `
You are an ATS (Applicant Tracking System).

Evaluate this resume for the role: ${role}

Resume:
"""
${resumeText}
"""

Return ONLY valid JSON in this format:

{
  "overallScore": number (0-100),
  "breakdown": {
    "experience": number (0-100),
    "skills": number (0-100),
    "keywords": number (0-100)
  },
  "strengths": [string],
  "weaknesses": [string],
  "recruiterFeedback": string,
  "verdict": "Strong Fit" | "Moderate Fit" | "Weak Fit"
}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    });

    const atsResult = JSON.parse(response.choices[0].message.content);
    res.json(atsResult);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "ATS scoring failed" });
  }
});

export default router;