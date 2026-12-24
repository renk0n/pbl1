// 復習のしくみ。
// ・まちがえた問題を覚えておき、次に遊んだときにもう一度出す（混ぜる数は quiz.ts の RETRY_IN_ROUND）
// ・正解したらリストから消す
// ・タイトル画面の「復習する」で、まちがえた問題を中心に解ける
import { QUESTIONS, type Question } from './data/questions.ts'
import { shuffle, type Random, type RoundItem } from './quiz.ts'
import type { AnswerRecord } from './review.ts'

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
