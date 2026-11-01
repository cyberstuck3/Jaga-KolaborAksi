import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { LeaderboardPeriod, LeaderboardType } from '../api'
import glow from '../assets/figma/bg-2295-533.webp'
import { Artboard } from '../components/Artboard'
import { BottomNavBar } from '../components/BottomNav'
import { BackButton, Pattern } from '../components/Chrome'
import { at, DROP } from '../components/layout'
import { LeaderboardRow } from '../components/LeaderboardRow'
import type { MetricVariant } from '../components/Metrics'
import { Podium } from '../components/Podium'
import { formatPoin } from '../lib/format'
import { isSenyuman } from '../lib/programs'
import { shareOrCopy } from '../lib/share'
import { useLeaderboard, useSession } from '../store'

const W = 393
const H = 852
/** Desain bcc memperkecil podium (0,837) dan baris (0,9) dari frame Android Compact lama. */
const PODIUM = { x: 24.2, y: 21.7, scale: 0.837 }
const ROW_SCALE = 0.9
const ROW_PITCH = 51.8
const LIST = { x: 26, y: 357, w: 341, h: 385 }
const TRACK = { x: 33, y: 377, h: 341 }

/** Posisi & ukuran thumb scrollbar desain (0–1). */
const measure = (el: HTMLElement) => ({
  top: el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight),
  ratio: el.scrollHeight > 0 ? Math.min(1, el.clientHeight / el.scrollHeight) : 1,
})

interface Tab {
  slug: string
  type: LeaderboardType
  title: string
  variant: MetricVariant
  showAvatar: boolean
  /** Frame Figma acuan. */
  frame: 'tim' | 'publik'
}

const TABS: Tab[] = [
  // Frame "leaderboard" (Jejak Aksi Timku): privat, foto anggota tampil (FR-62).
  { slug: '', type: 'TEAM_INTERNAL', title: 'JEJAK AKSI\nTIMKU', variant: 'pohon-poin', showAvatar: true, frame: 'tim' },
  // Frame "leaderboard (1)" (Jejak Aksiku): publik, avatar disamarkan (FR-72).
  { slug: 'individu', type: 'INDIVIDUAL', title: 'JEJAK AKSIKU', variant: 'pohon-poin', showAvatar: false, frame: 'publik' },
  // Belum ada versi bcc; tata letak sama dengan dua tab lain, kolom poin saja.
  { slug: 'kelompok', type: 'GROUP', title: 'JEJAK AKSI KELOMPOK', variant: 'poin-only', showAvatar: false, frame: 'publik' },
]

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'ALL', label: 'All-time' },
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
]

/**
 * Leaderboard Jaga Bumi sesuai frame bcc "leaderboard" (FR-70..73). Tiga jenis:
 * `/leaderboard` (Tim Saya), `/leaderboard/individu`, `/leaderboard/kelompok`; pindah lewat panah
 * atau geser. Peringkat 4 ke bawah digulir di dalam kartu putih. Badge periode dapat diketuk (FR-73).
 */
