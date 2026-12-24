// ゲームのルール（計算・判定）だけを書くファイル。
// React や画面のことは書かない「純粋関数」にしておく。
// 中間発表の意見を受けて「街」から「森」に変更した。

/** 森の成長段階の定義（1段階 = 1行） */
export type ForestStage = {
  level: number; // 段階の番号（0から）
  name: string; // 段階の名前
  minPoints: number; // この段階になるのに必要なポイント
  description: string; // 画面に出す説明
};

/** 最初の段階（0 pt のとき） */
const FIRST_STAGE: ForestStage = {
  level: 0,
  name: "草原",
  minPoints: 0,
  description: "風がふきぬける草原。正解すると木の芽が出るよ。",
};

/**
 * 成長段階の一覧（minPoints の小さい順に並べること）
 * 正解で「難易度×10pt」、れんぞく正解でコンボのボーナスが入る。1回で 150〜250pt くらいになる。
 * ふつうに遊ぶと「花がさく林」〜「動物の森」、全問正解やコンボが続くと「大きな森」まで育つ境目にしている。
 */
export const FOREST_STAGES: readonly ForestStage[] = [
  FIRST_STAGE,
  { level: 1, name: "芽が出た", minPoints: 30, description: "小さな芽が顔を出した。" },
  { level: 2, name: "若い木の林", minPoints: 70, description: "若い木が育って、生きものがやってきた。" },
  { level: 3, name: "花がさく林", minPoints: 120, description: "生きものがふえてきた。" },
  { level: 4, name: "動物の森", minPoints: 180, description: "リスや小鳥がすみはじめた。" },
  { level: 5, name: "大きな森", minPoints: 250, description: "大きな動物もくらす、ゆたかな森になった！" },
];

/**
 * ポイントを加算する。
 * 元の値は変えず「新しい値」を返す（React の state と相性がよい）。
 * マイナスや小数になったら 0 以上の整数に丸める。
 */
export function addPoints(current: number, amount: number): number {
  const next = current + amount;
  return Math.max(0, Math.floor(next));
}

/** 今のポイントに対応する成長段階を返す */
export function getForestStage(points: number): ForestStage {
  // 最初の段階からスタートし、条件を満たすたびに上書きしていく
  let result = FIRST_STAGE;
  for (const stage of FOREST_STAGES) {
    if (points >= stage.minPoints) {
      result = stage;
    }
  }
  return result;
}

/** 次の段階まであと何ポイントか。最大段階なら null */
export function pointsToNextStage(points: number): number | null {
  const current = getForestStage(points);
  const next = FOREST_STAGES[current.level + 1];
  if (next === undefined) return null;
  return next.minPoints - points;
}

// ---- 季節 ----
// この端末で遊んだ回数で季節が変わる（1回目は春、2回目は夏…4回ごとに1年）。

export type Season = "春" | "夏" | "秋" | "冬";
export const SEASONS: readonly Season[] = ["春", "夏", "秋", "冬"];

/**
 * 日本の今の季節を決める（日本時間の月で、3〜5月が春、6〜8月が夏、9〜11月が秋、12〜2月が冬）。
 * どの国の時計で開いても、日本の日付で決まるように UTC から9時間進めて月を見る。
 */
export function seasonFor(date: Date): Season {
  const month = new Date(date.getTime() + 9 * 60 * 60 * 1000).getUTCMonth() + 1;
  if (month >= 3 && month <= 5) return "春";
  if (month >= 6 && month <= 8) return "夏";
  if (month >= 9 && month <= 11) return "秋";
  return "冬";
}

/**
 * 季節ごとに森にやってくる動物（段階ごと。0〜1段階はまだいない）。
 * 冬は虫がいないので、ウサギや冬の鳥にする。絵文字のない生きもの（トンボ）は名前で書く。
 */
export const SEASON_ANIMALS: Record<Season, readonly string[][]> = {
  春: [[], [], ["🐛"], ["🐛", "🦋", "🐝"], ["🐛", "🦋", "🐝", "🐿️", "🐦"], ["🐛", "🦋", "🐝", "🐿️", "🐦", "🦌", "🦉"]],
  夏: [[], [], ["🐞"], ["🐞", "🦋", "🪲"], ["🐞", "🦋", "🪲", "🐿️", "🐦"], ["🐞", "🦋", "🪲", "🐿️", "🐦", "🦌", "🦉"]],
  秋: [[], [], ["🦗"], ["🦗", "トンボ", "🐦"], ["🦗", "トンボ", "🐦", "🐿️", "🦝"], ["🦗", "トンボ", "🐦", "🐿️", "🦝", "🦌", "🦉"]],
  冬: [[], [], ["🐦"], ["🐦", "🐇"], ["🐦", "🐇", "🐿️", "🦉"], ["🐦", "🐇", "🐿️", "🦉", "🦌", "🦢"]],
};

