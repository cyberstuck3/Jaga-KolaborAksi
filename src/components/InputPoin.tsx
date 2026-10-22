import { formatPoin } from '../lib/format'

/**
 * Input nominal custom (FR-11, FR-12). Hanya menerima digit; ditampilkan
 * dengan titik ribuan PUEBI. `value` null berarti kosong.
 */
export function InputPoin({
  value,
  onChange,
  invalid = false,
}: {
  value: number | null
  onChange: (v: number | null) => void
  invalid?: boolean
}) {
  return (
    <input
      inputMode="numeric"
      placeholder="Nominal poin"
      aria-label="Nominal poin"
      aria-invalid={invalid}
      value={value === null ? '' : formatPoin(value)}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 9)
        onChange(digits ? Number(digits) : null)
      }}
      className={`h-12 w-full bg-white px-4 text-lg text-ink outline-none placeholder:text-ink-muted ${invalid ? 'ring-2 ring-accent-coin' : ''}`}
    />
  )
}
