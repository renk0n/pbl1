// 効果音。音のファイルは使わず、ブラウザの Web Audio で短い音を鳴らす。
// タイトル画面の🔊ボタンでオフにできる（設定は storage.ts に保存）。

export type SoundName = 'correct' | 'wrong' | 'combo' | 'grow' | 'badge' | 'tap'

// [周波数(Hz), 始まる時刻(秒), 長さ(秒)] の並び
const NOTES: Record<SoundName, [number, number, number][]> = {
  correct: [
    [784, 0, 0.12],
    [1047, 0.1, 0.18],
  ],
  wrong: [
    [330, 0, 0.15],
    [262, 0.14, 0.22],
  ],
  combo: [
    [880, 0, 0.08],
    [1175, 0.07, 0.08],
    [1568, 0.14, 0.16],
  ],
  grow: [
    [523, 0, 0.14],
    [659, 0.12, 0.14],
    [784, 0.24, 0.14],
    [1047, 0.36, 0.3],
  ],
  badge: [
    [1047, 0, 0.1],
    [1319, 0.1, 0.1],
    [1568, 0.2, 0.1],
    [2093, 0.3, 0.3],
  ],
  tap: [[660, 0, 0.05]],
}

let ctx: AudioContext | null = null
let enabled = true

export function setSoundEnabled(on: boolean): void {
  enabled = on
}

export function play(name: SoundName): void {
  if (!enabled || typeof window === 'undefined' || !('AudioContext' in window)) return
  try {
    ctx ??= new AudioContext()
    const now = ctx.currentTime
    for (const [freq, start, length] of NOTES[name]) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = name === 'wrong' ? 'triangle' : 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now + start)
      gain.gain.exponentialRampToValueAtTime(0.15, now + start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + start)
      osc.stop(now + start + length + 0.02)
    }
  } catch {
    // 音が出せない環境では何もしない
  }
}
