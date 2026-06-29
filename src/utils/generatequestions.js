export function generateQuestions(skills, role) {
  const questions = [];

  if (skills.includes("react")) {
    questions.push("Explain React hooks and how you use them.");
  }

  if (skills.includes("javascript")) {
    questions.push("Explain closures in JavaScript with an example.");
  }

  if (skills.includes("node")) {
    questions.push("How does Node.js handle asynchronous operations?");
  }

  questions.push(
    `Why are you interested in the ${role} role?`,
    "Explain a challenging project you worked on recently."
  );

  return questions.slice(0, 5); // limit questions
}