import { describe, expect, it } from 'vitest'
import { QUESTIONS } from './data/questions.ts'
import {
  DELAYED_CSV_HEADER,
  buildReviewUrl,
  daysBetween,
  delayedTestDate,
  learnerKey,
  normalizeNumber,
  parseReviewParam,
  pickReviewRound,
  toDelayedCsvRow,
  updateMistakes,
} from './retry.ts'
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

describe('参加番号', () => {
  it('全角を半角にし、組と番号で名前を作る', () => {
    expect(normalizeNumber(' ０３ ')).toBe('03')
    expect(learnerKey({ group: 'B', number: '０３' })).toBe('B-03')
    expect(learnerKey({ group: '', number: '03' })).toBe('device')
    expect(learnerKey({ group: 'A', number: '' })).toBe('device')
  })
})

describe('1週間後テスト', () => {
  it('日数と1週間後の日付を計算する', () => {
    expect(daysBetween('2026-12-17', '2026-12-24')).toBe(7)
    expect(daysBetween('2026-12-28', '2027-01-04')).toBe(7)
    expect(delayedTestDate('2026-12-28')).toBe('2027-01-04')
  })

  it('CSVの列数がヘッダーと同じ', () => {
    const row = toDelayedCsvRow(
      {
        date: '2026/12/24 10:00:00',
        participant: { group: 'B', number: '03' },
        firstDate: '2026-12-17',
        firstScore: 5,
        score: 4,
        total: 6,
        reviewCount: 2,
        selfReport: '2回',
      },
      '2026-12-24',
    )
    expect(row.split(',')).toHaveLength(DELAYED_CSV_HEADER.split(',').length)
    expect(row).toContain('B組,"03",2026-12-17,5,4,6,7,2,2回')
  })
})

describe('家で復習するためのURL', () => {
  it('作ったURLを読み戻せる', () => {
    const url = buildReviewUrl('https://example.com/pbl1/', { group: 'B', number: '03' }, [1, 8, 18])
    expect(url).toBe('https://example.com/pbl1/?review=B-03.1-8-18')
    expect(parseReviewParam(new URL(url).search)).toEqual({
      participant: { group: 'B', number: '03' },
      mistakes: [1, 8, 18],
    })
  })

  it('review がなければ null', () => {
    expect(parseReviewParam('?x=1')).toBeNull()
  })
})
