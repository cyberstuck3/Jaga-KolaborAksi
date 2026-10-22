import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import shotBeranda from '../assets/demo/beranda.webp'
import shotGabung from '../assets/demo/gabung-tim.webp'
import shotLeaderboard from '../assets/demo/leaderboard.webp'
import shotRekap from '../assets/demo/rekap.webp'
import sprout from '../assets/figma/sprout.webp'
import { useDemoTargets, useSession } from '../store'

const REPO_URL = 'https://github.com/cyberstuck3/Jaga-KolaborAksi'
/** PRD belum ada di repo; set VITE_PRD_URL ke tautan PDF yang bisa dibuka juri. */
const PRD_URL = import.meta.env.VITE_PRD_URL || `${REPO_URL}/blob/main/docs/PRD.pdf`
const BUILD_DATE = import.meta.env.VITE_BUILD_DATE as string | undefined

/**
 * Menu Demo (landing `/`): navigasi prototipe untuk juri, BUKAN bagian produk final.
 * Tujuan kartu Gabung Tim & Rekap dipilih dari data Supabase sesuai akun demo aktif.
 */
export default function DemoMenuScreen() {
  const userId = useSession((s) => s.userId)
  const { targets, load } = useDemoTargets()

  useEffect(() => {
    void load(userId)
  }, [load, userId])

  const invite = targets?.invite
  const cards = [
    { to: '/beranda', title: 'Beranda MyTelkomsel', subtitle: 'Entry point ke Jaga Bumi dari banner', image: shotBeranda },
    {
      to: '/gabung-tim',
      title: 'Gabung Tim via Tautan',
      subtitle: invite ? `Preview tim ${invite.teamName} dari undangan ${invite.inviter}` : 'Preview tim dari tautan undangan',
      image: shotGabung,
    },
    { to: '/rekap', title: 'Rekap Aksiku', subtitle: 'Rangkuman dampak setelah target tim tercapai', image: shotRekap },
    { to: '/leaderboard', title: 'Leaderboard', subtitle: '3 tab: Tim Saya, Individu, Kelompok', image: shotLeaderboard },
  ]

  return (
    <div className="min-h-dvh bg-[#FFF5F6] font-sans text-[#2B1A1D]">
      <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
        <header className="flex items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-bright to-brand-primary shadow-md">
            <img src={sprout} alt="" className="w-9" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight">Jaga KolaborAksi</h1>
            <p className="text-sm text-[#7A5A5F]">Prototype BCC TSF 2026</p>
          </div>
        </header>

        <p className="mt-4 rounded-xl border border-[#F3D98B] bg-[#FFF6D6] px-3 py-2 text-xs leading-relaxed text-[#6B4E00]">
          Prototype dalam pengembangan. 7 layar siap, sisanya menyusul minggu ini.
        </p>

        <nav className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="group relative block h-44 overflow-hidden rounded-2xl bg-brand-primary shadow-[0_6px_20px_rgba(175,18,39,0.18)] transition active:scale-[0.98]"
            >
              <img src={c.image} alt="" className="absolute inset-0 size-full object-cover object-top opacity-60 transition group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h2 className="text-base font-bold">{c.title}</h2>
                <p className="mt-0.5 text-xs leading-snug text-white/85">{c.subtitle}</p>
              </div>
            </Link>
          ))}
        </nav>

        <footer className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7A5A5F]">
          <a href={PRD_URL} target="_blank" rel="noreferrer" className="font-semibold text-brand-primary underline-offset-2 hover:underline">
            PRD (PDF)
          </a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-semibold text-brand-primary underline-offset-2 hover:underline">
            Repo GitHub
          </a>
          {BUILD_DATE && <span>Build {new Date(BUILD_DATE).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
          <span>Akun demo: {userId}</span>
        </footer>
      </div>
    </div>
  )
}
