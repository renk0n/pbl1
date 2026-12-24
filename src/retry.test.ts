import { describe, expect, it } from 'vitest'
import { QUESTIONS } from './data/questions.ts'
import { pickReviewRound, updateMistakes } from './retry.ts'
import type { AnswerRecord } from './review.ts'

const rec = (questionId: number, correct: boolean): AnswerRecord => ({ questionId, choiceIndex: 0, correct })
const fixed = () => 0

describe('まちがえた問題のリスト', () => {
  it('まちがえた問題を足し、正解した問題を消す', () => {
    expect(updateMistakes([], [rec(1, false), rec(2, true), rec(3, false)])).toEqual([1, 3])
    expect(updateMistakes([1, 3], [rec(1, true), rec(5, false)])).toEqual([3, 5])
  })

  it('同じ問題は1回だけ入る', () => {
    expect(updateMistakes([3], [rec(3, false)])).toEqual([3])
  })
})

describe('復習モードの出題', () => {
  it('まちがえた問題を先に出し、残りを★1〜3で埋める', () => {
    const items = pickReviewRound([20, 7], fixed)
    expect(items).toHaveLength(6)
    expect(items.map((i) => i.question.id).slice(0, 2)).toEqual([20, 7])
    for (const i of items.slice(2)) expect(i.question.difficulty).toBeLessThanOrEqual(3)
    expect(new Set(items.map((i) => i.question.id)).size).toBe(6)
  })

  it('ない問題の id は無視する', () => {
    expect(pickReviewRound([9999], fixed, QUESTIONS, 3)).toHaveLength(3)
  })
})
