import { formatPoin } from '../lib/format'
import { CoinIcon } from './icons'

export type ChipState = 'default' | 'selected' | 'disabled'

/**
 * Chip nominal cepat 50/100/500 (FR-11, FR-12). `disabled` bila melebihi saldo
 * atau sisa target (FR-41, E3); `title` menjelaskan alasannya.
 */
export function ChipNominal({
  value,
  state,
  onClick,
  title,
}: {
  value: number
  state: ChipState
  onClick: () => void
  title?: string
}) {
  const styles = {
    default: 'bg-accent-navy text-white',
    selected: 'bg-white text-accent-navy ring-2 ring-accent-coin',
    disabled: 'bg-accent-navy/40 text-white/50',
  }[state]
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'disabled'}
      aria-pressed={state === 'selected'}
      title={title}
      className={`flex h-9 flex-1 items-center gap-1 whitespace-nowrap rounded-full pl-1 pr-2.5 text-[13px] font-bold shadow-md transition ${styles}`}
    >
      <CoinIcon className={`size-6 shrink-0 ${state === 'disabled' ? 'opacity-50' : ''}`} />
      <span className="flex-1 text-center">{formatPoin(value)} Poin</span>
    </button>
  )
}
