import { CreatureArt } from './CreatureArt.tsx'
import { PlantArt } from './TreeArt.tsx'

// 画面のアイコン（バッジ・メニュー・背景の飾り）を、森の絵と同じタッチの自前の絵で描く。

function Trophy() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M26 20 Q6 20 10 40 Q14 54 30 54" stroke="#e0a800" strokeWidth="7" fill="none" />
      <path d="M74 20 Q94 20 90 40 Q86 54 70 54" stroke="#e0a800" strokeWidth="7" fill="none" />
      <path d="M24 12 H76 V36 Q76 64 50 66 Q24 64 24 36 Z" fill="#ffc928" />
      <path d="M32 18 V36 Q32 52 44 58" stroke="#fff3b0" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="44" y="64" width="12" height="14" fill="#e0a800" />
      <rect x="30" y="78" width="40" height="12" rx="3" fill="#8a5a34" />
      <path d="M50 26 L53 33 L61 34 L55 39 L57 47 L50 43 L43 47 L45 39 L39 34 L47 33 Z" fill="#fff3b0" />
    </svg>
  )
}

function Book() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 24 Q30 14 10 18 V82 Q30 78 50 88 Z" fill="#4fb0e8" />
      <path d="M50 24 Q70 14 90 18 V82 Q70 78 50 88 Z" fill="#3a95d0" />
      <path d="M50 28 Q32 20 16 23 V76 Q32 74 50 82 Z" fill="#fff" />
      <path d="M50 28 Q68 20 84 23 V76 Q68 74 50 82 Z" fill="#eef7ff" />
      <path d="M22 36 Q34 34 44 40 M22 48 Q34 46 44 52 M56 40 Q66 34 78 36 M56 52 Q66 46 78 48" stroke="#9cc9e6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M62 60 Q66 56 70 60 Q74 56 78 60 Q78 66 70 72 Q62 66 62 60 Z" fill="#6fcf4d" />
    </svg>
  )
}

function Medal() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M30 6 L44 44 L56 44 L42 6 Z" fill="#e74c3c" />
      <path d="M70 6 L56 44 L44 44 L58 6 Z" fill="#3a95d0" />
      <circle cx="50" cy="64" r="28" fill="#ffc928" />
      <circle cx="50" cy="64" r="20" fill="#ffdd57" />
      <path d="M50 50 L54 59 L64 60 L57 66 L59 76 L50 71 L41 76 L43 66 L36 60 L46 59 Z" fill="#e0a800" />
    </svg>
  )
}

function Retry() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M80 50 A30 30 0 1 1 64 23" stroke="#ff7a3d" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d="M54 8 L82 18 L62 40 Z" fill="#ff7a3d" />
      <path d="M38 50 L47 60 L64 40" stroke="#6fcf4d" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Lock() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M32 46 V32 Q32 14 50 14 Q68 14 68 32 V46" stroke="#a7b3ad" strokeWidth="10" fill="none" />
      <rect x="20" y="44" width="60" height="44" rx="10" fill="#c6d0cb" />
      <circle cx="50" cy="62" r="6" fill="#8a968f" />
      <rect x="47" y="64" width="6" height="12" rx="3" fill="#8a968f" />
    </svg>
  )
}

function Flame() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 6 Q62 30 74 40 Q90 56 82 76 Q72 96 50 96 Q28 96 18 76 Q10 56 28 40 Q30 54 40 56 Q34 30 50 6 Z" fill="#ff6b2c" />
      <path d="M50 40 Q58 56 66 62 Q74 74 66 84 Q58 92 50 92 Q40 92 34 84 Q28 72 40 62 Q44 70 50 68 Q46 54 50 40 Z" fill="#ffc928" />
    </svg>
  )
}

function Crown() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M10 34 L30 56 L50 20 L70 56 L90 34 L82 80 H18 Z" fill="#ffc928" />
      <rect x="18" y="74" width="64" height="12" rx="3" fill="#e0a800" />
      <circle cx="10" cy="32" r="6" fill="#ffc928" />
      <circle cx="50" cy="18" r="6" fill="#ffc928" />
      <circle cx="90" cy="32" r="6" fill="#ffc928" />
      <circle cx="34" cy="66" r="5" fill="#e74c3c" />
      <circle cx="50" cy="62" r="6" fill="#3a95d0" />
      <circle cx="66" cy="66" r="5" fill="#6fcf4d" />
    </svg>
  )
}

