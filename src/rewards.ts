// 遊ぶたびに残る「ごほうび」：いきもの図鑑とバッジ、これまでの記録。
// 画面のことは書かず、計算だけをする（自動テストで確かめる）。
import { FOREST_STAGES, SEASONS, SEASON_PLANTS, forestPlants, getForestStage, secretVisitors, stageAnimals, type RoundStats, type Season } from './game.ts'

// ---- いきもの図鑑 ----

export type ZukanKind = 'どうぶつ' | 'しょくぶつ' | 'ひみつ'

export type ZukanEntry = {
  emoji: string
  name: string
  kind: ZukanKind
  hint: string // まだ見つけていないときに出す、見つけ方のヒント
}

const ANIMAL_NAMES: Record<string, string> = {
  '🐛': 'イモムシ',
  '🦋': 'チョウ',
  '🐝': 'ハチ',
  '🐿️': 'リス',
  '🐦': '小鳥',
  '🦌': 'シカ',
  '🦉': 'フクロウ',
  '🐞': 'テントウムシ',
  '🪲': 'カブトムシ',
  '🦗': 'スズムシ',
  トンボ: 'トンボ',
  '🦝': 'タヌキ',
  '🐇': 'ウサギ',
  '🦢': 'ハクチョウ',
}

const PLANT_NAMES: Record<string, string> = {
  '🌳': '広葉樹',
  '🌸': 'サクラ',
  '🌷': 'チューリップ',
  '🌼': '野の花',
  '🌴': 'ヤシの木',
  '🌻': 'ヒマワリ',
  '🌿': '若葉',
  '🍁': 'モミジ',
  '🍄': 'キノコ',
  '🌾': 'イネ',
  '🌲': 'モミの木',
  '🎄': 'ツリー',
  '⛄': '雪だるま',
  '❄️': '雪の結晶',
}

// 動物：その動物が初めて来る段階と季節を、見つけ方のヒントにする
function animalEntries(): ZukanEntry[] {
  const entries: ZukanEntry[] = []
  for (const stage of FOREST_STAGES) {
    for (const season of SEASONS) {
      for (const a of stageAnimals(stage.level, season)) {
        if (entries.some((e) => e.emoji === a)) continue
        entries.push({ emoji: a, name: ANIMAL_NAMES[a] ?? a, kind: 'どうぶつ', hint: `${season}の森を「${stage.name}」まで育てる` })
      }
    }
  }
  return entries
}

// 植物：その植物が初めて生える季節を、見つけ方のヒントにする
function plantEntries(): ZukanEntry[] {
  const entries: ZukanEntry[] = []
  for (const season of SEASONS) {
    const { trees, flowers } = SEASON_PLANTS[season]
    for (const p of [...trees, ...flowers]) {
      if (entries.some((e) => e.emoji === p)) continue
      entries.push({ emoji: p, name: PLANT_NAMES[p] ?? p, kind: 'しょくぶつ', hint: `${season}の森で木や花を育てる` })
    }
  }
  return entries
}

export const ZUKAN: readonly ZukanEntry[] = [
  ...animalEntries(),
  ...plantEntries(),
  { emoji: '🦊', name: 'キツネ', kind: 'ひみつ', hint: '5問れんぞくで正解する' },
  { emoji: '🐻', name: 'クマ', kind: 'ひみつ', hint: 'クイズで全問正解する' },
  { emoji: '🐸', name: 'カエル', kind: 'ひみつ', hint: '復習で全問正解する' },
]

/** その回の森で見つかったもの（動物・植物・ひみつの動物）。芽 🌱 は図鑑に入れない。 */
export function foundInRound(points: number, season: Season, stats: RoundStats): string[] {
  const seen = [...stageAnimals(getForestStage(points).level, season), ...forestPlants(points, season), ...secretVisitors(stats)]
  return [...new Set(seen)].filter((e) => ZUKAN.some((z) => z.emoji === e))
}

// ---- バッジ ----

