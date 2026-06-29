import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ResumeUpload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const MAX_SIZE_MB = 100;

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    const sizeMB = selected.size / (1024 * 1024);
    if (sizeMB > MAX_SIZE_MB) {
      setError("File size must be under 100 MB");
      return;
    }

    if (
      ![
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ].includes(selected.type) &&
      !selected.name.endsWith(".pdf") &&
      !selected.name.endsWith(".doc") &&
      !selected.name.endsWith(".docx")
    ) {
      setError("Only PDF or DOC/DOCX allowed");
      return;
    }

    setError("");
    setFile(selected);
  };

  const continueNext = async () => {
    if (!file) {
      setError("Please upload your resume");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("resume", file);

      console.log("📤 Uploading resume to backend...");
      const response = await fetch("http://localhost:5000/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to parse the resume file. Make sure the backend server is running.");
      }

      const data = await response.json();
      console.log("✅ Resume parsed successfully.");

      navigate("/roles", {
        state: { resumeText: data.text },
      });
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to upload and parse resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl max-w-md w-full text-white">
        <h1 className="text-3xl font-bold mb-2 tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
          AI Interviewer
        </h1>
        <p className="text-slate-300 mb-6 text-sm">
          Upload your resume (PDF or DOCX) to get started with your customized AI interview.
        </p>

        <div className="border-2 border-dashed border-slate-600 hover:border-indigo-400 rounded-xl p-6 mb-6 text-center transition cursor-pointer relative group">
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            disabled={loading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center">
            <span className="text-4xl mb-2 group-hover:scale-110 transition duration-300">📁</span>
            <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition">
              {file ? "Change File" : "Choose Resume File"}
            </span>
            <span className="text-xs text-slate-400 mt-1">PDF, DOC, DOCX up to 100MB</span>
          </div>
        </div>

        {file && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-slate-300 mb-4 flex items-center justify-between">
            <span className="truncate pr-2">📄 {file.name}</span>
            <span className="text-xs text-slate-400 shrink-0">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
          </div>
        )}

        {error && (
          <p className="text-rose-400 text-sm mb-4 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg">
            ⚠️ {error}
          </p>
        )}

        <button
          onClick={continueNext}
          disabled={loading || !file}
          className={`w-full py-3.5 rounded-xl font-semibold tracking-wide transition duration-300 text-center flex items-center justify-center gap-2
            ${
              loading || !file
                ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                : "bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white shadow-lg hover:shadow-indigo-500/20"
            }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Parsing Resume...
            </>
          ) : (
            "Upload & Continue"
          )}
        </button>
      </div>
    </div>
  );
}