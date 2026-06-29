import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { scoreInterview, saveInterview } from "../services/interviewApi";

export default function Feedback() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const savedRef = useRef(false);

  // Safety check
  if (!state || !state.role || !state.answers) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">No active interview feedback data found ❌</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const atsScore = state.atsScore ?? 0;

  // 1️⃣ Fetch feedback from backend
  useEffect(() => {
    async function fetchFeedback() {
      try {
        setLoading(true);
        const data = await scoreInterview(state.role, state.answers);
        setFeedback(data);
      } catch (err) {
        console.error(err);
        setError("Failed to generate AI interview evaluation. Make sure backend is running.");
      } finally {
        setLoading(false);
      }
    }
    fetchFeedback();
  }, [state.role, state.answers]);

  // 2️⃣ Save interview logs to backend once feedback arrives (prevent double call using ref)
  useEffect(() => {
    if (feedback && !savedRef.current) {
      savedRef.current = true;
      saveInterview({
        role: state.role,
        answers: state.answers,
        score: feedback.score,
        verdict: feedback.verdict || (feedback.score >= 70 ? "Hire" : "Needs Improvement"),
        atsScore,
      }).catch((saveErr) => {
        console.error("Non-blocking save failure:", saveErr);
      });
    }
  }, [feedback, state.role, state.answers, atsScore]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 mb-4"></div>
        <p className="text-lg text-slate-300">Evaluating your answers and compiling feedback...</p>
      </div>
    );
  }

  if (error || !feedback) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">{error || "AI Scoring Failed"}</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  const finalVerdict =
    atsScore >= 60 && feedback.score >= 70
      ? "Hire"
      : "Needs Improvement";

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4 text-white">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl max-w-xl w-full">
        
        <h2 className="text-3xl font-bold mb-1 tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
          AI Interview Feedback
        </h2>
        <p className="text-slate-400 mb-6 text-sm">
          Target Role: <span className="text-teal-400 font-semibold">{state.role}</span>
        </p>

        {/* FEEDBACK SCORE DISPLAY */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6 text-center">
          <p className="text-sm text-slate-300 font-medium mb-2">AI Interview Score</p>
          <div className="w-full bg-slate-700/50 h-5 rounded-full mb-3 overflow-hidden p-0.5 border border-white/5">
            <div
              className="bg-gradient-to-r from-teal-400 to-indigo-500 h-full rounded-full transition-all duration-1000"
              style={{ width: `${feedback.score}%` }}
            />
          </div>
          <p className="text-4xl font-extrabold text-white">{feedback.score}%</p>
          <p className="text-xs text-indigo-300 mt-1 uppercase tracking-wider font-semibold">
            Interview Verdict: {feedback.verdict || (feedback.score >= 70 ? "Hire" : "Needs Improvement")}
          </p>
        </div>

        {/* STRENGTHS */}
        {feedback.strengths && feedback.strengths.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-emerald-400 mb-2 text-sm uppercase tracking-wider">
              Interview Strengths
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
              {feedback.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {/* WEAKNESSES */}
        {feedback.weaknesses && feedback.weaknesses.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-rose-400 mb-2 text-sm uppercase tracking-wider">
              Areas to Improve
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
              {feedback.weaknesses.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* SUGGESTIONS */}
        {feedback.suggestions && feedback.suggestions.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-sky-400 mb-2 text-sm uppercase tracking-wider">
              AI Recommendations
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
              {feedback.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={() =>
            navigate("/final-verdict", {
              state: {
                role: state.role,
                atsScore,
                interviewScore: feedback.score,
                finalVerdict,
                answers: state.answers,
              },
            })
          }
          className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 py-3.5 rounded-xl font-semibold tracking-wide shadow-lg hover:shadow-indigo-500/20 transition duration-300 text-center"
        >
          View Final Decision
        </button>

      </div>
    </div>
  );
}