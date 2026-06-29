export async function getATSScore(role, resumeText) {
  const res = await fetch("http://localhost:5000/api/ats/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, resumeText }),
  });

  if (!res.ok) {
    throw new Error("ATS scoring failed");
  }

  return res.json();
}

// Alias for flexibility in frontend imports
export const calculateATSScore = getATSScore;