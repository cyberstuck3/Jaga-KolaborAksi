import { formatJumlahPohon, formatPoin } from '../lib/format'
import { CoinIcon, HandshakeIcon, TreeIcon } from './icons'

export type MetricVariant = 'poin-only' | 'pohon-poin'

export interface Metrics {
  /** Total poin; kolom pohon dihitung dari poin (FR-15: 50.000 poin = 1 pohon). */
  poin: number
}

/**
 * Kolom skor leaderboard (FR-70): koin + poin, atau pohon | poin.
 * `size="sm"` untuk podium, `"md"` untuk baris 4–10.
 */
export function MetricPill({
  metrics,
  variant,
  size = 'md',
}: {
  metrics: Metrics
  variant: MetricVariant
  size?: 'sm' | 'md'
}) {
  const sm = size === 'sm'
  if (variant === 'poin-only') {
    return (
      <div className={`flex items-center rounded-full bg-brand-primary text-white ${sm ? 'h-6 gap-2 pl-0.5 pr-4' : 'h-9 gap-3 pl-5 pr-0'}`}>
        {sm && <CoinIcon className="size-5" />}
        <span className={`tabular-nums ${sm ? 'text-sm' : 'flex-1 text-right text-base font-bold'}`}>{formatPoin(metrics.poin)}</span>
        {!sm && <CoinIcon className="-mr-1 size-9" />}
      </div>
    )
  }
  return (
    <div className={`flex items-center rounded-full bg-brand-primary text-white ${sm ? 'gap-1 px-1.5 py-0.5' : 'gap-2 px-2.5 py-1.5'}`}>
      <TreeIcon className={sm ? 'size-3.5' : 'size-6'} color={sm ? '#FFFFFF' : undefined} />
      <Stat value={formatJumlahPohon(metrics.poin)} unit="Pohon" sm={sm} />
      <span className={`w-px self-stretch bg-white ${sm ? 'my-0.5' : 'my-1'}`} />
      <HandshakeIcon className={sm ? 'h-3 w-4' : 'h-5 w-7'} color={sm ? '#FFFFFF' : undefined} />
      <Stat value={formatPoin(metrics.poin)} unit="Poin" sm={sm} />
    </div>
  )
}

function Stat({ value, unit, sm }: { value: string; unit: string; sm: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className={`font-bold tabular-nums ${sm ? 'text-[10px]' : 'text-sm'}`}>{value}</span>
      <span className={sm ? 'text-[7px]' : 'text-[9px]'}>{unit}</span>
    </span>
  )
}
