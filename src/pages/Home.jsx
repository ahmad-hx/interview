import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md text-center">
        <h1 className="text-3xl font-bold mb-4">
          AI Mock Interview
        </h1>

        <p className="text-slate-600 mb-8">
          Practice interviews without fear.  
          Get feedback. Improve fast.
        </p>

        <button
          onClick={() => navigate("/roles")}
          className="bg-black text-white px-6 py-3 rounded-xl hover:bg-slate-800 transition"
        >
          Start Interview
        </button>
      </div>
    </div>
  );
}