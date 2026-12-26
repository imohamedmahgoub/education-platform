// Animated story scenes for the subject page backgrounds (no dark silhouettes)

function Leg({ back }: { back?: boolean }) {
  const delay = back ? "-0.6s" : "0s";
  return (
    <g className="push-thigh" style={{ animationDelay: delay }}>
      <path d="M262 262L278 308" stroke={back ? "#3b63b8" : "#4f7fe0"} strokeWidth="24" />
      <g className="push-shin" style={{ animationDelay: delay }}>
        <path d="M278 308L268 352" stroke={back ? "#3b63b8" : "#4f7fe0"} strokeWidth="20" />
        <path d="M266 356H290" stroke="#ffb454" strokeWidth="14" />
      </g>
    </g>
  );
}

function Force({ d, head, label, x, y, color }: { d: string; head: string; label: string; x: number; y: number; color: string }) {
  return (
    <g className="force">
      <path d={d} stroke={color} strokeWidth="7" />
      <path d={head} fill={color} />
      <text x={x} y={y} fill={color}>{label}</text>
    </g>
  );
}

// Dynamics: a student pushing a crate along the floor, with its free body diagram
function MathScene() {
  return (
    <svg className="scene-art" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMax meet" direction="ltr">
      <g fill="none" stroke="#9db8ff" strokeWidth="3" strokeLinecap="round">
        <path d="M-800 370H1800" />
        {Array.from({ length: 80 }, (_, i) => <path key={i} d={`M${i * 30 - 704} 372l-18 22`} opacity="0.55" />)}
      </g>
      <g className="push-move" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Leg back />
        <path d="M262 262L322 196" stroke="#ff8a5c" strokeWidth="38" />
        <Leg />
        <circle cx="348" cy="160" r="27" fill="#f2c199" />
        <path d="M322 154Q328 122 362 134Q376 142 374 154Q350 144 322 154Z" fill="#7a4a2a" />
        <path d="M318 204L352 236L398 232" stroke="#f2c199" strokeWidth="15" />
        <rect x="400" y="210" width="160" height="158" rx="8" fill="#d99a4e" stroke="#ffe0ae" strokeWidth="6" />
        <path d="M412 222L548 356M548 222L412 356" stroke="#b9772f" strokeWidth="12" />
        <text x="480" y="300" className="mass">m</text>
        <Force d="M480 210V130" head="M480 110l-14 26h28Z" label="N" x={498} y={132} color="#8dffc0" />
        <Force d="M482 330V402" head="M482 424l-14-26h28Z" label="mg" x={502} y={420} color="#ff9ad5" />
        <Force d="M562 264H670" head="M694 264l-28-15v30Z" label="F" x={664} y={246} color="#ffd36b" />
        <Force d="M398 356H334" head="M312 356l28-14v28Z" label="f" x={318} y={336} color="#8ff5ff" />
        <g fill="#cfe0ff">
          {[0, 1, 2].map((i) => <circle key={i} className="dust" cx="396" cy="362" r="7" style={{ animationDelay: `${i * 0.4}s` }} />)}
        </g>
      </g>
      <text x="500" y="56" className="law">ΣF = F − f = m·a</text>
    </svg>
  );
}

// History: the golden mask of Tutankhamun over a sunset on the Nile
const LAPIS = "#1d3f8f";
const GOLD_EDGE = "#a86f0c";

// Right half of the headdress and face details; the left half is its mirror image
const mirror = "translate(1200 0) scale(-1 1)";
const nemes = "M600 92C668 90 716 118 732 172C752 236 800 300 838 350Q846 368 822 374L730 392L738 500Q706 516 668 508L650 392L600 380L550 392L532 508Q494 516 462 500L470 392L378 374Q354 368 362 350C400 300 448 236 468 172C484 118 532 90 600 92Z";

