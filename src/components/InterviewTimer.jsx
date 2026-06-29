import { useEffect, useState } from "react";

export default function InterviewTimer({ duration = 120, onTimeUp }) {
  const [time, setTime] = useState(duration);

  useEffect(() => {
    if (time <= 0) {
      if (onTimeUp) onTimeUp();
      return;
    }
    const timer = setTimeout(() => setTime(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [time, onTimeUp]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="text-right text-sm text-slate-400 font-mono mb-2">
      ⏱️ Time Remaining: <span className="text-rose-400 font-semibold">{formatTime(time)}</span>
    </div>
  );
}
