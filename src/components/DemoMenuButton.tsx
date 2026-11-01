import { useNavigate } from 'react-router-dom'

/**
 * Tab mengambang "Menu Demo" untuk keluar ke indeks prototipe (bukan bagian produk).
 *
 * Ditempel di tepi kiri tengah layar: pojok atas sudah dipakai desain (panah kembali di kiri,
 * tombol tutup/bagikan/lonceng di kanan) sehingga tombol di sana menutupi area ketuknya.
 */
export function DemoMenuButton() {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      style={{ position: 'fixed', top: '50%', left: 'max(0px, calc((100vw - 430px) / 2))', zIndex: 50, writingMode: 'vertical-rl' }}
      className="flex -translate-y-1/2 rotate-180 items-center gap-1 rounded-l-xl bg-white/95 px-1.5 py-3 text-[11px] font-semibold text-brand-primary shadow-[0_4px_12px_rgba(0,0,0,0.25)] active:scale-95"
    >
      Menu Demo
    </button>
  )
}
