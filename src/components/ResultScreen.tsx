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
  if (gain >= 3) return 'すごい！ちしきがぐんと育った！'
  if (gain > 0) return `はじめより ${gain} 問多く正解できた！`
  if (gain === 0) return 'はじめと同じ。解説をもう一度読むと、もっと育つよ。'
  return 'はじめより少なかった…。まちがえた問題は復習でリベンジしよう！'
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
              ⭐
            </span>
          ))}
        </div>
        <p className="score-big">
          {correct} / {total} 問正解
        </p>
      </div>
      <div className="stats">
        <div>
          <p className="stat-label">あつめたポイント</p>
          <p className="stat-num">{points}pt</p>
        </div>
        <div>
          <p className="stat-label">れんぞく正解</p>
          <p className="stat-num">🔥{maxCombo}</p>
        </div>
      </div>

      {hasTest && (
        <>
          <p className="why-label">うでだめし（同じ6問）</p>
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
          <p className="why-label">🎁 今回のごほうび</p>
          {newFinds.length > 0 && (
            <p>
              図鑑に登録：
              {newFinds.map((f) => (
                <span key={f} className="reward-item">
                  {f} {ZUKAN.find((z) => z.emoji === f)?.name}
                </span>
              ))}
            </p>
          )}
          {newBadges.map((b) => (
            <p key={b.id} className="reward-badge">
              <span className="badge-icon">{b.icon}</span>バッジ「{b.name}」をゲット！
            </p>
          ))}
        </div>
      )}

      {todayAction !== '' && (
        <div className="action">
          <p className="why-label">今日からやること</p>
          <p>{todayAction}</p>
          <p className="hint">次に遊ぶとき「できた？」と聞くよ。できたら森がボーナスつきで始まります。</p>
        </div>
      )}

      {mistakeCount > 0 && (
        <p className="hint">
          リベンジ待ちの問題が {mistakeCount} 問あります。タイトル画面の「復習する」でリベンジできます。
        </p>
      )}

      <button className="primary" onClick={onRestart}>
        タイトルにもどる
      </button>
      <button className="secondary" onClick={onZukan}>
        📖 図鑑とバッジを見る
      </button>
    </section>
  )
}
