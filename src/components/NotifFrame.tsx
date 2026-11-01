import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Artboard } from './Artboard'
import { at } from './layout'

const W = 393
const H = 852

/** Judul 2 baris; baris panjang diperkecil agar tetap satu baris ("CONGRATULATION" = 25 px). */
const titleSize = (lines: string[]) => Math.min(25, ...lines.map((l) => 330 / (l.length * 0.76)))

export interface NotifAction {
  /** Area ketuk (x, y, lebar, tinggi) di atas tombol yang sudah tergambar di latar. */
  area: [number, number, number, number]
  label: string
  /** Tampilkan label di atas tombol bila teksnya dinamis (teks asli dihapus dari latar). */
  render?: boolean
  to?: string
  onClick?: () => void
}

/**
 * Kerangka layar notifikasi dari frame Figma bcc: render desain sebagai latar (teks dinamis
 * sudah dihapus), lalu judul, isi, dan tombol ditimpa dengan data asli. `variant` mengikuti dua
 * pola desain: `card` (CONGRATULATION, judul gelap) dan `hero` (GREEN HEROES / GREAT JOB, putih).
 */
export function NotifFrame({
  bg,
  pageBackground,
  variant,
  title,
  bodyY,
  body,
  actions,
  closeTo,
  onShare,
  children,
}: {
  bg: string
  pageBackground: string
  variant: 'card' | 'hero'
  title: [string, string]
  bodyY: number
  body: ReactNode
  actions: NotifAction[]
  closeTo: string
  onShare?: () => void
  children?: ReactNode
}) {
  const hero = variant === 'hero'
  const size = titleSize(title)
  return (
    <Artboard width={W} height={H} pageBackground={pageBackground}>
      <img src={bg} alt="" style={at(0, 0, W, H)} />
      <h1
        style={at(0, hero ? 74 : 82, W, hero ? 54 : 50, { fontSize: size, lineHeight: hero ? '27px' : '25px' })}
        className={`whitespace-nowrap text-center ${hero ? 'font-extrabold text-white' : 'font-bold text-donasi-ink'}`}
      >
        {title[0]}
        <br />
        {title[1]}
      </h1>
      <p
        style={at(hero ? 45 : 50, bodyY, hero ? 303 : 293, undefined, { fontSize: 11.5, lineHeight: '15px' })}
        className={`text-center ${hero ? 'text-white' : 'font-medium text-donasi-ink'}`}
      >
        {body}
      </p>
      {children}

      {actions.map((a) => {
        const style = at(...a.area)
        const label = a.render ? (
          <span style={{ fontSize: 10.5, lineHeight: `${a.area[3]}px` }} className="block truncate px-3 text-center font-bold text-white">
            {a.label}
          </span>
        ) : null
        return a.to ? (
          <Link key={a.label} to={a.to} aria-label={a.label} style={style} className="rounded-full">
            {label}
          </Link>
        ) : (
          <button key={a.label} type="button" aria-label={a.label} onClick={a.onClick} style={style} className="rounded-full">
            {label}
          </button>
        )
      })}

      {onShare && <button type="button" aria-label="Bagikan" onClick={onShare} style={at(312, 14, 36, 34)} />}
      <Link to={closeTo} replace aria-label="Tutup" style={at(346, 14, 36, 34)} />
    </Artboard>
  )
}
