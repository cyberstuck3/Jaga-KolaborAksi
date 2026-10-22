import coin from '../assets/figma/coin.png'
import { formatPoin } from '../lib/format'
import { at, DROP } from './layout'

export type ChipState = 'default' | 'selected' | 'disabled'

/**
 * Chip nominal cepat 50/100/500 (FR-11, FR-12), 93×22 radius 11 navy seperti Figma.
 * `disabled` bila melebihi saldo atau sisa target (FR-41, E3); `title` menjelaskan alasannya.
 * `selected` belum ada di desain: diberi garis kuning koin.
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
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'disabled'}
      aria-pressed={state === 'selected'}
      title={title}
      style={{
        position: 'relative',
        width: 93,
        height: 22,
        borderRadius: 11,
        boxShadow: state === 'selected' ? `${DROP}, 0 0 0 2px #FDC84A` : DROP,
        opacity: state === 'disabled' ? 0.4 : 1,
      }}
      className="bg-accent-navy text-white"
    >
      <img src={coin} alt="" style={at(7, 2, 16, 16, { filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.25))' })} />
      <span style={at(26, 3, 67, 15, { fontSize: 12, lineHeight: '15px' })} className="text-center font-bold">
        {formatPoin(value)} Poin
      </span>
    </button>
  )
}
