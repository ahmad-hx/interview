import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { PDFParse } from "pdf-parse";
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Setup Multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
});

// Initialize OpenAI client if API key is present
const apiKey = process.env.OPENAI_API_KEY;
let openai = null;
if (apiKey) {
  openai = new OpenAI({ apiKey });
  console.log("⚡ OpenAI client initialized successfully.");
} else {
  console.warn("⚠️  WARNING: OPENAI_API_KEY is not defined in the environment. Running in mock simulation mode.");
}

// Data store path
const DATA_FILE = path.join(__dirname, "interviews.json");

/* -------------------------------------------------------------
 * 1. POST /api/upload - Handle file upload & extract text
 * ------------------------------------------------------------- */
app.post("/api/upload", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { originalname, buffer, mimetype } = req.file;
    console.log(`📄 Received file: ${originalname} (${mimetype}, ${buffer.length} bytes)`);

    let extractedText = "";

    if (mimetype === "application/pdf" || originalname.toLowerCase().endsWith(".pdf")) {
      try {
        const parser = new PDFParse({ data: buffer });
        const parsed = await parser.getText();
        extractedText = parsed.text || "";
      } catch (pdfErr) {
        console.error("Error parsing PDF via pdf-parse:", pdfErr);
        // Fallback: extract legible words from buffer
        extractedText = buffer.toString("utf-8").replace(/[^\x20-\x7E\n\r\t]/g, " ");
      }
    } else {
      // DOC/DOCX fallback: read as text/utf-8 or extract ASCII strings
      extractedText = buffer.toString("utf-8").replace(/[^\x20-\x7E\n\r\t]/g, " ");
    }

    // Clean up whitespace
    extractedText = extractedText.replace(/\s+/g, " ").trim();

    if (!extractedText || extractedText.length < 50) {
      // Fallback placeholder text if extraction is empty or too short
      extractedText = `Mock Resume Data for ${originalname.replace(/\.[^/.]+$/, "")}. Experience in Web Development, Software Engineering, React, JavaScript, and databases. Good project history.`;
      console.warn("⚠️  Extracted text was too short. Using mock resume fallback text.");
    }

    res.json({ text: extractedText });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to parse file. Ensure it is a valid PDF or Word document." });
  }
});

/* -------------------------------------------------------------
 * 2. POST /api/ats/score - ATS evaluate resume matching for a role
 * ------------------------------------------------------------- */
