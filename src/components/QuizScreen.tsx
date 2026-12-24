import { useMemo, useState } from 'react'
import { findTerms } from '../data/glossary.ts'
import { CATEGORY_LABELS, type Category } from '../data/questions.ts'
import { addPoints, comboBonus, getForestStage, type ForestStage, type Season } from '../game.ts'
import { CHALLENGE_DIFFICULTY, HINTS_PER_ROUND, difficultyLabel, hintRemove, isCorrect, pointsFor, shuffle, type RoundItem } from '../quiz.ts'
import type { AnswerRecord } from '../review.ts'
import { play } from '../sound.ts'
import { Confetti } from './Confetti.tsx'
import { Forest } from './Forest.tsx'

export type QuizSummary = { records: AnswerRecord[]; points: number; maxCombo: number }

type Props = {
  items: RoundItem[]
  initialPoints: number // 前回の行動が「できた」ときのボーナス
  season: Season // 森の季節
  retryIds: number[] // 前回まちがえた問題（「もう一度」の印を出す）
  onFinish: (summary: QuizSummary) => void
}

// 選択肢の A・B・C の色
const MARK_COLORS = ['#ff6b6b', '#4d96ff', '#f5b301', '#9b6bff']

const TAG_CLASS: Record<Category, string> = { しくみ: 'tag-cause', 緩和: 'tag-mitigation', '適応・備え': 'tag-adaptation' }

// ガイド役のフクロウ先生のひとこと
const PRAISE = ['すばらしい！', 'よく知ってるね！', 'その調子！', 'さすが！', 'やったね！']
const CHEER = ['おしい！理由を読めば次はばっちり。', 'だいじょうぶ、ここで覚えよう！', 'まちがえた問題こそ、覚えるチャンス！']

type Feedback = {
  choiceIndex: number
  correct: boolean
  base: number // 問題のポイント
  bonus: number // コンボのボーナス
  combo: number
  grewTo: ForestStage | null // 森のレベルが上がったら、その段階
}

