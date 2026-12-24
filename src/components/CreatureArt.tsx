// 森にやってくる動物・雲・舞うものを、絵文字ではなく自前の絵（SVG）で描く。
// 動物はみんな右向き。歩く動物は左右反転して向きを変える。

const EYE = '#2b2b2b'

function Eye({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={EYE} />
      <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
    </g>
  )
}

function Cheek({ x, y }: { x: number; y: number }) {
  return <ellipse cx={x} cy={y} rx="4" ry="2.6" fill="#ff8fa3" opacity=".7" />
}

function Caterpillar() {
  return (
    <svg viewBox="0 0 100 60">
      {[14, 30, 46, 62].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={i % 2 ? 40 : 36} r="12" fill={i % 2 ? '#7fcf4f' : '#9ade63'} />
          <circle cx={x - 2} cy={52} r="2.5" fill="#4b8a2a" />
        </g>
      ))}
      <circle cx="80" cy="30" r="15" fill="#9ade63" />
      <path d="M76 16 Q72 4 66 6 M84 16 Q88 4 94 6" stroke="#4b8a2a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="66" cy="6" r="3" fill="#ffb300" />
      <circle cx="94" cy="6" r="3" fill="#ffb300" />
      <Eye x={85} y={27} />
      <Cheek x={88} y={36} />
      <path d="M80 37 Q84 40 88 38" stroke={EYE} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Butterfly() {
  return (
    <svg viewBox="0 0 100 80">
      <g className="wing wing-l">
        <ellipse cx="30" cy="28" rx="24" ry="20" fill="#ff8a3d" />
        <ellipse cx="32" cy="58" rx="16" ry="14" fill="#ffb347" />
        <circle cx="26" cy="24" r="6" fill="#fff3c4" />
        <circle cx="32" cy="58" r="4" fill="#fff3c4" />
      </g>
      <g className="wing wing-r">
        <ellipse cx="70" cy="28" rx="24" ry="20" fill="#ff8a3d" />
        <ellipse cx="68" cy="58" rx="16" ry="14" fill="#ffb347" />
        <circle cx="74" cy="24" r="6" fill="#fff3c4" />
        <circle cx="68" cy="58" r="4" fill="#fff3c4" />
      </g>
      <ellipse cx="50" cy="44" rx="5" ry="24" fill="#4a3426" />
      <path d="M48 22 Q42 6 36 6 M52 22 Q58 6 64 6" stroke="#4a3426" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Bee() {
  return (
    <svg viewBox="0 0 100 80">
      <g className="wing wing-l">
        <ellipse cx="40" cy="20" rx="14" ry="18" fill="#e8f6ff" opacity=".9" />
        <ellipse cx="56" cy="22" rx="12" ry="16" fill="#e8f6ff" opacity=".9" />
      </g>
      <path d="M14 50 L4 52 L14 56 Z" fill="#3a2e22" />
      <ellipse cx="44" cy="52" rx="32" ry="22" fill="#ffd23f" />
      <path d="M30 32 Q26 52 30 72 L40 73 Q36 52 40 31 Z" fill="#3a2e22" />
      <path d="M50 30 Q46 52 50 74 L58 73 Q55 52 58 31 Z" fill="#3a2e22" />
      <circle cx="78" cy="48" r="14" fill="#ffd23f" />
      <Eye x={82} y={45} />
      <Cheek x={86} y={54} />
      <path d="M78 34 Q80 22 88 20" stroke="#3a2e22" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Squirrel() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M40 80 Q4 86 6 50 Q8 16 34 18 Q50 20 44 40 Q36 30 26 36 Q20 52 36 62 Z" fill="#c9773a" />
      <path d="M30 28 Q20 40 26 54" stroke="#e8a565" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="58" cy="70" rx="20" ry="22" fill="#d98845" />
      <ellipse cx="62" cy="76" rx="10" ry="13" fill="#f6d5a8" />
      <circle cx="68" cy="42" r="16" fill="#d98845" />
      <path d="M60 30 L62 16 L70 28 Z" fill="#c9773a" />
      <ellipse cx="80" cy="46" rx="6" ry="5" fill="#f6d5a8" />
      <circle cx="85" cy="44" r="2.2" fill="#5a3a24" />
      <Eye x={72} y={39} />
      <Cheek x={74} y={49} />
      <ellipse cx="72" cy="66" rx="6" ry="4" fill="#b86a32" />
      <ellipse cx="52" cy="92" rx="8" ry="4" fill="#b86a32" />
      <ellipse cx="68" cy="92" rx="8" ry="4" fill="#b86a32" />
    </svg>
  )
}

function Bird() {
  return (
    <svg viewBox="0 0 100 80">
      <path d="M14 40 L2 30 L4 48 Z" fill="#3b7fd1" />
      <ellipse cx="46" cy="44" rx="34" ry="28" fill="#5aa6f0" />
      <ellipse cx="54" cy="54" rx="22" ry="16" fill="#e8f4ff" />
      <path className="wing wing-l" d="M30 40 Q44 22 60 42 Q44 52 30 40 Z" fill="#3b7fd1" />
      <path d="M78 40 L94 46 L78 50 Z" fill="#ffb300" />
      <Eye x={68} y={36} />
      <Cheek x={70} y={46} />
    </svg>
  )
}

function Deer() {
  return (
    <svg viewBox="0 0 100 110">
      <path d="M70 28 L66 12 L60 6 M66 12 L72 4 M80 28 L84 12 L80 4 M84 12 L92 8" stroke="#8a5a34" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="22" y="76" width="7" height="28" rx="3" fill="#b8793f" />
      <rect x="34" y="78" width="7" height="26" rx="3" fill="#a86c36" />
      <rect x="56" y="78" width="7" height="26" rx="3" fill="#a86c36" />
      <rect x="66" y="76" width="7" height="28" rx="3" fill="#b8793f" />
      <ellipse cx="46" cy="70" rx="34" ry="18" fill="#c98a4b" />
      <path d="M14 62 Q8 58 10 52 Q16 56 18 62 Z" fill="#fff" />
      <path d="M62 64 L66 40 L80 40 L78 66 Z" fill="#c98a4b" />
      <ellipse cx="76" cy="36" rx="14" ry="12" fill="#c98a4b" />
      <ellipse cx="88" cy="40" rx="8" ry="6" fill="#e3b583" />
      <circle cx="94" cy="39" r="2.4" fill="#3a2618" />
      <path d="M64 30 Q56 22 60 32 Z" fill="#b8793f" />
      <Eye x={78} y={33} r={2.8} />
      {[
        [30, 64],
        [42, 60],
        [54, 64],
        [38, 72],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill="#f4dfc2" />
      ))}
    </svg>
  )
}

function Owl() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M24 22 L30 6 L40 20 Z M76 22 L70 6 L60 20 Z" fill="#7a4f2e" />
      <ellipse cx="50" cy="56" rx="34" ry="38" fill="#9a6a42" />
      <ellipse cx="50" cy="68" rx="20" ry="22" fill="#e7c9a0" />
      <path d="M38 62 q4 4 8 0 M54 62 q4 4 8 0 M44 72 q4 4 8 0" stroke="#b58a5c" strokeWidth="2" fill="none" />
      <circle cx="36" cy="38" r="13" fill="#fff" />
      <circle cx="64" cy="38" r="13" fill="#fff" />
      <Eye x={38} y={38} r={6} />
      <Eye x={66} y={38} r={6} />
      <path d="M46 46 L54 46 L50 54 Z" fill="#ffb300" />
      <path d="M40 92 l-4 6 M46 93 l0 6 M60 92 l4 6 M54 93 l0 6" stroke="#ffb300" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Fox() {
  return (
    <svg viewBox="0 0 110 90">
      <path d="M30 60 Q2 70 4 40 Q20 50 34 48 Z" fill="#f07c2c" />
      <path d="M4 40 Q6 52 14 56 Q4 54 4 40 Z" fill="#fff" />
      <rect x="34" y="62" width="7" height="22" rx="3" fill="#3a2618" />
      <rect x="66" y="62" width="7" height="22" rx="3" fill="#3a2618" />
      <ellipse cx="54" cy="58" rx="26" ry="16" fill="#f58a3a" />
      <ellipse cx="60" cy="64" rx="14" ry="8" fill="#fff4e6" />
      <path d="M70 26 L74 6 L84 22 Z M90 22 L98 6 L100 28 Z" fill="#f07c2c" />
      <path d="M74 22 L76 12 L81 21 Z M93 22 L97 13 L98 25 Z" fill="#3a2618" />
      <path d="M68 30 Q80 14 100 28 Q104 40 108 44 Q96 52 80 50 Q66 46 68 30 Z" fill="#f58a3a" />
      <path d="M86 44 Q98 40 108 44 Q96 52 86 48 Z" fill="#fff4e6" />
      <circle cx="107" cy="44" r="2.6" fill="#3a2618" />
      <Eye x={90} y={33} r={2.8} />
      <Cheek x={86} y={42} />
    </svg>
  )
}

function Bear() {
  return (
    <svg viewBox="0 0 100 100">
      <circle cx="64" cy="18" r="9" fill="#8b5a3c" />
      <circle cx="90" cy="26" r="8" fill="#8b5a3c" />
      <circle cx="64" cy="18" r="4.5" fill="#d9a77c" />
      <ellipse cx="22" cy="90" rx="10" ry="6" fill="#6f452c" />
      <ellipse cx="62" cy="90" rx="10" ry="6" fill="#6f452c" />
      <ellipse cx="42" cy="64" rx="34" ry="28" fill="#8b5a3c" />
      <circle cx="74" cy="38" r="22" fill="#8b5a3c" />
      <ellipse cx="86" cy="46" rx="11" ry="9" fill="#d9a77c" />
      <ellipse cx="93" cy="42" rx="4" ry="3" fill="#2b1b12" />
      <Eye x={76} y={32} />
      <Cheek x={74} y={46} />
      <path d="M86 52 Q90 55 94 51" stroke="#2b1b12" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Frog() {
  return (
    <svg viewBox="0 0 100 80">
      <ellipse cx="22" cy="68" rx="14" ry="7" fill="#3f9a3a" />
      <ellipse cx="78" cy="68" rx="14" ry="7" fill="#3f9a3a" />
      <ellipse cx="50" cy="52" rx="36" ry="24" fill="#5cc85a" />
      <ellipse cx="50" cy="60" rx="22" ry="12" fill="#c8f0a8" />
      <circle cx="32" cy="28" r="12" fill="#5cc85a" />
      <circle cx="68" cy="28" r="12" fill="#5cc85a" />
      <circle cx="32" cy="27" r="7" fill="#fff" />
      <circle cx="68" cy="27" r="7" fill="#fff" />
      <Eye x={33} y={27} r={4} />
      <Eye x={69} y={27} r={4} />
      <path d="M36 48 Q50 58 64 48" stroke="#2e6b2a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Cheek x={28} y={46} />
      <Cheek x={72} y={46} />
    </svg>
  )
}


function Ladybug() {
  return (
    <svg viewBox="0 0 100 70">
      <circle cx="80" cy="42" r="12" fill="#2b2b2b" />
      <ellipse cx="48" cy="42" rx="34" ry="26" fill="#e74c3c" />
      <path d="M82 42 L14 42" stroke="#2b2b2b" strokeWidth="3" />
      <circle cx="34" cy="30" r="5" fill="#2b2b2b" />
      <circle cx="58" cy="30" r="5" fill="#2b2b2b" />
      <circle cx="36" cy="54" r="4.5" fill="#2b2b2b" />
      <circle cx="60" cy="54" r="4.5" fill="#2b2b2b" />
      <circle cx="84" cy="39" r="2.4" fill="#fff" />
      <path d="M86 32 Q90 22 96 22" stroke="#2b2b2b" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Beetle() {
  return (
    <svg viewBox="0 0 110 70">
      <path d="M86 30 Q96 10 106 8 Q100 18 98 30 Z" fill="#4a2a14" />
      <path d="M96 20 L104 22" stroke="#4a2a14" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 56 L22 66 M50 58 L48 68 M70 56 L76 66" stroke="#2b1b10" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="48" cy="40" rx="36" ry="22" fill="#6b3a1c" />
      <path d="M48 18 V62" stroke="#3d200e" strokeWidth="2.5" />
      <ellipse cx="38" cy="30" rx="12" ry="5" fill="#a0633a" opacity=".7" />
      <ellipse cx="88" cy="40" rx="12" ry="11" fill="#4a2a14" />
      <circle cx="92" cy="37" r="2.4" fill="#fff" />
    </svg>
  )
}

function Cricket() {
  return (
    <svg viewBox="0 0 110 70">
      <path d="M86 30 Q100 6 108 4 M88 32 Q104 14 110 14" stroke="#3a2a16" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M30 44 Q20 20 10 60 M40 50 L36 66 M66 50 L72 66" stroke="#3a2a16" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="54" cy="42" rx="32" ry="15" fill="#5a4120" />
      <path d="M30 34 Q54 22 80 34 Q54 40 30 34 Z" fill="#7a5a2c" />
      <circle cx="86" cy="38" r="11" fill="#5a4120" />
      <Eye x={90} y={35} r={2.6} />
    </svg>
  )
}

function Dragonfly() {
  return (
    <svg viewBox="0 0 110 70">
      <g className="wing wing-l" fill="#d6f1ff" opacity=".9" stroke="#9cd3ee" strokeWidth="1.5">
        <ellipse cx="66" cy="18" rx="10" ry="18" transform="rotate(-20 66 18)" />
        <ellipse cx="52" cy="20" rx="9" ry="16" transform="rotate(20 52 20)" />
      </g>
      <rect x="6" y="32" width="54" height="7" rx="3.5" fill="#e8622c" />
      {[16, 26, 36, 46].map((x) => (
        <rect key={x} x={x} y="32" width="2" height="7" fill="#b8401b" />
      ))}
      <ellipse cx="66" cy="35" rx="10" ry="7" fill="#e8622c" />
      <g className="wing wing-r" fill="#d6f1ff" opacity=".9" stroke="#9cd3ee" strokeWidth="1.5">
        <ellipse cx="66" cy="52" rx="10" ry="18" transform="rotate(20 66 52)" />
        <ellipse cx="52" cy="50" rx="9" ry="16" transform="rotate(-20 52 50)" />
      </g>
      <circle cx="82" cy="35" r="9" fill="#c0392b" />
      <circle cx="86" cy="31" r="4" fill="#3a1a10" />
      <circle cx="86" cy="39" r="4" fill="#3a1a10" />
    </svg>
  )
}

function Tanuki() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M22 72 Q2 76 6 54 Q16 62 26 60 Z" fill="#6b4f36" />
      <path d="M6 54 Q8 60 12 62 L10 58 Z" fill="#3a2a1c" />
      <ellipse cx="26" cy="90" rx="9" ry="5" fill="#3a2a1c" />
      <ellipse cx="56" cy="90" rx="9" ry="5" fill="#3a2a1c" />
      <ellipse cx="42" cy="66" rx="28" ry="24" fill="#8a6a48" />
      <ellipse cx="46" cy="72" rx="14" ry="14" fill="#d9c09a" />
      <path d="M60 24 L64 10 L72 22 Z M84 22 L90 10 L92 26 Z" fill="#5a4230" />
      <circle cx="74" cy="38" r="20" fill="#8a6a48" />
      <path d="M58 38 Q66 30 76 38 Q86 30 94 38 Q92 48 76 46 Q62 48 58 38 Z" fill="#3a2a1c" />
      <ellipse cx="84" cy="48" rx="9" ry="7" fill="#f2e2c6" />
      <circle cx="91" cy="46" r="2.6" fill="#2b1b12" />
      <circle cx="68" cy="38" r="2.6" fill="#fff" />
      <circle cx="84" cy="38" r="2.6" fill="#fff" />
    </svg>
  )
}

function Rabbit() {
  return (
    <svg viewBox="0 0 100 100">
      <ellipse cx="66" cy="18" rx="7" ry="20" fill="#fff" transform="rotate(-10 66 18)" />
      <ellipse cx="80" cy="20" rx="7" ry="20" fill="#f4f4f4" transform="rotate(15 80 20)" />
      <ellipse cx="66" cy="18" rx="3" ry="13" fill="#ffc4d2" transform="rotate(-10 66 18)" />
      <circle cx="16" cy="66" r="8" fill="#fff" />
      <ellipse cx="44" cy="70" rx="30" ry="22" fill="#fff" />
      <ellipse cx="54" cy="90" rx="12" ry="5" fill="#eceff3" />
      <circle cx="74" cy="48" r="18" fill="#fff" />
      <Eye x={80} y={45} />
      <Cheek x={80} y={55} />
      <circle cx="90" cy="51" r="2.2" fill="#ff9fb3" />
      <path d="M30 62 Q44 56 58 64" stroke="#e3e8ee" strokeWidth="3" fill="none" />
    </svg>
  )
}

function Swan() {
  return (
    <svg viewBox="0 0 110 70">
      <path className="wing wing-l" d="M30 36 Q44 4 72 20 Q56 36 30 36 Z" fill="#eef3f8" />
      <ellipse cx="44" cy="44" rx="34" ry="16" fill="#fff" />
      <path d="M68 40 Q82 36 80 20 Q78 8 88 8 Q96 8 98 16" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M96 13 L108 18 L97 21 Z" fill="#ffb300" />
      <circle cx="92" cy="13" r="2" fill="#2b2b2b" />
      <path d="M12 40 L2 34 L8 46 Z" fill="#fff" />
    </svg>
  )
}

const CREATURES: Record<string, () => React.JSX.Element> = {
  '🐛': Caterpillar,
  '🦋': Butterfly,
  '🐝': Bee,
  '🐿️': Squirrel,
  '🐦': Bird,
  '🦌': Deer,
  '🦉': Owl,
  '🦊': Fox,
  '🐻': Bear,
  '🐸': Frog,
  '🐞': Ladybug,
  '🪲': Beetle,
  '🦗': Cricket,
  トンボ: Dragonfly,
  '🦝': Tanuki,
  '🐇': Rabbit,
  '🦢': Swan,
}

// 動物ごとの大きさ（森の絵の幅に対する %）
export const CREATURE_SIZE: Record<string, number> = {
  '🐛': 8,
  '🦋': 7,
  '🐝': 6.5,
  '🐿️': 9,
  '🐦': 7,
  '🦌': 14,
  '🦉': 8,
  '🦊': 12,
  '🐻': 12,
  '🐸': 8,
  '🐞': 6,
  '🪲': 8,
  '🦗': 7,
  トンボ: 9,
  '🦝': 11,
  '🐇': 9,
  '🦢': 12,
}

export function CreatureArt({ emoji }: { emoji: string }) {
  const C = CREATURES[emoji]
  return C ? <C /> : <span>{emoji}</span>
}

export function hasCreatureArt(emoji: string): boolean {
  return emoji in CREATURES
}

export function Cloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className}>
      <g fill="#fff">
        <circle cx="34" cy="36" r="18" />
        <circle cx="60" cy="26" r="22" />
        <circle cx="86" cy="36" r="17" />
        <rect x="20" y="36" width="82" height="18" rx="9" />
      </g>
      <path d="M22 50 Q60 60 100 50 L100 54 Q60 62 22 54 Z" fill="#dbe9f5" />
    </svg>
  )
}

// 季節ごとに空から舞うもの
export function Falling({ season }: { season: '春' | '秋' | '冬' }) {
  if (season === '春')
    return (
      <svg viewBox="0 0 20 20">
        <path d="M10 2 Q18 6 14 14 Q10 18 6 14 Q2 6 10 2 Z" fill="#ffb7cf" />
        <path d="M10 4 L10 14" stroke="#ff8fb3" strokeWidth="1" />
      </svg>
    )
  if (season === '秋')
    return (
      <svg viewBox="0 0 20 20">
        <path d="M10 1 L12 7 L18 6 L14 11 L17 16 L11 14 L10 19 L9 14 L3 16 L6 11 L2 6 L8 7 Z" fill="#e8622c" />
      </svg>
    )
  return (
    <svg viewBox="0 0 20 20">
      <g stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
        <path d="M10 2 V18 M3 6 L17 14 M3 14 L17 6" />
      </g>
    </svg>
  )
}
