const COMMON_SKILLS = [
  "react", "javascript", "node", "express", "mongodb",
  "html", "css", "tailwind", "python", "java", "sql"
];

export function extractSkillsFromText(text) {
  const lower = text.toLowerCase();
  return COMMON_SKILLS.filter(skill => lower.includes(skill));
}