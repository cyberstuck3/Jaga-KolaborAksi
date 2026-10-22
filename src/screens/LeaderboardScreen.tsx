import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { LeaderboardPeriod, LeaderboardType } from '../api'
import glow from '../assets/figma/bg-2295-533.webp'
import { Artboard } from '../components/Artboard'
import { at, DROP } from '../components/layout'
import { BackButton, Footer, Pattern } from '../components/Chrome'
import { LeaderboardRow } from '../components/LeaderboardRow'
import type { MetricVariant } from '../components/Metrics'
import { Podium } from '../components/Podium'
import { useLeaderboard, useSession } from '../store'

const W = 412
const H = 848
const ROW_Y = 414
const ROW_GAP = 57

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
  // Android Compact 3 (leaderboard-tim-saya.png): privat, foto anggota tampil (FR-62).
  { slug: '', type: 'TEAM_INTERNAL', title: 'JEJAK AKSI\nTIMKU', variant: 'pohon-poin', showAvatar: true, frame: 'tim' },
  // Android Compact 2 (leaderboard-individu.png): publik, avatar disamarkan (FR-72).
  { slug: 'individu', type: 'INDIVIDUAL', title: 'JEJAK AKSIKU', variant: 'pohon-poin', showAvatar: false, frame: 'publik' },
  // Android Compact 1 (leaderboard-tim-publik.png): publik, kolom poin saja.
  { slug: 'kelompok', type: 'GROUP', title: 'JEJAK AKSI KELOMPOK', variant: 'poin-only', showAvatar: false, frame: 'publik' },
]

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'ALL', label: 'All-time' },
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
]

/**
 * Leaderboard Jaga Bumi sesuai frame Figma Android Compact 1–3 (FR-70..73).
 * Tiga jenis: `/leaderboard` (Tim Saya), `/leaderboard/individu`, `/leaderboard/kelompok`;
 * geser kiri/kanan untuk pindah. Badge periode dapat diketuk untuk ganti periode (FR-73).
 */
export default function LeaderboardScreen() {
  const { tab: slug = '' } = useParams()
  const navigate = useNavigate()
  const userId = useSession((s) => s.userId)
  const { data, status, error, load } = useLeaderboard()
  const [period, setPeriod] = useState<LeaderboardPeriod>('ALL')
  const touchX = useRef<number | null>(null)

  const tabIndex = Math.max(0, TABS.findIndex((t) => t.slug === slug))
  const tab = TABS[tabIndex]

  useEffect(() => {
    void load(tab.type, userId, period)
  }, [load, tab.type, userId, period])

  const current = data[tab.type]
  const rows = current?.board.rows ?? []
  const me = current?.board.me
  const meHidden = !!me && !rows.slice(0, 10).some((r) => r.id === me.id)
  const height = meHidden ? H + ROW_GAP : H
  const periodLabel = PERIODS.find((p) => p.value === period)!.label

  const goTab = (delta: number) => {
    const next = TABS[(tabIndex + delta + TABS.length) % TABS.length]
    navigate(next.slug ? `/leaderboard/${next.slug}` : '/leaderboard', { replace: true })
  }

  const isTim = tab.frame === 'tim'
  const message =
    status === 'error' ? error : status === 'loading' && !current ? 'Memuat…' : current && rows.length === 0 ? 'Belum ada donasi pada periode ini.' : null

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
      <Artboard width={W} height={height} pageBackground="#BB1329">
        {/* Latar: gradien, pola, cahaya, pola, kartu putih (urutan lapisan Figma). */}
        <div style={at(0, 0, W, height, { background: 'linear-gradient(180deg, #FF94A2 4.6%, #BB1329 98%)' })} />
        <Pattern x={-6} y={-42} opacity={0.2} />
        <img src={glow} alt="" style={at(-155, 26, 723, 438)} />
        <Pattern x={-13} y={381} opacity={0.2} />
        <div style={at(24, 396, 365, 419, { borderRadius: 21, boxShadow: DROP })} className="bg-white" />

        <button
          type="button"
          onClick={() => setPeriod(PERIODS[(PERIODS.findIndex((p) => p.value === period) + 1) % PERIODS.length].value)}
          aria-label={`Periode ${periodLabel}. Ketuk untuk mengganti.`}
          style={at(0, isTim ? 48 : 62, W, 18)}
          className="flex justify-center"
        >
          <span style={{ height: 18, borderRadius: 10, padding: '0 7px', fontSize: 12, lineHeight: '18px' }} className="bg-brand-bright font-bold text-white">
            {periodLabel} Leaderboard
          </span>
        </button>
        <h1
          style={
            isTim
              ? at(0, 71, W, 60, { fontSize: 30, lineHeight: '30px' })
              : at(0, 80, W, 38, { fontSize: 25, lineHeight: '37.5px' })
          }
          className="whitespace-pre-line text-center font-bold text-white"
        >
          {tab.title}
        </h1>

        {rows.length > 0 && (
          <>
            <Podium
              variant={tab.variant}
              layout={tab.frame}
              topThree={rows.slice(0, 3).map((r) => ({
                rank: r.rank,
                name: r.display_name,
                avatar: tab.showAvatar ? r.avatar : null,
                metrics: { poin: r.points },
              }))}
            />
            {rows.slice(3, 10).map((r, i) => (
              <div key={r.id} style={at(40, ROW_Y + ROW_GAP * i)}>
                <LeaderboardRow rank={r.rank} name={r.display_name} metrics={{ poin: r.points }} variant={tab.variant} highlight={r.is_me} />
              </div>
            ))}
            {meHidden && (
              <div style={at(40, H - 23)}>
                <LeaderboardRow rank={me.rank} name={`${me.display_name} (Kamu)`} metrics={{ poin: me.points }} variant={tab.variant} highlight />
              </div>
            )}
          </>
        )}
        {message && (
          <p style={at(44, 560, 325, 80, { fontSize: 13 })} className="grid place-items-center text-center text-ink">
            {message}
          </p>
        )}

        {/* Strip merah di tepi atas ("Rectangle 15"). */}
        <div style={at(0, 0, W, 6)} className="bg-brand-primary" />
        <BackButton y={isTim ? 24.6 : tab.type === 'GROUP' ? 18.6 : 24.6} />
        <Footer y={height - 21} width={W} size={6} />
      </Artboard>
    </div>
  )
}
