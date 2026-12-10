export type Identifier =
  | { kind: "email"; value: string }
  | { kind: "phone"; value: string };

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeEgyptPhone(input: string): string | null {
  let digits = input
    .replace(/[\s\-()]/g, "")
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));

  if (digits.startsWith("+20")) digits = digits.slice(3);
  else if (digits.startsWith("0020")) digits = digits.slice(4);
  else if (digits.startsWith("20") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);

  return /^1[0125]\d{8}$/.test(digits) ? `+20${digits}` : null;
}

export function parseIdentifier(input: string): Identifier | null {
  const raw = input.trim();

  if (raw.includes("@")) {
    const email = raw.toLowerCase();
    const valid = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return valid ? { kind: "email", value: email } : null;
  }

  const phone = normalizeEgyptPhone(raw);
  return phone ? { kind: "phone", value: phone } : null;
}
