import { useState } from 'react'
import { QUESTIONS } from './data/questions.ts'
import { secretVisitors, seasonFor, type RoundStats, type Season } from './game.ts'
import { canCheck, chooseAction, dateString, reportHabit, DONE_BONUS, type Habit } from './habit.ts'
import { SOLO_SIZE, getTestQuestions, pickRound, type RoundItem } from './quiz.ts'
import { pickReviewRound, updateMistakes } from './retry.ts'
import { awardBadges, finishRound, type Badge, type Progress } from './rewards.ts'
import { countCorrect, type AnswerRecord, type LastAction } from './review.ts'
import { play, setSoundEnabled } from './sound.ts'
import { loadHabit, loadProgress, loadSoundOn, saveHabit, saveProgress, saveSoundOn } from './storage.ts'
import { Forest } from './components/Forest.tsx'
import { QuizScreen, type QuizSummary } from './components/QuizScreen.tsx'
import { ResultScreen } from './components/ResultScreen.tsx'
import { ReviewScreen } from './components/ReviewScreen.tsx'
import { TestScreen } from './components/TestScreen.tsx'
import { ZukanScreen } from './components/ZukanScreen.tsx'

type Phase =
  | 'title'
  | 'pretest' // はじめのうでだめし
  | 'quiz'
  | 'review' // ふり返りと「今日からやること」
  | 'posttest' // さいごのうでだめし
  | 'result'
  | 'zukan' // 図鑑とバッジ

type Kind = RoundStats['kind']

// 背景をにぎやかにする飾り
const BG_DECOR = ['🍃', '⭐', '🌸', '✨', '🦋', '🍀', '🌿', '💚', '🐞', '✨', '🍃', '⭐', '🌼', '🫧']
const LOGO_COLORS = ['#ffe14d', '#ffffff', '#ff9ec7', '#b8ff6b', '#7fe3ff', '#ffb347', '#ffffff']
const TICKER = '🌳 森をそだてよう！　🔥 れんぞく正解でボーナス！　🦊 ひみつの動物をさがせ！　🏅 バッジをあつめよう！　💡 ヒントは2回まで！　'

