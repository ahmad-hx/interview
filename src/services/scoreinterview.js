// src/services/interviewApi.js

export async function scoreInterview(role, answers) {
  const response = await fetch("http://localhost:5000/api/interview/score", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role,
      answers,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to score interview");
  }

  return response.json();
}