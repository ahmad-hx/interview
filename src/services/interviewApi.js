export async function scoreInterview(role, answers) {
  console.log("📤 Submitting answers for scoring...", { role, answers });
  const res = await fetch("http://localhost:5000/api/interview/score", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role,
      answers,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to score interview");
  }

  return res.json();
}

export async function saveInterview(data) {
  console.log("📤 Saving interview log...", data);
  const res = await fetch("http://localhost:5000/api/interview/save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to save interview");
  }

  return res.json();
}