import { BADGE_ICON, Icon } from './Icons.tsx'
import { MASCOT_NAME, resultLine } from '../mascot.ts'
import { ZukanArt } from './ZukanArt.tsx'
import type { Badge } from '../rewards.ts'
import { ZUKAN } from '../rewards.ts'
import { compareTests, starsFor, type AnswerRecord } from '../review.ts'
import { Confetti } from './Confetti.tsx'

type Props = {
  before: AnswerRecord[] // はじめのうでだめし（復習のときは空）
  after: AnswerRecord[] // さいごのうでだめし（復習のときは空）
  points: number
  maxCombo: number
  correct: number // クイズの正解数
  total: number // クイズの問題数
  todayAction: string
  newFinds: string[] // 今回はじめて図鑑に入ったもの
  newBadges: Badge[] // 今回もらったバッジ
  mistakeCount: number // まだ正解していない問題の数
  onRestart: () => void
  onZukan: () => void
}

const RESULT_TITLES = ['ナイスチャレンジ！', 'すばらしい！', 'さいこうの森！']

function growthMessage(gain: number): string {
  if (gain >= 3) return 'ちしきがぐんと育った！🚀'
  if (gain > 0) return `+${gain} もん アップ！`
  if (gain === 0) return 'おなじ！つぎはアップをめざそう'
  return 'リベンジでとりかえそう！'
}

// 1回遊び終わったときの結果。うでだめしの伸び、今回のごほうび（図鑑・バッジ）、今日からやること。
export function ResultScreen({
  before,
  after,
  points,
  maxCombo,
  correct,
  total,
  todayAction,
  newFinds,
  newBadges,
  mistakeCount,
  onRestart,
  onZukan,
}: Props) {
  const hasTest = after.length > 0
  const stars = starsFor(correct, total)
  const comparison = compareTests(before, after)

  return (
    <section className="card">
      {stars >= 2 && <Confetti count={stars === 3 ? 70 : 40} />}
      <div className="result-hero">
        <p className="result-title">{RESULT_TITLES[stars - 1]}</p>
        <div className="star-row" aria-label={`星${stars}つ`}>
          {[1, 2, 3].map((n) => (
            <span key={n} className={n <= stars ? 'on' : ''}>
              <Icon name="star" />
            </span>
          ))}
        </div>
        <p className="score-big">
          {correct} / {total} 問正解
        </p>
      </div>
      <p className="mascot">
        <Icon name="owl" className="mascot-face" />
        <span className="mascot-talk">
          <span className="mascot-name">{MASCOT_NAME}</span>
          {resultLine(stars)}
        </span>
      </p>
      <div className="stats">
        <div>
          <p className="stat-label">ポイント</p>
          <p className="stat-num">{points}pt</p>
        </div>
        <div>
          <p className="stat-label">れんぞく正解</p>
          <p className="stat-num">🔥{maxCombo}</p>
        </div>
      </div>

      {hasTest && (
        <>
          <p className="why-label">📝 うでだめし</p>
          <div className="compare">
            <div>
              <p className="compare-label">はじめ</p>
              <p className="compare-num">
                {comparison.before}/{comparison.total}
              </p>
            </div>
            <p className="compare-arrow">→</p>
            <div>
              <p className="compare-label">さいご</p>
              <p className="compare-num">
                {comparison.after}/{comparison.total}
              </p>
            </div>
          </div>
          <p className="lead">{growthMessage(comparison.gain)}</p>
        </>
      )}

      {(newFinds.length > 0 || newBadges.length > 0) && (
        <div className="reward pop">
          <p className="why-label">🎁 ごほうび</p>
          {newFinds.length > 0 && (
            <p>
              📖 
              {newFinds.map((f) => (
                <span key={f} className="reward-item">
                  <ZukanArt emoji={f} /> {ZUKAN.find((z) => z.emoji === f)?.name}
                </span>
              ))}
            </p>
          )}
          {newBadges.map((b) => (
            <p key={b.id} className="reward-badge">
              <Icon name={BADGE_ICON[b.id] ?? 'star'} className="badge-icon" />「{b.name}」ゲット！
            </p>
          ))}
        </div>
      )}

      {todayAction !== '' && (
        <div className="action">
          <p className="why-label">💡 今日からやること</p>
          <p>{todayAction}</p>
        </div>
      )}

      {mistakeCount > 0 && (
        <p className="hint">💪 リベンジまち：{mistakeCount}もん</p>
      )}

      <button className="primary" onClick={onRestart}>
        🏠 もどる
      </button>
      <button className="secondary" onClick={onZukan}>
        📖 ずかん
      </button>
    </section>
  )
}
