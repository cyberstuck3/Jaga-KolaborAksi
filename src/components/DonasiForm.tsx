import type { ReactNode } from 'react'
import coin from '../assets/figma/coin.png'
import pattern from '../assets/figma/pattern.webp'
import { formatPoin } from '../lib/format'
import { at } from './layout'

// Komponen form "Donasi Mandiri" & "Donasi Tim" (frame bcc [INDIVIDU]/[TIM] DONASI ...).

const RED = 'linear-gradient(180deg, #FB0325 0%, #FB0325 55%, #C6021D 100%)'
const GREY = 'linear-gradient(180deg, #D7D7D7 0%, #D7D7D7 55%, #AAAAAA 100%)'
const BEVEL = 'inset 0 -3px 4px rgba(0,0,0,0.12), 0 2px 3px rgba(0,0,0,0.2)'

export type PilihanState = 'selected' | 'idle' | 'disabled'

/** Latar putih area form dengan pola "+ ×" samar. */
export function FormBackground({ y }: { y: number }) {
  return (
    <>
      <div style={at(0, y, 393, 852 - y)} className="bg-white" />
      <img src={pattern} alt="" style={at(-16, y - 40, 425, 602, { opacity: 0.06, filter: 'invert(1)' })} className="pointer-events-none" />
      <img src={pattern} alt="" style={at(-16, y + 520, 425, 602, { opacity: 0.06, filter: 'invert(1)' })} className="pointer-events-none" />
    </>
  )
}

/** Label bagian, mis. "PROGRAM DONASI" (11 px semibold); `y` = puncak huruf kapital. */
export function SectionLabel({ x = 45, y, children }: { x?: number; y: number; children: ReactNode }) {
  return (
    <p style={at(x, y - 4, 300, 15, { fontSize: 11, lineHeight: '15px' })} className="font-semibold text-donasi-ink">
      {children}
    </p>
  )
}

/** Catatan merah miring di bawah pilihan yang tidak tersedia. */
export function Note({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) {
  return (
    <p style={at(x, y, w, 11, { fontSize: 7.5, lineHeight: '11px' })} className="text-center italic text-donasi-note">
      {children}
    </p>
  )
}

/** Tombol program 152×36 (merah = terpilih, abu = tidak terpilih / tidak tersedia). */
export function ProgramButton({
  x,
  y,
  label,
  state,
  onClick,
}: {
  x: number
  y: number
  label: string
  state: PilihanState
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'disabled'}
      aria-pressed={state === 'selected'}
      style={at(x, y, 152, 36, { borderRadius: 6, background: state === 'selected' ? RED : GREY, boxShadow: BEVEL, fontSize: 9.5 })}
      className="font-bold uppercase text-white transition active:scale-[0.98]"
    >
      {label}
    </button>
  )
}

/** Kartu paket donasi: ikon putih, label, dan pill nominal poin. */
export function PaketCard({
  x,
  y,
  w,
  h,
  icon,
  label,
  poin,
  state,
  onClick,
}: {
  x: number
  y: number
  w: number
  h: number
  icon: { src: string; x: number; y: number; w: number; h: number }
  label: string
  poin: number
  state: PilihanState
  onClick?: () => void
}) {
  const on = state === 'selected'
  const pillW = w > 200 ? 178 : 86
  const pillX = w - pillW - (w > 200 ? 17 : 8)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'disabled'}
      aria-pressed={on}
      aria-label={`${label}, ${formatPoin(poin)} poin`}
      style={at(x, y, w, h, { borderRadius: 7, background: on ? RED : GREY, boxShadow: BEVEL })}
      className="transition active:scale-[0.99]"
    >
      <img src={icon.src} alt="" style={at(icon.x, icon.y, icon.w, icon.h)} />
      <span style={at(pillX, 6, pillW, 14, { fontSize: 9.5, lineHeight: '14px' })} className="text-center font-bold uppercase text-white">
        {label}
      </span>
      <span style={at(pillX, 28, pillW, 23, { borderRadius: 8 })} className="bg-[#F9F9F9]">
        <img src={coin} alt="" style={at(pillW > 100 ? 61 : 8, 3.5, 16, 16, { opacity: on ? 1 : 0.35 })} />
        <span
          style={at(pillW > 100 ? 70 : 26, 0, 56, 23, { fontSize: 10.5, lineHeight: '23px' })}
          className={`text-center ${on ? 'text-black' : 'text-[#D7D7D7]'}`}
        >
          {formatPoin(poin)}
        </span>
      </span>
    </button>
  )
}

/** Stepper "⊖ 2 ⊕" jumlah paket. */
export function Stepper({ x, y, value, min, max, onChange }: { x: number; y: number; value: number; min: number; max: number; onChange: (v: number) => void }) {
  const btn = (d: number, label: string, path: string) => (
    <button type="button" aria-label={label} disabled={value + d < min || value + d > max} onClick={() => onChange(value + d)} className="grid size-[15px] place-items-center disabled:opacity-30">
      <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden>
        <circle cx="8" cy="8" r="6.8" fill="none" stroke="#434343" strokeWidth="1.5" />
        <path d={path} stroke="#434343" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  )
  return (
    <div style={at(x, y, 58, 15)} className="flex items-center justify-between">
      {btn(-1, 'Kurangi paket', 'M5 8h6')}
      <span style={{ fontSize: 12, lineHeight: '15px' }} className="font-semibold text-donasi-ink" aria-live="polite">
        {value}
      </span>
      {btn(1, 'Tambah paket', 'M5 8h6M8 5v6')}
    </div>
  )
}

/** Checkbox persetujuan abu-abu (kotak 22 px, label 10,5 px rata kanan-kiri). */
export function GreyCheckbox({
  x,
  y,
  checked,
  onChange,
  label,
  size = 10.5,
}: {
  x: number
  y: number
  checked: boolean
  onChange: (v: boolean) => void
  label: ReactNode
  size?: number
}) {
  return (
    <label style={at(x, y, 310)} className="flex cursor-pointer items-start gap-2 text-donasi-muted">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="grid size-[22px] shrink-0 place-items-center border-[1.5px] border-donasi-muted peer-focus-visible:outline-2 peer-focus-visible:outline-donasi-red">
        {checked && (
          <svg viewBox="0 0 16 16" width={15} height={15} aria-hidden>
            <path d="M3 8.5 6.5 12 13 4.5" stroke="#EC0225" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span style={{ fontSize: size, lineHeight: `${size + 1.5}px`, letterSpacing: 0.3 }} className="flex-1 text-justify">
        {label}
      </span>
    </label>
  )
}

/** Baris info/galat di bawah form (merah bila galat). */
export function FormInfo({ y, error, children }: { y: number; error?: boolean; children: ReactNode }) {
  return (
    <p style={at(38, y, 317, 12, { fontSize: 8.5, lineHeight: '12px' })} className={`truncate text-center ${error ? 'text-donasi-note' : 'text-donasi-muted'}`} aria-live="polite">
      {children}
    </p>
  )
}

/** "MyTelkomsel" abu-abu di dasar frame form. */
export function GreyFooter() {
  return (
    <p style={at(0, 821, 393, 12, { fontSize: 8, lineHeight: '12px' })} className="text-center text-donasi-muted">
      MyTelkomsel
    </p>
  )
}