function Column({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-30 210H30L26 500H-26Z" fill="#e2b266" />
      <path d="M8 210H30L26 500H8Z" fill="#c48d45" />
      <path d="M-52 160Q-34 196-30 214H30Q34 196 52 160Q26 176 0 150Q-26 176-52 160Z" fill="#2fa39a" stroke="#f2bd35" strokeWidth="5" />
      {[226, 240, 462, 476].map((y) => <path key={y} d={`M-30 ${y}H30`} stroke={LAPIS} strokeWidth="6" />)}
      <g stroke="#8a5a20" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="-4" cy="270" r="9" /><path d="M-4 279V306M-16 290H8" />
        <path d="M-16 334Q0 318 14 334Q0 346-16 334ZM0 342V356L-10 362" />
        <path d="M-14 388l7-7 7 7 7-7 7 7M-14 402l7-7 7 7 7-7 7 7" />
        <path d="M-10 448Q-12 426 4 424Q16 426 10 436L16 448ZM-16 448H18" />
      </g>
      <path d="M-42 500H42V520H-42Z" fill="#b57f3a" />
    </g>
  );
}

function Palm({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0)${flip ? " scale(-1 1)" : ""}`}>
      <path d="M0 505Q18 430 4 356" stroke="#a8702f" strokeWidth="13" />
      <g className="palm" fill="#3f8f4f">
        {[-160, -115, -65, -20, 25, 200].map((angle) => (
          <path key={angle} d="M4 356q38-30 86 6q-44-14-86-6z" transform={`rotate(${angle} 4 356)`} />
        ))}
      </g>
    </g>
  );
}

function HistoryScene() {
  return (
    <svg className="scene-art" viewBox="0 0 1200 620" preserveAspectRatio="xMidYMax meet">
      <defs>
        <clipPath id="tut-clip"><path d={nemes} /></clipPath>
        <linearGradient id="tut-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b8" /><stop offset=".45" stopColor="#f4c13a" /><stop offset="1" stopColor="#bd7f0d" />
        </linearGradient>
        <radialGradient id="tut-face" cx=".4" cy=".32" r=".8">
          <stop offset="0" stopColor="#fff1ae" /><stop offset=".55" stopColor="#f3bf3c" /><stop offset="1" stopColor="#c98812" />
        </radialGradient>
        <radialGradient id="tut-sun">
          <stop offset="0" stopColor="#fff6c9" /><stop offset=".45" stopColor="#ffd36b" stopOpacity=".85" /><stop offset="1" stopColor="#ff9d3b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tut-shine">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle className="sun-glow" cx="600" cy="270" r="330" fill="url(#tut-sun)" />
      <g className="rays" stroke="#ffe6a8" strokeWidth="7" opacity="0.22">
        {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M600 ${i % 2 ? 40 : -30}V-110`} transform={`rotate(${i * 15} 600 270)`} />)}
      </g>

      {/* pyramids, each with a lit side, a shaded side and stone courses */}
      {[[200, 270, 150], [360, 372, 92], [990, 320, 128]].map(([x, top, half]) => (
        <g key={x}>
          <path d={`M${x} ${top}L${x + half} 505H${x - half}Z`} fill="#f0c16a" />
          <path d={`M${x} ${top}L${x + half} 505H${x + half * 0.25}Z`} fill="#cf9443" />
          {[0.25, 0.4, 0.55, 0.7, 0.85].map((t) => (
            <path key={t} d={`M${x - half * t} ${top + (505 - top) * t}H${x + half * t}`} stroke="#b9822f" strokeWidth="2" opacity="0.55" />
          ))}
          <path d={`M${x} ${top}l${half * 0.13} ${(505 - top) * 0.13}h${-half * 0.26}Z`} fill="#fff0b0" />
        </g>
      ))}

      {/* the Nile and a felucca */}
      <path d="M-700 500H1900V620H-700Z" fill="#2a7f9e" />
      <g stroke="#ffe0a0" strokeWidth="4" strokeLinecap="round" className="water">
        {Array.from({ length: 42 }, (_, i) => <path key={i} d={`M${(i * 173) % 2100 - 450} ${518 + (i * 29) % 92}h${26 + (i % 4) * 14}`} />)}
      </g>
      <g className="boat">
        <path d="M150 540Q215 570 292 536L272 566Q215 578 172 564Z" fill="#8a4f1f" />
        <path d="M216 548V452" stroke="#8a4f1f" strokeWidth="5" />
        <path d="M220 454Q282 500 270 534L220 540Z" fill="#fff4d8" />
      </g>
      <path d="M-700 498H1900V522Q1500 514 1100 524T320 521T-700 524Z" fill="#e9b862" />
      <Palm x={60} />
      <Palm x={1140} flip />
      <Column x={310} />
      <Column x={890} />

      <g className="mask-float">
        <path d={nemes} fill="url(#tut-gold)" stroke={GOLD_EDGE} strokeWidth="4" />
        <g clipPath="url(#tut-clip)" fill="none" stroke={LAPIS} strokeWidth="10">
          {[undefined, mirror].map((t) => (
            <g key={t ?? "r"} transform={t}>
              {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M662 ${128 + i * 23}Q740 ${142 + i * 25} 860 ${206 + i * 30}`} />)}
              {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M640 ${400 + i * 20}L745 ${394 + i * 20}`} />)}
              <path d="M606 100Q668 104 702 168" strokeWidth="8" />
            </g>
          ))}
        </g>

        {/* ears, neck and face */}
        {[undefined, mirror].map((t) => (
          <g key={t ?? "r"} transform={t}>
            <path d="M680 228Q718 212 712 254Q706 288 680 282Z" fill="url(#tut-gold)" stroke={GOLD_EDGE} strokeWidth="3" />
            <circle cx="697" cy="274" r="5" fill={GOLD_EDGE} />
          </g>
        ))}
        <path d="M562 330H638L646 402H554Z" fill="#d9a022" />
        <path d="M514 178Q600 150 686 178Q692 262 668 316Q640 366 600 372Q560 366 532 316Q508 262 514 178Z" fill="url(#tut-face)" stroke={GOLD_EDGE} strokeWidth="3" />

        {/* headband, vulture and cobra */}
        <path d="M506 184Q600 150 694 184L694 164Q600 128 506 164Z" fill="url(#tut-gold)" stroke={GOLD_EDGE} strokeWidth="3" />
        <path d="M512 174Q600 142 688 174" fill="none" stroke="#c0392b" strokeWidth="5" strokeDasharray="12 10" />
        <path d="M566 154Q560 112 588 108Q610 110 604 130L592 126L580 134L590 156Z" fill="url(#tut-gold)" stroke={GOLD_EDGE} strokeWidth="3" />
        <circle cx="584" cy="119" r="3.5" fill={LAPIS} />
        <path d="M612 156Q596 128 612 106Q630 86 642 108Q650 130 628 140Q618 148 628 156" fill="url(#tut-gold)" stroke={GOLD_EDGE} strokeWidth="3" />
        <path d="M622 112V134" stroke="#2fa39a" strokeWidth="7" strokeLinecap="round" />
        <circle cx="630" cy="106" r="3.5" fill="#c0392b" />

        {/* eyes drawn with lapis kohl */}
        {[undefined, mirror].map((t) => (
          <g key={t ?? "r"} transform={t} strokeLinecap="round">
            <path d="M614 215Q648 196 692 214" fill="none" stroke={LAPIS} strokeWidth="8" />
            <path d="M616 241Q640 221 672 238Q646 255 616 241Z" fill="#fff8e6" stroke={LAPIS} strokeWidth="5" />
            <path d="M670 238L698 240" stroke={LAPIS} strokeWidth="8" />
            <circle className="eye-glow" cx="643" cy="238" r="8.5" fill="#22458f" />
            <circle cx="646" cy="235" r="2.5" fill="#fff" />
          </g>
        ))}
        <path d="M594 236Q592 268 584 288Q600 298 616 288Q608 268 606 236" fill="#e9ae2c" stroke={GOLD_EDGE} strokeWidth="2.5" />
        <path d="M568 320Q584 308 600 315Q616 308 632 320Q618 340 600 340Q582 340 568 320Z" fill="#d2812f" />
        <path d="M568 320Q600 328 632 320" fill="none" stroke="#8a4f16" strokeWidth="3" />

        {/* braided beard */}
        <path d="M584 370H616L628 452Q622 472 602 470L594 462Q576 462 574 448Z" fill={LAPIS} stroke="url(#tut-gold)" strokeWidth="5" />
        {[388, 404, 420, 436].map((y) => <path key={y} d={`M583 ${y}L600 ${y + 9}L618 ${y}`} fill="none" stroke="#f4c13a" strokeWidth="4" />)}

        {/* broad collar */}
        <path d="M530 414Q600 486 670 414L760 442Q736 572 600 584Q464 572 440 442Z" fill="url(#tut-gold)" stroke={GOLD_EDGE} strokeWidth="4" />
        <g fill="none" strokeLinecap="round">
          {["#1d3f8f", "#2fa39a", "#c0392b", "#1d3f8f", "#2fa39a"].map((color, i) => (
            <path key={i} stroke={color} strokeWidth="11" strokeDasharray={i % 2 ? "3 15" : undefined}
              d={`M${522 - i * 16} ${424 + i * 6}Q600 ${520 + i * 39} ${678 + i * 16} ${424 + i * 6}`} />
          ))}
        </g>

        <g clipPath="url(#tut-clip)">
          <rect className="shine" x="270" y="40" width="100" height="520" fill="url(#tut-shine)" />
        </g>
        {[[486, 130], [742, 250], [452, 420], [690, 470]].map(([x, y], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path className="sparkle" style={{ animationDelay: `${i * 0.9}s` }} d="M0-16L3-3L16 0L3 3L0 16L-3 3L-16 0L-3-3Z" fill="#fffbe6" />
          </g>
        ))}
      </g>
    </svg>
  );
}

