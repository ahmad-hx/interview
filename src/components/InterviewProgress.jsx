import { motion } from "framer-motion";

export default function InterviewProgress({ current, total }) {
  const percent = total > 0 ? ((current + 1) / total) * 100 : 0;

  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1 text-slate-300">
        <span>Interview Progress</span>
        <span>{current + 1}/{total}</span>
      </div>

      <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden p-0.5 border border-white/5">
        <motion.div
          className="h-full bg-gradient-to-r from-teal-400 to-indigo-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  );
}
