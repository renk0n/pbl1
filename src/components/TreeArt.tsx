import type { Season } from '../game.ts'

// 森に生える木や花を、絵文字ではなく自前の絵（SVG）で描く。
// 幹・葉のかたまり・かげ・ハイライトを重ねて、絵本のような木にする。
// 植物の種類はゲームのデータ（絵文字）から決める。

type Palette = { dark: string; mid: string; light: string }

const LEAF: Record<Season, Palette> = {
  春: { dark: '#4f9a3a', mid: '#6fbe4e', light: '#a6e07a' },
  夏: { dark: '#2f7d32', mid: '#43a047', light: '#7fd36a' },
  秋: { dark: '#b8860b', mid: '#d9a520', light: '#f3d062' },
  冬: { dark: '#3e6b4f', mid: '#557f63', light: '#7fa48a' },
}
const SAKURA: Palette = { dark: '#e58fb0', mid: '#f6b3cb', light: '#ffdbe8' }
const MAPLE: Palette = { dark: '#c0392b', mid: '#e8622c', light: '#ffa04d' }
const PINE: Palette = { dark: '#1f5e3a', mid: '#2e7d4f', light: '#4fa36d' }
const TRUNK = '#8a5a34'
const TRUNK_DARK = '#6b4226'

// 広葉樹（まるい木）
function Broadleaf({ p, dots }: { p: Palette; dots?: string }) {
  return (
    <svg viewBox="0 0 100 130" className="tree-svg">
      <path d={`M45 128 L47 78 L36 64 L40 62 L49 72 L50 56 L54 56 L54 70 L63 60 L66 63 L55 78 L57 128 Z`} fill={TRUNK} />
      <path d="M52 128 L54 80 L57 128 Z" fill={TRUNK_DARK} />
      <circle cx="28" cy="66" r="22" fill={p.dark} />
      <circle cx="72" cy="66" r="22" fill={p.dark} />
      <circle cx="50" cy="72" r="24" fill={p.dark} />
      <circle cx="50" cy="42" r="32" fill={p.mid} />
      <circle cx="30" cy="58" r="19" fill={p.mid} />
      <circle cx="70" cy="58" r="19" fill={p.mid} />
      <circle cx="40" cy="32" r="16" fill={p.light} />
      <circle cx="24" cy="54" r="9" fill={p.light} />
      <circle cx="62" cy="26" r="7" fill={p.light} opacity=".7" />
      {dots && (
        <g fill={dots}>
          <circle cx="58" cy="44" r="3.5" />
          <circle cx="34" cy="66" r="3" />
          <circle cx="72" cy="62" r="3.5" />
          <circle cx="46" cy="20" r="3" />
          <circle cx="22" cy="44" r="2.5" />
        </g>
      )}
    </svg>
  )
}

// 針葉樹（とんがった木）。snow を付けると雪がつもる
function Pine({ snow }: { snow?: boolean }) {
  const p = PINE
  return (
    <svg viewBox="0 0 100 130" className="tree-svg">
      <rect x="45" y="100" width="10" height="28" rx="2" fill={TRUNK} />
      <polygon points="50,58 14,108 86,108" fill={p.dark} />
      <polygon points="50,32 20,82 80,82" fill={p.mid} />
      <polygon points="50,6 27,56 73,56" fill={p.mid} />
      <polygon points="50,58 14,108 50,108" fill={p.mid} />
      <polygon points="50,32 20,82 50,82" fill={p.light} />
      <polygon points="50,6 27,56 50,56" fill={p.light} />
      {snow && (
        <g fill="#fff">
          <path d="M50 6 L38 32 Q44 28 50 33 Q56 28 62 32 Z" />
          <path d="M28 76 Q38 70 46 77 Q54 70 64 76 Q72 72 78 79 L80 82 L20 82 Z" opacity=".95" />
          <path d="M18 102 Q30 96 40 103 Q50 96 60 103 Q72 97 84 104 L86 108 L14 108 Z" opacity=".95" />
        </g>
      )}
    </svg>
  )
}

// ヤシの木
function Palm() {
  return (
    <svg viewBox="0 0 100 130" className="tree-svg">
      <path d="M48 128 Q44 90 54 40 L60 41 Q52 90 58 128 Z" fill={TRUNK} />
      <g fill="#2e8b3e">
        <path d="M57 38 Q30 20 8 40 Q32 30 57 44 Z" />
        <path d="M57 38 Q84 18 98 40 Q76 30 57 44 Z" />
        <path d="M57 38 Q40 10 22 12 Q42 20 55 42 Z" />
        <path d="M57 38 Q74 8 92 14 Q72 20 59 42 Z" />
      </g>
      <g fill="#52b35a">
        <path d="M57 40 Q36 46 20 66 Q40 52 58 46 Z" />
        <path d="M57 40 Q80 46 92 66 Q74 52 56 46 Z" />
      </g>
      <circle cx="54" cy="44" r="5" fill="#8d5524" />
      <circle cx="62" cy="45" r="5" fill="#a0632e" />
    </svg>
  )
}

