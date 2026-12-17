// 復習のしくみと、1週間後テスト。
// ・まちがえた問題を覚えておき、次に遊んだときにもう一度出す（混ぜる数は quiz.ts の RETRY_IN_ROUND）
// ・正解したらリストから消す
// ・体験会の A組／B組 と参加番号で、当日のテストと1週間後のテストを比べられるようにする
import { QUESTIONS, type Question } from './data/questions.ts'
import { shuffle, type Random, type RoundItem } from './quiz.ts'
import type { AnswerRecord } from './review.ts'

// ---- 体験会の組と参加番号 ----

// A組：遊んだあと何もしない／B組：遊んだあと復習する／''：体験会以外
export type Group = 'A' | 'B' | ''
export const GROUP_LABELS: Record<Group, string> = { A: 'A組', B: 'B組', '': '体験会以外' }

export type Participant = { group: Group; number: string }

// 全角数字を半角にし、前後の空白を消す（「０３」→「03」）
export function normalizeNumber(text: string): string {
  return text.trim().replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
}

// 保存に使う名前（例：「B-03」）。番号がなければ「この端末」の共通の記録にする。
export function learnerKey(p: Participant): string {
  const n = normalizeNumber(p.number)
  if (p.group === '' || n === '') return 'device'
  return `${p.group}-${n}`
}

// ---- 1人分の学習の記録 ----

export type LearnerRecord = {
  mistakes: number[] // まだ正解していない「まちがえた問題」の id
  firstDate: string // 初めて遊んだ日（当日テストの日）
  firstScore: number | null // 当日の事後テストの正答数
  reviewCount: number // 復習した回数
  playCount: number // 遊んだ回数（森の季節に使う）
}

export function newLearner(today: string): LearnerRecord {
  return { mistakes: [], firstDate: today, firstScore: null, reviewCount: 0, playCount: 0 }
}

// 答えの記録から、まちがえた問題のリストを更新する。
// まちがえた問題は後ろに足し、正解した問題は消す。同じ問題は1回だけ入る。
export function updateMistakes(prev: number[], records: AnswerRecord[]): number[] {
  let result = [...prev]
  for (const r of records) {
    result = result.filter((id) => id !== r.questionId)
    if (!r.correct) result.push(r.questionId)
  }
  return result
}

// ---- 出題 ----

// 復習モードの問題数
export const REVIEW_SIZE = 6

// 復習モード：まちがえた問題を先に出し、足りなければ★1〜3の問題で埋める。
export function pickReviewRound(
  mistakes: number[],
  random: Random = Math.random,
  pool: Question[] = QUESTIONS,
  size: number = REVIEW_SIZE,
): RoundItem[] {
  const retry = mistakes
    .map((id) => pool.find((q) => q.id === id))
    .filter((q): q is Question => q !== undefined)
    .slice(0, size)
  const others = shuffle(
    pool.filter((q) => !mistakes.includes(q.id) && q.difficulty <= 3),
    random,
  ).slice(0, Math.max(0, size - retry.length))
  return [...retry, ...others].map((question) => ({ question, turn: null }))
}

// ---- 1週間後テスト ----

export const DELAY_DAYS = 7

// 「2026-12-17」の形の日付どうしが何日はなれているか
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`)
  const b = Date.parse(`${to}T00:00:00Z`)
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.round((b - a) / 86_400_000)
}

// 1週間後テストの日（当日の7日後）
export function delayedTestDate(firstDate: string): string {
  const t = Date.parse(`${firstDate}T00:00:00Z`)
  if (Number.isNaN(t)) return ''
  return new Date(t + DELAY_DAYS * 86_400_000).toISOString().slice(0, 10)
}

// 家で復習した回数（自己申告）の選択肢
export const REVIEW_COUNT_CHOICES = ['0回', '1回', '2回', '3回以上'] as const
export type ReviewCountAnswer = (typeof REVIEW_COUNT_CHOICES)[number]

export type DelayedRow = {
  date: string
  participant: Participant
  firstDate: string // わからなければ空
  firstScore: number | null // この端末に当日の記録がなければ null
  score: number
  total: number
  reviewCount: number // この端末で復習した回数
  selfReport: ReviewCountAnswer
}

function csvText(text: string): string {
  return `"${text.replaceAll('"', '""')}"`
}

export const DELAYED_CSV_HEADER =
  '日時,組,参加番号,当日の日付,当日の事後テスト正答数,1週間後テスト正答数,問題数,当日から何日後,この端末で復習した回数,家で復習した回数(自己申告)'

export function toDelayedCsvRow(row: DelayedRow, today: string): string {
  return [
    csvText(row.date),
    GROUP_LABELS[row.participant.group],
    csvText(normalizeNumber(row.participant.number)),
    row.firstDate,
    row.firstScore ?? '',
    row.score,
    row.total,
    row.firstDate ? daysBetween(row.firstDate, today) : '',
    row.reviewCount,
    row.selfReport,
  ].join(',')
}

// ---- 家で復習するためのURL ----
// 体験会の端末で遊んだあと、B組の人が家のスマホで復習できるように、
// 参加番号とまちがえた問題をURLに入れる（例：?review=B-03.1-8-18）。名前などは入れない。

export function buildReviewUrl(base: string, p: Participant, mistakes: number[]): string {
  const key = learnerKey(p)
  const ids = mistakes.join('-')
  return `${base}?review=${encodeURIComponent(`${key}.${ids}`)}`
}

export type ReviewLink = { participant: Participant; mistakes: number[] }

export function parseReviewParam(search: string): ReviewLink | null {
  const value = new URLSearchParams(search).get('review')
  if (!value) return null
  const [key = '', ids = ''] = value.split('.')
  const match = /^([AB])-(.+)$/.exec(key)
  const participant: Participant = match ? { group: match[1] as Group, number: match[2] ?? '' } : { group: '', number: '' }
  const mistakes = ids
    .split('-')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
  return { participant, mistakes }
}
