"use client";

import { useLanguage } from "@/app/language-provider";

type Head = "wild" | "turban" | "short" | "long" | "bald" | "bun" | "fez";
// [Arabic name, English name, headwear/hair, hair colour, outfit colour, beard, glasses]
type Scholar = [string, string, Head, string, string, boolean?, boolean?];

const scholars: Record<string, Scholar> = {
  physics: ["أينشتاين", "Einstein", "wild", "#e5e7eb", "#6b5b4b"],
  arabic: ["المتنبي", "Al-Mutanabbi", "turban", "#f5efe0", "#7c2d12", true],
  math: ["الخوارزمي", "Al-Khwarizmi", "turban", "#f5efe0", "#1e3a8a", true],
  chemistry: ["جابر بن حيان", "Jabir ibn Hayyan", "turban", "#e8d9b0", "#6b2154", true],
  biology: ["داروين", "Darwin", "bald", "#e5e7eb", "#2f4f3a", true],
  science: ["ابن الهيثم", "Ibn al-Haytham", "turban", "#f5efe0", "#0f4c5c", true],
  "integrated-science": ["البيروني", "Al-Biruni", "turban", "#dbe7f0", "#14532d", true],
  english: ["شكسبير", "Shakespeare", "long", "#5b3a22", "#3f1d38", true],
  "second-language": ["رفاعة الطهطاوي", "Rifa'a al-Tahtawi", "fez", "#b91c1c", "#1f2937", true],
  history: ["الطبري", "Al-Tabari", "turban", "#f5efe0", "#5c3d14", true],
  social: ["ابن بطوطة", "Ibn Battuta", "turban", "#e8d9b0", "#3f6b4f", true],
  geography: ["الإدريسي", "Al-Idrisi", "turban", "#f5efe0", "#155e75", true],
  philosophy: ["ابن رشد", "Ibn Rushd", "turban", "#f5efe0", "#3b3560", true],
  psychology: ["فرويد", "Freud", "bald", "#d1d5db", "#374151", true, true],
  statistics: ["فلورنس نايتنجيل", "Florence Nightingale", "bun", "#6b4423", "#1f3a5f"],
  programming: ["آدا لوفليس", "Ada Lovelace", "bun", "#3b2416", "#6d28d9"],
  ict: ["آلان تورنج", "Alan Turing", "short", "#3b2416", "#334155"],
  pe: ["بيير دي كوبرتان", "Pierre de Coubertin", "short", "#9ca3af", "#1f2937"],
  "national-education": ["سعد زغلول", "Saad Zaghloul", "fez", "#b91c1c", "#292524"],
  "financial-culture": ["طلعت حرب", "Talaat Harb", "fez", "#b91c1c", "#14532d", false, true],
  accounting: ["لوكا باتشولي", "Luca Pacioli", "short", "#5b3a22", "#57534e"],
  "business-management": ["بيتر دراكر", "Peter Drucker", "bald", "#d1d5db", "#1f2a44", false, true],
};

// Glowing writing for each subject
const formulas: Record<string, string> = {
  physics: "E=mc²|F=ma|λ=h/p|⚛", math: "x=(−b±√Δ)/2a|∑ n²|π r²|∫ f(x)dx",
  chemistry: "2H₂+O₂→2H₂O|C₆H₆|pH=7|⚗", biology: "🧬|C₆H₁₂O₆|DNA → RNA|🍃",
  arabic: "الخيلُ والليلُ|ض|فاعِلُنْ|✒", english: "To be|Aa Bb|Verb + ing|✒",
  history: "📜|1798|1919|🏛", geography: "30° N|31° E|🧭|🌍",
  programming: "if (x) { }|</>|O(n log n)|0 1 1 0",
};

// Side view of the scholar looking up at the sky (faces left)
const hairShapes: Record<Head, string> = {
  wild: "M150 120Q120 70 175 62Q190 25 240 48Q300 40 300 95Q345 120 310 160Q335 205 280 205Q245 225 235 185Q250 130 200 105Q180 95 150 120Z",
  turban: "M142 108Q140 35 230 40Q310 48 292 130L150 118Z",
  short: "M150 108Q160 50 235 58Q295 70 282 170Q250 175 232 130Q200 100 150 108Z",
  long: "M150 108Q165 45 240 55Q310 80 290 240Q240 250 235 150Q205 100 150 108Z",
  bald: "M235 120Q290 115 282 190Q245 200 235 120Z",
  bun: "M150 108Q165 50 230 58Q270 30 310 65Q325 110 285 120Q290 180 245 185Q235 110 150 108Z",
  fez: "M168 80L185 15L268 25L272 92Z",
};

