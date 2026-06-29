export function speak(text, personality = "calm") {
  const utterance = new SpeechSynthesisUtterance(text);

  if (personality === "friendly") {
    utterance.rate = 0.95;
    utterance.pitch = 1.2;
  }

  if (personality === "strict") {
    utterance.rate = 1.05;
    utterance.pitch = 0.9;
  }

  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}