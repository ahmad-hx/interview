import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

const ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "AI / ML Engineer",
  "DevOps Engineer",
  "Product Manager",
  "UI/UX Designer",
  "Business Analyst",
  "Digital Marketer",
];

export default function RoleSelect() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("");

  // Safety check
  if (!state?.resumeText) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-xl">
          <p className="text-xl font-bold mb-4">No resume data found ❌</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
          >
            Go Back to Upload
          </button>
        </div>
      </div>
    );
  }

  const continueNext = () => {
    if (!selectedRole) {
      alert("Please select a role");
      return;
    }

    navigate("/ats-score", {
      state: {
        role: selectedRole,
        resumeText: state.resumeText,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4 text-white">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl max-w-xl w-full">
        <h2 className="text-3xl font-bold mb-2 tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
          Select Interview Role
        </h2>
        <p className="text-slate-300 mb-6 text-sm">
          Select the position you want to simulate an interview for. Questions will be generated based on your resume matching this role.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {ROLES.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`p-4 border rounded-xl text-left transition duration-300 font-medium
                ${
                  selectedRole === role
                    ? "bg-gradient-to-r from-teal-500 to-indigo-600 border-teal-400 text-white shadow-md shadow-indigo-500/20"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300 hover:text-white"
                }`}
            >
              {role}
            </button>
          ))}
        </div>

        <button
          onClick={continueNext}
          className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 py-3.5 rounded-xl font-semibold tracking-wide shadow-lg hover:shadow-indigo-500/20 transition duration-300"
        >
          Calculate ATS Score
        </button>
      </div>
    </div>
  );
}