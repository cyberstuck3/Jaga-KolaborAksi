import { useNavigate } from 'react-router-dom'

/**
 * Tombol mengambang "Menu Demo" untuk keluar ke indeks prototipe (bukan bagian produk).
 * Berbeda dari panah kembali di dalam frame desain, yang untuk navigasi dalam-app.
 *
 * Diletakkan di pojok kanan atas, bukan kiri: di kiri atas tombol ini menutupi panah
 * kembali bawaan desain (x 19, y 25) sehingga panah itu tidak bisa diketuk.
 */
export function DemoMenuButton() {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      style={{ position: 'fixed', top: 16, right: 'max(16px, calc((100vw - 430px) / 2 + 16px))', zIndex: 50 }}
      className="flex items-center gap-1.5 rounded-full bg-white py-2 pl-3 pr-4 text-xs font-semibold text-brand-primary shadow-[0_4px_12px_rgba(0,0,0,0.25)] active:scale-95"
    >
      <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden>
        <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Menu Demo
    </button>
  )
}
