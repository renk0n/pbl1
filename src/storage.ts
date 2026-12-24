// ブラウザ（localStorage）への保存。保存はその端末の中だけで、名前などの個人情報は保存しない。
// ・今日からやること：次に遊ぶときに「できた？」と聞くために保存する
// ・これまでの記録：まちがえた問題、遊んだ回数、図鑑、バッジなど（rewards.ts の Progress）
// ・効果音のオン／オフ
import type { Habit } from './habit.ts'
import { newProgress, type Progress } from './rewards.ts'

const HABIT_KEY = 'eco-town-habit'
const PROGRESS_KEY = 'eco-forest-progress'
const OLD_LEARNERS_KEY = 'eco-forest-learners' // 以前の版の記録（まちがえた問題と遊んだ回数だけ引きつぐ）
const SOUND_KEY = 'eco-forest-sound'

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as unknown) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 保存できない環境（プライベートモードなど）では何もしない
  }
}

// ---- 今日からやること ----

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
  const parsed = readJson(HABIT_KEY)
  return isHabit(parsed) ? parsed : null
}

export function saveHabit(habit: Habit): void {
  writeJson(HABIT_KEY, habit)
}

// ---- これまでの記録 ----

const numbers = (x: unknown): number[] => (Array.isArray(x) ? x.filter((n): n is number => typeof n === 'number') : [])
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((n): n is string => typeof n === 'string') : [])
const num = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) ? x : 0)

/** 保存されていた値を、足りない項目をおぎなって Progress の形にする */
export function toProgress(x: unknown): Progress {
  const base = newProgress()
  if (typeof x !== 'object' || x === null) return base
  const r = x as Record<string, unknown>
  return {
    mistakes: numbers(r.mistakes),
    playCount: num(r.playCount),
    reviewCount: num(r.reviewCount),
    familyCount: num(r.familyCount),
    totalPoints: num(r.totalPoints),
    bestPoints: num(r.bestPoints),
    bestCombo: num(r.bestCombo),
    habitDone: num(r.habitDone),
    found: strings(r.found),
    badges: strings(r.badges),
  }
}

export function loadProgress(): Progress {
  const saved = readJson(PROGRESS_KEY)
  if (saved !== null) return toProgress(saved)
  // 以前の版で遊んでいたら、この端末の記録を引きつぐ
  const old = readJson(OLD_LEARNERS_KEY)
  if (typeof old === 'object' && old !== null && 'device' in old) {
    return toProgress((old as Record<string, unknown>).device)
  }
  return newProgress()
}

export function saveProgress(progress: Progress): void {
  writeJson(PROGRESS_KEY, progress)
}

// ---- 効果音 ----

export function loadSoundOn(): boolean {
  return readJson(SOUND_KEY) !== false
}

export function saveSoundOn(on: boolean): void {
  writeJson(SOUND_KEY, on)
}
