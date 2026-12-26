// Hand-drawn style shapes floating behind the admin and teacher pages
const art = {
  admin: [
    "M50 34a16 16 0 1 0 1 0M50 12v12M50 76v12M12 50h12M76 50h12M23 23l9 9M68 68l9 9M77 23l-9 9M32 68l-9 9",
    "M12 88h78M22 86V60h12v26M45 87V40h12v46M68 86V20h12v66",
    "M50 10l34 12q1 48-34 68Q15 70 16 22ZM34 49l12 12 22-25",
    "M16 24h68v62H16ZM16 40h68M32 14v18M68 14v18M30 55h10M50 55h10M30 70h10",
    "M38 22a14 14 0 1 0 1 0M12 86q4-34 27-34t27 33M68 30a11 11 0 1 0 1 0M70 56q18 2 20 26",
  ],
  teacher: [
    "M50 28Q30 12 10 24v56q22-10 40 6 19-16 40-5V23Q70 13 50 28v57",
    "M18 82l6-22 46-46 16 16-46 46ZM24 60l16 16M60 24l16 16",
    "M50 34C20 18 8 52 26 76q12 16 24 6 13 10 25-6C93 50 80 18 50 34q-2-18 12-24",
    "M50 12a26 26 0 0 1 14 48v12H36V60A26 26 0 0 1 50 12M38 82h24M43 91h14",
    "M14 70L70 14l16 16-56 56ZM30 60l7 7M42 48l10 10M56 34l7 7",
  ],
};
const spots = [[4, 8], [82, 5], [44, 22], [90, 44], [8, 46], [64, 62], [26, 72], [84, 80], [48, 86], [2, 86]];

export default function RoleArt({ role }: { role: keyof typeof art }) {
  return (
    <div className="role-art" aria-hidden="true">
      {spots.map(([x, y], i) => (
        <svg key={i} viewBox="0 0 100 100" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 1.7}s` }}>
          <path d={art[role][i % art[role].length]} pathLength={1} />
        </svg>
      ))}
    </div>
  );
}
