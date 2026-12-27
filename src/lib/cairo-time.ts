const wall = (ms: number) =>
  new Date(ms).toLocaleString("sv-SE", { timeZone: "Africa/Cairo" }).slice(0, 16).replace(" ", "T");

/** Value for a datetime-local input, in Cairo time. */
export const toCairoInput = (date: string | Date) => wall(new Date(date).getTime());

/** Reads a datetime-local value as Cairo time, whatever the server's zone is. */
export function fromCairoInput(value: string): Date {
  const guess = Date.parse(`${value.slice(0, 16)}Z`);
  if (Number.isNaN(guess)) return new Date(NaN);
  const offset = (ms: number) => Date.parse(`${wall(ms)}Z`) - ms;
  return new Date(guess - offset(guess - offset(guess)));
}