export default function LeaderboardScreen() {
  const { tab: slug = '' } = useParams()
  const navigate = useNavigate()
  const userId = useSession((s) => s.userId)
  const { data, status, error, load } = useLeaderboard()
  const [period, setPeriod] = useState<LeaderboardPeriod>('ALL')
  const [scroll, setScroll] = useState({ top: 0, ratio: 1 })
  const touchX = useRef<number | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const tabIndex = Math.max(0, TABS.findIndex((t) => t.slug === slug))
  const tab = TABS[tabIndex]

  useEffect(() => {
    void load(tab.type, userId, period)
  }, [load, tab.type, userId, period])

  const current = data[tab.type]
  // Tim Sambungkan Senyuman: kolom pohon tidak relevan, tampilkan poin saja.
  const variant: MetricVariant = tab.type === 'TEAM_INTERNAL' && isSenyuman(current?.program) ? 'poin-only' : tab.variant
  const rows = current?.board.rows ?? []
  const me = current?.board.me
  const meHidden = !!me && !rows.some((r) => r.id === me.id)
  const periodLabel = PERIODS.find((p) => p.value === period)!.label
  const listRows = [...rows.slice(3), ...(meHidden ? [{ ...me, display_name: `${me.display_name} (Kamu)`, is_me: true }] : [])]

  useEffect(() => {
    if (listRef.current) setScroll(measure(listRef.current))
  }, [listRows.length, tab.type])

  const goTab = (delta: number) => {
    const next = TABS[(tabIndex + delta + TABS.length) % TABS.length]
    navigate(next.slug ? `/leaderboard/${next.slug}` : '/leaderboard', { replace: true })
  }

  const share = () => {
    const mine = me ?? rows.find((r) => r.is_me)
    const title = tab.title.replace('\n', ' ')
    void shareOrCopy(
      'Leaderboard Jaga Bumi',
      mine
        ? `Aku peringkat ${mine.rank} di ${title} Jaga Bumi MyTelkomsel dengan ${formatPoin(mine.points)} poin!`
        : `Lihat ${title} Jaga Bumi di MyTelkomsel!`,
    )
  }

  const message =
    status === 'error' ? error : status === 'loading' && !current ? 'Memuat…' : current && rows.length === 0 ? 'Belum ada donasi pada periode ini.' : null
  const title = tab.title.split('\n')
  const titleSize = Math.min(30, ...title.map((l) => 360 / (l.length * 0.66)))

  return (
    <div
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 60) goTab(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
    >
      <Artboard width={W} height={H} pageBackground="#BB1329">
        <div style={at(0, 0, W, H, { background: 'linear-gradient(180deg, #FF94A2 4.6%, #BB1329 98%)' })} />
        <Pattern x={-6} y={-42} opacity={0.2} />
        <Pattern x={-13} y={381} opacity={0.2} />

        {/* Podium & cahaya memakai koordinat frame lama, diskalakan seperti desain bcc. */}
        <div style={at(PODIUM.x, PODIUM.y, 412, 420, { transform: `scale(${PODIUM.scale})`, transformOrigin: '0 0' })}>
          <img src={glow} alt="" style={at(-155, 26, 723, 438)} />
          {rows.length > 0 && (
            <Podium
              variant={variant}
              layout={tab.frame}
              topThree={rows.slice(0, 3).map((r) => ({
                rank: r.rank,
                name: r.display_name,
                avatar: tab.showAvatar ? r.avatar : null,
                metrics: { poin: r.points },
              }))}
            />
          )}
        </div>

        <button
          type="button"
          onClick={() => setPeriod(PERIODS[(PERIODS.findIndex((p) => p.value === period) + 1) % PERIODS.length].value)}
          aria-label={`Periode ${periodLabel}. Ketuk untuk mengganti.`}
          style={at(0, 41, W, 18)}
          className="flex justify-center"
        >
          <span style={{ height: 18, borderRadius: 10, padding: '0 8px', fontSize: 12, lineHeight: '18px' }} className="bg-brand-bright font-bold text-white">
            {periodLabel} Leaderboard
          </span>
        </button>
        <h1 style={at(0, title.length > 1 ? 59 : 60, W, 70, { fontSize: titleSize, lineHeight: title.length > 1 ? '33px' : '37.5px' })} className="whitespace-pre-line text-center font-bold text-white">
          {tab.title}
        </h1>

        {(
          [
            [-1, 28, 'Leaderboard sebelumnya', 'M15 4 7 12l8 8'],
            [1, 341, 'Leaderboard berikutnya', 'm9 4 8 8-8 8'],
          ] as const
        ).map(([d, x, label, path]) => (
          <button key={d} type="button" aria-label={label} onClick={() => goTab(d)} style={at(x, 222, 24, 40)} className="grid place-items-center">
            <svg viewBox="0 0 24 24" width={14} height={26} preserveAspectRatio="none" aria-hidden>
              <path d={path} stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}

        <div style={at(LIST.x, LIST.y, LIST.w, LIST.h, { borderRadius: 20, boxShadow: DROP })} className="bg-white" />
        <div
          style={at(LIST.x, LIST.y + 11, LIST.w, LIST.h - 22)}
          className="overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          ref={listRef}
          onScroll={(e) => setScroll(measure(e.currentTarget))}
        >
          <div style={{ position: 'relative', height: listRows.length * ROW_PITCH + 4 }}>
            {listRows.map((r, i) => (
              <div key={r.id} style={at(24, 9 + ROW_PITCH * i, 332, 40, { transform: `scale(${ROW_SCALE})`, transformOrigin: '0 0' })}>
                <LeaderboardRow rank={r.rank} name={r.display_name} metrics={{ poin: r.points }} variant={variant} highlight={r.is_me} />
              </div>
            ))}
          </div>
        </div>
        {listRows.length > 0 && (
          <>
            <div style={at(TRACK.x, TRACK.y, 4, TRACK.h, { borderRadius: 2 })} className="bg-[#F1EDED]" />
            <div
              style={at(TRACK.x, TRACK.y + scroll.top * TRACK.h * (1 - scroll.ratio), 4, Math.max(24, TRACK.h * scroll.ratio), { borderRadius: 2 })}
              className="bg-[#C4C4C4]"
            />
          </>
        )}
        {message && (
          <p style={at(44, 480, 305, 80, { fontSize: 13 })} className="grid place-items-center text-center text-ink">
            {message}
          </p>
        )}

        {/* Strip merah di tepi atas ("Rectangle 15"). */}
        <div style={at(0, 0, W, 6)} className="bg-brand-primary" />
        <BackButton />
        <button type="button" aria-label="Bagikan peringkat" onClick={share} style={at(343, 14, 36, 34)} className="grid place-items-center">
          <svg viewBox="0 0 24 24" width={21} height={19} aria-hidden>
            <path d="M10 4H3v17h17v-6" stroke="white" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
            <path d="M8 15c1-5 5-8 10-8V4l5 5-5 5v-3c-4 0-7 1.5-10 4Z" fill="white" />
          </svg>
        </button>
        <BottomNavBar active="leaderboard" />
      </Artboard>
    </div>
  )
}
