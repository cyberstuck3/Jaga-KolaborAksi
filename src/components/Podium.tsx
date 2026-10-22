import { Avatar } from './Avatar'
import { StarIcon } from './icons'
import { MetricPill, type MetricVariant, type Metrics } from './Metrics'

export interface PodiumEntry {
  rank: number
  name: string
  avatar?: string | null
  metrics: Metrics
}

const LAYOUT = {
  1: { order: 'order-2', avatar: 'size-[104px] text-5xl', block: 'h-[200px] -mt-12', top: 'pt-16', num: 'text-[88px]' },
  2: { order: 'order-1', avatar: 'size-[84px] text-4xl', block: 'h-[176px] -mt-9', top: 'pt-14', num: 'text-[72px]' },
  3: { order: 'order-3', avatar: 'size-[72px] text-3xl', block: 'h-[176px] -mt-8', top: 'pt-14', num: 'text-[64px]' },
} as const

/**
 * Podium 3 teratas leaderboard (FR-70: urut poin DESC, seri → yang lebih dulu mencapai).
 * Mode metrik: `poin-only` (koin) atau `pohon-poin` (pohon | jabat tangan).
 */
export function Podium({ topThree, variant }: { topThree: PodiumEntry[]; variant: MetricVariant }) {
  return (
    <div className="flex items-end justify-center px-2">
      {topThree.slice(0, 3).map((e) => {
        const l = LAYOUT[e.rank as 1 | 2 | 3]
        return (
          <div key={e.rank} className={`flex w-1/3 flex-col items-center ${l.order} ${e.rank === 1 ? 'z-10 -mx-1' : ''}`}>
            <div className="relative z-10">
              <div className="rounded-full bg-accent-ring p-1 shadow-lg">
                <div className="rounded-full bg-white p-0.5">
                  <Avatar src={e.avatar} className={l.avatar} />
                </div>
              </div>
              <StarIcon className="absolute -bottom-3 left-1/2 size-9 -translate-x-1/2" />
            </div>
            <div
              className={`flex w-full flex-col items-center bg-gradient-to-b from-brand-podiumDark via-brand-podium to-brand-podium/0 ${l.block} ${l.top}`}
              style={{ clipPath: 'polygon(0 10%, 50% 0, 100% 10%, 100% 100%, 0 100%)' }}
            >
              <span className={`font-extrabold leading-none text-white ${l.num}`}>{e.rank}</span>
              <span className="mt-1 max-w-full truncate px-1 text-sm font-bold text-white">{e.name}</span>
              <div className="mt-1">
                <MetricPill metrics={e.metrics} variant={variant} size="sm" />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