// Arabic: a reed pen writing al-Mutanabbi's verse on a manuscript
function ArabicScene() {
  return (
    <svg className="scene-art" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax meet" direction="rtl">
      <defs>
        <clipPath id="ink-clip">
          <rect className="ink-line ink-1" x="170" y="130" width="660" height="92" />
          <rect className="ink-line ink-2" x="170" y="226" width="660" height="92" />
        </clipPath>
      </defs>
      {[90, 910].map((x, i) => (
        <g key={x} className="lantern" style={{ transformOrigin: `${x}px 0px`, animationDelay: `${-i * 2}s` }}>
          <path d={`M${x} 0V70`} stroke="#ffd28a" strokeWidth="3" />
          <circle className="glow" cx={x} cy="118" r="64" fill="#ffd28a" opacity="0.22" />
          <path d={`M${x - 18} 70H${x + 18}L${x + 32} 110L${x + 18} 160H${x - 18}L${x - 32} 110Z`} fill="#ffb347" stroke="#ffe3ad" strokeWidth="5" />
          <path d={`M${x} 70V160M${x - 32} 110H${x + 32}`} stroke="#ffe3ad" strokeWidth="3" />
        </g>
      ))}
      <rect x="160" y="96" width="680" height="260" fill="#f8e9c6" />
      <rect x="178" y="112" width="644" height="228" fill="none" stroke="#b8863b" strokeWidth="3" strokeDasharray="14 6 3 6" />
      {[150, 850].map((x) => (
        <g key={x}>
          <rect x={x - 24} y="78" width="48" height="296" rx="24" fill="#e3c588" />
          <circle cx={x} cy="72" r="14" fill="#a8652a" /><circle cx={x} cy="380" r="14" fill="#a8652a" />
        </g>
      ))}
      <g className="verse" clipPath="url(#ink-clip)">
        <text x="500" y="196">الخَيْلُ وَاللَّيْلُ وَالبَيْدَاءُ تَعْرِفُني</text>
        <text x="500" y="290">وَالسَّيْفُ وَالرُّمْحُ وَالقِرْطَاسُ وَالقَلَمُ</text>
      </g>
      <g className="qalam">
        <path d="M0 0L-14-28L-124-138L-146-116L-36-6Z" fill="#d9a15a" stroke="#8a5523" strokeWidth="3" />
        <path d="M0 0L-14-28L-36-6Z" fill="#5a2d14" />
      </g>
      <path d="M884 360Q870 408 910 408H950Q990 408 976 360L954 344H906Z" fill="#2f8f9a" />
      <rect x="908" y="326" width="44" height="20" rx="6" fill="#f2bd35" />
    </svg>
  );
}

