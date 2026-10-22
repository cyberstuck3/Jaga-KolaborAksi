import podium from '../assets/figma/podium.svg'
import shine from '../assets/figma/star-shine.svg'
import star from '../assets/figma/star.svg'
import { at } from './layout'
import { Avatar } from './Avatar'
import { MetricPill, type MetricVariant, type Metrics } from './Metrics'

export interface PodiumEntry {
  rank: number
  name: string
  avatar?: string | null
  metrics: Metrics
}

// Koordinat dari Figma (Android Compact 1–3, "Group 5" + elemen di atasnya).
const SLOT = {
  1: { avatar: [171, 150, 71], star: [190.4, 205.6, 33.3, 31.9], shine: [208.3, 214.9, 10.2], col: 207 },
  2: { avatar: [73, 182, 62], star: [88.3, 234.6, 33.3, 31.9], shine: [105.8, 243.9, 10.2], col: 104.5 },
  3: { avatar: [281, 189, 52], star: [294.2, 228.6, 29.7, 28.5], shine: [309.8, 235.9, 11.2], col: 307.5 },
} as const

const LAYOUT = {
  /** Android Compact 3 (Jejak Aksi Timku). */
  tim: { nameY: { 1: 320, 2: 329, 3: 330 } },
  /** Android Compact 1 & 2. */
  publik: { nameY: { 1: 320, 2: 332, 3: 333 } },
}

const PILL_POS = {
  'pohon-poin': { 1: [159, 338], 2: [58, 350], 3: [264, 350] },
  'poin-only': { 1: [164, 338], 2: [61, 351], 3: [270, 351] },
} as const

/**
 * Podium 3 teratas leaderboard (FR-70: poin DESC, seri → yang lebih dulu mencapai).
 * Blok podium, cincin, dan angka 1–3 adalah SVG asli dari Figma; avatar, nama,
 * dan skor ditumpuk di atasnya pada koordinat yang sama dengan desain.
 */
export function Podium({
  topThree,
  variant,
  layout,
}: {
  topThree: PodiumEntry[]
  variant: MetricVariant
  layout: 'tim' | 'publik'
}) {
  return (
    <>
      <img src={podium} alt="" style={at(49, 146, 314, 265)} />
      {topThree.slice(0, 3).map((e) => {
        const rank = e.rank as 1 | 2 | 3
        const s = SLOT[rank]
        const [px, py] = PILL_POS[variant][rank]
        return (
          <div key={rank}>
            <Avatar src={e.avatar} size={s.avatar[2]} style={at(s.avatar[0], s.avatar[1])} />
            <img src={star} alt="" style={at(s.star[0], s.star[1], s.star[2], s.star[3])} />
            <img src={shine} alt="" style={at(s.shine[0], s.shine[1], s.shine[2], 4.4)} />
            <p
              style={at(s.col - 50, LAYOUT[layout].nameY[rank], 100, 18, { fontSize: 12, lineHeight: '18px' })}
              className="truncate text-center font-bold text-white"
            >
              {e.name}
            </p>
            <div style={at(px, py)}>
              <MetricPill metrics={e.metrics} variant={variant} size="podium" />
            </div>
          </div>
        )
      })}
    </>
  )
}
