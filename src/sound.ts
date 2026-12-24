// 効果音とBGM。音のファイルは使わず、ブラウザの Web Audio で音を作る。
// オルゴールや木琴のような、あたたかくてやわらかい音にしている（高い音を少しけずり、やまびこを足す）。
// BGM は季節ごとに4曲。タイトルの音ボタンでオン・オフできる（設定は storage.ts に保存）。

import type { Season } from './game.ts'

export type SoundName = 'correct' | 'wrong' | 'combo' | 'grow' | 'badge' | 'tap'

let ctx: AudioContext | null = null
let sfxOut: GainNode | null = null
let bgmOut: GainNode | null = null
let dryOut: GainNode | null = null // やまびこを付けない音（ボタンの音）
let enabled = true
let unlocked = false // 画面を一度さわったら true（それまでブラウザが音を出させてくれない）

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  if (!ctx) {
    const c = new AudioContext()
    // 全体：高い音を少しけずって、まるい音にする
    const warm = c.createBiquadFilter()
    warm.type = 'lowpass'
    warm.frequency.value = 3200
    warm.connect(c.destination)
    // やまびこ（少しおくれて小さく返ってくる音）
    const echo = c.createDelay()
    echo.delayTime.value = 0.27
    const feedback = c.createGain()
    feedback.gain.value = 0.28
    const echoTone = c.createBiquadFilter()
    echoTone.type = 'lowpass'
    echoTone.frequency.value = 1800
    const echoLevel = c.createGain()
    echoLevel.gain.value = 0.35
    echo.connect(echoTone).connect(feedback).connect(echo)
    echoTone.connect(echoLevel).connect(warm)

    sfxOut = c.createGain()
    sfxOut.gain.value = 0.7
    bgmOut = c.createGain()
    bgmOut.gain.value = 0.45
    for (const out of [sfxOut, bgmOut]) {
      out.connect(warm)
      out.connect(echo)
    }
    dryOut = c.createGain()
    dryOut.gain.value = 0.7
    dryOut.connect(warm)
    ctx = c
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

// ---- 楽器 ----

type Voice = 'bell' | 'marimba' | 'flute' | 'bass' | 'pop'

// 1つの音。倍音（上に重なる音）を少し足して、楽器らしい音色にする
function note(out: GainNode, freq: number, t: number, len: number, voice: Voice, vol: number): void {
  const c = out.context
  const env = c.createGain()
  env.connect(out)
  const partials: [number, number][] =
    voice === 'bell'
      ? [
          [1, 1],
          [2, 0.35],
          [3.01, 0.12],
        ]
      : voice === 'marimba'
        ? [
            [1, 1],
            [3.98, 0.18],
          ]
        : voice === 'flute'
          ? [
              [1, 1],
              [2, 0.12],
            ]
          : [[1, 1]]
  // 音の大きさの形：bell と marimba はポーンと鳴って消える、flute はふわっと立ち上がる
  const attack = voice === 'flute' ? 0.06 : voice === 'bass' ? 0.02 : 0.005
  const decay = voice === 'bell' ? Math.max(len, 0.9) : voice === 'marimba' ? Math.min(len, 0.45) : len
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(vol, t + attack)
  if (voice === 'flute' || voice === 'bass') env.gain.setValueAtTime(vol, t + decay * 0.7)
  env.gain.exponentialRampToValueAtTime(0.0001, t + decay)

  for (const [ratio, amp] of partials) {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = voice === 'bass' ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(freq * ratio, t)
    if (voice === 'pop') osc.frequency.exponentialRampToValueAtTime(freq * 0.62, t + len)
    if (voice === 'flute') {
      // ゆらぎ（ビブラート）
      const lfo = c.createOscillator()
      const depth = c.createGain()
      lfo.frequency.value = 5
      depth.gain.value = freq * 0.006
      lfo.connect(depth).connect(osc.frequency)
      lfo.start(t)
      lfo.stop(t + decay + 0.05)
    }
    g.gain.value = amp
    osc.connect(g).connect(env)
    osc.start(t)
    osc.stop(t + decay + 0.05)
  }
}

const hz = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

// ---- 効果音 ----

const SFX: Record<SoundName, (o: GainNode, t: number) => void> = {
  // ボタン：木をたたいたような「ポコッ」
  tap: (o, t) => note(o, 900, t, 0.09, 'pop', 0.35),
  // 正解：オルゴールで「ポロロン」
  correct: (o, t) => {
    note(o, hz(84), t, 0.5, 'bell', 0.22)
    note(o, hz(88), t + 0.08, 0.5, 'bell', 0.2)
    note(o, hz(91), t + 0.16, 0.9, 'bell', 0.22)
  },
  // まちがい：木琴で低く「ポワン」
  wrong: (o, t) => {
    note(o, hz(64), t, 0.35, 'marimba', 0.3)
    note(o, hz(60), t + 0.18, 0.5, 'marimba', 0.3)
  },
  // れんぞく正解：かけ上がるベル
  combo: (o, t) => {
    ;[84, 88, 91, 96].forEach((n, i) => note(o, hz(n), t + i * 0.07, 0.7, 'bell', 0.18))
  },
  // 森が育った：あたたかい和音のファンファーレ
  grow: (o, t) => {
    ;[72, 76, 79, 84].forEach((n, i) => note(o, hz(n), t + i * 0.12, 1.2, 'bell', 0.18))
    note(o, hz(48), t + 0.36, 1.2, 'bass', 0.22)
    note(o, hz(88), t + 0.5, 1.4, 'flute', 0.12)
  },
  // バッジ：キラキラのベル
  badge: (o, t) => {
    ;[91, 96, 100, 103, 108].forEach((n, i) => note(o, hz(n), t + i * 0.06, 0.8, 'bell', 0.12))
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
    const out = name === 'tap' ? dryOut : sfxOut
    if (!c || !out) return
    SFX[name](out, c.currentTime + 0.01)
  } catch {
    // 音が出せない環境では何もしない
  }
}

// ---- BGM（季節ごとのオリジナル曲。8小節をくり返す） ----

type Song = {
  bpm: number
  lead: Voice // メロディーの楽器
  leadVol: number
  melody: number[] // 8分音符ごとの MIDI 番号。0 は休み（前の音をのばす）
  chords: number[][] // 小節ごとの和音
  arp: 'eighth' | 'quarter' // 伴奏のこまかさ
  shaker?: boolean // うら拍のシャカシャカ
}

const SONGS: Record<Season, Song> = {
  // 春：ヘ長調。オルゴールで、ぽかぽかした曲
  春: {
    bpm: 100,
    lead: 'bell',
    leadVol: 0.13,
    melody: [
      77, 0, 81, 0, 84, 0, 81, 79, 76, 0, 79, 0, 84, 0, 79, 0, 74, 0, 77, 81, 0, 79, 77, 0, 74, 0, 77, 0, 82, 0, 81, 79,
      81, 0, 84, 0, 89, 0, 88, 86, 84, 0, 79, 0, 76, 0, 79, 0, 82, 81, 79, 77, 74, 0, 77, 79, 76, 0, 79, 0, 77, 0, 0, 0,
    ],
    chords: [
      [53, 57, 60],
      [48, 52, 55],
      [50, 53, 57],
      [46, 50, 53],
      [53, 57, 60],
      [48, 52, 55],
      [46, 50, 53],
      [48, 52, 55],
    ],
    arp: 'eighth',
  },
  // 夏：ト長調。木琴で、はずむ曲
  夏: {
    bpm: 118,
    lead: 'marimba',
    leadVol: 0.2,
    melody: [
      79, 81, 83, 0, 86, 0, 83, 81, 79, 0, 76, 79, 0, 83, 81, 0, 76, 79, 84, 0, 83, 81, 79, 0, 81, 0, 78, 81, 0, 86, 84, 83,
      79, 81, 83, 86, 88, 0, 86, 83, 83, 0, 79, 0, 76, 79, 81, 83, 84, 0, 83, 0, 81, 79, 76, 0, 78, 81, 86, 0, 79, 0, 0, 0,
    ],
    chords: [
      [43, 47, 50],
      [40, 43, 47],
      [48, 52, 55],
      [50, 54, 57],
      [43, 47, 50],
      [40, 43, 47],
      [48, 52, 55],
      [50, 54, 57],
    ],
    arp: 'eighth',
    shaker: true,
  },
  // 秋：イ短調。笛の音で、しっとりした曲
  秋: {
    bpm: 88,
    lead: 'flute',
    leadVol: 0.12,
    melody: [
      76, 0, 0, 74, 72, 0, 69, 0, 72, 0, 0, 74, 77, 0, 76, 74, 72, 0, 0, 76, 79, 0, 77, 76, 74, 0, 0, 0, 71, 0, 74, 0,
      76, 0, 79, 0, 81, 0, 79, 77, 76, 0, 72, 0, 77, 0, 76, 74, 72, 0, 74, 0, 76, 0, 79, 0, 74, 0, 71, 0, 69, 0, 0, 0,
    ],
    chords: [
      [45, 48, 52],
      [41, 45, 48],
      [48, 52, 55],
      [43, 47, 50],
      [45, 48, 52],
      [41, 45, 48],
      [48, 52, 55],
      [43, 47, 50],
    ],
    arp: 'eighth',
  },
  // 冬：ハ長調。ゆっくりのベルで、雪がふるような曲
  冬: {
    bpm: 76,
    lead: 'bell',
    leadVol: 0.12,
    melody: [
      88, 0, 0, 0, 91, 0, 88, 0, 84, 0, 0, 0, 81, 0, 84, 0, 86, 0, 0, 84, 81, 0, 77, 0, 79, 0, 0, 0, 83, 0, 86, 0,
      88, 0, 91, 0, 96, 0, 93, 91, 88, 0, 0, 0, 84, 0, 81, 0, 89, 0, 88, 0, 86, 0, 84, 0, 83, 0, 86, 0, 84, 0, 0, 0,
    ],
    chords: [
      [48, 52, 55],
      [45, 48, 52],
      [41, 45, 48],
      [43, 47, 50],
      [48, 52, 55],
      [45, 48, 52],
      [41, 45, 48],
      [43, 47, 50],
    ],
    arp: 'quarter',
  },
}

const ARP = [0, 1, 2, 1, 0, 1, 2, 1]

let song: Song = SONGS['春']
let bgmTimer: number | null = null
let step = 0
let nextTime = 0

// 0 が続くぶんだけ音をのばす
function lengthOf(i: number, eighth: number): number {
  let n = 1
  while (n < 4 && (song.melody[(i + n) % song.melody.length] ?? 0) === 0) n++
  return n * eighth
}

function scheduleBgm(): void {
  if (!ctx || !bgmOut) return
  const eighth = 60 / song.bpm / 2
  // 止まっていたあとは、たまった音をまとめて鳴らさないように今の時刻から始める
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05
  while (nextTime < ctx.currentTime + 0.25) {
    const i = step % song.melody.length
    const bar = Math.floor(i / 8)
    const beat = i % 8
    const chord = song.chords[bar] ?? [48, 52, 55]
    const m = song.melody[i] ?? 0
    if (m > 0) note(bgmOut, hz(m), nextTime, lengthOf(i, eighth) * 0.95, song.lead, song.leadVol)
    // 伴奏：和音をやさしく分散して鳴らす
    if (song.arp === 'eighth' || beat % 2 === 0) {
      const n = (chord[ARP[beat] ?? 0] ?? 60) + 12
      note(bgmOut, hz(n), nextTime, eighth * 2, song.lead === 'marimba' ? 'bell' : 'marimba', 0.06)
    }
    // ベース：1拍目と3拍目
    if (beat === 0 || beat === 4) note(bgmOut, hz((chord[0] ?? 48) - 12), nextTime, eighth * 3.5, 'bass', 0.2)
    if (song.shaker && beat % 2 === 1) note(bgmOut, 5000, nextTime, 0.04, 'pop', 0.02)
    step++
    nextTime += eighth
  }
}

export function setBgmSeason(season: Season): void {
  const next = SONGS[season]
  if (next === song) return
  song = next
  step = 0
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
  // ボタンを押したら「ポコッ」（答えのボタンは正解・まちがいの音が鳴るので除く）
  document.addEventListener('pointerdown', (e) => {
    const btn = (e.target as Element | null)?.closest?.('button')
    if (btn && !btn.disabled && !btn.classList.contains('choice')) play('tap')
  })
}
