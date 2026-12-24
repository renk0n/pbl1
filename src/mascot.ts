// 森の案内役、フクロウの「モリー」のセリフ。場面に合わせて決める。

export const MASCOT_NAME = 'モリー'

export type MascotScene = {
  correct: boolean
  combo: number // 今のれんぞく正解
  fast: boolean // はやおしボーナスが付いた
  usedHint: boolean
  challenge: boolean // ★4以上のチャレンジ問題
  retry: boolean // 前にまちがえた問題（リベンジ）
  grew: boolean // 森のレベルが上がった
}

const PRAISE = ['すごい！', 'さすが！', 'その調子！', 'やったね！', 'てんさい！', 'ばっちり！']
const CHEER = ['おしい！', 'ここで覚えよう！', 'つぎはできる！', 'だいじょうぶ、覚えればOK！', 'まちがえて強くなるんだ！']

/** n は問題の番号など。同じ場面でもセリフが変わるように使う */
export function mascotLine(scene: MascotScene, n: number): string {
  const pick = (list: string[]) => list[n % list.length] ?? list[0] ?? ''
  if (!scene.correct) {
    if (scene.retry) return 'このもんだい、また出るよ。つぎこそ！'
    if (scene.challenge) return 'むずかしい問題だったね。チャレンジえらい！'
    return pick(CHEER)
  }
  if (scene.grew) return '森が大きくなったよ！ホーホー！'
  if (scene.retry) return 'リベンジせいこう！おぼえてたね！'
  if (scene.challenge) return 'むずかしい問題もクリア！はかせだね！'
  if (scene.combo >= 5) return `${scene.combo}れんぞく！とまらない！`
  if (scene.combo >= 3) return `${scene.combo}れんぞく！ノってるね！`
  if (scene.fast) return 'はやい！かんぺき！'
  if (scene.usedHint) return 'ヒントをうまく使えたね！'
  return pick(PRAISE)
}

/** 結果画面のひとこと（星の数 1〜3） */
export function resultLine(stars: number): string {
  if (stars >= 3) return 'さいこうの森になったね！またあそぼう！'
  if (stars === 2) return 'いい森だね！つぎは星3つをめざそう！'
  return 'まちがえたところは、リベンジでおぼえよう！'
}
