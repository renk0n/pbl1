// ブラウザ（localStorage）への保存。
// 体験会の結果：同じ端末で何人か遊んでもらい、最後にまとめてCSVでコピーできる。
// 今日からやること：次に遊ぶときに「できた？」と聞くために保存する。
// 学習の記録：まちがえた問題・当日の点数・復習した回数を、参加番号ごとに保存する。
import type { Habit } from './habit.ts'
import type { LearnerRecord } from './retry.ts'

const RESULTS_KEY = 'eco-town-results'
const HABIT_KEY = 'eco-town-habit'
const LEARNERS_KEY = 'eco-forest-learners'
const DELAYED_KEY = 'eco-forest-delayed'

function loadStrings(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function loadResults(): string[] {
  return loadStrings(RESULTS_KEY)
}

export function saveResult(row: string): void {
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify([...loadResults(), row]))
  } catch {
    // 保存できない環境（プライベートモードなど）では何もしない
  }
}

export function clearResults(): void {
  try {
    localStorage.removeItem(RESULTS_KEY)
    localStorage.removeItem(DELAYED_KEY)
  } catch {
    // 何もしない
  }
}

function isHabit(x: unknown): x is Habit {
  if (typeof x !== 'object' || x === null) return false
  const h = x as Record<string, unknown>
  return (
    typeof h.action === 'string' &&
    typeof h.date === 'string' &&
    typeof h.doneCount === 'number' &&
    typeof h.checked === 'boolean'
  )
}

export function loadHabit(): Habit | null {
  try {
    const raw = localStorage.getItem(HABIT_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return isHabit(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveHabit(habit: Habit): void {
  try {
    localStorage.setItem(HABIT_KEY, JSON.stringify(habit))
  } catch {
    // 何もしない
  }
}

// ---- 1週間後テストの結果 ----

export function loadDelayedResults(): string[] {
  return loadStrings(DELAYED_KEY)
}

export function saveDelayedResult(row: string): void {
  try {
    localStorage.setItem(DELAYED_KEY, JSON.stringify([...loadDelayedResults(), row]))
  } catch {
    // 何もしない
  }
}

// ---- 学習の記録（参加番号ごと） ----

function isLearner(x: unknown): x is LearnerRecord {
  if (typeof x !== 'object' || x === null) return false
  const r = x as Record<string, unknown>
  return (
    Array.isArray(r.mistakes) &&
    r.mistakes.every((n) => typeof n === 'number') &&
    typeof r.firstDate === 'string' &&
    (r.firstScore === null || typeof r.firstScore === 'number') &&
    typeof r.reviewCount === 'number' &&
    typeof r.playCount === 'number'
  )
}

function loadLearners(): Record<string, LearnerRecord> {
  try {
    const raw = localStorage.getItem(LEARNERS_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (typeof parsed !== 'object' || parsed === null) return {}
    const result: Record<string, LearnerRecord> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (isLearner(value)) result[key] = value
    }
    return result
  } catch {
    return {}
  }
}

export function loadLearner(key: string): LearnerRecord | null {
  return loadLearners()[key] ?? null
}

export function saveLearner(key: string, record: LearnerRecord): void {
  try {
    localStorage.setItem(LEARNERS_KEY, JSON.stringify({ ...loadLearners(), [key]: record }))
  } catch {
    // 何もしない
  }
}
