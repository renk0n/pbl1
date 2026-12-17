import { FOREST_STAGES, forestPlants, getForestStage, pointsToNextStage, type Season } from '../game.ts'

type Props = { points: number; season: Season }

const SEASON_CLASS: Record<Season, string> = { 春: 'spring', 夏: 'summer', 秋: 'autumn', 冬: 'winter' }

// 森の絵：正解するたびに植物が1本ずつ増え、段階が上がると動物がやってくる。
// 植物は key を位置にしているので、新しく増えた1本だけがふわっと出てくる（index.css の .plant）。
export function Forest({ points, season }: Props) {
  const stage = getForestStage(points)
  const next = pointsToNextStage(points)
  const plants = forestPlants(points, season)
  const animals = [...stage.animals] // 絵文字を1つずつに分ける
  return (
    <div className={`forest forest-${SEASON_CLASS[season]}`}>
      <div className="forest-field" aria-label={`森の絵：植物${plants.length}本`}>
        {plants.length === 0 && <span className="forest-empty">ここに森が育つよ</span>}
        {plants.map((p, i) => (
          <span key={i} className="plant" aria-hidden="true">
            {p}
          </span>
        ))}
        {animals.map((a, i) => (
          <span key={`a${i}`} className="animal" style={{ animationDelay: `${i * 0.4}s` }} aria-hidden="true">
            {a}
          </span>
        ))}
      </div>
      <div className="forest-info">
        <p className="forest-name">
          {stage.name}（段階 {stage.level + 1}/{FOREST_STAGES.length}）<span className="season">{season}</span>
        </p>
        <p className="forest-desc">{stage.description}</p>
        <p className="forest-points">
          環境ポイント：{points}pt{next !== null ? `／次の段階まであと ${next}pt` : '／最終段階！'}
        </p>
      </div>
    </div>
  )
}
