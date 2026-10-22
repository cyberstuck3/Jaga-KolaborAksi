import type { ReactNode } from 'react'

/** Checkbox kustom untuk persetujuan S&K dan klausul timeout 50:50 (FR-20, FR-30). */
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
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-white">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center border-2 border-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent-coin">
        {checked && (
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
            <path d="M3 8.5 6.5 12 13 4.5" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span>{label}</span>
    </label>
  )
}
