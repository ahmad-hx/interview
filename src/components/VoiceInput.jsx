import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export default function VoiceInput({ onResult }) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript.trim()) {
        onResult(transcript);
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
  }, [onResult]);

  const startListening = () => {
    if (!supported) return;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setListening(true);
      } catch (err) {
        console.error("Error starting speech recognition:", err);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        setListening(false);
      } catch (err) {
        console.error("Error stopping speech recognition:", err);
      }
    }
  };

  if (!supported) {
    return (
      <div className="text-xs text-slate-400 mt-2 italic">
        🎤 Voice answers not supported in this browser. Please type your response.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 mt-3">
      {!listening ? (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={startListening}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-teal-500/10 transition"
        >
          🎤 Talk Instead
        </motion.button>
      ) : (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={stopListening}
          className="px-4 py-2.5 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-rose-500/10 animate-pulse transition"
        >
          ⏹ Stop Recording
        </motion.button>
      )}

      {listening && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-emerald-400 font-medium"
        >
          Listening to your voice... Speak clearly.
        </motion.span>
      )}
    </div>
  );
}