export type Progress = {
  mistakes: number[] // まだ正解していない「まちがえた問題」の id
  playCount: number // 遊んだ回数
  reviewCount: number // 復習した回数
  totalPoints: number // これまでに集めたポイントの合計
  bestPoints: number // 1回でいちばん多く集めたポイント
  bestCombo: number // いちばん長いれんぞく正解
  habitDone: number // 「今日からやること」が「できた」回数
  found: string[] // 図鑑で見つけたもの（絵文字）
  badges: string[] // もらったバッジの id
}

export function newProgress(): Progress {
  return {
    mistakes: [],
    playCount: 0,
    reviewCount: 0,
    totalPoints: 0,
    bestPoints: 0,
    bestCombo: 0,
    habitDone: 0,
    found: [],
    badges: [],
  }
}

export type Badge = {
  id: string
  icon: string
  name: string
  how: string // もらい方
  earned: (p: Progress, last: RoundResult | null) => boolean
}

export type RoundResult = RoundStats & {
  points: number
}

export const BADGES: readonly Badge[] = [
  { id: 'first', icon: '🌱', name: 'はじめの一歩', how: '1回遊ぶ', earned: (p) => p.playCount >= 1 },
  { id: 'big-forest', icon: '🌳', name: '森の名人', how: '1回で「大きな森」まで育てる', earned: (p) => p.bestPoints >= 250 },
  { id: 'combo', icon: '🔥', name: 'れんぞく名人', how: '5問れんぞくで正解する', earned: (p) => p.bestCombo >= 5 },
  {
    id: 'perfect',
    icon: '👑',
    name: 'パーフェクト',
    how: 'クイズで全問正解する',
    earned: (_p, last) => last !== null && last.kind === 'play' && last.total > 0 && last.correct === last.total,
  },
  { id: 'seasons', icon: '🍁', name: '森の常連', how: '4回遊ぶ', earned: (p) => p.playCount >= 4 },
  { id: 'review', icon: '📚', name: '復習マスター', how: '復習を3回する', earned: (p) => p.reviewCount >= 3 },
  { id: 'zukan-half', icon: '🔍', name: '森の探検家', how: '図鑑を半分うめる', earned: (p) => p.found.length >= Math.ceil(ZUKAN.length / 2) },
  { id: 'habit', icon: '💡', name: 'エコの達人', how: '「今日からやること」が3回できる', earned: (p) => p.habitDone >= 3 },
  { id: 'points', icon: '⭐', name: 'ポイント1000', how: 'これまでのポイントの合計を1000にする', earned: (p) => p.totalPoints >= 1000 },
  { id: 'zukan', icon: '📖', name: '図鑑コンプリート', how: '図鑑をぜんぶうめる', earned: (p) => ZUKAN.every((z) => p.found.includes(z.emoji)) },
]

/** まだもらっていないバッジのうち、条件を満たしたものを足す。新しくもらったバッジも返す。 */
export function awardBadges(p: Progress, last: RoundResult | null): { progress: Progress; newBadges: Badge[] } {
  const newBadges = BADGES.filter((b) => !p.badges.includes(b.id) && b.earned(p, last))
  return { progress: { ...p, badges: [...p.badges, ...newBadges.map((b) => b.id)] }, newBadges }
}

/**
 * 1回遊び終わったときに、記録・図鑑・バッジを更新する。
 * （遊んだ回数 playCount は、遊び始めたときに数える）
 */
export function finishRound(
  prev: Progress,
  round: RoundResult,
  season: Season,
): { progress: Progress; newFinds: string[]; newBadges: Badge[] } {
  const finds = foundInRound(round.points, season, round)
  const newFinds = finds.filter((f) => !prev.found.includes(f))
  const updated: Progress = {
    ...prev,
    reviewCount: prev.reviewCount + (round.kind === 'review' ? 1 : 0),
    totalPoints: prev.totalPoints + round.points,
    bestPoints: Math.max(prev.bestPoints, round.points),
    bestCombo: Math.max(prev.bestCombo, round.maxCombo),
    found: [...prev.found, ...newFinds],
  }
  const { progress, newBadges } = awardBadges(updated, round)
  return { progress, newFinds, newBadges }
}