export default function App() {
  const [phase, setPhase] = useState<Phase>('title')
  const [kind, setKind] = useState<Kind>('play')
  const [items, setItems] = useState<RoundItem[]>([])
  const [preRecords, setPreRecords] = useState<AnswerRecord[]>([])
  const [quiz, setQuiz] = useState<QuizSummary>({ records: [], points: 0, maxCombo: 0 })
  const [postRecords, setPostRecords] = useState<AnswerRecord[]>([])
  const [habit, setHabit] = useState<Habit | null>(() => loadHabit())
  const [bonus, setBonus] = useState(0)
  const [lastAction, setLastAction] = useState<LastAction>('')
  const [todayAction, setTodayAction] = useState('')
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [season, setSeason] = useState<Season>(() => seasonFor(loadProgress().playCount + 1))
  const [retryIds, setRetryIds] = useState<number[]>([])
  const [newFinds, setNewFinds] = useState<string[]>([])
  const [newBadges, setNewBadges] = useState<Badge[]>([])
  const [soundOn, setSoundOn] = useState(() => {
    const on = loadSoundOn()
    setSoundEnabled(on)
    return on
  })
  const [zukanBack, setZukanBack] = useState<Phase>('title')
  const testQuestions = getTestQuestions()

  function updateProgress(next: Progress) {
    setProgress(next)
    saveProgress(next)
  }

  function toggleSound() {
    const on = !soundOn
    setSoundOn(on)
    setSoundEnabled(on)
    saveSoundOn(on)
    if (on) play('tap')
  }

  // 遊び始める：遊んだ回数を1つ増やし、その回数で森の季節を決める
  function begin(k: Kind): Progress {
    const next = { ...progress, playCount: progress.playCount + 1 }
    updateProgress(next)
    setSeason(seasonFor(next.playCount))
    setKind(k)
    setPreRecords([])
    setPostRecords([])
    setTodayAction('')
    setQuiz({ records: [], points: 0, maxCombo: 0 })
    setNewFinds([])
    setNewBadges([])
    play('tap')
    return next
  }

  function start() {
    const p = begin('play')
    const retry = p.mistakes
    const round = pickRound(Math.random, QUESTIONS, retry)
    setItems(round)
    setRetryIds(retry.filter((id) => round.some((i) => i.question.id === id)))
    setPhase('pretest')
  }

  // 復習：前回まちがえた問題を中心に6問。うでだめしはなし。
  function startRetry() {
    const p = begin('review')
    setItems(pickReviewRound(p.mistakes))
    setRetryIds(p.mistakes)
    setPhase('quiz')
  }

  // クイズが終わったら、まちがえた問題・図鑑・バッジを更新する
  function finishQuiz(summary: QuizSummary) {
    setQuiz(summary)
    const withMistakes = { ...progress, mistakes: updateMistakes(progress.mistakes, summary.records) }
    const r = finishRound(
      withMistakes,
      {
        kind,
        points: summary.points,
        total: summary.records.length,
        correct: countCorrect(summary.records),
        maxCombo: summary.maxCombo,
      },
      season,
    )
    updateProgress(r.progress)
    setNewFinds(r.newFinds)
    setNewBadges(r.newBadges)
    if (r.newBadges.length > 0) play('badge')
    setPhase(kind === 'review' ? 'result' : 'review')
  }

  // 前回の行動が「できた／まだ」の答えを記録する
  function answerHabit(done: boolean) {
    if (!habit) return
    const r = reportHabit(habit, done)
    setHabit(r.habit)
    saveHabit(r.habit)
    setBonus(r.bonus)
    setLastAction(done ? 'できた' : 'まだ')
    if (done) {
      play('correct')
      updateProgress(awardBadges({ ...progress, habitDone: r.habit.doneCount }, null).progress)
    }
  }

  function decideAction(action: string) {
    const next = chooseAction(habit, action, dateString())
    setHabit(next)
    saveHabit(next)
    setTodayAction(action)
    setPhase('posttest')
  }

  function backToTitle() {
    setBonus(0)
    setLastAction('')
    setPhase('title')
  }

  function openZukan(from: Phase) {
    setZukanBack(from)
    setPhase('zukan')
  }

  const visitors = secretVisitors({
    kind,
    total: quiz.records.length,
    correct: countCorrect(quiz.records),
    maxCombo: quiz.maxCombo,
  })

  return (
    <main className="app">
      <div className="bg-leaves" aria-hidden="true">
        {BG_DECOR.map((l, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              fontSize: `${18 + ((i * 7) % 4) * 8}px`,
              animationDuration: `${11 + (i % 5) * 3}s`,
              animationDelay: `${-i * 1.9}s`,
            }}
          >
            {l}
          </span>
        ))}
      </div>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <span key={k}>{TICKER}</span>
          ))}
        </div>
      </div>
      <header className="header">
        <h1 aria-label="エコの森クイズ">
          <span className="logo-leaf" aria-hidden="true">
            🌳
          </span>
          {[...'エコの森クイズ'].map((c, i) => (
            <span key={i} className="logo-char" style={{ color: LOGO_COLORS[i % LOGO_COLORS.length], animationDelay: `${i * 0.12}s` }} aria-hidden="true">
              {c}
            </span>
          ))}
        </h1>
        <button className="sound-toggle" onClick={toggleSound} aria-label={soundOn ? '効果音をオフにする' : '効果音をオンにする'}>
          {soundOn ? '🔊' : '🔇'}
        </button>
      </header>

      {phase === 'title' && (
        <section className="card title-card">
          <HabitCard habit={habit} lastAction={lastAction} onAnswer={answerHabit} />
          <div className="forest-wrap">
            <Forest points={progress.bestPoints} season={season} />
            <span className="sticker sticker-a">森をそだてよう！</span>
          </div>
          <div className="start-wrap">
            <button className="start-button" onClick={start}>
              <span className="mode-name">▶ あそぶ</span>
              <span className="mode-desc">{SOLO_SIZE}もん</span>
            </button>
            <span className="sticker sticker-go">GO!</span>
          </div>
          <div className="chip-row">
            <div>
              <p className="chip-num">🏆 {progress.bestPoints}</p>
              <p className="chip-label">さいこう</p>
            </div>
            <div>
              <p className="chip-num">📖 {progress.found.length}</p>
              <p className="chip-label">ずかん</p>
            </div>
            <div>
              <p className="chip-num">🏅 {progress.badges.length}</p>
              <p className="chip-label">バッジ</p>
            </div>
          </div>
          <ol className="steps-row">
            <li>
              <span className="step-icon">📝</span>うでだめし
            </li>
            <li>
              <span className="step-icon">🌳</span>クイズ
            </li>
            <li>
              <span className="step-icon">💡</span>やること
            </li>
            <li>
              <span className="step-icon">⭐</span>けっか
            </li>
          </ol>
          <div className="menu-row">
            <button className="secondary menu-button" onClick={startRetry} disabled={progress.mistakes.length === 0}>
              <span className="menu-icon">💪</span>
              リベンジ
              {progress.mistakes.length > 0 && <span className="count-badge">{progress.mistakes.length}</span>}
            </button>
            <button className="secondary menu-button" onClick={() => openZukan('title')}>
              <span className="menu-icon">📖</span>
              ずかん
            </button>
          </div>
        </section>
      )}

      {phase === 'pretest' && (
        <TestScreen
          key="pretest"
          title="📝 うでだめし"
          lead="いまの力をためそう！"
          questions={testQuestions}
          onFinish={(r) => {
            setPreRecords(r)
            setPhase('quiz')
          }}
        />
      )}

      {phase === 'quiz' && (
        <QuizScreen
          key={kind}
          items={items}
          initialPoints={kind === 'play' ? bonus : 0}
          season={season}
          retryIds={retryIds}
          onFinish={finishQuiz}
        />
      )}

      {phase === 'review' && (
        <ReviewScreen
          items={items}
          records={quiz.records}
          points={quiz.points}
          season={season}
          visitors={visitors}
          nextLabel="これにする！"
          onNext={decideAction}
        />
      )}

      {phase === 'posttest' && (
        <TestScreen
          key="posttest"
          title="📝 もう一度うでだめし"
          lead="どれだけ育ったかな？"
          questions={testQuestions}
          onFinish={(r) => {
            setPostRecords(r)
            setPhase('result')
          }}
        />
      )}

      {phase === 'result' && (
        <>
          {kind === 'review' && (
            <section className="card">
              <p className="eyebrow">💪 リベンジ！</p>
              <Forest points={quiz.points} season={season} visitors={visitors} />
              <p className="lead">
                {progress.mistakes.length > 0 ? `のこり ${progress.mistakes.length} もん` : 'ぜんぶリベンジできた！🎉'}
              </p>
            </section>
          )}
          <ResultScreen
            before={preRecords}
            after={postRecords}
            points={quiz.points}
            maxCombo={quiz.maxCombo}
            correct={countCorrect(quiz.records)}
            total={quiz.records.length}
            todayAction={todayAction}
            newFinds={newFinds}
            newBadges={newBadges}
            mistakeCount={kind === 'review' ? 0 : progress.mistakes.length}
            onRestart={backToTitle}
            onZukan={() => openZukan('title')}
          />
        </>
      )}

      {phase === 'zukan' && <ZukanScreen progress={progress} onBack={() => setPhase(zukanBack)} />}
    </main>
  )
}

type HabitCardProps = { habit: Habit | null; lastAction: LastAction; onAnswer: (done: boolean) => void }

// タイトル画面で、前回きめた行動ができたかを聞く。
function HabitCard({ habit, lastAction, onAnswer }: HabitCardProps) {
  if (!habit) return null
  const count = habit.doneCount > 0 && <p className="hint">できた：{habit.doneCount}回</p>

  if (lastAction !== '') {
    return (
      <div className="habit">
        <p>
          {lastAction === 'できた'
            ? `すごい！ボーナス +${DONE_BONUS}pt 🎁`
            : 'つぎはがんばろう！'}
        </p>
        {count}
      </div>
    )
  }

  if (canCheck(habit, dateString())) {
    return (
      <div className="habit">
        <p className="why-label">「{habit.action}」できた？</p>
        <div className="habit-buttons">
          <button className="primary" onClick={() => onAnswer(true)}>
            できた！
          </button>
          <button className="secondary" onClick={() => onAnswer(false)}>
            まだ
          </button>
        </div>
        {count}
      </div>
    )
  }

  return (
    <div className="habit">
      <p>💡 {habit.action}</p>
      {count}
    </div>
  )
}
