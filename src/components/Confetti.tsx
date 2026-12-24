import type { CSSProperties } from 'react'

// 紙ふぶき。表示されたときに一度だけ、画面の上から降らせる（CSS の .confetti）。
const COLORS = ['#ff6b6b', '#4d96ff', '#ffc93c', '#6bcb77', '#9b6bff', '#ff9a5c']

type Props = { count?: number }

export function Confetti({ count = 36 }: Props) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${(i % 9) * 0.06}s`,
              animationDuration: `${1.2 + (i % 5) * 0.2}s`,
              '--dx': `${((i * 53) % 120) - 60}px`,
              '--rot': `${360 + ((i * 97) % 540)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
