import { CREATURE_SIZE, Cloud, CreatureArt, Falling } from './CreatureArt.tsx'
import { PlantArt, TreeLine, plantKind } from './TreeArt.tsx'
import { FOREST_STAGES, PLANT_SLOTS, forestPlants, getForestStage, stageAnimals, plantGrowth, pointsToNextStage, type Season } from '../game.ts'

type Props = {
  points: number
  season: Season
  visitors?: string[] // ひみつの動物（その回だけ遊びに来る）
}

const SEASON_CLASS: Record<Season, string> = { 春: 'spring', 夏: 'summer', 秋: 'autumn', 冬: 'winter' }
// 空を飛ぶ動物（ほかは地面を歩く）
const FLYERS = ['🦋', '🐝', '🐦', '🦉', 'トンボ', '🦢']

// 草原の草（決まった位置に並べ、風でゆれる）
// y は草原の上からの位置（%）。手前（下）ほど草を大きくして、奥行きを出す
// （R2数列という、かたよりにくい決まった並べ方を使う）
const BLADES = Array.from({ length: 90 }, (_, i) => {
  const y = ((0.5 + i * 0.5698402909980532) % 1) * 85
  return {
    x: ((0.5 + i * 0.7548776662466927) % 1) * 100,
    y,
    h: 1.2 + (y / 85) * 2.6 + ((i * 7) % 3) * 0.3,
    delay: (i % 7) * 0.31,
  }
})

// 地面を歩く動物・空を飛ぶ動物の位置（%）
const GROUND_SPOTS = [22, 70, 40, 85, 10, 58]
const AIR_SPOTS: [number, number][] = [
  [30, 58],
  [65, 66],
  [48, 74],
  [80, 54],
]

// 森の絵：草原から始まり、正解するたびに木や花が1本ずつ生える。早く植えた木ほど大きく育ち、
// 段階が上がると動物がやってくる。木や草は風でゆれ、動物は歩いたり飛んだりする。
export function Forest({ points, season, visitors = [] }: Props) {
  const stage = getForestStage(points)
  const next = pointsToNextStage(points)
  const plants = forestPlants(points, season)
  const animals = [...stageAnimals(stage.level, season), ...visitors]
  const walkers = animals.filter((a) => !FLYERS.includes(a))
  const flyers = animals.filter((a) => FLYERS.includes(a))
  const nextStage = FOREST_STAGES[stage.level + 1]
  const progress = nextStage ? ((points - stage.minPoints) / (nextStage.minPoints - stage.minPoints)) * 100 : 100

  return (
    <div className="forest">
      <div
        className={`scene scene-${SEASON_CLASS[season]} lv-${stage.level}`}
        role="img"
        aria-label={`森の絵：${stage.name}。植物${plants.length}本、動物${animals.length}ひき`}
      >
        <div className="sky-sun" />
        <Cloud className="cloud cloud-1" />
        <Cloud className="cloud cloud-2" />
        <div className="hill hill-back" />
        <div className="hill hill-front" />
        <div className="meadow">
          {BLADES.map((b, i) => (
            <span
              key={i}
              className="blade"
              style={{ left: `${b.x}%`, top: `${b.y}%`, height: `${b.h.toFixed(2)}cqw`, animationDelay: `${b.delay}s` }}
            />
          ))}
        </div>

        <TreeLine level={stage.level} season={season} />

        {plants.map((p, i) => {
          const slot = PLANT_SLOTS[i] ?? { x: 50, depth: 0.5 }
          const kind = plantKind(p)
          // 木は大きく、しげみや芽は小さく。手前（depth が大きい）ほど大きい
          const width = kind === 'tree' ? 13 + slot.depth * 14 : kind === 'bush' ? 8 + slot.depth * 6 : 5 + slot.depth * 3
          const grow = plantGrowth(i, plants.length) * (0.85 + stage.level * 0.05)
          return (
            <span
              key={i}
              className={`tree tree-${kind}`}
              style={{
                left: `${slot.x}%`,
                bottom: `${3 + (1 - slot.depth) * 34}%`,
                width: `${width.toFixed(2)}cqw`,
                zIndex: Math.round(slot.depth * 100),
                transform: `translateX(-50%) scale(${grow.toFixed(2)})`,
              }}
            >
              <span className="tree-shadow" />
              <span className="sprout">
                <span className="sway" style={{ animationDelay: `${(i * 0.37) % 2}s`, animationDuration: `${2.6 + (i % 4) * 0.4}s` }}>
                  <PlantArt emoji={p} season={season} />
                </span>
              </span>
            </span>
          )
        })}

        {walkers.map((a, i) => (
          <span
            key={`w${a}${i}`}
            className={`walker ${visitors.includes(a) ? 'secret' : ''}`}
            style={{ left: `${GROUND_SPOTS[i % GROUND_SPOTS.length]}%`, width: `${CREATURE_SIZE[a] ?? 8}cqw`, animationDelay: `${i * 0.8}s` }}
          >
            <CreatureArt emoji={a} />
          </span>
        ))}
        {flyers.map((a, i) => {
          const [x, y] = AIR_SPOTS[i % AIR_SPOTS.length] ?? [50, 60]
          return (
            <span
              key={`f${a}${i}`}
              className={`flyer ${visitors.includes(a) ? 'secret' : ''}`}
              style={{ left: `${x}%`, bottom: `${y}%`, width: `${CREATURE_SIZE[a] ?? 7}cqw`, animationDelay: `${i * 0.6}s` }}
            >
              <CreatureArt emoji={a} />
            </span>
          )
        })}

        {season !== '夏' &&
          [12, 38, 63, 88].map((x, i) => (
            <span key={`p${i}`} className="falling" style={{ left: `${x}%`, animationDelay: `${i * 1.7}s` }}>
              <Falling season={season} />
            </span>
          ))}

        {plants.length === 0 && <span className="scene-empty">ここに森が育つよ</span>}
        <div className="scene-badge">
          <span className="scene-level">Lv.{stage.level + 1}</span>
          {stage.name}
          <span className="scene-season">{season}</span>
        </div>
      </div>

      <div className="forest-info">
        <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <div className="meter-fill" style={{ width: `${Math.min(100, progress)}%` }} />
        </div>
        <p className="forest-points">
          <strong>{points}pt</strong>
          {next !== null ? `　レベルアップまで あと${next}pt` : '　さいこうレベル！👑'}
        </p>
      </div>
    </div>
  )
}
