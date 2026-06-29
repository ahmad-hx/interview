export async function getDynamicQuestions(role, resumeText) {
  const res = await fetch("http://localhost:5000/api/interview/questions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role,
      resumeText,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch questions");
  }

  return res.json();
}