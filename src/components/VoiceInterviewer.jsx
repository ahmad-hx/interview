import { useEffect } from "react";
import { speak } from "../utils/speak";

export default function VoiceInterviewer({ question }) {
  const speakQuestion = () => {
    if (question) {
      speak(question, "friendly");
    }
  };

  useEffect(() => {
    if (question) speakQuestion();
  }, [question]);

  return (
    <div className="bg-white/5 rounded-xl p-4 shadow border border-white/10 mb-4">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-teal-500 text-white flex items-center justify-center text-lg">
          🤖
        </div>
        <div className="flex-1">
          <p className="text-slate-200 text-sm font-medium">
            AI Interviewer is asking the question:
          </p>
        </div>
        <button
          onClick={speakQuestion}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
        >
          🔊 Repeat Question
        </button>
      </div>
    </div>
  );
}
