import { FOREST_STAGES, forestPlants, getForestStage, pointsToNextStage, type Season } from '../game.ts'

type Props = {
  points: number
  season: Season
  visitors?: string[] // ひみつの動物（その回だけ遊びに来る）
}

const SEASON_CLASS: Record<Season, string> = { 春: 'spring', 夏: 'summer', 秋: 'autumn', 冬: 'winter' }
const SEASON_ICON: Record<Season, string> = { 春: '🌸', 夏: '☀️', 秋: '🍂', 冬: '⛄' }

// 森の絵：正解するたびに植物が1本ずつ増え、段階が上がると動物がやってくる。
// 植物は key を位置にしているので、新しく増えた1本だけがふわっと出てくる（index.css の .plant）。
export function Forest({ points, season, visitors = [] }: Props) {
  const stage = getForestStage(points)
  const next = pointsToNextStage(points)
  const plants = forestPlants(points, season)
  const animals = [...stage.animals, ...visitors]
  // 次の段階までの進みぐあい（0〜100%）
  const nextStage = FOREST_STAGES[stage.level + 1]
  const progress = nextStage ? ((points - stage.minPoints) / (nextStage.minPoints - stage.minPoints)) * 100 : 100
  return (
    <div className={`forest forest-${SEASON_CLASS[season]}`}>
      <div className="forest-sky" aria-hidden="true">
        <span className="sun">{SEASON_ICON[season]}</span>
      </div>
      <div className="forest-field" aria-label={`森の絵：植物${plants.length}本、動物${animals.length}ひき`}>
        {plants.length === 0 && <span className="forest-empty">ここに森が育つよ</span>}
        {plants.map((p, i) => (
          <span key={i} className="plant" aria-hidden="true">
            {p}
          </span>
        ))}
        {animals.map((a, i) => (
          <span
            key={`a${i}`}
            className={`animal ${i >= stage.animals.length ? 'animal-secret' : ''}`}
            style={{ animationDelay: `${i * 0.4}s` }}
            aria-hidden="true"
          >
            {a}
          </span>
        ))}
      </div>
      <div className="forest-info">
        <p className="forest-name">
          {stage.name}
          <span className="season">
            {season} ・ レベル {stage.level + 1}/{FOREST_STAGES.length}
          </span>
        </p>
        <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <div className="meter-fill" style={{ width: `${Math.min(100, progress)}%` }} />
        </div>
        <p className="forest-points">
          <strong>{points}pt</strong>
          {next !== null ? `　次のレベルまであと ${next}pt` : '　さいこうレベル！'}
        </p>
      </div>
    </div>
  )
}
