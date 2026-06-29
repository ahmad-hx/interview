import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getATSScore } from "../services/atsApi";

export default function ATSScore() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ats, setATS] = useState(null);

  // Safety check
  useEffect(() => {
    if (!state?.role || !state?.resumeText) {
      setError("Missing resume text or role selection. Please go back.");
      setLoading(false);
    }
  }, [state]);

  // Fetch ATS score from backend
  useEffect(() => {
    if (!state?.role || !state?.resumeText) return;

    async function fetchATS() {
      try {
        setLoading(true);
        const data = await getATSScore(state.role, state.resumeText);
        setATS(data);
      } catch (err) {
        console.error(err);
        setError("Failed to calculate ATS score. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    }

    fetchATS();
  }, [state]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 mb-4"></div>
        <p className="text-lg text-slate-300">Analyzing resume compatibility with ATS...</p>
      </div>
    );
  }

  if (error || !ats) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">{error || "ATS Evaluation Failed"}</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4 text-white">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl max-w-2xl w-full">
        
        <h2 className="text-3xl font-bold mb-1 tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
          ATS Resume Score
        </h2>
        <p className="text-slate-400 mb-6 text-sm">
          Target Role: <span className="text-teal-400 font-semibold">{state.role}</span>
        </p>

        {/* OVERALL SCORE DISPLAY */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6 text-center">
          <p className="text-sm text-slate-300 font-medium mb-2">Overall ATS Score</p>
          <div className="w-full bg-slate-700/50 h-5 rounded-full mb-3 overflow-hidden p-0.5 border border-white/5">
            <div
              className="bg-gradient-to-r from-teal-400 to-indigo-500 h-full rounded-full transition-all duration-1000"
              style={{ width: `${ats.overallScore}%` }}
            />
          </div>
          <p className="text-4xl font-extrabold text-white">{ats.overallScore}%</p>
          <p className="text-xs text-indigo-300 mt-1 uppercase tracking-wider font-semibold">
            Verdict: {ats.verdict || "Evaluated"}
          </p>
        </div>

        {/* BREAKDOWN */}
        <div className="space-y-4 mb-6">
          <h3 className="font-semibold text-slate-200 border-b border-white/10 pb-1.5 text-sm uppercase tracking-wider">
            Match Breakdown
          </h3>
          <ScoreRow label="Experience Alignment" value={ats.breakdown?.experience ?? 75} color="from-teal-400 to-teal-500" />
          <ScoreRow label="Skills Match" value={ats.breakdown?.skills ?? 70} color="from-blue-400 to-blue-500" />
          <ScoreRow label="Keyword Density" value={ats.breakdown?.keywords ?? 65} color="from-indigo-400 to-indigo-500" />
        </div>

        {/* STRENGTHS */}
        {ats.strengths && ats.strengths.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-emerald-400 mb-2 text-sm uppercase tracking-wider">
              Key Strengths
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
              {ats.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {/* MISSING KEYWORDS */}
        {ats.missingKeywords && ats.missingKeywords.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-rose-400 mb-2 text-sm uppercase tracking-wider">
              Missing Keywords / Areas to Add
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
              {ats.missingKeywords.map((k, i) => (
                <li key={i}>{k}</li>
              ))}
            </ul>
          </div>
        )}

        {/* REC COMM */}
        {ats.recruiterFeedback && (
          <div className="p-4 bg-white/5 border border-white/5 rounded-xl mb-6">
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Recruiter Feedback</p>
            <p className="text-slate-300 text-sm italic">
              "{ats.recruiterFeedback}"
            </p>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={() =>
            navigate("/interview", {
              state: {
                role: state.role,
                resumeText: state.resumeText,
                atsScore: ats.overallScore,
              },
            })
          }
          className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 py-3.5 rounded-xl font-semibold tracking-wide shadow-lg hover:shadow-indigo-500/20 transition duration-300 text-center"
        >
          Start AI Mock Interview
        </button>

      </div>
    </div>
  );
}

function ScoreRow({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold">{value}%</span>
      </div>
      <div className="bg-slate-700/50 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/5">
        <div
          className={`bg-gradient-to-r ${color} h-full rounded-full`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
