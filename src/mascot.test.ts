import { describe, expect, it } from 'vitest'
import { mascotLine, resultLine, type MascotScene } from './mascot'

const base: MascotScene = { correct: true, combo: 1, fast: false, usedHint: false, challenge: false, retry: false, grew: false }

describe('mascotLine', () => {
  it('ふつうの正解・まちがいでセリフが出る', () => {
    expect(mascotLine(base, 0)).not.toBe('')
    expect(mascotLine({ ...base, correct: false, combo: 0 }, 0)).not.toBe('')
  })

  it('場面ごとのセリフ', () => {
    expect(mascotLine({ ...base, grew: true }, 0)).toContain('森')
    expect(mascotLine({ ...base, retry: true }, 0)).toContain('リベンジ')
    expect(mascotLine({ ...base, combo: 3 }, 0)).toContain('3れんぞく')
    expect(mascotLine({ ...base, fast: true }, 0)).toContain('はやい')
    expect(mascotLine({ ...base, correct: false, retry: true }, 0)).toContain('また出る')
  })

  it('番号でセリフが変わる', () => {
    expect(mascotLine(base, 0)).not.toBe(mascotLine(base, 1))
  })
})

describe('resultLine', () => {
  it('星の数でセリフが変わる', () => {
    expect(new Set([1, 2, 3].map(resultLine)).size).toBe(3)
  })
})