app.post("/api/ats/score", async (req, res) => {
  const { role, resumeText } = req.body;

  if (!role || !resumeText) {
    return res.status(400).json({ error: "Missing role or resume text" });
  }

  console.log(`🔍 Evaluating ATS score for role: ${role}`);

  // Fallback mock responses if OpenAI client is not initialized
  if (!openai) {
    const experience = Math.floor(65 + Math.random() * 20);
    const skills = Math.floor(60 + Math.random() * 25);
    const keywords = Math.floor(55 + Math.random() * 30);
    const overallScore = Math.round((experience + skills + keywords) / 3);

    return res.json({
      overallScore,
      breakdown: { experience, skills, keywords },
      strengths: [
        "Relevant technical skills demonstrated in resume projects",
        "Clear professional experience section matching core responsibilities",
        "Good description of methodologies and tools"
      ],
      missingKeywords: [
        "CI/CD Pipelines",
        "Docker/Containerization",
        "System Architecture"
      ],
      recruiterFeedback: `The resume shows a solid foundation matching the ${role} requirements. Recommendations include adding more specific keywords related to deployment pipelines and architectural decisions to pass high-level filters.`,
      verdict: overallScore >= 75 ? "Strong Fit" : "Moderate Fit"
    });
  }

  try {
    const prompt = `
You are an ATS (Applicant Tracking System) and expert recruiter.
Evaluate the candidate's resume for the role of: ${role}

Resume Content:
"""
${resumeText}
"""

Evaluate matching percentage and details. Output ONLY valid JSON in this exact structure:
{
  "overallScore": 85,
  "breakdown": {
    "experience": 80,
    "skills": 90,
    "keywords": 85
  },
  "strengths": ["list item 1", "list item 2"],
  "missingKeywords": ["keyword 1", "keyword 2"],
  "recruiterFeedback": "Evaluation summary and advice for improvement...",
  "verdict": "Strong Fit" or "Moderate Fit" or "Weak Fit"
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json(result);
  } catch (err) {
    console.error("OpenAI ATS Error:", err);
    res.status(500).json({ error: "ATS Evaluation failed" });
  }
});

/* -------------------------------------------------------------
 * 3. POST /api/interview/questions - Generate 6 interview questions
 * ------------------------------------------------------------- */
app.post("/api/interview/questions", async (req, res) => {
  const { role, resumeText } = req.body;

  if (!role || !resumeText) {
    return res.status(400).json({ error: "Missing role or resume text" });
  }

  console.log(`🎙️  Generating questions for role: ${role}`);

  // Fallback mock questions
  if (!openai) {
    const defaultQuestions = [
      `Can you explain your experience as a ${role} and highlight some key projects from your resume?`,
      `Describe a challenging technical problem you solved while working with the technologies mentioned in your resume.`,
      `How do you handle team collaboration and ensure clean code/architecture on your projects?`,
      `What is your approach to system optimization, caching, or performance improvement in standard environments?`,
      `Why are you interested in this ${role} position, and how do your skills align with modern industry standards?`,
      `Describe a time when you had to learn a new tool or technology rapidly. What was your process?`
    ];
    return res.json({ questions: defaultQuestions });
  }

  try {
    const prompt = `
You are a professional technical interviewer for the role: ${role}
Generate exactly 6 interview questions tailored to this candidate based on their resume:

Resume:
"""
${resumeText}
"""

Rules:
- Include 3 deep technical questions, 2 scenario/project questions, and 1 behavioral question.
- Keep questions clear, conversational, and direct.
- Return ONLY a JSON object containing a "questions" array of strings.

Format:
{
  "questions": [
    "Question 1...",
    "Question 2..."
  ]
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json({ questions: result.questions || [] });
  } catch (err) {
    console.error("OpenAI Questions Error:", err);
    res.status(500).json({ error: "Failed to generate questions" });
  }
});

/* -------------------------------------------------------------
 * 4. POST /api/interview/score - Score answers and give suggestions
 * ------------------------------------------------------------- */
app.post("/api/interview/score", async (req, res) => {
  const { role, answers } = req.body;

  if (!role || !answers) {
    return res.status(400).json({ error: "Missing role or answers" });
  }

  console.log(`📊 Scoring interview for role: ${role}`);

  // Fallback mock evaluation
  if (!openai) {
    const score = Math.floor(70 + Math.random() * 20);
    return res.json({
      score,
      strengths: [
        "Candidate showed good domain knowledge and technical familiarity.",
        "Answers were structured and logical.",
        "Good communication style."
      ],
      weaknesses: [
        "Some technical answers could benefit from deeper architectural detail.",
        "Could provide more measurable outcomes for project examples."
      ],
      suggestions: [
        "Mention specific methodologies like Agile or CI/CD integrations in relevant scenarios.",
        "Elaborate on how your decisions impacted project performance metrics."
      ],
      verdict: score >= 75 ? "Hire" : "Needs Improvement"
    });
  }

  try {
    const formattedAnswers = Object.entries(answers)
      .map(([q, a]) => `Q: ${q}\nA: ${a}`)
      .join("\n\n");

    const prompt = `
You are an expert technical interviewer evaluating a candidate for the role: ${role}

Evaluate their answers and assign scores, highlights, and improvements.
Answers:
"""
${formattedAnswers}
"""

Output ONLY a valid JSON object in this format:
{
  "score": 80,
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "suggestions": ["suggestion 1", "suggestion 2"],
  "verdict": "Hire" or "Needs Improvement"
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json(result);
  } catch (err) {
    console.error("OpenAI Scoring Error:", err);
    res.status(500).json({ error: "AI feedback evaluation failed" });
  }
});

/* -------------------------------------------------------------
 * 5. POST /api/interview/save - Save interview log
 * ------------------------------------------------------------- */
app.post("/api/interview/save", (req, res) => {
  try {
    const interviewData = req.body;
    interviewData.id = Date.now().toString();
    interviewData.timestamp = new Date().toISOString();

    console.log(`💾 Saving interview log for ${interviewData.role}`);

    let data = [];
    if (fs.existsSync(DATA_FILE)) {
      try {
        const fileContent = fs.readFileSync(DATA_FILE, "utf-8");
        data = JSON.parse(fileContent) || [];
      } catch (readErr) {
        console.error("Error reading interviews file, starting clean:", readErr);
      }
    }

    data.push(interviewData);
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");

    res.json({ success: true, message: "Interview saved successfully", id: interviewData.id });
  } catch (err) {
    console.error("Save interview error:", err);
    res.status(500).json({ error: "Failed to save interview" });
  }
});

// Start backend server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 AI Mock Interview Backend running on http://localhost:${PORT}`);
});
