import { BADGE_ICON, Icon } from './Icons.tsx'
import { ZukanArt } from './ZukanArt.tsx'
import { BADGES, ZUKAN, type Progress, type ZukanKind } from '../rewards.ts'

type Props = { progress: Progress; onBack: () => void }

const KINDS: ZukanKind[] = ['どうぶつ', 'しょくぶつ', 'ひみつ']

// いきもの図鑑とバッジ。見つけていないものは「？」で、見つけ方のヒントを出す。
export function ZukanScreen({ progress, onBack }: Props) {
  const foundCount = ZUKAN.filter((z) => progress.found.includes(z.emoji)).length
  return (
    <section className="card">
      <p className="eyebrow">
        📖 いきもの図鑑（{foundCount} / {ZUKAN.length}）
      </p>
      {KINDS.map((kind) => (
        <div key={kind}>
          <p className="why-label">{kind}</p>
          <div className="zukan-grid">
            {ZUKAN.filter((z) => z.kind === kind).map((z) => {
              const found = progress.found.includes(z.emoji)
              return (
                <div key={z.emoji} className={`zukan-cell ${found ? 'is-found' : ''}`}>
                  <span className="zukan-emoji">{found ? <ZukanArt emoji={z.emoji} /> : '？'}</span>
                  <span className="zukan-name">{found ? z.name : '？？？'}</span>
                  {!found && <span className="zukan-hint">{z.hint}</span>}
                </div>
              )
            })}
          </div>
        </div>
      ))}

      <p className="eyebrow">
        🏅 バッジ（{progress.badges.length} / {BADGES.length}）
      </p>
      <div className="badge-grid">
        {BADGES.map((b) => {
          const got = progress.badges.includes(b.id)
          return (
            <div key={b.id} className={`badge-cell ${got ? 'is-got' : ''}`}>
              <Icon name={got ? (BADGE_ICON[b.id] ?? 'star') : 'lock'} className="badge-icon" />
              <span className="badge-name">{b.name}</span>
              <span className="zukan-hint">{b.how}</span>
            </div>
          )
        })}
      </div>

      <p className="eyebrow">これまでの記録</p>
      <ul className="records">
        <li>遊んだ回数：{progress.playCount}回（復習 {progress.reviewCount}回）</li>
        <li>あつめたポイントの合計：{progress.totalPoints}pt</li>
        <li>1回のさいこう記録：{progress.bestPoints}pt</li>
        <li>さいだいれんぞく正解：{progress.bestCombo}問</li>
        <li>「今日からやること」ができた回数：{progress.habitDone}回</li>
      </ul>

      <button className="primary" onClick={onBack}>
        もどる
      </button>
    </section>
  )
}