// [sky top, sky bottom, glow colour, motion, ground shape]
type Scene = [string, string, string, string, string];
const dunes = "M0 70Q25 35 50 70T100 55V100H0Z";
const waves = "M0 60Q12 45 25 60T50 60T75 60T100 60V100H0Z";
const hills = "M0 80Q20 40 45 75T100 50V100H0Z";
const pyramids = "M0 90L22 40L44 90L60 60L82 90L100 75V100H0Z";
const city = "M0 100V70H10V45H20V75H32V30H44V65H58V50H68V80H80V35H90V60H100V100Z";
const flat = "M0 85H100V100H0Z";

const scenes: Record<string, Scene> = {
  physics: ["#050d1f", "#1b4a7a", "#6fc4ff", "twinkle", ""],
  math: ["#0b1650", "#2342a8", "#9db8ff", "spin", ""],
  chemistry: ["#2a0b2e", "#8a2a63", "#ff9ad5", "rise", flat],
  biology: ["#04231a", "#147a55", "#8dffc0", "float", hills],
  science: ["#062a30", "#11717c", "#8ff5ff", "rise", hills],
  "integrated-science": ["#0a1f3a", "#0f6b63", "#a8ffe8", "float", hills],
  arabic: ["#2b1240", "#c4622d", "#ffd28a", "sway", dunes],
  english: ["#2a0d0d", "#7a2e2e", "#ffd9c2", "fall", city],
  "second-language": ["#1e0f3d", "#6b3fb0", "#e2ccff", "sway", city],
  history: ["#3a2408", "#b0782a", "#ffe0a0", "drift-side", pyramids],
  social: ["#2a2408", "#4f7a4a", "#f1e6a8", "drift-side", pyramids],
  geography: ["#041c33", "#12808f", "#a5ecff", "sway", waves],
  religion: ["#052b29", "#14665c", "#f3dc9a", "spin", ""],
  philosophy: ["#141027", "#4a3f78", "#d6ccff", "pulse", hills],
  psychology: ["#24081f", "#7d3a72", "#ffc4ee", "pulse", ""],
  statistics: ["#081a33", "#1c5f99", "#9fd4ff", "grow", city],
  programming: ["#020b06", "#063a1e", "#4dff8a", "fall", ""],
  ict: ["#031420", "#0a5574", "#6fe6ff", "fall", city],
  pe: ["#3a1604", "#d0691a", "#fff0c2", "bounce", flat],
  "national-education": ["#2b0a0a", "#8f3a12", "#ffd36b", "twinkle", pyramids],
  "financial-culture": ["#06210f", "#4d6b1d", "#ffe27a", "grow", city],
  accounting: ["#05231c", "#1f6e55", "#b8ffd9", "grow", flat],
  "business-management": ["#0b1224", "#35568a", "#c9dcff", "rise", city],
};

// Fixed positions keep the server and browser markup identical
const stars = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 137.5) % 100, y: (i * 61.8 + i * i * 0.7) % 100, big: i % 9 === 0,
}));

// [orbit radius, planet size, colour, seconds per turn]
const planets: [number, number, string, number][] = [
  [80, 7, "#b8b2a7", 6], [120, 11, "#e8c07a", 10], [165, 12, "#4f9dff", 14], [210, 9, "#e2674a", 19],
  [280, 30, "#d9a066", 30], [350, 24, "#e6cf8b", 40], [415, 17, "#8fd8e0", 52], [470, 16, "#4a6fe0", 65],
];

function SolarSystem() {
  return (
    <svg className="solar" viewBox="0 0 1000 1000" aria-hidden="true">
      <circle cx="500" cy="500" r="48" fill="#ffc94a" className="sun" />
      {planets.map(([r, size, color, seconds], i) => (
        <g key={r}>
          <circle cx="500" cy="500" r={r} fill="none" stroke="#ffffff" strokeOpacity="0.18" />
          <g className="orbit" style={{ animationDuration: `${seconds}s`, animationDelay: `${-i * 3}s` }}>
            <circle cx={500 + r} cy="500" r={size} fill={color} />
            {i === 5 && <ellipse cx={500 + r} cy="500" rx="44" ry="11" fill="none" stroke="#e6cf8b" strokeWidth="5" />}
          </g>
        </g>
      ))}
    </svg>
  );
}