function Maple() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 4 L58 26 L72 18 L68 38 L90 34 L78 50 L92 60 L66 62 L70 80 L52 68 L50 96 L48 68 L30 80 L34 62 L8 60 L22 50 L10 34 L32 38 L28 18 L42 26 Z" fill="#e8622c" />
      <path d="M50 30 V88 M50 54 L30 44 M50 54 L70 44" stroke="#b8401b" strokeWidth="3" fill="none" />
    </svg>
  )
}

function Books() {
  return (
    <svg viewBox="0 0 100 100">
      <rect x="12" y="66" width="76" height="18" rx="4" fill="#e74c3c" />
      <rect x="18" y="46" width="66" height="18" rx="4" fill="#3a95d0" />
      <rect x="14" y="26" width="70" height="18" rx="4" fill="#6fcf4d" />
      <rect x="20" y="70" width="60" height="4" fill="#ffb3a8" />
      <rect x="26" y="50" width="50" height="4" fill="#b3dcf5" />
      <rect x="22" y="30" width="54" height="4" fill="#cdf2b8" />
      <path d="M66 26 V8 L72 14 L78 8 V26 Z" fill="#ffc928" />
    </svg>
  )
}

function Magnifier() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M62 62 L88 88" stroke="#8a5a34" strokeWidth="14" strokeLinecap="round" />
      <circle cx="42" cy="42" r="30" fill="#d6efff" stroke="#3a95d0" strokeWidth="9" />
      <path d="M26 34 Q30 22 42 20" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M34 52 Q42 36 52 46 Q46 56 34 52 Z" fill="#6fcf4d" />
    </svg>
  )
}

function Bulb() {
  return (
    <svg viewBox="0 0 100 100">
      <g stroke="#ffc928" strokeWidth="5" strokeLinecap="round">
        <path d="M50 2 V10 M16 16 L22 22 M84 16 L78 22 M6 46 H14 M86 46 H94" />
      </g>
      <path d="M50 16 Q76 16 76 44 Q76 58 64 68 V76 H36 V68 Q24 58 24 44 Q24 16 50 16 Z" fill="#ffdd57" />
      <path d="M36 30 Q40 22 50 22" stroke="#fff8c9" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="36" y="76" width="28" height="8" rx="2" fill="#a7b3ad" />
      <rect x="40" y="86" width="20" height="8" rx="3" fill="#8a968f" />
      <path d="M44 66 Q44 50 50 46 Q56 50 56 66" stroke="#e0a800" strokeWidth="3" fill="none" />
    </svg>
  )
}

