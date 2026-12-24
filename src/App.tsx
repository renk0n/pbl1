import { useState } from 'react'
import { QUESTIONS } from './data/questions.ts'
import { secretVisitors, seasonFor, type RoundStats, type Season } from './game.ts'
import { canCheck, chooseAction, dateString, reportHabit, DONE_BONUS, type Habit } from './habit.ts'
import { FAMILY_SIZE_PER_PERSON, SOLO_SIZE, getTestQuestions, pickRound, type Mode, type RoundItem } from './quiz.ts'
import { REVIEW_SIZE, pickReviewRound, updateMistakes } from './retry.ts'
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

export default function App() {
  const [phase, setPhase] = useState<Phase>('title')
  const [mode, setMode] = useState<Mode>('solo')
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
  const isFamily = mode === 'family'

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
  function begin(m: Mode, k: Kind): Progress {
    const next = { ...progress, playCount: progress.playCount + 1 }
    updateProgress(next)
    setSeason(seasonFor(next.playCount))
    setMode(m)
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

  function start(m: Mode) {
    const p = begin(m, 'play')
    const retry = m === 'solo' ? p.mistakes : []
    const round = pickRound(m, Math.random, QUESTIONS, retry)
    setItems(round)
    setRetryIds(retry.filter((id) => round.some((i) => i.question.id === id)))
    setPhase('pretest')
  }

  // 復習：前回まちがえた問題を中心に6問。うでだめしはなし。
  function startRetry() {
    const p = begin('solo', 'review')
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
        mode,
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
      <header className="header">
        <h1>
          <span aria-hidden="true">🌳</span> エコの森クイズ
        </h1>
        <p>答えて、理由を知って、森を育てよう</p>
        <button className="sound-toggle" onClick={toggleSound} aria-label={soundOn ? '効果音をオフにする' : '効果音をオンにする'}>
          {soundOn ? '🔊' : '🔇'}
        </button>
      </header>

      {phase === 'title' && (
        <section className="card">
          <HabitCard habit={habit} lastAction={lastAction} onAnswer={answerHabit} />
          {progress.bestPoints > 0 && (
            <>
              <p className="why-label">あなたのさいこう記録の森</p>
              <Forest points={progress.bestPoints} season={season} />
            </>
          )}
          <p className="lead">
            気候変動のクイズに答えて、環境ポイントで森を育てよう！正解するたびに木や花が増え、森が育つと動物がやってきます。れんぞくで正解するとボーナス、遊ぶたびに季節も変わります。
          </p>
          <ol className="steps">
            <li>はじめのうでだめし（6問）</li>
            <li>クイズで森を育てる</li>
            <li>ふり返りと「今日からやること」えらび</li>
            <li>さいごのうでだめし（同じ6問）で、ちしきの育ちをチェック</li>
          </ol>
          <div className="modes">
            <button className="mode" onClick={() => start('solo')}>
              <span className="mode-name">ひとりで遊ぶ</span>
              <span className="mode-desc">クイズ{SOLO_SIZE}問・約10分</span>
            </button>
            <button className="mode" onClick={() => start('family')}>
              <span className="mode-name">親子で遊ぶ</span>
              <span className="mode-desc">こどもとおとなで交代して{FAMILY_SIZE_PER_PERSON * 2}問・約15分</span>
            </button>
          </div>
          <div className="action">
            <p className="why-label">リベンジ（復習）</p>
            {progress.mistakes.length > 0 ? (
              <>
                <p>まちがえた問題が {progress.mistakes.length} 問あります。</p>
                <button className="primary" onClick={startRetry}>
                  復習する（{REVIEW_SIZE}問・約5分）
                </button>
              </>
            ) : (
              <p className="hint">まちがえた問題があると、ここからリベンジできます。</p>
            )}
          </div>
          <button className="secondary" onClick={() => openZukan('title')}>
            📖 図鑑とバッジ（図鑑 {progress.found.length}・バッジ {progress.badges.length}）
          </button>
          <p className="hint">
            問題は全{QUESTIONS.length}問。記録はこの端末の中にだけ保存されます（名前などは保存しません）。
          </p>
        </section>
      )}

      {phase === 'pretest' && (
        <TestScreen
          key="pretest"
          title="はじめのうでだめし"
          lead={
            isFamily
              ? 'まずはこどもが今の知識で答えてね（おとなはヒントを出さないでね）。正解はクイズの中で分かるよ。'
              : 'まずは今の知識で答えてみよう。正解はクイズの中で分かるよ。'
          }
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
          nextLabel="これにきめて、さいごのうでだめしへ"
          onNext={decideAction}
        />
      )}

      {phase === 'posttest' && (
        <TestScreen
          key="posttest"
          title="さいごのうでだめし"
          lead={
            isFamily
              ? 'はじめと同じ問題だよ。もう一度、こどもが答えてね。どれだけ育ったかな？'
              : 'はじめと同じ問題だよ。どれだけ育ったかな？'
          }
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
              <p className="eyebrow">復習おつかれさま！</p>
              <Forest points={quiz.points} season={season} visitors={visitors} />
              <p className="lead">
                {countCorrect(quiz.records)} / {quiz.records.length} 問正解。
                {progress.mistakes.length > 0
                  ? `まだリベンジ待ちの問題が ${progress.mistakes.length} 問あります。時間をあけて、もう一度やってみよう。`
                  : 'まちがえた問題はぜんぶリベンジできた！'}
              </p>
            </section>
          )}
          <ResultScreen
            before={preRecords}
            after={postRecords}
            points={quiz.points}
            maxCombo={quiz.maxCombo}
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
  const count = habit.doneCount > 0 && <p className="hint">これまでに「できた」回数：{habit.doneCount}回</p>

  if (lastAction !== '') {
    return (
      <div className="habit">
        <p>
          {lastAction === 'できた'
            ? `すごい！ボーナス +${DONE_BONUS}pt の森から始まるよ。`
            : 'だいじょうぶ。今日もう一度えらんでみよう。'}
        </p>
        {count}
      </div>
    )
  }

  if (canCheck(habit, dateString())) {
    return (
      <div className="habit">
        <p className="why-label">前回きめた「{habit.action}」はできた？</p>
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
      <p>きめたこと：「{habit.action}」</p>
      {count}
    </div>
  )
}
