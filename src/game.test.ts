import { describe, expect, it } from "vitest";
import {
  MAX_PLANTS,
  addPoints,
  PLANT_SLOTS,
  forestPlants,
  getForestStage,
  plantGrowth,
  plantCount,
  comboBonus,
  pointsToNextStage,
  seasonFor,
  secretVisitors,
  speedBonus,
  stageAnimals,
} from "./game";

describe("addPoints", () => {
  it("ポイントを足せる", () => {
    expect(addPoints(0, 10)).toBe(10);
    expect(addPoints(25, 10)).toBe(35);
  });

  it("0 より小さくならない", () => {
    expect(addPoints(5, -100)).toBe(0);
  });
});

describe("getForestStage", () => {
  it("0 pt は草原", () => {
    expect(getForestStage(0).name).toBe("草原");
  });

  it("ちょうど境目の値で次の段階になる", () => {
    expect(getForestStage(29).level).toBe(0);
    expect(getForestStage(30).level).toBe(1);
    expect(getForestStage(70).level).toBe(2);
    expect(getForestStage(120).level).toBe(3);
    expect(getForestStage(180).level).toBe(4);
    expect(getForestStage(250).level).toBe(5);
  });

  it("最大より多くても最大段階のまま", () => {
    expect(getForestStage(9999).level).toBe(5);
  });

  it("育つほど動物が増える", () => {
    for (const season of ["春", "夏", "秋", "冬"] as const) {
      expect(stageAnimals(0, season)).toEqual([]);
      expect(stageAnimals(5, season).length).toBeGreaterThan(stageAnimals(4, season).length);
    }
  });
});

describe("pointsToNextStage", () => {
  it("次の段階までの残りを返す", () => {
    expect(pointsToNextStage(0)).toBe(30);
    expect(pointsToNextStage(45)).toBe(25);
  });

  it("最大段階なら null", () => {
    expect(pointsToNextStage(250)).toBeNull();
  });
});

describe("季節と植物", () => {
  it("遊んだ回数で 春→夏→秋→冬→春 と変わる", () => {
    const jst = (iso: string) => seasonFor(new Date(iso));
    expect(jst("2026-04-10T12:00:00+09:00")).toBe("春");
    expect(jst("2026-07-10T12:00:00+09:00")).toBe("夏");
    expect(jst("2026-10-10T12:00:00+09:00")).toBe("秋");
    expect(jst("2026-12-24T12:00:00+09:00")).toBe("冬");
    expect(jst("2027-02-28T12:00:00+09:00")).toBe("冬");
    // 日本時間で3月1日になったら春（UTC ではまだ2月）
    expect(jst("2027-03-01T00:30:00+09:00")).toBe("春");
  });

  it("10pt ごとに1本ふえ、最大本数で止まる", () => {
    expect(plantCount(0)).toBe(0);
    expect(plantCount(35)).toBe(3);
    expect(plantCount(9999)).toBe(MAX_PLANTS);
    expect(forestPlants(35, "春")).toHaveLength(3);
  });

  it("植えたばかりの2本は芽で、それより前は木や花", () => {
    const plants = forestPlants(50, "秋");
    expect(plants.slice(-2)).toEqual(["🌱", "🌱"]);
    expect(plants[0]).not.toBe("🌱");
  });
});

describe("コンボ", () => {
  it("2問れんぞくから +5、4問以上は +15 で止まる", () => {
    expect([0, 1, 2, 3, 4, 10].map(comboBonus)).toEqual([0, 0, 5, 10, 15, 15]);
  });
});

describe("ひみつの動物", () => {
  it("5れんぞくでキツネ、全問正解でクマ（復習ではカエル）", () => {
    expect(secretVisitors({ kind: "play", total: 10, correct: 6, maxCombo: 4 })).toEqual([]);
    expect(secretVisitors({ kind: "play", total: 10, correct: 7, maxCombo: 5 })).toEqual(["🦊"]);
    expect(secretVisitors({ kind: "play", total: 10, correct: 10, maxCombo: 10 })).toEqual(["🦊", "🐻"]);
    expect(secretVisitors({ kind: "review", total: 6, correct: 6, maxCombo: 6 })).toEqual(["🦊", "🐸"]);
    expect(secretVisitors({ kind: "play", total: 0, correct: 0, maxCombo: 0 })).toEqual([]);
  });

  it("動物の絵文字は1ぴきずつ分かれている（🐿️ が2つに割れない）", () => {
    expect(stageAnimals(5, "春")).toHaveLength(7);
  });
});

describe("森の絵の配置", () => {
  it("植える場所は最大本数ぶんあり、画面の中におさまる", () => {
    expect(PLANT_SLOTS).toHaveLength(MAX_PLANTS);
    for (const s of PLANT_SLOTS) {
      expect(s.x).toBeGreaterThanOrEqual(2);
      expect(s.x).toBeLessThanOrEqual(98);
      expect(s.depth).toBeGreaterThan(0);
      expect(s.depth).toBeLessThanOrEqual(1);
    }
  });

  it("早く植えた木ほど大きく、最後は最大の大きさで止まる", () => {
    expect(plantGrowth(9, 10)).toBeLessThan(plantGrowth(0, 10));
    expect(plantGrowth(0, 30)).toBe(1);
    expect(plantGrowth(0, 1)).toBeGreaterThan(0);
  });
});

describe("speedBonus", () => {
  it("5秒より早いと +10、10秒より早いと +5、それより遅いと 0", () => {
    expect(speedBonus(0)).toBe(10);
    expect(speedBonus(4999)).toBe(10);
    expect(speedBonus(5000)).toBe(5);
    expect(speedBonus(9999)).toBe(5);
    expect(speedBonus(10000)).toBe(0);
    expect(speedBonus(60000)).toBe(0);
  });
});

describe("stageAnimals", () => {
  it("冬の森には虫がいない", () => {
    const bugs = ["🐛", "🦋", "🐝", "🐞", "🪲", "🦗", "トンボ"];
    for (let level = 0; level <= 5; level++) {
      expect(stageAnimals(level, "冬").some((a) => bugs.includes(a))).toBe(false);
    }
  });
});
