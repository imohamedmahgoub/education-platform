// Pure rules for quizzes and homework (no database access)

export const HOMEWORK_TOTAL = 10;
export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_LESSON = 5;

export function gradeQuiz(correct: number[], answers: number[]) {
  return correct.reduce((score, value, i) => score + (answers[i] === value ? 1 : 0), 0);
}

export function isPastDue(dueAt: Date | null, now = new Date()) {
  return dueAt !== null && now.getTime() > dueAt.getTime();
}

// Blank choices are dropped, and the correct index follows its choice
export function normalizeQuestion(text: string, choices: string[], correct: number) {
  const question = text.trim();
  const filled = choices.map((c, i) => ({ text: c.trim(), i })).filter((c) => c.text);
  const correctIndex = filled.findIndex((c) => c.i === correct);

  if (question.length < 2 || question.length > 500) return null;
  if (filled.length < 2 || correctIndex < 0 || filled.some((c) => c.text.length > 200)) return null;

  return { text: question, options: filled.map((c) => c.text), correctIndex };
}

export function isPdf(bytes: Uint8Array) {
  return [0x25, 0x50, 0x44, 0x46, 0x2d].every((value, i) => bytes[i] === value); // "%PDF-"
}
