export function scoreAnswer(answer) {
  if (!answer) return 0;
  if (answer.length > 200) return 90;
  if (answer.length > 100) return 75;
  return 60;
}