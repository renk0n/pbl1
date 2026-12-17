import { useState } from 'react'
import { QUESTIONS } from './data/questions.ts'
import { seasonFor, type Season } from './game.ts'
import { canCheck, chooseAction, dateString, reportHabit, DONE_BONUS, type Habit } from './habit.ts'
import { FAMILY_SIZE_PER_PERSON, SOLO_SIZE, getTestQuestions, pickRound, type Mode, type RoundItem } from './quiz.ts'
import {
  DELAYED_CSV_HEADER,
  GROUP_LABELS,
  REVIEW_COUNT_CHOICES,
  REVIEW_SIZE,
  buildReviewUrl,
  daysBetween,
  delayedTestDate,
  learnerKey,
  newLearner,
  parseReviewParam,
  pickReviewRound,
  toDelayedCsvRow,
  updateMistakes,
  type Group,
  type LearnerRecord,
  type Participant,
  type ReviewCountAnswer,
} from './retry.ts'
import { CSV_HEADER, countCorrect, type AnswerRecord, type LastAction } from './review.ts'
import {
  clearResults,
  loadDelayedResults,
  loadHabit,
  loadLearner,
  loadResults,
  saveDelayedResult,
  saveHabit,
  saveLearner,
} from './storage.ts'
import { Forest } from './components/Forest.tsx'
import { QuizScreen } from './components/QuizScreen.tsx'
import { ResultScreen } from './components/ResultScreen.tsx'
import { ReviewScreen } from './components/ReviewScreen.tsx'
import { TestScreen } from './components/TestScreen.tsx'

type Phase =
  | 'title'
  | 'pretest'
  | 'quiz'
  | 'review'
  | 'posttest'
  | 'result'
  | 'records'
  | 'retry' // 復習モード（前回まちがえた問題）
  | 'retryDone'
  | 'delayed' // 1週間後テスト
  | 'delayedAsk'
  | 'delayedResult'

const NO_PARTICIPANT: Participant = { group: '', number: '' }

