// クイズの出題と採点に関するロジック。
import { QUESTIONS, TEST_QUESTION_IDS, type Question } from './data/questions.ts'

// 0以上1未満の数を返す関数。テストでは固定値を返す関数を渡せる。
export type Random = () => number

export function shuffle<T>(items: T[], random: Random = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const a = result[i]!
    result[i] = result[j]!
    result[j] = a
  }
  return result
}

export function findQuestion(id: number, pool: Question[] = QUESTIONS): Question {
  const q = pool.find((x) => x.id === id)
  if (!q) throw new Error(`問題が見つかりません: ${id}`)
  return q
}

export function getTestQuestions(pool: Question[] = QUESTIONS): Question[] {
  return TEST_QUESTION_IDS.map((id) => findQuestion(id, pool))
}

export type RoundItem = { question: Question }

export const SOLO_SIZE = 10

const byDifficulty = (a: Question, b: Question) => a.difficulty - b.difficulty

// 通常のプレイに混ぜる「前回まちがえた問題」の最大数（retry.ts を参照）
export const RETRY_IN_ROUND = 3

// 出題：うでだめしの6問を必ず含め、前回まちがえた問題（最大3問）を入れ、
// 残りは★1〜3からランダムに選んで易しい順に出す。
// 最後の1問は★4〜5の「チャレンジ問題」（むずかしいが、正解すると40〜50pt）。
export function pickSoloQuestions(
  count: number = SOLO_SIZE,
  random: Random = Math.random,
  pool: Question[] = QUESTIONS,
  retryIds: number[] = [],
): Question[] {
  const tests = getTestQuestions(pool)
  const retry = retryIds
    .filter((id) => !TEST_QUESTION_IDS.includes(id))
    .map((id) => pool.find((q) => q.id === id))
    .filter((q): q is Question => q !== undefined)
    .slice(0, RETRY_IN_ROUND)
  const used = [...tests, ...retry].map((q) => q.id)
  const challenge = shuffle(
    pool.filter((q) => !used.includes(q.id) && q.difficulty >= CHALLENGE_DIFFICULTY),
    random,
  ).slice(0, 1)
  const others = shuffle(
    pool.filter((q) => !used.includes(q.id) && q.difficulty <= 3),
    random,
  )
  const rest = Math.max(0, count - tests.length - retry.length - challenge.length)
  const picked = [...tests, ...retry, ...others.slice(0, rest)]
  return [...picked.sort(byDifficulty), ...challenge]
}

// これ以上むずかしい問題は「チャレンジ問題」
export const CHALLENGE_DIFFICULTY = 4

// retryIds：前回まちがえた問題。
export function pickRound(random: Random = Math.random, pool: Question[] = QUESTIONS, retryIds: number[] = []): RoundItem[] {
  return pickSoloQuestions(SOLO_SIZE, random, pool, retryIds).map((question) => ({ question }))
}

export function isCorrect(question: Question, choiceIndex: number): boolean {
  return question.answer === choiceIndex
}

// 正解なら難易度×10ポイント。不正解は0ポイント。
// ヒントを使って正解したときは半分（5の倍数に切り捨て）。
export function pointsFor(question: Question, correct: boolean, usedHint = false): number {
  if (!correct) return 0
  const full = question.difficulty * 10
  return usedHint ? Math.floor(full / 2 / 5) * 5 : full
}

// ---- ヒント ----
// 1回のプレイで使える回数。使うと、まちがいの選択肢が1つ消える。
export const HINTS_PER_ROUND = 2

/** 消す選択肢（まちがいのうち1つ）の番号を選ぶ */
export function hintRemove(question: Question, random: Random = Math.random): number {
  const wrong = question.choices.map((_, i) => i).filter((i) => i !== question.answer)
  return wrong[Math.floor(random() * wrong.length)] ?? -1
}

export function difficultyLabel(difficulty: number): string {
  return '★'.repeat(difficulty) + '☆'.repeat(5 - difficulty)
}
