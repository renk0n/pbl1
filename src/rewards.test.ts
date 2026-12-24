import { describe, expect, it } from 'vitest'
import { findTerms, GLOSSARY } from './data/glossary.ts'
import { QUESTIONS } from './data/questions.ts'
import { BADGES, ZUKAN, finishRound, foundInRound, newProgress, type RoundResult } from './rewards.ts'
import { toProgress } from './storage.ts'

const round = (r: Partial<RoundResult>): RoundResult => ({
  kind: 'play',
  mode: 'solo',
  points: 0,
  total: 10,
  correct: 0,
  maxCombo: 0,
  ...r,
})

describe('いきもの図鑑', () => {
  it('同じ絵文字は1回だけ', () => {
    const emojis = ZUKAN.map((z) => z.emoji)
    expect(new Set(emojis).size).toBe(emojis.length)
  })

  it('その回の森にいる動物と植物が見つかる。芽は入らない', () => {
    const found = foundInRound(130, '春', { kind: 'play', total: 10, correct: 5, maxCombo: 2 })
    expect(found).toEqual(expect.arrayContaining(['🐛', '🦋', '🐝', '🌳', '🌸']))
    expect(found).not.toContain('🌱')
    expect(found).not.toContain('🦊')
  })

  it('ひみつの動物も図鑑に入る', () => {
    expect(foundInRound(0, '冬', { kind: 'play', total: 10, correct: 10, maxCombo: 10 })).toEqual(['🦊', '🐻'])
  })
})

describe('1回遊び終わったときの記録とバッジ', () => {
  it('合計・さいこう記録・れんぞく記録を更新し、新しく見つけたものだけを返す', () => {
    const first = finishRound({ ...newProgress(), playCount: 1 }, round({ points: 80, maxCombo: 3, correct: 6 }), '春')
    expect(first.progress.totalPoints).toBe(80)
    expect(first.progress.bestPoints).toBe(80)
    expect(first.progress.bestCombo).toBe(3)
    expect(first.newFinds).toContain('🐛')
    expect(first.newBadges.map((b) => b.id)).toEqual(['first'])

    const second = finishRound({ ...first.progress, playCount: 2 }, round({ points: 50, maxCombo: 1, correct: 4 }), '春')
    expect(second.progress.totalPoints).toBe(130)
    expect(second.progress.bestPoints).toBe(80)
    expect(second.newFinds).not.toContain('🐛')
    expect(second.newBadges).toEqual([])
  })

  it('全問正解でパーフェクト、5れんぞくでれんぞく名人、250ptで森の名人', () => {
    const r = finishRound({ ...newProgress(), playCount: 1 }, round({ points: 260, correct: 10, maxCombo: 10 }), '夏')
    expect(r.newBadges.map((b) => b.id)).toEqual(expect.arrayContaining(['first', 'big-forest', 'combo', 'perfect']))
  })

  it('復習の全問正解はパーフェクトにならないが、3回で復習マスター', () => {
    let p = { ...newProgress(), playCount: 1 }
    const ids: string[] = []
    for (let i = 0; i < 3; i++) {
      const r = finishRound(p, round({ kind: 'review', total: 6, correct: 6 }), '春')
      p = r.progress
      ids.push(...r.newBadges.map((b) => b.id))
    }
    expect(ids).toContain('review')
    expect(ids).not.toContain('perfect')
  })

  it('同じバッジは2回もらえない', () => {
    const r1 = finishRound({ ...newProgress(), playCount: 1 }, round({ mode: 'family' }), '春')
    const r2 = finishRound(r1.progress, round({ mode: 'family' }), '春')
    expect(r1.newBadges.map((b) => b.id)).toContain('family')
    expect(r2.newBadges).toEqual([])
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length)
  })
})

describe('保存した記録の読みこみ', () => {
  it('こわれた値や、以前の版の記録でも読める', () => {
    expect(toProgress(null)).toEqual(newProgress())
    const old = toProgress({ mistakes: [3, 'x', 8], firstDate: '2026-12-17', firstScore: 4, reviewCount: 2, playCount: 5 })
    expect(old.mistakes).toEqual([3, 8])
    expect(old.playCount).toBe(5)
    expect(old.reviewCount).toBe(2)
    expect(old.badges).toEqual([])
  })
})

describe('ことばメモ', () => {
  it('文章に出てくる言葉だけを返す', () => {
    expect(findTerms(['温室効果ガスとCO₂']).map((t) => t.word)).toEqual(['温室効果ガス', 'CO₂'])
    expect(findTerms(['なにもない'])).toEqual([])
  })

  it('どの言葉も、少なくとも1つの問題に出てくる', () => {
    const texts = QUESTIONS.flatMap((q) => [q.text, ...q.choices, q.explanation])
    for (const t of GLOSSARY) {
      expect(texts.some((x) => x.includes(t.word)), t.word).toBe(true)
    }
  })
})
