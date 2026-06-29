import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import VoiceInput from "../components/VoiceInput";
import InterviewTimer from "../components/InterviewTimer";
import VoiceInterviewer from "../components/VoiceInterviewer";
import InterviewProgress from "../components/InterviewProgress";
import { speak } from "../utils/speak";
import { getDynamicQuestions } from "../services/questionApi";

export default function Interview() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // Safety checks
  if (!state || !state.role || !state.resumeText) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">No active session found ❌</p>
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

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load questions from backend
  useEffect(() => {
    async function loadQuestions() {
      try {
        setLoading(true);
        const res = await getDynamicQuestions(state.role, state.resumeText);
        setQuestions(res.questions || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load interview questions. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [state.role, state.resumeText]);

  // AI voice intro
  useEffect(() => {
    if (questions.length > 0 && currentIndex === 0) {
      speak(
        `Welcome to your AI mock interview for the ${state.role} role. I will ask you ${questions.length} questions. Please answer each question clearly. Let's begin with the first question.`,
        "professional"
      );
    }
  }, [questions]);

  // AI voice asks question when current question index changes
  useEffect(() => {
    if (questions.length > 0) {
      // Delay slightly to allow transition or previous text to cancel
      const timer = setTimeout(() => {
        speak(questions[currentIndex], "friendly");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, questions]);

  const handleTimeUp = () => {
    // Force finish interview when overall time runs out
    alert("Time is up! Submitting your interview answers.");
    submitInterview({ ...answers, [questions[currentIndex]]: currentAnswer || "No answer provided (timeout)." });
  };

  const nextQuestion = () => {
    if (!currentAnswer.trim()) {
      alert("Please answer the question. You can use voice input or type your answer.");
      return;
    }

    const updatedAnswers = {
      ...answers,
      [questions[currentIndex]]: currentAnswer,
    };

    setAnswers(updatedAnswers);
    setCurrentAnswer("");

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      submitInterview(updatedAnswers);
    }
  };

  const submitInterview = (finalAnswers) => {
    navigate("/feedback", {
      state: {
        role: state.role,
        answers: finalAnswers,
        atsScore: state.atsScore || 0,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 mb-4"></div>
        <p className="text-lg text-slate-300">Generating customized interview questions based on your resume...</p>
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">{error || "No questions generated."}</p>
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
        
        {/* HEADER */}
        <div className="flex justify-between items-start mb-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
              Interview: {state.role}
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              Click the audio repeat button if you need to hear the question again.
            </p>
          </div>
          {/* TIMER */}
          <InterviewTimer duration={300} onTimeUp={handleTimeUp} />
        </div>

        {/* PROGRESS */}
        <InterviewProgress current={currentIndex} total={questions.length} />

        {/* VOICE AVATAR COMPONENT */}
        <VoiceInterviewer question={questions[currentIndex]} />

        {/* TEXT ANSWER INPUT */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Your Response
          </label>
          <textarea
            rows="5"
            placeholder="Type your response here or use the Talk Button below to record your response..."
            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:outline-none transition"
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
          />
        </div>

        {/* INPUTS / ACTIONS */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center sm:justify-between gap-4">
          <VoiceInput onResult={(text) => setCurrentAnswer((prev) => (prev ? prev + " " + text : text))} />
          
          <button
            onClick={nextQuestion}
            className="bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 py-3 px-8 rounded-xl font-semibold tracking-wide shadow-lg hover:shadow-indigo-500/20 transition duration-300 text-center text-sm"
          >
            {currentIndex + 1 < questions.length ? "Next Question" : "Finish Interview"}
          </button>
        </div>

      </div>
    </div>
  );
}