// しげみと花
function Bush({ flower, leaf }: { flower?: string; leaf: Palette }) {
  return (
    <svg viewBox="0 0 100 60" className="tree-svg bush-svg">
      <ellipse cx="30" cy="42" rx="24" ry="18" fill={leaf.dark} />
      <ellipse cx="70" cy="42" rx="24" ry="18" fill={leaf.dark} />
      <ellipse cx="50" cy="32" rx="28" ry="22" fill={leaf.mid} />
      <ellipse cx="42" cy="24" rx="12" ry="8" fill={leaf.light} />
      {flower && (
        <g>
          {[
            [26, 34],
            [50, 18],
            [72, 32],
            [40, 44],
            [62, 46],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="6" fill={flower} />
              <circle cx={x} cy={y} r="2.2" fill="#fff3a8" />
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}

// 芽
function Sprout() {
  return (
    <svg viewBox="0 0 100 60" className="tree-svg bush-svg">
      <path d="M49 60 Q48 40 50 30 L53 30 Q52 42 53 60 Z" fill="#4c9a2a" />
      <ellipse cx="36" cy="30" rx="16" ry="8" fill="#7ccf4d" transform="rotate(-25 36 30)" />
      <ellipse cx="66" cy="26" rx="16" ry="8" fill="#5fb83a" transform="rotate(25 66 26)" />
    </svg>
  )
}


// 花や草：それぞれ別の絵にする（図鑑でも見分けられるように）
function Tulips() {
  const cols = ['#ff5c7a', '#ffd23f', '#ff8a3d']
  return (
    <svg viewBox="0 0 100 100" className="tree-svg">
      {[22, 50, 78].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 100 L${x} ${44 + i * 6}`} stroke="#3f9a3a" strokeWidth="4" />
          <ellipse cx={x - 8} cy={80} rx="5" ry="14" fill="#5cb85c" transform={`rotate(-20 ${x - 8} 80)`} />
          <path d={`M${x - 12} ${30 + i * 6} L${x - 6} ${40 + i * 6} L${x} ${28 + i * 6} L${x + 6} ${40 + i * 6} L${x + 12} ${30 + i * 6} Q${x + 13} ${52 + i * 6} ${x} ${52 + i * 6} Q${x - 13} ${52 + i * 6} ${x - 12} ${30 + i * 6} Z`} fill={cols[i]} />
        </g>
      ))}
    </svg>
  )
}

function Sunflower() {
  return (
    <svg viewBox="0 0 100 130" className="tree-svg">
      <path d="M50 130 Q46 90 50 48" stroke="#3f9a3a" strokeWidth="6" fill="none" />
      <ellipse cx="36" cy="92" rx="14" ry="7" fill="#5cb85c" transform="rotate(-25 36 92)" />
      <ellipse cx="64" cy="78" rx="14" ry="7" fill="#4caa4c" transform="rotate(25 64 78)" />
      <g fill="#ffc21a">
        {Array.from({ length: 14 }, (_, i) => (
          <ellipse key={i} cx="50" cy="16" rx="6" ry="13" transform={`rotate(${i * (360 / 14)} 50 34)`} />
        ))}
      </g>
      <circle cx="50" cy="34" r="14" fill="#7a4a1e" />
      <circle cx="46" cy="30" r="4" fill="#9a6230" />
    </svg>
  )
}

function Fern() {
  return (
    <svg viewBox="0 0 100 80" className="tree-svg">
      {[-40, -15, 15, 40].map((r, i) => (
        <g key={r} transform={`rotate(${r} 50 80)`}>
          <path d="M50 80 Q50 40 50 14" stroke="#3f8f31" strokeWidth="3" fill="none" />
          {[24, 36, 48, 60].map((y) => (
            <g key={y}>
              <ellipse cx="42" cy={y} rx="8" ry="4" fill={i % 2 ? '#5cb85c' : '#4caa4c'} transform={`rotate(-25 42 ${y})`} />
              <ellipse cx="58" cy={y} rx="8" ry="4" fill={i % 2 ? '#5cb85c' : '#4caa4c'} transform={`rotate(25 58 ${y})`} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

function Mushrooms() {
  return (
    <svg viewBox="0 0 100 70" className="tree-svg">
      {[
        [34, 1],
        [70, 0.72],
      ].map(([x, k]) => (
        <g key={x} transform={`translate(${x} 70) scale(${k}) translate(-30 -70)`}>
          <path d="M20 70 Q18 46 24 40 L36 40 Q42 46 40 70 Z" fill="#fff4e0" />
          <path d="M2 42 Q4 8 30 6 Q56 8 58 42 Q30 50 2 42 Z" fill="#e74c3c" />
          <circle cx="18" cy="26" r="5" fill="#fff" />
          <circle cx="36" cy="18" r="4" fill="#fff" />
          <circle cx="44" cy="34" r="4" fill="#fff" />
        </g>
      ))}
    </svg>
  )
}

function Rice() {
  return (
    <svg viewBox="0 0 100 100" className="tree-svg">
      {[28, 44, 58, 74].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 100 Q${x - 2} 50 ${x + 10} 22`} stroke="#c49a3a" strokeWidth="3" fill="none" />
          {[30, 40, 50, 60].map((y, j) => (
            <ellipse key={y} cx={x + 8 - j * 2} cy={y - (i % 2) * 4} rx="3.5" ry="6" fill="#f0c95a" transform={`rotate(30 ${x + 8 - j * 2} ${y})`} />
          ))}
        </g>
      ))}
    </svg>
  )
}

function Snowman() {
  return (
    <svg viewBox="0 0 100 110" className="tree-svg">
      <circle cx="50" cy="80" r="28" fill="#fff" />
      <circle cx="50" cy="38" r="20" fill="#fff" />
      <path d="M30 80 a20 20 0 0 0 40 0" fill="#e3edf6" />
      <rect x="36" y="10" width="28" height="12" rx="2" fill="#3a3a5a" />
      <rect x="30" y="20" width="40" height="5" rx="2" fill="#3a3a5a" />
      <path d="M32 54 Q50 62 68 54 L68 60 Q50 68 32 60 Z" fill="#e74c3c" />
      <circle cx="43" cy="36" r="2.6" fill="#2b2b2b" />
      <circle cx="57" cy="36" r="2.6" fill="#2b2b2b" />
      <path d="M50 41 L62 44 L50 46 Z" fill="#ff8a3d" />
      <circle cx="50" cy="74" r="2.6" fill="#2b2b2b" />
      <circle cx="50" cy="86" r="2.6" fill="#2b2b2b" />
    </svg>
  )
}

function IceCrystal() {
  return (
    <svg viewBox="0 0 100 100" className="tree-svg">
      <ellipse cx="50" cy="92" rx="34" ry="8" fill="#eef3f8" />
      <g stroke="#7fc4ef" strokeWidth="5" strokeLinecap="round">
        {[0, 60, 120].map((r) => (
          <g key={r} transform={`rotate(${r} 50 50)`}>
            <path d="M50 14 V86" />
            <path d="M50 26 L40 18 M50 26 L60 18 M50 74 L40 82 M50 74 L60 82" />
          </g>
        ))}
      </g>
      <circle cx="50" cy="50" r="6" fill="#d6efff" />
    </svg>
  )
}

const FLOWER_COLOR: Record<string, string> = { '🌼': '#ffd23f' }

export type PlantKind = 'tree' | 'bush' | 'sprout'

export function plantKind(emoji: string): PlantKind {
  if (emoji === '🌱') return 'sprout'
  if (['🌳', '🌸', '🌴', '🍁', '🌲', '🎄'].includes(emoji)) return 'tree'
  return 'bush'
}

export function PlantArt({ emoji, season }: { emoji: string; season: Season }) {
  switch (emoji) {
    case '🌳':
      return <Broadleaf p={LEAF[season]} />
    case '🌸':
      return <Broadleaf p={SAKURA} dots="#fff" />
    case '🍁':
      return <Broadleaf p={MAPLE} />
    case '🌴':
      return <Palm />
    case '🌲':
      return <Pine snow={season === '冬'} />
    case '🎄':
      return <Pine snow />
    case '🌱':
      return <Sprout />
    case '🌷':
      return <Tulips />
    case '🌻':
      return <Sunflower />
    case '🌿':
      return <Fern />
    case '🍄':
      return <Mushrooms />
    case '🌾':
      return <Rice />
    case '⛄':
      return <Snowman />
    case '❄️':
      return <IceCrystal />
    default:
      return <Bush leaf={LEAF[season === '秋' ? '夏' : season]} flower={FLOWER_COLOR[emoji]} />
  }
}

// 奥の山すそに並ぶ木のかげ（森のレベルが上がるほど増える）
export function TreeLine({ level, season }: { level: number; season: Season }) {
  const count = [0, 6, 12, 20, 28, 36][level] ?? 36
  if (count === 0) return null
  const color = season === '冬' ? '#9fb6a8' : season === '秋' ? '#a8743a' : '#3f8a4a'
  const color2 = season === '冬' ? '#b9cbc0' : season === '秋' ? '#c48d45' : '#58a35c'
  const trees = Array.from({ length: count }, (_, i) => {
    const x = ((i * 0.618033988749895 + 0.11) % 1) * 104 - 2
    const h = 7 + ((i * 7) % 5) * 1.6
    const pine = i % 3 === 0
    return { x, h, pine, back: i % 2 === 0 }
  }).sort((a, b) => Number(b.back) - Number(a.back))
  return (
    <svg className="tree-line" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      {trees.map((t, i) => {
        const fill = t.back ? color : color2
        const base = t.back ? 18 : 20
        return t.pine ? (
          <polygon key={i} points={`${t.x},${base - t.h * 1.4} ${t.x - 2.4},${base} ${t.x + 2.4},${base}`} fill={fill} />
        ) : (
          <ellipse key={i} cx={t.x} cy={base - t.h * 0.55} rx={2.6} ry={t.h * 0.6} fill={fill} />
        )
      })}
    </svg>
  )
}