// ゲーム本編：選ぶ → 理由の解説 → 森が育つ、をくり返す。
// れんぞく正解でコンボのボーナス、ヒントでまちがいを1つ消せる。
export function QuizScreen({ items, initialPoints, season, retryIds, onFinish }: Props) {
  const [index, setIndex] = useState(0)
  const [points, setPoints] = useState(initialPoints)
  const [records, setRecords] = useState<AnswerRecord[]>([])
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [hintsLeft, setHintsLeft] = useState(HINTS_PER_ROUND)
  const [hidden, setHidden] = useState<number | null>(null) // ヒントで消した選択肢
  const [showStage, setShowStage] = useState<ForestStage | null>(null)
  const item = items[index]
  const question = item?.question

  // 選択肢の並び順を問題ごとにシャッフルする（元の番号で採点する）
  const order = useMemo(() => (question ? shuffle(question.choices.map((_, i) => i)) : []), [question])
  const terms = useMemo(
    () => (question ? findTerms([question.text, ...question.choices, question.explanation]) : []),
    [question],
  )

  if (!item || !question) return null

  function takeHint() {
    if (!question || feedback || hidden !== null || hintsLeft <= 0) return
    play('tap')
    setHidden(hintRemove(question))
    setHintsLeft(hintsLeft - 1)
  }

  function answer(choiceIndex: number) {
    if (!question || feedback) return
    const correct = isCorrect(question, choiceIndex)
    const nextCombo = correct ? combo + 1 : 0
    const base = pointsFor(question, correct, hidden !== null)
    const bonus = correct ? comboBonus(nextCombo) : 0
    const nextPoints = addPoints(points, base + bonus)
    const before = getForestStage(points)
    const after = getForestStage(nextPoints)
    const grewTo = after.level > before.level ? after : null
    setFeedback({ choiceIndex, correct, base, bonus, combo: nextCombo, grewTo })
    setPoints(nextPoints)
    setCombo(nextCombo)
    setMaxCombo(Math.max(maxCombo, nextCombo))
    setRecords([...records, { questionId: question.id, choiceIndex, correct }])
    if (grewTo) {
      play('grow')
      setShowStage(grewTo)
    } else if (!correct) play('wrong')
    else if (nextCombo >= 3) play('combo')
    else play('correct')
  }

  function next() {
    if (index + 1 >= items.length) {
      onFinish({ records, points, maxCombo })
    } else {
      setIndex(index + 1)
      setFeedback(null)
      setHidden(null)
    }
  }

  const correctText = question.choices[question.answer]
  const isRetry = retryIds.includes(question.id)

  return (
    <section className="card">
      <div className="hud">
        <span className="hud-chip">
          {index + 1}/{items.length}
        </span>
        <div className="qdots" aria-hidden="true">
          {items.map((_, i) => {
            const r = records[i]
            const state = r ? (r.correct ? 'is-ok' : 'is-ng') : i === index ? 'is-now' : ''
            return <span key={i} className={`qdot ${state}`} />
          })}
        </div>
        <span className="hud-chip hud-points">🌳 {points}pt</span>
      </div>
      <div className="forest-wrap">
        <Forest points={points} season={season} />
        {feedback?.correct && (
          <span key={index} className="float-gain">
            +{feedback.base + feedback.bonus}
          </span>
        )}
      </div>
      {feedback?.correct && <Confetti key={`c${index}`} count={feedback.combo >= 3 ? 48 : 24} />}
      <div className="meta">
        <span className={`tag ${TAG_CLASS[question.category]}`}>{CATEGORY_LABELS[question.category]}</span>
        {isRetry && <span className="retry-tag">リベンジ問題</span>}
        {question.difficulty >= CHALLENGE_DIFFICULTY && <span className="challenge-tag">👑 チャレンジ問題</span>}
        <span className="stars" title={`むずかしさ ${question.difficulty}`}>
          {difficultyLabel(question.difficulty)}
        </span>
        {combo >= 2 && !feedback && <span className="combo-chip">🔥 {combo}れんぞく中</span>}
      </div>
      <h2 className="question">{question.text}</h2>
      <div className="choices">
        {order.map((i, pos) => {
          const c = question.choices[i]
          if (i === hidden && !feedback) return null
          let state = ''
          if (feedback) {
            if (i === question.answer) state = 'is-correct'
            else if (i === feedback.choiceIndex) state = 'is-wrong'
            else if (i === hidden) state = 'is-hidden'
          }
          return (
            <button key={c} className={`choice ${state}`} onClick={() => answer(i)} disabled={feedback !== null}>
              <span className="choice-mark" style={{ background: MARK_COLORS[pos % MARK_COLORS.length] }}>
                {String.fromCharCode(65 + pos)}
              </span>
              {c}
            </button>
          )
        })}
      </div>
      {!feedback && (
        <button className="hint-button" onClick={takeHint} disabled={hintsLeft <= 0 || hidden !== null}>
          💡 ヒント：まちがいを1つ消す（のこり{hintsLeft}回・正解したときのポイントは半分）
        </button>
      )}

      {feedback && (
        <div className={`explain ${feedback.correct ? 'ok' : 'ng'}`}>
          <p className="result">
            {feedback.correct ? (
              <>
                ⭕ 正解！ <span className="gain">+{feedback.base}pt</span>
                {feedback.bonus > 0 && (
                  <span className="combo-bonus">
                    🔥{feedback.combo}れんぞく +{feedback.bonus}pt
                  </span>
                )}
              </>
            ) : (
              <>❌ ざんねん… 正解は「{correctText}」</>
            )}
          </p>
          <p className="mascot">
            <span className="mascot-face" aria-hidden="true">
              🦉
            </span>
            <span className="mascot-talk">
              {feedback.correct ? PRAISE[index % PRAISE.length] : CHEER[index % CHEER.length]}
              {!feedback.correct && !isRetry && ' この問題は、次に遊ぶときにリベンジできるよ。'}
            </span>
          </p>
          <p className="why-label">なぜ？</p>
          <p>{question.explanation}</p>
          {terms.length > 0 && (
            <details className="terms">
              <summary>📒 ことばメモ（{terms.length}こ）</summary>
              <dl>
                {terms.map((t) => (
                  <div key={t.word}>
                    <dt>{t.word}</dt>
                    <dd>{t.meaning}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          <p className="source">出典：{question.source}</p>
          <button className="primary" onClick={next}>
            {index + 1 >= items.length ? '結果を見る' : '次の問題へ'}
          </button>
        </div>
      )}

      {showStage && (
        <div className="overlay" role="dialog" aria-label="森が育った" onClick={() => setShowStage(null)}>
          <Confetti count={60} />
          <div className="overlay-card pop">
            <p className="overlay-title">🎉 森が育った！</p>
            <p className="overlay-stage">レベル{showStage.level + 1}「{showStage.name}」</p>
            {showStage.animals.length > 0 && <p className="overlay-animals">{showStage.animals.join(' ')}</p>}
            <p>{showStage.description}</p>
            <button className="primary" onClick={() => setShowStage(null)}>
              やったね！
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
