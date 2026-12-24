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

const FLOWER_COLOR: Record<string, string> = { '🌷': '#ff5c7a', '🌼': '#ffd23f', '🌻': '#ffb300', '🍄': '#e74c3c' }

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
    case '⛄':
    case '❄️':
      return <Bush leaf={{ dark: '#cfdbe6', mid: '#eef3f8', light: '#ffffff' }} />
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
