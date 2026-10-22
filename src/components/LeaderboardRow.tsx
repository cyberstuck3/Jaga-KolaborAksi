import { at } from './layout'
import { MetricPill, type MetricVariant, type Metrics } from './Metrics'

/**
 * Baris peringkat 4–10 leaderboard (FR-70, FR-72), 332×40 seperti "Group 9–15" di Figma:
 * kotak peringkat merah 42×40, isi merah muda 320×40 radius 14, pill skor di kanan.
 * Diposisikan oleh induk pada (40, 414 + 57 × indeks).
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
    <div style={{ position: 'relative', width: 332, height: 40, filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.25))' }}>
      <div style={at(12, 0, 320, 40)} className={`rounded-[14px] bg-surface-row ${highlight ? 'outline-2 outline-accent-ring' : ''}`} />
      <div style={at(0, 0, 42, 40)} className="bg-brand-primary" />
      <span style={at(0, 1, 42, 38, { fontSize: 25, lineHeight: '37.5px' })} className="text-center font-bold text-white">
        {rank}
      </span>
      <span
        style={at(58, 11, variant === 'pohon-poin' ? 134 : 124, 18, { fontSize: 12, lineHeight: '18px' })}
        className="truncate font-bold text-white"
      >
        {name}
      </span>
      <div style={variant === 'pohon-poin' ? at(196, 2) : at(186, 7)}>
        <MetricPill metrics={metrics} variant={variant} size="row" />
      </div>
    </div>
  )
}