/** その段階・季節の森にいる動物 */
export function stageAnimals(level: number, season: Season): string[] {
  const list = SEASON_ANIMALS[season];
  return [...(list[Math.min(level, list.length - 1)] ?? [])];
}

/** 季節ごとに森に生える植物（木と花を交互に並べる） */
export const SEASON_PLANTS: Record<Season, { trees: string[]; flowers: string[] }> = {
  春: { trees: ["🌳", "🌸"], flowers: ["🌷", "🌼"] },
  夏: { trees: ["🌳", "🌴"], flowers: ["🌻", "🌿"] },
  秋: { trees: ["🍁", "🌳"], flowers: ["🍄", "🌾"] },
  冬: { trees: ["🌲", "🎄"], flowers: ["⛄", "❄️"] },
};

/** 森に植物が何本あるか（10pt で1本。多すぎると画面に入らないので最大 30 本） */
export const POINTS_PER_PLANT = 10;
export const MAX_PLANTS = 30;

export function plantCount(points: number): number {
  return Math.min(MAX_PLANTS, Math.floor(points / POINTS_PER_PLANT));
}

/**
 * 森に並べる植物の絵文字の一覧。
 * 植えたばかりの植物（後ろの方）は芽 🌱 で、あとから植えたものが育つと木や花になる。
 * 同じポイントなら毎回同じ並びになる（ランダムを使わない）。
 */
export function forestPlants(points: number, season: Season): string[] {
  const count = plantCount(points);
  const { trees, flowers } = SEASON_PLANTS[season];
  const plants: string[] = [];
  for (let i = 0; i < count; i++) {
    // 最後の2本はまだ芽
    if (i >= count - 2) {
      plants.push("🌱");
      continue;
    }
    const list = i % 3 === 2 ? flowers : trees;
    plants.push(list[i % list.length] ?? "🌳");
  }
  return plants;
}

// ---- コンボ（れんぞく正解） ----

/**
 * れんぞく正解のボーナス。combo は「この問題をふくめて何問れんぞくで正解したか」。
 * 2問れんぞくで +5、3問で +10、4問以上は +15（それ以上は増えない）。
 */
export const MAX_COMBO_BONUS = 15;

export function comboBonus(combo: number): number {
  if (combo < 2) return 0;
  return Math.min((combo - 1) * 5, MAX_COMBO_BONUS);
}

// ---- タイムアタック ----
// 問題が出てから早く正解するほどボーナス。時間切れでも答えられる（ボーナスがなくなるだけ）。
export const TIME_LIMIT_MS = 15000;

/** 答えるまでにかかった時間（ミリ秒）から、はやおしボーナスを決める */
export function speedBonus(elapsedMs: number): number {
  if (elapsedMs < 5000) return 10;
  if (elapsedMs < 10000) return 5;
  return 0;
}

// ---- ひみつの動物 ----
// 特別な条件をクリアすると、その回の森にだけ遊びに来る。図鑑にも登録される。

export type RoundStats = {
  kind: "play" | "review"; // ふつうのプレイか、復習か
  total: number; // 問題数
  correct: number; // 正解数
  maxCombo: number; // いちばん長いれんぞく正解
};

export const COMBO_VISITOR_COMBO = 5;

export function secretVisitors(stats: RoundStats): string[] {
  const visitors: string[] = [];
  if (stats.maxCombo >= COMBO_VISITOR_COMBO) visitors.push("🦊");
  if (stats.total > 0 && stats.correct === stats.total) {
    visitors.push(stats.kind === "review" ? "🐸" : "🐻");
  }
  return visitors;
}

// ---- 森の絵の配置 ----

/** 森の絵の中で植物を植える場所。x は左からの位置（%）、depth は 0（おく）〜1（手前） */
export type Slot = { x: number; depth: number };

/**
 * 植物を植える場所の一覧（MAX_PLANTS 個）。毎回同じ配置になるように、乱数ではなく決まった式で散らす。
 * はじめの方は画面の中央付近、あとになるほど左右やおくに広がる。
 */
export const PLANT_SLOTS: readonly Slot[] = Array.from({ length: MAX_PLANTS }, (_, i) => {
  const golden = 0.618033988749895;
  const spread = Math.min(1, 0.75 + i / (MAX_PLANTS * 2)); // だんだん広がる
  const x = 50 + (((i * golden) % 1) - 0.5) * 92 * spread;
  const depth = ((i * 0.37 + 0.15) % 1) * 0.85 + 0.15;
  return { x: Math.round(x * 10) / 10, depth: Math.round(depth * 100) / 100 };
});

/**
 * 植物の大きさ（1 が一番大きい）。早く植えた植物ほど育って大きくなる。
 * index：何本目に植えたか（0 から）、count：今の本数
 */
export function plantGrowth(index: number, count: number): number {
  const age = count - 1 - index; // 植えてから何本ぶん時間がたったか
  return Math.min(1, 0.35 + age * 0.13);
}
