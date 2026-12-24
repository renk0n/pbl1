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

// 遊び方。ひとりで（10問）か、親子で交代しながら（12問）。
export type Mode = 'solo' | 'family'
export const MODE_LABELS: Record<Mode, string> = { solo: 'ひとりで', family: '親子で' }

// 親子モードで、その問題に答える人。ひとりモードでは null。
export type Turn = 'こども' | 'おとな'

export type RoundItem = { question: Question; turn: Turn | null }

export const SOLO_SIZE = 10
export const FAMILY_SIZE_PER_PERSON = 6

const byDifficulty = (a: Question, b: Question) => a.difficulty - b.difficulty

// 通常のプレイに混ぜる「前回まちがえた問題」の最大数（retry.ts を参照）
export const RETRY_IN_ROUND = 3

// ひとりモード：ミニテストの6問を必ず含め、前回まちがえた問題（最大3問）を入れ、
// 残りは★1〜3からランダムに選ぶ。易しい順に出す。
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
  const others = shuffle(
    pool.filter((q) => !used.includes(q.id) && q.difficulty <= 3),
    random,
  )
  const picked = [...tests, ...retry, ...others.slice(0, Math.max(0, count - tests.length - retry.length))]
  return picked.sort(byDifficulty)
}

// 親子モード：こども→おとな→こども…と交代で答える。
// こどもはミニテストの6問（★1〜2）、おとなは★3〜5から6問。
export function pickFamilyQuestions(random: Random = Math.random, pool: Question[] = QUESTIONS): RoundItem[] {
  const child = getTestQuestions(pool).sort(byDifficulty)
  const adult = shuffle(
    pool.filter((q) => !TEST_QUESTION_IDS.includes(q.id) && q.difficulty >= 3),
    random,
  )
    .slice(0, FAMILY_SIZE_PER_PERSON)
    .sort(byDifficulty)
  const items: RoundItem[] = []
  for (let i = 0; i < Math.max(child.length, adult.length); i++) {
    const c = child[i]
    const a = adult[i]
    if (c) items.push({ question: c, turn: 'こども' })
    if (a) items.push({ question: a, turn: 'おとな' })
  }
  return items
}

// retryIds：前回まちがえた問題。ひとりモードのときに混ぜる。
export function pickRound(
  mode: Mode,
  random: Random = Math.random,
  pool: Question[] = QUESTIONS,
  retryIds: number[] = [],
): RoundItem[] {
  if (mode === 'family') return pickFamilyQuestions(random, pool)
  return pickSoloQuestions(SOLO_SIZE, random, pool, retryIds).map((question) => ({ question, turn: null }))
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
