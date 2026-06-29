import { useEffect, useState } from "react";

export default function QuestionTimer({ seconds, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    setTimeLeft(seconds);
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, onTimeUp]);

  return (
    <p className="text-sm text-rose-400 mb-3 font-semibold font-mono">
      ⏱️ Question Time Left: {timeLeft}s
    </p>
  );
}
