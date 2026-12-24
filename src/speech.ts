// 問題の読み上げ。ブラウザの読み上げ機能（音声合成）を使うので、音のファイルはいらない。

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// 「CO₂」などは読みにくいので、読み方に直す
function forSpeech(text: string): string {
  return text
    .replace(/（[^）]*）/g, (m) => (/[A-Za-z]/.test(m) ? '' : m))
    .replace(/CO₂|CO2/g, 'シーオーツー')
    .replace(/℃/g, 'ど')
}

export function speak(text: string): void {
  if (!canSpeak()) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(forSpeech(text))
  u.lang = 'ja-JP'
  u.rate = 0.95
  u.pitch = 1.1
  const ja = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('ja'))
  if (ja) u.voice = ja
  window.speechSynthesis.speak(u)
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel()
}
