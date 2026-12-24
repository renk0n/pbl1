import { CreatureArt, hasCreatureArt } from './CreatureArt.tsx'
import { PlantArt } from './TreeArt.tsx'

// 図鑑やごほうびに出す絵：森で描いている絵と同じものを使う
export function ZukanArt({ emoji }: { emoji: string }) {
  return <span className="zukan-art">{hasCreatureArt(emoji) ? <CreatureArt emoji={emoji} /> : <PlantArt emoji={emoji} season="春" />}</span>
}