function Star({ color = '#ffc928' }: { color?: string }) {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36 Z" fill={color} stroke="#e0a800" strokeWidth="3" strokeLinejoin="round" />
      <path d="M40 40 Q44 30 50 28" stroke="#fff3b0" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Leaf({ color = '#6fcf4d' }: { color?: string }) {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M14 86 Q10 24 86 14 Q90 76 14 86 Z" fill={color} />
      <path d="M14 86 Q44 52 76 24" stroke="#3f9a3a" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Petal() {
  return (
    <svg viewBox="0 0 100 100">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="50" cy="28" rx="14" ry="22" fill="#ffb7cf" transform={`rotate(${r} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="10" fill="#ffe14d" />
    </svg>
  )
}

function Sparkle() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 4 Q56 44 96 50 Q56 56 50 96 Q44 56 4 50 Q44 44 50 4 Z" fill="#fff8b0" />
    </svg>
  )
}

function Clover() {
  return (
    <svg viewBox="0 0 100 100">
      {[0, 90, 180, 270].map((r) => (
        <path key={r} d="M50 50 Q30 40 32 24 Q40 12 50 26 Q60 12 68 24 Q70 40 50 50 Z" fill="#4fbf4a" transform={`rotate(${r} 50 50)`} />
      ))}
      <path d="M50 50 Q56 76 70 92" stroke="#3f9a3a" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Heart() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 88 Q8 60 10 34 Q14 12 34 14 Q46 16 50 30 Q54 16 66 14 Q86 12 90 34 Q92 60 50 88 Z" fill="#7ad66a" />
      <path d="M24 34 Q26 24 36 24" stroke="#c8f5b8" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Ladybug() {
  return (
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="24" r="14" fill="#2b2b2b" />
      <ellipse cx="50" cy="58" rx="34" ry="32" fill="#e74c3c" />
      <path d="M50 28 V90" stroke="#2b2b2b" strokeWidth="4" />
      <circle cx="34" cy="50" r="6" fill="#2b2b2b" />
      <circle cx="66" cy="50" r="6" fill="#2b2b2b" />
      <circle cx="36" cy="72" r="5" fill="#2b2b2b" />
      <circle cx="64" cy="72" r="5" fill="#2b2b2b" />
    </svg>
  )
}

function Bubble() {
  return (
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="40" fill="rgba(200,240,255,.45)" stroke="#bfefff" strokeWidth="4" />
      <path d="M28 40 Q32 26 46 22" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Speaker({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M12 38 H30 L54 16 V84 L30 62 H12 Z" fill="#18352a" />
      {on ? (
        <g stroke="#18352a" strokeWidth="8" fill="none" strokeLinecap="round">
          <path d="M66 36 Q74 50 66 64" />
          <path d="M78 24 Q94 50 78 76" />
        </g>
      ) : (
        <g stroke="#e0453b" strokeWidth="9" strokeLinecap="round">
          <path d="M66 36 L90 64 M90 36 L66 64" />
        </g>
      )}
    </svg>
  )
}

function Home() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 10 L92 48 H80 V88 H20 V48 H8 Z" fill="#18352a" />
      <rect x="42" y="60" width="16" height="28" rx="3" fill="#ffe14d" />
    </svg>
  )
}

export type IconName =
  | 'home'
  | 'sound-on'
  | 'sound-off'
  | 'trophy'
  | 'book'
  | 'medal'
  | 'retry'
  | 'lock'
  | 'flame'
  | 'crown'
  | 'maple'
  | 'books'
  | 'magnifier'
  | 'bulb'
  | 'star'
  | 'leaf'
  | 'petal'
  | 'sparkle'
  | 'clover'
  | 'heart'
  | 'ladybug'
  | 'bubble'
  | 'butterfly'
  | 'sprout'
  | 'tree'
  | 'owl'

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const art = (() => {
    switch (name) {
      case 'home':
        return <Home />
      case 'sound-on':
        return <Speaker on />
      case 'sound-off':
        return <Speaker on={false} />
      case 'trophy':
        return <Trophy />
      case 'book':
        return <Book />
      case 'medal':
        return <Medal />
      case 'retry':
        return <Retry />
      case 'lock':
        return <Lock />
      case 'flame':
        return <Flame />
      case 'crown':
        return <Crown />
      case 'maple':
        return <Maple />
      case 'books':
        return <Books />
      case 'magnifier':
        return <Magnifier />
      case 'bulb':
        return <Bulb />
      case 'star':
        return <Star />
      case 'leaf':
        return <Leaf />
      case 'petal':
        return <Petal />
      case 'sparkle':
        return <Sparkle />
      case 'clover':
        return <Clover />
      case 'heart':
        return <Heart />
      case 'ladybug':
        return <Ladybug />
      case 'bubble':
        return <Bubble />
      case 'butterfly':
        return <CreatureArt emoji="🦋" />
      case 'sprout':
        return <PlantArt emoji="🌱" season="春" />
      case 'tree':
        return <PlantArt emoji="🌳" season="春" />
      case 'owl':
        return <CreatureArt emoji="🦉" />
    }
  })()
  return (
    <span className={`icon ${className}`} aria-hidden="true">
      {art}
    </span>
  )
}

// バッジの id ごとの絵
export const BADGE_ICON: Record<string, IconName> = {
  first: 'sprout',
  'big-forest': 'tree',
  combo: 'flame',
  perfect: 'crown',
  seasons: 'maple',
  review: 'books',
  'zukan-half': 'magnifier',
  habit: 'bulb',
  points: 'star',
  zukan: 'book',
}
