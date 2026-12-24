// ふり返りと「うでだめし」（プレイ前後の6問）の集計。
import { CATEGORIES, type Category, type Question } from './data/questions.ts'

export type AnswerRecord = {
  questionId: number
  choiceIndex: number
  correct: boolean
}

export type CategoryResult = {
  category: Category
  correct: number
  total: number
}

export function summarizeByCategory(records: AnswerRecord[], questions: Question[]): CategoryResult[] {
  return CATEGORIES.map((category) => {
    const inCategory = records.filter((r) => questions.find((q) => q.id === r.questionId)?.category === category)
    return {
      category,
      correct: inCategory.filter((r) => r.correct).length,
      total: inCategory.length,
    }
  })
}

export function countCorrect(records: AnswerRecord[]): number {
  return records.filter((r) => r.correct).length
}

// いちばん正答率が低い分類（同じなら先の分類）。問題がなければ null。
export function weakestCategory(results: CategoryResult[]): Category | null {
  let weakest: CategoryResult | null = null
  for (const r of results) {
    if (r.total === 0) continue
    if (weakest === null || r.correct / r.total < weakest.correct / weakest.total) weakest = r
  }
  return weakest ? weakest.category : null
}

// 「今日からやること」を選ぶときに、苦手な分類を先に見せる。
export function categoriesWeakFirst(weak: Category | null): Category[] {
  if (weak === null) return [...CATEGORIES]
  return [weak, ...CATEGORIES.filter((c) => c !== weak)]
}

export type TestComparison = {
  before: number
  after: number
  total: number
  gain: number
}

export function compareTests(before: AnswerRecord[], after: AnswerRecord[]): TestComparison {
  const b = countCorrect(before)
  const a = countCorrect(after)
  return { before: b, after: a, total: after.length, gain: a - b }
}

// 前回きめた行動ができたか。前回がなければ空。
export type LastAction = 'できた' | 'まだ' | ''

// 結果の星の数（1〜3）。正解が9割以上で3つ、6割以上で2つ。
export function starsFor(correct: number, total: number): 1 | 2 | 3 {
  if (total === 0) return 1
  const rate = correct / total
  if (rate >= 0.9) return 3
  if (rate >= 0.6) return 2
  return 1
}
