import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import shotBeranda from '../assets/demo/beranda.webp'
import shotMandiri from '../assets/demo/donasi-mandiri.webp'
import shotTim from '../assets/demo/donasi-tim.webp'
import shotDonasi from '../assets/demo/donasi.webp'
import shotGabung from '../assets/demo/gabung-tim.webp'
import shotLeaderboard from '../assets/demo/leaderboard.webp'
import shotNotif from '../assets/demo/notifikasi.webp'
import shotProgress from '../assets/demo/progress.webp'
import shotRekap from '../assets/demo/rekap.webp'
import sprout from '../assets/figma/sprout.webp'
import { usesSupabase } from '../api'
import { useDemoTargets, useSession } from '../store'
import { notifPath } from '../lib/notif'
import { LiveDemoIntro } from './LiveDemoScreen'
import { ScenarioChooser } from '../tour/ScenarioChooser'
import { useTour } from '../tour/store'

const REPO_URL = 'https://github.com/cyberstuck3/Jaga-KolaborAksi'
/** PRD belum ada di repo; set VITE_PRD_URL ke tautan PDF yang bisa dibuka juri. */
const PRD_URL = import.meta.env.VITE_PRD_URL || `${REPO_URL}/blob/main/docs/PRD.pdf`
const BUILD_DATE = import.meta.env.VITE_BUILD_DATE as string | undefined

/**
 * Menu Demo (landing `/`): navigasi prototipe untuk juri, BUKAN bagian produk final. Pintu utama
 * adalah Live Demo (4 skenario end-to-end berpemandu); di bawahnya layar bisa dibuka satu per satu.
 */
export default function DemoMenuScreen() {
  const navigate = useNavigate()
  const userId = useSession((s) => s.userId)
  const { targets, load } = useDemoTargets()
  const { active: touring, scenario, index: tourIndex, start: startTour, goTo } = useTour()

  useEffect(() => {
    void load(userId)
  }, [load, userId])

  const invite = targets?.invite
  const cards = [
    { to: '/beranda', title: 'Beranda MyTelkomsel', subtitle: 'Entry point ke Jaga Bumi dari banner', image: shotBeranda },
    { to: '/donasi', title: 'Home Poin Aksi & Donasi', subtitle: 'Saldo Poin Aksi, Donasi Mandiri atau Bersama Tim', image: shotDonasi },
    { to: '/donasi/mandiri', title: 'Donasi Mandiri', subtitle: 'Pilih program, paket, dan jumlah paket', image: shotMandiri },
    { to: '/donasi/tim', title: 'Donasi Tim', subtitle: 'Buat tim, pilih target, kontribusi pertama', image: shotTim },
    {
      to: '/gabung-tim',
      title: 'Gabung Tim via Tautan',
      subtitle: invite ? `Preview tim ${invite.teamName} dari undangan ${invite.inviter}` : 'Preview tim dari tautan undangan',
      image: shotGabung,
    },
    { to: '/leaderboard', title: 'Leaderboard', subtitle: '3 tab: Tim Saya, Individu, Kelompok', image: shotLeaderboard },
    { to: '/progress', title: 'Progress Report', subtitle: 'Progres misi tim & donasi individu', image: shotProgress },
    { to: '/rekap', title: 'Rekap Aksiku', subtitle: 'Rangkuman dampak setelah target tim tercapai', image: shotRekap },
  ]
  const pratinjau = usesSupabase() ? ' · pratinjau' : ''
  const notifs = [
    { to: notifPath('donasi', { poin: 10000 }), label: 'Telah donasi', note: 'Donasi individu Jaga Bumi' },
    { to: notifPath('target-individu', { pohon: 1 }), label: 'Target individu tercapai', note: 'Jaga Bumi' },
    { to: notifPath('target-tim', { mission: targets?.rekapMissionId ?? undefined }), label: 'Target tim tercapai', note: 'Jaga Bumi' },
    { to: notifPath('target-individu', { program: 'senyuman', poin: 2350 }), label: 'Target individu tercapai', note: `Sambungkan Senyuman${pratinjau}` },
    { to: notifPath('target-tim', { program: 'senyuman', poin: 2350, tim: invite?.teamName ?? 'CACACA' }), label: 'Target tim tercapai', note: `Sambungkan Senyuman${pratinjau}` },
    { to: notifPath('tim-terbentuk', { mission: invite?.missionId }), label: 'Tim terbentuk', note: 'Dengan tautan undangan' },
    { to: notifPath('gabung-tim', { mission: invite?.missionId }), label: 'Berhasil gabung tim', note: 'Sisi teman yang diundang' },
    { to: notifPath('tim-penuh', { tim: invite?.teamName ?? 'CACACA' }), label: 'Tim sudah penuh', note: 'Pengguna ke-11' },
    { to: '/beranda?kuota=non-rollover', label: 'Tukar sisa kuota', note: 'Non-rollover → Poin Aksi' },
    { to: '/beranda?kuota=rollover', label: 'Tukar sisa kuota', note: 'Rollover → Telkomsel Poin' },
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

        <section className="mt-5 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(175,18,39,0.15)]">
          <LiveDemoIntro />
          <div className="mt-4">
            <ScenarioChooser current={touring ? scenario : undefined} onPick={(s) => startTour(s, navigate)} />
          </div>
          {touring && (
            <button type="button" onClick={() => goTo(tourIndex, navigate)} className="mt-3 rounded-xl border border-[#F2D3D8] px-4 py-2.5 text-sm font-semibold">
              Lanjutkan Live Demo yang sedang berjalan
            </button>
          )}
        </section>

        <h2 className="mt-8 text-base font-bold">Jelajahi layar satu per satu</h2>
        <p className="text-xs text-[#7A5A5F]">{touring ? 'Memakai data simulasi Live Demo yang sedang berjalan.' : usesSupabase() ? `Memakai data Supabase akun demo ${userId}.` : 'Memakai data contoh.'}</p>
        <nav className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        <section className="mt-6">
          <div className="flex items-center gap-3">
            <img src={shotNotif} alt="" className="h-16 w-12 shrink-0 rounded-lg object-cover object-top shadow" />
            <div>
              <h2 className="text-base font-bold">Notifikasi & pop-up</h2>
              <p className="text-xs text-[#7A5A5F]">Muncul otomatis di alur donasi; bisa dibuka langsung di sini.</p>
            </div>
          </div>
          <ul className="mt-3 grid auto-rows-fr grid-cols-1 gap-2 sm:grid-cols-2">
            {notifs.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  className="flex h-full items-center gap-3 rounded-xl border border-[#F2D3D8] bg-white px-3 py-2.5 shadow-sm active:scale-[0.99]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{n.label}</span>
                    <span className="block truncate text-xs text-[#7A5A5F]">{n.note}</span>
                  </span>
                  <span aria-hidden className="text-brand-primary">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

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
