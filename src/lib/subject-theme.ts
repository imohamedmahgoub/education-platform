import type { CSSProperties } from "react";

// slug: [dark colour, bright colour, three background symbols]
const themes: Record<string, [string, string, string]> = {
  biology: ["#14532d", "#22a06b", "🧬 🍃 🔬"],
  math: ["#1e3a8a", "#3b82f6", "π ∑ √"],
  physics: ["#312e81", "#7c6cf0", "⚛ 🧲 λ"],
  chemistry: ["#6b2154", "#c0448f", "⚗ 🧪 ⬡"],
  science: ["#0f4c5c", "#1c9aa6", "🔭 🧪 🌱"],
  "integrated-science": ["#0f4c5c", "#1c9aa6", "⚛ 🧬 🌍"],
  arabic: ["#7c2d12", "#c2692f", "ض ع ق"],
  english: ["#7f1d1d", "#d04a4a", "A b C"],
  "second-language": ["#4c1d95", "#8b5cf6", "é ñ ü"],
  history: ["#5c3d14", "#a9782f", "🏛 📜 ⏳"],
  geography: ["#064e3b", "#2b8a9e", "🌍 🧭 ⛰"],
  social: ["#5c3d14", "#3f8f6b", "🌍 🏛 🧭"],
  religion: ["#134e4a", "#2f8f83", "✦ ❋ ✧"],
  philosophy: ["#3b3560", "#7d73a8", "Φ ? ∴"],
  psychology: ["#5b214f", "#a85d9c", "Ψ 🧠 ♡"],
  statistics: ["#123a63", "#2f7fc1", "📊 σ %"],
  programming: ["#0f172a", "#2563eb", "</> { } ;"],
  ict: ["#0f2b46", "#0e8fb3", "💻 ⌨ 📡"],
  pe: ["#7c3a0a", "#e07b24", "⚽ 🏃 🏀"],
  "national-education": ["#7f1d1d", "#b45309", "★ 🏛 ✦"],
  "financial-culture": ["#14532d", "#b08a1e", "💰 📈 %"],
  economics: ["#1f3a5f", "#3d7ea6", "💹 📊 ％"],
  accounting: ["#164e3f", "#2e8b6e", "🧮 ＋ ％"],
  "business-management": ["#1f2a44", "#4a6fa5", "💼 📈 🤝"],
};

export function getSubjectTheme(slug: string) {
  const theme = themes[slug];
  if (!theme) return null;
  const [dark, bright, symbols] = theme;
  const [a, b, c] = symbols
    .split(" ")
    .map((s) => s.replace("<", "&lt;").replace(">", "&gt;"));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" fill="${bright}" font-size="40" font-family="sans-serif" font-weight="700"><text x="20" y="60" opacity="0.14">${a}</text><text x="150" y="140" opacity="0.14">${b}</text><text x="50" y="225" opacity="0.14">${c}</text></svg>`;

  return {
    page: {
      backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}"), radial-gradient(circle at 100% 0%, ${bright}33, transparent 55%)`,
    },
    // Optional photo: public/subjects/<slug>.jpg
    hero: {
      backgroundImage: `linear-gradient(135deg, ${dark}e6, ${bright}99), url("/subjects/${slug}.jpg"), linear-gradient(135deg, ${dark}, ${bright})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      "--art": `url("/subjects/${slug}.svg")`,
    } as CSSProperties,
  };
}
