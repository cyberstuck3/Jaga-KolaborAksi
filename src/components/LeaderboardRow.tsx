import { MetricPill, type MetricVariant, type Metrics } from './Metrics'

/**
 * Baris peringkat 4–10 leaderboard (FR-70, FR-72).
 * `highlight` menandai baris milik pengguna yang disematkan di bawah daftar.
 */
export function LeaderboardRow({
  rank,
  name,
  metrics,
  variant,
  highlight = false,
}: {
  rank: number
  name: string
  metrics: Metrics
  variant: MetricVariant
  highlight?: boolean
}) {
  return (
    <div className={`flex h-14 items-stretch overflow-hidden rounded-r-2xl bg-surface-row shadow-md ${highlight ? 'ring-2 ring-accent-ring' : ''}`}>
      <div className="grid w-12 shrink-0 place-items-center bg-brand-primary text-3xl font-extrabold text-white">{rank}</div>
      <div className="min-w-0 flex-1 truncate self-center px-2.5 text-sm font-bold text-white">{name}</div>
      <div className={`flex items-center ${variant === 'poin-only' ? 'w-[46%] pr-1' : 'pr-1'}`}>
        <div className="w-full">
          <MetricPill metrics={metrics} variant={variant} />
        </div>
      </div>
    </div>
  )
}