// English: Hamlet on Shakespeare's stage
function EnglishScene() {
  return (
    <svg className="scene-art" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMax meet" direction="ltr">
      <path className="spot" d="M470 0H530L690 396H310Z" fill="#fff3cf" opacity="0.2" />
      <path d="M-700 392H1700V440H-700Z" fill="#c98a4b" />
      <path d="M-700 392H1700" stroke="#f3c78b" strokeWidth="5" />
      <ellipse cx="500" cy="398" rx="190" ry="18" fill="#fff3cf" opacity="0.45" />
      <g className="actor" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M452 250Q400 310 408 385L470 370Z" fill="#6d2a86" />
        <path d="M468 300L458 390M504 300L522 390" stroke="#e8ddd0" strokeWidth="21" />
        <path d="M450 394H466M520 394H540" stroke="#8a4b2a" strokeWidth="13" />
        <path d="M456 206Q486 190 516 206L508 276L530 310H442L464 276Z" fill="#2c7a74" />
        <path d="M462 276H510" stroke="#f2bd35" strokeWidth="9" />
        <path d="M460 214L436 262L452 298" stroke="#2c7a74" strokeWidth="19" />
        <path d="M512 214L550 250L594 222" stroke="#2c7a74" strokeWidth="19" />
        <circle cx="452" cy="300" r="10" fill="#f2c199" />
        <circle cx="486" cy="162" r="30" fill="#f2c199" />
        <path d="M454 176Q444 118 492 126Q526 134 518 170Q508 140 482 146Q462 150 454 176Z" fill="#8a4b2a" />
        <path d="M506 164h.1" stroke="#3d5a80" strokeWidth="7" />
        <path d="M454 196q8-12 16 0q8-12 16 0q8-12 16 0q8-12 16 0q-8 16-16 4q-8 14-16 2q-8 14-16-2q-8 8-16-4Z" fill="#fff" />
        <g className="skull">
          <circle cx="610" cy="192" r="24" fill="#f7efdc" />
          <rect x="598" y="206" width="24" height="17" rx="6" fill="#f7efdc" />
          <circle cx="601" cy="192" r="6" fill="#8a6a55" /><circle cx="619" cy="192" r="6" fill="#8a6a55" />
          <circle cx="596" cy="221" r="10" fill="#f2c199" />
        </g>
      </g>
      <text x="500" y="70" className="quote">
        {"To be, or not to be…".split(" ").map((word, i) => (
          <tspan key={i} style={{ animationDelay: `${i * 0.45}s` }}>{word} </tspan>
        ))}
      </text>
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? "translate(1000 0) scale(-1 1)" : undefined}>
          <g className="curtain">
            <path d="M0 0H190Q150 130 80 230Q130 320 150 400H0Z" fill="#b52b3a" />
            <path d="M40 0Q50 150 24 400M95 0Q90 130 56 230Q84 320 92 400M145 0Q125 100 80 220" fill="none" stroke="#d9505c" strokeWidth="14" />
            <path d="M50 222Q84 244 98 224" fill="none" stroke="#f2bd35" strokeWidth="12" strokeLinecap="round" />
          </g>
        </g>
      ))}
      <path d="M0 0H1000V26Q950 66 900 26Q850 66 800 26Q750 66 700 26Q650 66 600 26Q550 66 500 26Q450 66 400 26Q350 66 300 26Q250 66 200 26Q150 66 100 26Q50 66 0 26Z" fill="#94202e" opacity="0.95" />
    </svg>
  );
}

export const storyScenes: Partial<Record<string, () => React.JSX.Element>> = {
  math: MathScene,
  history: HistoryScene,
  arabic: ArabicScene,
  english: EnglishScene,
};
