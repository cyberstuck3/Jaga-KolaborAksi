import { formatPoin } from '../lib/format'

/**
 * Input nominal custom (FR-11, FR-12), kotak putih 328×39 dengan placeholder
 * "Nominal poin" 17 px #C2B8B8 seperti Figma. Hanya digit; tampil dengan titik ribuan.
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
      style={{ width: 328, height: 39, paddingLeft: 12, fontSize: 17, boxShadow: invalid ? 'inset 0 0 0 2px #FDC84A' : undefined }}
      className="block bg-white text-black outline-none placeholder:text-ink-placeholder"
    />
  )
}