// 家で復習するURL（?review=...）から開いたとき、その人の「まちがえた問題」をこの端末に保存する。
function readReviewLink(): Participant {
  const link = parseReviewParam(window.location.search)
  if (!link) return NO_PARTICIPANT
  const key = learnerKey(link.participant)
  const prev = loadLearner(key) ?? newLearner(dateString())
  const mistakes = [...prev.mistakes, ...link.mistakes.filter((id) => !prev.mistakes.includes(id))]
  saveLearner(key, { ...prev, mistakes })
  // 何度も読みこまないように、URLから ?review=... を消す
  window.history.replaceState(null, '', window.location.pathname)
  return link.participant
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('title')
  const [mode, setMode] = useState<Mode>('solo')
  const [items, setItems] = useState<RoundItem[]>([])
  const [preRecords, setPreRecords] = useState<AnswerRecord[]>([])
  const [quizRecords, setQuizRecords] = useState<AnswerRecord[]>([])
  const [postRecords, setPostRecords] = useState<AnswerRecord[]>([])
  const [points, setPoints] = useState(0)
  const [habit, setHabit] = useState<Habit | null>(() => loadHabit())
  const [bonus, setBonus] = useState(0)
  const [lastAction, setLastAction] = useState<LastAction>('')
  const [todayAction, setTodayAction] = useState('')
  const [participant, setParticipant] = useState<Participant>(() => readReviewLink())
  const [season, setSeason] = useState<Season>('春')
  const [retryIds, setRetryIds] = useState<number[]>([])
  // 学習の記録を保存したら、この番号を変えて画面を描き直す（描き直すと下の loadLearner で最新を読む）
  const [, setLearnerVersion] = useState(0)
  const testQuestions = getTestQuestions()
  const isFamily = mode === 'family'
  const key = learnerKey(participant)
  const learner: LearnerRecord | null = loadLearner(key)
  const today = dateString()

  function updateLearner(change: (prev: LearnerRecord) => LearnerRecord): LearnerRecord {
    const next = change(loadLearner(key) ?? newLearner(today))
    saveLearner(key, next)
    setLearnerVersion((v) => v + 1)
    return next
  }

  // 遊んだ回数を1つ増やし、その回数で森の季節を決める
  function countPlay(): LearnerRecord {
    const next = updateLearner((prev) => ({ ...prev, playCount: prev.playCount + 1 }))
    setSeason(seasonFor(next.playCount))
    return next
  }

  function start(m: Mode) {
    const l = countPlay()
    const retry = m === 'solo' ? l.mistakes : []
    const round = pickRound(m, Math.random, QUESTIONS, retry)
    setMode(m)
    setItems(round)
    setRetryIds(retry.filter((id) => round.some((i) => i.question.id === id)))
    setPreRecords([])
    setQuizRecords([])
    setPostRecords([])
    setPoints(0)
    setPhase('pretest')
  }

  // 復習モード：前回まちがえた問題を中心に6問。テストやアンケートはなし。
  function startRetry() {
    const l = countPlay()
    setItems(pickReviewRound(l.mistakes))
    setRetryIds(l.mistakes)
    setPoints(0)
    setPhase('retry')
  }

  // 前回の行動が「できた／まだ」の答えを記録する
  function answerHabit(done: boolean) {
    if (!habit) return
    const r = reportHabit(habit, done)
    setHabit(r.habit)
    saveHabit(r.habit)
    setBonus(r.bonus)
    setLastAction(done ? 'できた' : 'まだ')
  }

  function decideAction(action: string) {
    const next = chooseAction(habit, action, dateString())
    setHabit(next)
    saveHabit(next)
    setTodayAction(action)
    setPhase('posttest')
  }

  const [delayedRecords, setDelayedRecords] = useState<AnswerRecord[]>([])

  function finishDelayed(selfReport: ReviewCountAnswer) {
    const now = new Date()
    saveDelayedResult(
      toDelayedCsvRow(
        {
          date: now.toLocaleString('ja-JP'),
          participant,
          firstDate: learner?.firstScore != null ? learner.firstDate : '',
          firstScore: learner?.firstScore ?? null,
          score: countCorrect(delayedRecords),
          total: delayedRecords.length,
          reviewCount: learner?.reviewCount ?? 0,
          selfReport,
        },
        today,
      ),
    )
    setPhase('delayedResult')
  }

  function backToTitle() {
    setBonus(0)
    setLastAction('')
    setPhase('title')
  }

  return (
    <main className="app">
      <header className="header">
        <h1>エコの森クイズ</h1>
        <p>答えて、理由を知って、森を育てよう</p>
      </header>

      {phase === 'title' && (
        <section className="card">
          <HabitCard habit={habit} lastAction={lastAction} onAnswer={answerHabit} />
          <ParticipantCard participant={participant} onChange={setParticipant} />
          <p className="lead">
            気候変動のクイズに答えて、環境ポイントで森を育てるゲームです。正解するたびに木や花が増え、森が育つと動物がやってきます。遊ぶたびに季節も変わります。
          </p>
          <ol className="steps">
            <li>事前テスト（6問）</li>
            <li>クイズで森を育てる（前回まちがえた問題も出ます）</li>
            <li>ふり返りと「今日からやること」えらび</li>
            <li>事後テスト（6問）とアンケート</li>
          </ol>
          <div className="modes">
            <button className="mode" onClick={() => start('solo')}>
              <span className="mode-name">ひとりで遊ぶ</span>
              <span className="mode-desc">クイズ{SOLO_SIZE}問・約10分</span>
            </button>
            <button className="mode" onClick={() => start('family')}>
              <span className="mode-name">親子で遊ぶ</span>
              <span className="mode-desc">
                こどもとおとなで交代して{FAMILY_SIZE_PER_PERSON * 2}問・約15分
              </span>
            </button>
          </div>
          <p className="hint">問題は全{QUESTIONS.length}問の中から出ます。</p>
          <div className="action">
            <p className="why-label">復習・1週間後テスト</p>
            {learner && learner.mistakes.length > 0 ? (
              <>
                <p>前回まちがえた問題が {learner.mistakes.length} 問あります。</p>
                <button className="primary" onClick={startRetry}>
                  復習する（{REVIEW_SIZE}問・約5分）
                </button>
              </>
            ) : (
              <p className="hint">まちがえた問題があると、ここから復習できます。</p>
            )}
            {learner && learner.firstScore !== null && participant.group !== '' && (
              <p className="hint">
                1週間後テストの日：{delayedTestDate(learner.firstDate)}
                {daysBetween(learner.firstDate, today) < 7 ? `（あと${7 - daysBetween(learner.firstDate, today)}日）` : '（受けられます）'}
              </p>
            )}
            <button
              className="secondary"
              onClick={() => {
                setDelayedRecords([])
                setPhase('delayed')
              }}
            >
              1週間後テストを受ける（6問）
            </button>
          </div>
          <button className="link" onClick={() => setPhase('records')}>
            体験会の記録を見る
          </button>
        </section>
      )}

      {phase === 'pretest' && (
        <TestScreen
          key="pretest"
          title="事前テスト"
          lead={
            isFamily
              ? 'こどもが答えてください（おとなはヒントを出さないでね）。正解はあとで分かります。'
              : '今の知識で答えてください。正解はあとで分かります。'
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
          items={items}
          initialPoints={bonus}
          season={season}
          retryIds={retryIds}
          onFinish={(r, p) => {
            setQuizRecords(r)
            setPoints(p)
            updateLearner((prev) => ({ ...prev, mistakes: updateMistakes(prev.mistakes, r) }))
            setPhase('review')
          }}
        />
      )}

      {phase === 'review' && (
        <ReviewScreen items={items} records={quizRecords} points={points} season={season} onNext={decideAction} />
      )}

      {phase === 'posttest' && (
        <TestScreen
          key="posttest"
          title="事後テスト"
          lead={isFamily ? '最初と同じ問題です。もう一度、こどもが答えてください。' : '最初と同じ問題です。もう一度答えてください。'}
          questions={testQuestions}
          onFinish={(r) => {
            setPostRecords(r)
            // 体験会の参加者は、最初に遊んだ日の事後テストを「当日の点数」として残す（1週間後と比べる）
            if (key !== 'device') {
              updateLearner((prev) =>
                prev.firstScore === null ? { ...prev, firstDate: today, firstScore: countCorrect(r) } : prev,
              )
            }
            setPhase('result')
          }}
        />
      )}

      {phase === 'result' && (
        <ResultScreen
          mode={mode}
          before={preRecords}
          after={postRecords}
          points={points}
          lastAction={lastAction}
          todayAction={todayAction}
          participant={participant}
          mistakeCount={learner?.mistakes.length ?? 0}
          delayedDate={delayedTestDate(learner?.firstDate ?? today)}
          reviewUrl={buildReviewUrl(
            `${window.location.origin}${window.location.pathname}`,
            participant,
            learner?.mistakes ?? [],
          )}
          onRestart={backToTitle}
        />
      )}

      {phase === 'retry' && (
        <QuizScreen
          items={items}
          initialPoints={0}
          season={season}
          retryIds={retryIds}
          onFinish={(r, p) => {
            setQuizRecords(r)
            setPoints(p)
            updateLearner((prev) => ({
              ...prev,
              mistakes: updateMistakes(prev.mistakes, r),
              reviewCount: prev.reviewCount + 1,
            }))
            setPhase('retryDone')
          }}
        />
      )}

      {phase === 'retryDone' && (
        <section className="card">
          <p className="eyebrow">復習おつかれさま！</p>
          <Forest points={points} season={season} />
          <p className="lead">
            {countCorrect(quizRecords)} / {quizRecords.length} 問正解。
            {learner && learner.mistakes.length > 0
              ? `まだ覚えきれていない問題が ${learner.mistakes.length} 問あります。時間をあけて、もう一度復習してみよう。`
              : 'まちがえた問題はぜんぶ覚えられた！'}
          </p>
          <p className="hint">これまでに復習した回数：{learner?.reviewCount ?? 0}回</p>
          <button className="primary" onClick={backToTitle}>
            最初にもどる
          </button>
        </section>
      )}

      {phase === 'delayed' && (
        <TestScreen
          key="delayed"
          title="1週間後テスト"
          lead={
            participant.group === ''
              ? '体験会に参加した人は、最初の画面で組と参加番号を入れてから受けてください。1週間前と同じ問題です。'
              : `${GROUP_LABELS[participant.group]} ${participant.number} 番：1週間前と同じ問題です。覚えているかな？`
          }
          questions={testQuestions}
          onFinish={(r) => {
            setDelayedRecords(r)
            setPhase('delayedAsk')
          }}
        />
      )}

      {phase === 'delayedAsk' && (
        <section className="card">
          <p className="eyebrow">1週間後テスト</p>
          <p className="lead">この1週間で、家でこのゲームの「復習」を何回やった？</p>
          <div className="respondent">
            {REVIEW_COUNT_CHOICES.map((c) => (
              <button key={c} className="secondary" onClick={() => finishDelayed(c)}>
                {c}
              </button>
            ))}
          </div>
        </section>
      )}

      {phase === 'delayedResult' && (
        <section className="card">
          <p className="eyebrow">1週間後テストの結果</p>
          <div className="compare">
            {learner && learner.firstScore !== null && (
              <>
                <div>
                  <p className="compare-label">当日（{learner.firstDate}）</p>
                  <p className="compare-num">
                    {learner.firstScore}/{testQuestions.length}
                  </p>
                </div>
                <p className="compare-arrow">→</p>
              </>
            )}
            <div>
              <p className="compare-label">1週間後</p>
              <p className="compare-num">
                {countCorrect(delayedRecords)}/{delayedRecords.length}
              </p>
            </div>
          </div>
          <p className="lead">記録しました。ありがとうございました！</p>
          <button className="primary" onClick={backToTitle}>
            最初にもどる
          </button>
        </section>
      )}

      {phase === 'records' && <RecordsScreen onBack={() => setPhase('title')} />}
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

type ParticipantProps = { participant: Participant; onChange: (p: Participant) => void }

const GROUPS: Group[] = ['A', 'B', '']

// 体験会の組（A組／B組）と参加番号。名前は入れない。
function ParticipantCard({ participant, onChange }: ParticipantProps) {
  return (
    <div className="participant">
      <p className="why-label">体験会の参加番号（名前は書かないでね）</p>
      <div className="participant-row">
        {GROUPS.map((g) => (
          <button
            key={g}
            className={participant.group === g ? 'scale-on' : ''}
            onClick={() => onChange({ group: g, number: g === '' ? '' : participant.number })}
          >
            {GROUP_LABELS[g]}
          </button>
        ))}
        {participant.group !== '' && (
          <label>
            番号{' '}
            <input
              inputMode="numeric"
              value={participant.number}
              onChange={(e) => onChange({ ...participant, number: e.target.value })}
              placeholder="例：03"
            />
          </label>
        )}
      </div>
    </div>
  )
}

// 体験会でこの端末に保存した結果を、CSVとしてコピーできる画面。
function RecordsScreen({ onBack }: { onBack: () => void }) {
  const [rows, setRows] = useState(loadResults())
  const [delayedRows, setDelayedRows] = useState(loadDelayedResults())
  const [copied, setCopied] = useState('')
  const csv = [CSV_HEADER, ...rows].join('\n')
  const delayedCsv = [DELAYED_CSV_HEADER, ...delayedRows].join('\n')

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
    } catch {
      setCopied('')
    }
  }

  return (
    <section className="card">
      <p className="eyebrow">体験会の記録：当日のテストとアンケート（{rows.length}件）</p>
      <textarea className="csv" readOnly value={csv} />
      <button className="primary" onClick={() => copy(csv, 'day0')}>
        {copied === 'day0' ? 'コピーしました' : 'CSVをコピー'}
      </button>
      <p className="eyebrow">1週間後テスト（{delayedRows.length}件）</p>
      <p className="hint">「組」と「参加番号」で当日の記録とつなげると、A組とB組で覚えている量を比べられます。</p>
      <textarea className="csv" readOnly value={delayedCsv} />
      <button className="primary" onClick={() => copy(delayedCsv, 'delayed')}>
        {copied === 'delayed' ? 'コピーしました' : 'CSVをコピー'}
      </button>
      <button
        className="secondary"
        onClick={() => {
          if (window.confirm('この端末の記録（当日と1週間後のCSV）をすべて消しますか？')) {
            clearResults()
            setRows([])
            setDelayedRows([])
          }
        }}
      >
        記録を消す
      </button>
      <button className="link" onClick={onBack}>
        もどる
      </button>
    </section>
  )
}
