import { useSyncExternalStore, type ReactNode } from 'react'

/** Lebar maksimum kolom mobile; di desktop artboard berhenti membesar di sini. */
const MAX_WIDTH = 430

const subscribe = (cb: () => void) => {
  window.addEventListener('resize', cb)
  return () => window.removeEventListener('resize', cb)
}
const viewportWidth = () => Math.min(window.innerWidth, MAX_WIDTH)

/**
 * Kanvas seukuran frame Figma (mis. 412×848). Semua anak diposisikan dengan
 * koordinat Figma apa adanya, lalu seluruh kanvas diskalakan ke lebar layar
 * lewat CSS `zoom`, sehingga tampilan sama persis dengan desain di HP mana pun.
 */
export function Artboard({
  width,
  height,
  pageBackground,
  children,
}: {
  width: number
  height: number
  /** Warna di luar artboard (bagian bawah layar tinggi / sisi desktop). */
  pageBackground: string
  children: ReactNode
}) {
  const vw = useSyncExternalStore(subscribe, viewportWidth)
  return (
    <div className="flex min-h-dvh justify-center" style={{ background: pageBackground }}>
      <div className="artboard relative shrink-0 overflow-hidden font-sans" style={{ width, height, zoom: vw / width }}>
        {children}
      </div>
    </div>
  )
}
