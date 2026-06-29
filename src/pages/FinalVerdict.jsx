import { useLocation, useNavigate } from "react-router-dom";
import generateInterviewPDF from "../utils/generateInterviewPDF";

export default function FinalVerdict() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">No active final decision found ❌</p>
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

  const downloadReport = () => {
    generateInterviewPDF({
      role: state.role,
      score: state.interviewScore,
      answers: state.answers || {},
    });
  };

  const isHire = state.finalVerdict === "Hire";

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4 text-white">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl max-w-xl w-full">
        
        <h2 className="text-3xl font-bold mb-6 tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent text-center">
          Final Recruiter Verdict
        </h2>

        {/* DECISION CARD */}
        <div className={`p-6 rounded-xl mb-6 text-center border font-semibold ${
          isHire
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
            : "bg-rose-500/10 border-rose-500/30 text-rose-400"
        }`}>
          <span className="text-5xl mb-2 block">{isHire ? "🎉" : "📋"}</span>
          <p className="text-xs uppercase tracking-wider text-slate-300 font-medium">Verdict</p>
          <p className="text-3xl font-extrabold">{state.finalVerdict}</p>
        </div>

        {/* DETAILS TABLE */}
        <div className="space-y-4 mb-8 bg-white/5 border border-white/5 rounded-xl p-6">
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-slate-400 text-sm">Target Role</span>
            <span className="font-semibold text-sm">{state.role}</span>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-slate-400 text-sm">ATS Match score</span>
            <span className="font-semibold text-sm">{state.atsScore}%</span>
          </div>
          <div className="flex justify-between pb-1">
            <span className="text-slate-400 text-sm">AI Interview score</span>
            <span className="font-semibold text-sm text-teal-400">{state.interviewScore}%</span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-col gap-3">
          <button
            onClick={downloadReport}
            className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 py-3.5 rounded-xl font-semibold tracking-wide shadow-lg hover:shadow-indigo-500/20 transition duration-300 text-center text-sm flex items-center justify-center gap-2"
          >
            <span>📥 Download Interview Report (PDF)</span>
          </button>
          
          <button
            onClick={() => navigate("/")}
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl font-semibold tracking-wide transition duration-300 text-center text-sm text-slate-300 hover:text-white"
          >
            Start New Assessment
          </button>
        </div>

      </div>
    </div>
  );
}
