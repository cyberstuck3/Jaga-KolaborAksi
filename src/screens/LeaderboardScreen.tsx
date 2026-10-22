import { useEffect, useState } from 'react'
import type { LeaderboardPeriod, LeaderboardType } from '../api'
import { LeaderboardRow } from '../components/LeaderboardRow'
import type { MetricVariant } from '../components/Metrics'
import { Podium } from '../components/Podium'
import { Screen } from '../components/Screen'
import { useLeaderboard, useSession } from '../store'

const TABS: { type: LeaderboardType; label: string; variant: MetricVariant; showAvatar: boolean }[] = [
  // leaderboard-tim-saya.png: privat, foto anggota tampil (FR-62).
  { type: 'TEAM_INTERNAL', label: 'Tim Saya', variant: 'pohon-poin', showAvatar: true },
  // leaderboard-individu.png: publik, avatar disamarkan (FR-72).
  { type: 'INDIVIDUAL', label: 'Individu', variant: 'pohon-poin', showAvatar: false },
  // leaderboard-tim-publik.png: publik, kolom poin saja.
  { type: 'GROUP', label: 'Kelompok', variant: 'poin-only', showAvatar: false },
]

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'DAILY', label: 'Harian' },
  { value: 'WEEKLY', label: 'Mingguan' },
  { value: 'MONTHLY', label: 'Bulanan' },
  { value: 'ALL', label: 'Sepanjang Waktu' },
]

/**
 * Leaderboard Jaga Bumi: Tim Saya (privat), Individu, dan Kelompok (FR-70..73).
 * Urutan dari server: poin DESC, seri → yang lebih dulu mencapai (FR-70).
 * Periode dapat dipilih lewat badge (FR-73).
 */
export default function LeaderboardScreen() {
  const userId = useSession((s) => s.userId)
  const { data, status, error, load } = useLeaderboard()
  const [tab, setTab] = useState(TABS[0])
  const [period, setPeriod] = useState<LeaderboardPeriod>('ALL')

  useEffect(() => {
    void load(tab.type, userId, period)
  }, [load, tab.type, userId, period])

  const current = data[tab.type]
  const rows = current?.board.rows ?? []
  const me = current?.board.me
  const meHidden = me && !rows.slice(0, 10).some((r) => r.id === me.id)
  const title = {
    TEAM_INTERNAL: 'JEJAK AKSI TIMKU',
    INDIVIDUAL: 'JEJAK AKSIKU',
    GROUP: 'JEJAK AKSI KELOMPOK',
  }[tab.type]
  const periodLabel = PERIODS.find((p) => p.value === period)!.label
  const nextPeriod = () => setPeriod(PERIODS[(PERIODS.findIndex((p) => p.value === period) + 1) % PERIODS.length].value)

  return (
    <Screen background="bg-gradient-to-b from-surface-leaderboard via-surface-glow via-30% to-surface-leaderboardEnd">
      <div className="flex flex-col items-center px-4 pt-16">
        <button
          type="button"
          onClick={nextPeriod}
          className="rounded-full bg-brand-bright px-4 py-0.5 text-base font-bold text-white"
          aria-label={`Periode: ${periodLabel}. Ketuk untuk mengganti.`}
        >
          Leaderboard {periodLabel}
        </button>
        <h1 className="mt-2 text-center text-[34px] font-extrabold leading-none text-white">{title}</h1>
        {tab.type === 'TEAM_INTERNAL' && current?.teamName && (
          <p className="mt-1 text-sm font-semibold text-white">Tim {current.teamName}</p>
        )}

        <div role="tablist" className="mt-4 flex w-full rounded-full bg-white/30 p-1">
          {TABS.map((t) => (
            <button
              key={t.type}
              role="tab"
              type="button"
              aria-selected={t.type === tab.type}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-full py-1.5 text-sm font-bold transition ${t.type === tab.type ? 'bg-white text-brand-primary' : 'text-white'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {status === 'error' && <p className="mx-6 mt-10 rounded-2xl bg-white/90 p-4 text-center text-sm text-ink">{error}</p>}
      {status === 'loading' && !current && <p className="mt-10 text-center text-white">Memuat…</p>}
      {current && status !== 'error' && rows.length === 0 && (
        <p className="mx-6 mt-10 rounded-2xl bg-white/90 p-4 text-center text-sm text-ink">
          Belum ada donasi pada periode {periodLabel.toLowerCase()}.
        </p>
      )}

      {current && status !== 'error' && rows.length > 0 && (
        <>
          <div className="mt-10">
            <Podium
              variant={tab.variant}
              topThree={rows.slice(0, 3).map((r) => ({
                rank: r.rank,
                name: r.display_name,
                avatar: tab.showAvatar ? r.avatar : null,
                metrics: { poin: r.points },
              }))}
            />
          </div>
          {rows.length > 3 && (
            <div className="relative z-10 mx-4 -mt-2 flex flex-col gap-4 rounded-3xl bg-white px-4 py-5 shadow-xl">
              {rows.slice(3, 10).map((r) => (
                <LeaderboardRow
                  key={r.id}
                  rank={r.rank}
                  name={r.display_name}
                  metrics={{ poin: r.points }}
                  variant={tab.variant}
                  highlight={r.is_me}
                />
              ))}
            </div>
          )}
          {meHidden && (
            <div className="mx-8 mt-4">
              <LeaderboardRow rank={me.rank} name={`${me.display_name} (Kamu)`} metrics={{ poin: me.points }} variant={tab.variant} highlight />
            </div>
          )}
        </>
      )}
    </Screen>
  )
}