function ChemistryLab() {
  const flask = "M-18 -70H18M-12 -70V-25L-48 45Q-55 62 -35 62H35Q55 62 48 45L12 -25V-70";
  return (
    <svg className="lab" viewBox="0 0 600 500" aria-hidden="true">
      <g transform="translate(150 130) rotate(55)">
        <g className="pour">
          <path d="M-32 14H32L48 45Q55 62 35 62H-35Q-55 62 -48 45Z" fill="#4dffb0" />
          <path d={flask} fill="none" stroke="#fff" strokeWidth="5" />
        </g>
      </g>
      <g transform="translate(450 130) rotate(-55)">
        <g className="pour">
          <path d="M-32 14H32L48 45Q55 62 35 62H-35Q-55 62 -48 45Z" fill="#ff5fc4" />
          <path d={flask} fill="none" stroke="#fff" strokeWidth="5" />
        </g>
      </g>
      <path className="drops" d="M220 120Q290 170 290 330" stroke="#4dffb0" />
      <path className="drops" d="M380 120Q310 170 310 330" stroke="#ff5fc4" />
      <path d="M235 320V440Q235 460 255 460H345Q365 460 365 440V320" fill="none" stroke="#fff" strokeWidth="6" />
      <path className="mix" d="M240 390H360V440Q360 455 345 455H255Q240 455 240 440Z" />
      <g className="boom">
        <path fill="#ffb02e" d="M300 170L325 270L410 215L365 300L470 320L370 345L430 430L330 385L300 480L270 385L170 430L230 345L130 320L235 300L190 215L275 270Z" />
        <circle cx="300" cy="325" r="55" fill="#fff3b0" />
      </g>
    </svg>
  );
}

export default function Scholar({ slug }: { slug: string }) {
  const { language } = useLanguage();
  const scholar = scholars[slug];
  const writing = (formulas[slug] ?? "✦|✧|?|★").split("|");
  const head = scholar?.[2];
  const [top, bottom, glow, motion, ground] =
    scenes[slug] ?? ["#0b1224", "#2b3f66", "#cfe0ff", "float", ""];

  return (
    <div className={`subject-sky scene-${slug}`} style={{
      background: `radial-gradient(ellipse at 75% 80%, ${glow}33, transparent 55%), linear-gradient(${top}, ${bottom})`,
      color: glow,
    }}>
      {/* Optional real artwork: public/subjects/<slug>-bg.jpg */}
      <div className="sky-photo" style={{ backgroundImage: `url("/subjects/${slug}-bg.jpg")` }} />
      <div aria-hidden="true">
        {stars.slice(0, motion === "twinkle" ? 90 : 25).map((star, i) => (
          <i key={i} className={star.big ? "star star-big" : "star"}
            style={{ left: `${star.x}%`, top: `${star.y}%`, animationDelay: `${(i % 7) * 0.5}s` }} />
        ))}
        {slug === "physics" && <SolarSystem />}
        {slug === "chemistry" && <ChemistryLab />}
        {Array.from({ length: slug === "physics" || slug === "chemistry" ? 4 : 16 }, (_, i) => (
          <span key={i} className={`sky-formula move-${motion}`} dir="auto"
            style={{ left: `${(i * 23 + 4) % 88}%`, top: `${(i * 37 + 9) % 86}%`, animationDelay: `${-i * 1.1}s` }}>
            {writing[i % writing.length]}
          </span>
        ))}
        {ground && (
          <svg className="sky-ground" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={ground} />
          </svg>
        )}
      </div>
      {scholar && head && (
        <svg className="sky-scholar" viewBox="0 0 400 500" role="img"
          aria-label={language === "ar" ? scholar[0] : scholar[1]}>
          <path d="M70 500Q90 300 190 265L255 245Q380 285 400 420V500Z" />
          <path d="M165 105Q185 70 235 80Q290 100 270 190L255 260L195 275L190 235Q160 240 152 215L160 200L150 188L160 178Q135 175 140 165L165 135Z" />
          {scholar[5] && <path d="M150 188Q125 260 190 285Q225 270 225 200Q200 215 150 188Z" />}
          <path className="sky-hair" d={hairShapes[head]} />
        </svg>
      )}
    </div>
  );
}
