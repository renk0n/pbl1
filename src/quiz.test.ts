import { describe, expect, it } from 'vitest'
import { CATEGORIES, QUESTIONS, TEST_QUESTION_IDS } from './data/questions.ts'
import {
  getTestQuestions,
  hintRemove,
  isCorrect,
  pickRound,
  pickSoloQuestions,
  pointsFor,
  shuffle,
} from './quiz.ts'

describe('問題データ', () => {
  it('IDが重複していない', () => {
    const ids = QUESTIONS.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('正解の番号が選択肢の範囲内で、解説と出典がある', () => {
    for (const q of QUESTIONS) {
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.choices.length)
      expect(q.explanation.length).toBeGreaterThan(10)
      expect(q.source.length).toBeGreaterThan(0)
    }
  })

  it('ミニテストは分類ごとに2問ずつで、小中学生向けの★1〜2', () => {
    const tests = getTestQuestions()
    expect(tests).toHaveLength(6)
    for (const c of CATEGORIES) {
      expect(tests.filter((q) => q.category === c)).toHaveLength(2)
    }
    for (const q of tests) expect(q.difficulty).toBeLessThanOrEqual(2)
  })
})

describe('出題と採点', () => {
  it('シャッフルしても中身は同じ', () => {
    const r = shuffle([1, 2, 3, 4], () => 0.3)
    expect([...r].sort()).toEqual([1, 2, 3, 4])
  })

  it('10問にうでだめしの問題が全部入り、★3までを易しい順に、最後にチャレンジ問題', () => {
    const round = pickSoloQuestions(10, () => 0.5)
    expect(round).toHaveLength(10)
    for (const id of TEST_QUESTION_IDS) {
      expect(round.some((q) => q.id === id)).toBe(true)
    }
    const normal = round.slice(0, -1)
    for (const q of normal) expect(q.difficulty).toBeLessThanOrEqual(3)
    for (let i = 1; i < normal.length; i++) {
      expect(normal[i]!.difficulty).toBeGreaterThanOrEqual(normal[i - 1]!.difficulty)
    }
    // 最後はチャレンジ問題（★4〜5）
    expect(round[round.length - 1]!.difficulty).toBeGreaterThanOrEqual(4)
  })

  it('前回まちがえた問題を3問まで混ぜる（テストの問題は混ぜない）', () => {
    const retry = [20, 1, 7, 9, 11]
    const round = pickSoloQuestions(10, () => 0.5, undefined, retry)
    expect(round).toHaveLength(10)
    for (const id of [20, 7, 9]) expect(round.some((q) => q.id === id)).toBe(true)
    expect(round.some((q) => q.id === 11)).toBe(false)
    expect(new Set(round.map((q) => q.id)).size).toBe(10)
  })

  it('1回のクイズは10問', () => {
    expect(pickRound(() => 0.5)).toHaveLength(10)
  })

  it('正解なら難易度×10ポイント', () => {
    const q = QUESTIONS.find((x) => x.difficulty === 3)!
    expect(isCorrect(q, q.answer)).toBe(true)
    expect(pointsFor(q, true)).toBe(30)
    expect(pointsFor(q, false)).toBe(0)
  })

  it('ヒントを使って正解すると半分（5の倍数に切り捨て）', () => {
    const q1 = QUESTIONS.find((x) => x.difficulty === 1)!
    const q3 = QUESTIONS.find((x) => x.difficulty === 3)!
    expect(pointsFor(q1, true, true)).toBe(5)
    expect(pointsFor(q3, true, true)).toBe(15)
    expect(pointsFor(q3, false, true)).toBe(0)
  })

  it('ヒントで消すのは、まちがいの選択肢', () => {
    for (const q of QUESTIONS) {
      for (const r of [0, 0.5, 0.99]) {
        const removed = hintRemove(q, () => r)
        expect(removed).not.toBe(q.answer)
        expect(removed).toBeGreaterThanOrEqual(0)
        expect(removed).toBeLessThan(q.choices.length)
      }
    }
  })
})
