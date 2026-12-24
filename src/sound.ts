// 効果音とBGM。音のファイルは使わず、ブラウザの Web Audio でピコピコしたゲームの音を作る。
// タイトルの音ボタンでオン・オフできる（設定は storage.ts に保存）。オンのときはBGMも流れる。

export type SoundName = 'correct' | 'wrong' | 'combo' | 'grow' | 'badge' | 'tap'

let ctx: AudioContext | null = null
let sfxOut: GainNode | null = null
let bgmOut: GainNode | null = null
let enabled = true
let unlocked = false // 画面を一度さわったら true（それまでブラウザが音を出させてくれない）

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  if (!ctx) {
    ctx = new AudioContext()
    sfxOut = ctx.createGain()
    sfxOut.gain.value = 0.5
    sfxOut.connect(ctx.destination)
    bgmOut = ctx.createGain()
    bgmOut.gain.value = 0.35
    bgmOut.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

// 1つの音を鳴らす。slide を付けると、その高さまで音がすべる
function tone(
  out: GainNode,
  freq: number,
  start: number,
  length: number,
  type: OscillatorType,
  volume: number,
  slide?: number,
): void {
  const c = out.context
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, start + length)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008)
  gain.gain.setValueAtTime(volume, start + length * 0.6)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(out)
  osc.start(start)
  osc.stop(start + length + 0.02)
}

// ---- 効果音 ----

const SFX: Record<SoundName, (out: GainNode, t: number) => void> = {
  // ボタン：ピコッ
  tap: (o, t) => tone(o, 700, t, 0.07, 'square', 0.12, 1400),
  // 正解：キラキラッと上がる
  correct: (o, t) => {
    ;[1047, 1319, 1568, 2093].forEach((f, i) => tone(o, f, t + i * 0.055, 0.12, 'square', 0.1))
    tone(o, 2093, t + 0.22, 0.25, 'triangle', 0.12)
  },
  // まちがい：ブブーッ
  wrong: (o, t) => {
    tone(o, 220, t, 0.16, 'square', 0.12, 180)
    tone(o, 180, t + 0.17, 0.3, 'square', 0.12, 110)
  },
  // れんぞく正解：シュイーン！
  combo: (o, t) => {
    tone(o, 500, t, 0.25, 'square', 0.09, 2000)
    ;[1568, 2093, 2637].forEach((f, i) => tone(o, f, t + 0.22 + i * 0.06, 0.1, 'triangle', 0.12))
  },
  // 森が育った：ファンファーレ
  grow: (o, t) => {
    const notes: [number, number, number][] = [
      [784, 0, 0.12],
      [784, 0.13, 0.12],
      [784, 0.26, 0.12],
      [1047, 0.4, 0.5],
    ]
    for (const [f, s, l] of notes) {
      tone(o, f, t + s, l, 'square', 0.1)
      tone(o, f / 2, t + s, l, 'triangle', 0.14)
    }
    tone(o, 1319, t + 0.4, 0.5, 'square', 0.06)
  },
  // バッジ：キラリーン
  badge: (o, t) => {
    ;[1319, 1568, 1976, 2637, 3136].forEach((f, i) => tone(o, f, t + i * 0.07, 0.18, 'triangle', 0.13))
  },
}

export function setSoundEnabled(on: boolean): void {
  enabled = on
  if (on) startBgm()
  else stopBgm()
}

export function play(name: SoundName): void {
  if (!enabled) return
  try {
    const c = audio()
    if (!c || !sfxOut) return
    SFX[name](sfxOut, c.currentTime + 0.01)
  } catch {
    // 音が出せない環境では何もしない
  }
}

// ---- BGM（明るいピコピコの曲を、8小節くり返す） ----

const BPM = 138
const EIGHTH = 60 / BPM / 2

// メロディー（8分音符ごとの MIDI 番号。0 は休み）
const MELODY = [
  76, 79, 84, 79, 76, 79, 81, 79, // C
  74, 79, 83, 79, 74, 79, 81, 83, // G
  84, 83, 81, 76, 81, 83, 84, 88, // Am
  86, 84, 81, 77, 81, 84, 86, 0, // F
  88, 0, 86, 84, 79, 0, 76, 79, // C
  86, 0, 84, 83, 79, 0, 74, 79, // G
  81, 84, 89, 88, 86, 84, 81, 84, // F
  83, 86, 91, 89, 86, 83, 79, 0, // G
]
// ベースの根音（小節ごと）
const BASS = [48, 43, 45, 41, 48, 43, 41, 43]

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

let bgmTimer: number | null = null
let step = 0
let nextTime = 0

function scheduleBgm(): void {
  if (!ctx || !bgmOut) return
  // 止まっていたあとは、たまった音をまとめて鳴らさないように今の時刻から始める
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05
  while (nextTime < ctx.currentTime + 0.2) {
    const i = step % MELODY.length
    const note = MELODY[i] ?? 0
    if (note > 0) tone(bgmOut, midi(note), nextTime, EIGHTH * 0.9, 'square', 0.05)
    // ベース：4分音符ごとに「根音・根音・5度・根音」
    if (i % 2 === 0) {
      const root = BASS[Math.floor(i / 8)] ?? 48
      const beat = (i % 8) / 2
      tone(bgmOut, midi(beat === 2 ? root + 7 : root), nextTime, EIGHTH * 1.6, 'triangle', 0.16)
    }
    // リズム：うら拍に小さく「チッ」
    if (i % 2 === 1) tone(bgmOut, 6000, nextTime, 0.03, 'square', 0.012)
    step++
    nextTime += EIGHTH
  }
}

export function startBgm(): void {
  if (!enabled || !unlocked || bgmTimer !== null) return
  try {
    const c = audio()
    if (!c) return
    nextTime = c.currentTime + 0.1
    bgmTimer = window.setInterval(scheduleBgm, 50)
  } catch {
    // 音が出せない環境では何もしない
  }
}

export function stopBgm(): void {
  if (bgmTimer !== null) window.clearInterval(bgmTimer)
  bgmTimer = null
}

// ブラウザは、画面をさわるまで音を出させてくれない。最初にさわったときにBGMを始める。
// また、別のタブに行ったら止め、もどったら再開する。
if (typeof window !== 'undefined') {
  const kick = () => {
    unlocked = true
    if (enabled) startBgm()
  }
  window.addEventListener('pointerdown', kick)
  window.addEventListener('keydown', kick)
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) void ctx.suspend()
    else if (enabled) void ctx.resume()
  })
  // ボタンを押したら「ピコッ」（答えのボタンは正解・まちがいの音が鳴るので除く）
  document.addEventListener('pointerdown', (e) => {
    const btn = (e.target as Element | null)?.closest?.('button')
    if (btn && !btn.disabled && !btn.classList.contains('choice')) play('tap')
  })
}
