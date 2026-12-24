import { describe, expect, it } from 'vitest'
import { QUESTIONS } from './data/questions.ts'
import { categoriesWeakFirst, compareTests, summarizeByCategory, weakestCategory, type AnswerRecord } from './review.ts'

const rec = (questionId: number, correct: boolean): AnswerRecord => ({ questionId, choiceIndex: 0, correct })

describe('ふり返り', () => {
  it('分類ごとに正答数を数える', () => {
    // 1:しくみ 5:緩和 16と38:適応・備え
    const result = summarizeByCategory([rec(1, true), rec(5, false), rec(16, true), rec(38, false)], QUESTIONS)
    expect(result).toEqual([
      { category: 'しくみ', correct: 1, total: 1 },
      { category: '緩和', correct: 0, total: 1 },
      { category: '適応・備え', correct: 1, total: 2 },
    ])
    expect(weakestCategory(result)).toBe('緩和')
  })

  it('はじめとさいごのうでだめしの正答数を比べる', () => {
    const c = compareTests([rec(1, false), rec(5, true)], [rec(1, true), rec(5, true)])
    expect(c).toEqual({ before: 1, after: 2, total: 2, gain: 1 })
  })

  it('苦手な分類を先に並べる', () => {
    expect(categoriesWeakFirst('緩和')).toEqual(['緩和', 'しくみ', '適応・備え'])
    expect(categoriesWeakFirst(null)).toEqual(['しくみ', '緩和', '適応・備え'])
  })
})
