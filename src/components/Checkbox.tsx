import type { ReactNode } from 'react'

/**
 * Checkbox persetujuan (FR-20, FR-30) seperti Figma "Group 65": kotak 24×23 garis
 * putih 2 px, label 12 px rata kanan-kiri selebar 289 px.
 */
export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: ReactNode
}) {
  return (
    <label style={{ width: 320 }} className="flex cursor-pointer items-start gap-[7px] text-white">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        style={{ width: 24, height: 23, marginTop: 1 }}
        className="grid shrink-0 place-items-center border-2 border-white peer-focus-visible:outline-2 peer-focus-visible:outline-accent-coin"
      >
        {checked && (
          <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden>
            <path d="M3 8.5 6.5 12 13 4.5" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span style={{ width: 289, fontSize: 12, lineHeight: '12px' }} className="text-justify">
        {label}
      </span>
    </label>
  )
}
