import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, hasBackend, type MissionStatus } from '../api'
import panelSun from '../assets/bcc/panel-sun.webp'
import panelTree from '../assets/bcc/panel-tree.webp'
import bg from '../assets/bcc/progress.webp'
import cat from '../assets/figma/avatar-cat.jpg'
import duck from '../assets/figma/avatar-duck.jpg'
import { Artboard } from '../components/Artboard'
import { Avatar } from '../components/Avatar'
import { BottomNavBar } from '../components/BottomNav'
import { BackHit } from '../components/Chrome'
import { at } from '../components/layout'
import { formatPohon, formatPoin, POIN_PER_POHON } from '../lib/format'
import { isSenyuman, PAKET_SENYUMAN, TARGET_TIM_SENYUMAN } from '../lib/programs'
import { useMyProfile, useSession } from '../store'

const W = 393
const H = 852

type Filter = 'SEMUA' | 'TIM' | 'INDIVIDU'

interface ReportCard {
  id: string
  kind: 'TIM' | 'INDIVIDU'
  title: string
  program: string
  detail: string
  dates: [string, string][]
  status: string
  collected: number
  target: number
  members?: { avatars: (string | null)[]; label: string }
  panel: 'tree' | 'sun'
  to?: string
}

const STATUS: Record<MissionStatus, string> = { ACTIVE: 'Berlangsung', COMPLETED: 'Tercapai', EXPIRED: 'Gagal', SETTLED: 'Gagal' }
const tanggal = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

/** Kartu sesuai mockup bila Supabase belum dikonfigurasi. */
function seedCards(nickname: string, avatar: string | null): ReportCard[] {
  return [
    {
      id: 'seed-tim',
      kind: 'TIM',
      title: 'TIM CACACA',
      program: 'Jaga Bumi',
      detail: 'Pohon ke 1',
      dates: [
        ['Dibuat', '9 Februari 2026'],
        ['Berakhir', '31 Oktober 2026'],
      ],
      status: 'Berlangsung',
      collected: 1000,
      target: 5000,
      members: { avatars: [avatar, cat, duck], label: 'Anda dan 9 orang lainnya' },
      panel: 'tree',
      to: '/leaderboard',
    },
    {
      id: 'seed-senyum',
      kind: 'INDIVIDU',
      title: nickname.toUpperCase(),
      program: 'Sambungkan Senyuman',
      detail: 'Sepatu untuk anak pedalaman',
      dates: [
        ['Dibuat', '9 Februari 2026'],
        ['Berakhir', '30 April 2026'],
      ],
      status: 'Berlangsung',
      collected: 3640,
      target: 4000,
      panel: 'sun',
    },
  ]
}

async function loadCards(userId: string, nickname: string, avatar: string | null): Promise<ReportCard[]> {
  const [teams, donations] = await Promise.all([api.myTeams(userId), api.myDonations(userId, 'INDIVIDUAL')])
  const details = await Promise.all(teams.missions.map((m) => api.mission(m.id, userId).catch(() => null)))

  const cards: ReportCard[] = teams.missions.map((m, i) => {
    const d = details[i]
    const created = d?.events.reduce<string | null>((min, e) => (!min || e.created_at < min ? e.created_at : min), null)
    const others = m.my_status === 'ACTIVE' ? m.active_members - 1 : m.active_members
    const senyuman = isSenyuman(m.program)
    return {
      id: m.id,
      kind: 'TIM',
      title: `TIM ${m.team.name.toUpperCase()}`,
      program: senyuman ? 'Sambungkan Senyuman' : 'Jaga Bumi',
      detail: senyuman ? `Target ${formatPoin(m.target_points / PAKET_SENYUMAN.poin)} pasang sepatu` : `Target ${formatPohon(m.target_points)}`,
      dates: [...(created ? [['Dibuat', tanggal(created)] as [string, string]] : []), ['Berakhir', tanggal(m.deadline_at)]],
      status: STATUS[m.status],
      collected: m.collected_points,
      target: m.target_points,
      members: {
        avatars: [...(m.my_status === 'ACTIVE' ? [avatar] : []), ...(d?.members.filter((x) => !x.is_me).map((x) => x.avatar) ?? [])],
        label: m.my_status === 'ACTIVE' ? `Anda dan ${others} orang lainnya` : `${others} orang di tim ini`,
      },
      panel: senyuman ? 'sun' : 'tree',
      to: m.status === 'COMPLETED' ? `/rekap/${m.id}` : m.status === 'ACTIVE' && m.my_status === 'ACTIVE' ? '/leaderboard' : undefined,
    }
  })

  // Donasi individu Jaga Bumi dikumpulkan per pohon: progres menuju pohon berikutnya (FR-15).
  const bumi = donations.items.filter((x) => !isSenyuman(x.program))
  const total = bumi.reduce((a, x) => a + x.amount, 0)
  if (total > 0) {
    const times = bumi.map((x) => x.committed_at).sort()
    cards.push({
      id: 'individu',
      kind: 'INDIVIDU',
      title: nickname.toUpperCase(),
      program: 'Jaga Bumi',
      detail: `Pohon ke ${Math.floor(total / POIN_PER_POHON) + 1}`,
      dates: [
        ['Dibuat', tanggal(times[0])],
        ['Terakhir', tanggal(times[times.length - 1])],
      ],
      status: 'Berlangsung',
      collected: total % POIN_PER_POHON,
      target: POIN_PER_POHON,
      panel: 'tree',
      to: '/donasi/mandiri',
    })
  }

  // Sambungkan Senyuman (sandbox Live Demo): progres per 10 pasang sepatu.
  const senyum = donations.items.filter((x) => isSenyuman(x.program))
  const totalSenyum = senyum.reduce((a, x) => a + x.amount, 0)
  if (totalSenyum > 0) {
    const times = senyum.map((x) => x.committed_at).sort()
    cards.push({
      id: 'individu-senyuman',
      kind: 'INDIVIDU',
      title: nickname.toUpperCase(),
      program: 'Sambungkan Senyuman',
      detail: `${PAKET_SENYUMAN.label} · ${formatPoin(totalSenyum / PAKET_SENYUMAN.poin)} pasang`,
      dates: [
        ['Dibuat', tanggal(times[0])],
        ['Terakhir', tanggal(times[times.length - 1])],
      ],
      status: 'Berlangsung',
      collected: totalSenyum,
      target: (Math.floor(totalSenyum / TARGET_TIM_SENYUMAN) + 1) * TARGET_TIM_SENYUMAN,
      panel: 'sun',
      to: '/donasi/mandiri?program=senyuman',
    })
  }
  // Aksi yang masih berjalan di atas, lalu yang tercapai, terakhir yang gagal.
  const order = ['Berlangsung', 'Tercapai', 'Gagal']
  return cards.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))
}

/**
 * Progress Report (frame "PROGRESS REPORT"): daftar aksi kebaikan pengguna, misi tim dan donasi
 * individu, dengan pencarian, filter SEMUA/TIM/INDIVIDU, dan progres poin.
 */
export default function ProgressReportScreen() {
  const userId = useSession((s) => s.userId)
  const profile = useMyProfile()
  const [loaded, setLoaded] = useState<ReportCard[] | null>(null)
  const [error, setError] = useState<string>()
  const [filter, setFilter] = useState<Filter>('SEMUA')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!profile || !hasBackend()) return
    let cancelled = false
    loadCards(userId, profile.nickname, profile.avatar)
      .then((c) => !cancelled && setLoaded(c))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : 'Gagal memuat.'))
    return () => {
      cancelled = true
    }
  }, [userId, profile])

  const cards = hasBackend() ? loaded : profile && seedCards(profile.nickname, profile.avatar)

  const shown = useMemo(() => {
    const s = search.trim().toLowerCase()
    return (cards ?? []).filter(
      (c) => (filter === 'SEMUA' || c.kind === filter) && (!s || `${c.title} ${c.program} ${c.detail}`.toLowerCase().includes(s)),
    )
  }, [cards, filter, search])

  const name = (profile?.nickname ?? '').toUpperCase()
  const message = error ?? (!cards ? 'Memuat…' : shown.length === 0 ? (cards.length ? 'Tidak ada aksi yang cocok.' : 'Belum ada aksi kebaikan. Yuk mulai donasi!') : null)

  return (
    <Artboard width={W} height={H} pageBackground="#FFFFFF">
      <img src={bg} alt="" style={at(0, 0, W, H)} />
      <h1 style={at(0, 63, W, 62, { fontSize: Math.min(24, 330 / (Math.max(15, name.length) * 0.72)), lineHeight: '31px' })} className="whitespace-nowrap text-center font-bold text-white">
        PROGRESS REPORT
        <br />
        {name}
      </h1>

      <label style={at(34, 157, 323, 43, { borderRadius: 21.5, boxShadow: '0 3px 4px rgba(0,0,0,0.25)' })} className="flex items-center border-[1.5px] border-[#BDBDBD] bg-white pl-[22px] pr-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari aksi kebaikanmu"
          aria-label="Cari aksi kebaikanmu"
          style={{ fontSize: 13 }}
          className="min-w-0 flex-1 bg-transparent text-donasi-ink outline-none placeholder:text-[#BDBDBD]"
        />
        <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden>
          <circle cx="10.5" cy="10.5" r="7" fill="none" stroke="#9E9E9E" strokeWidth="2.4" />
          <path d="m16 16 5 5" stroke="#9E9E9E" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </label>
      {(['SEMUA', 'TIM', 'INDIVIDU'] as Filter[]).map((f, i) => (
        <button
          key={f}
          type="button"
          onClick={() => setFilter(f)}
          aria-pressed={filter === f}
          style={at([44, 151, 257][i], 217, 93, 23, { borderRadius: 7, fontSize: 11, boxShadow: '0 3px 4px rgba(0,0,0,0.25)' })}
          className={`bg-white ${filter === f ? 'font-semibold text-donasi-red' : 'text-donasi-muted'}`}
        >
          {f}
        </button>
      ))}

      <div style={at(0, 262, W, 486)} className="overflow-y-auto pb-4">
        {message && (
          <p style={{ fontSize: 13 }} className="px-10 pt-16 text-center font-medium text-donasi-ink">
            {message}
            {cards?.length === 0 && (
              <Link to="/donasi" className="mt-3 block font-bold text-donasi-red underline-offset-2 hover:underline">
                Pilih aksi donasi
              </Link>
            )}
          </p>
        )}
        {shown.map((c) => (
          <Card key={c.id} card={c} />
        ))}
      </div>

      <BackHit fallback="/donasi" />
      <BottomNavBar active="progress" />
    </Artboard>
  )
}

function Card({ card: c }: { card: ReportCard }) {
  const lines = 1 + (c.program.length + c.detail.length > 34 ? 1 : 0) + c.dates.length
  const linesEnd = 39 + 14 * lines
  const pillY = linesEnd + 9
  const divY = c.members ? pillY + 30 : linesEnd + 3
  const pct = Math.min(100, (c.collected / c.target) * 100)

  const body = (
    <div style={{ position: 'relative', width: 355, height: 193, margin: '10px 19px 7px', borderRadius: 13, boxShadow: '0 3px 6px rgba(0,0,0,0.25)' }} className="bg-white">
      <div style={at(7, 9, 119, 171, { borderRadius: '0 0 12px 12px' })} className="overflow-hidden">
        <img src={c.panel === 'tree' ? panelTree : panelSun} alt="" style={at(0, 24, 119, 147)} />
        <p style={at(0, 0, 119, 24, { fontSize: 11, lineHeight: '24px' })} className={`text-center font-semibold text-white ${c.status === 'Gagal' ? 'bg-donasi-muted' : 'bg-donasi-red'}`}>
          {c.status}
        </p>
      </div>

      <p style={at(139, 11, 205, 24, { fontSize: Math.min(20, 205 / (c.title.length * 0.68)), lineHeight: '24px' })} className="truncate font-bold text-donasi-ink">
        {c.title}
      </p>
      <div style={at(139, 39, 205, undefined, { fontSize: 9.5, lineHeight: '14px' })} className="text-donasi-ink">
        <p className="line-clamp-2">
          <b>{c.program}</b> - {c.detail}
        </p>
        {c.dates.map(([k, v]) => (
          <p key={k}>
            <b>{k}:</b> {v}
          </p>
        ))}
      </div>

      {c.members && (
        <div style={at(139, pillY, 199, 25, { borderRadius: 3 })} className="flex items-center bg-donasi-track">
          <div className="relative ml-1.5 h-[19px] w-[45px] shrink-0">
            {c.members.avatars.slice(0, 3).map((a, i) => (
              <Avatar key={i} src={a} size={19} style={{ position: 'absolute', left: i * 12, top: 0, zIndex: 3 - i }} />
            ))}
          </div>
          <span style={{ fontSize: 10 }} className="ml-2 truncate text-donasi-ink">
            {c.members.label}
          </span>
        </div>
      )}

      <div style={at(140, divY, 205, 1.5)} className="bg-donasi-ink" />
      <p style={at(141, divY + 9, 202, 14, { fontSize: 9.5, lineHeight: '14px' })} className="flex justify-between text-[#BDBDBD]">
        <span>Poin Tercapai</span>
        <span>
          {formatPoin(c.collected)}/{formatPoin(c.target)}
        </span>
      </p>
      <div style={at(141, divY + 31, 200, 9, { borderRadius: 4.5 })} className="overflow-hidden bg-donasi-track">
        <div style={{ width: `${Math.max(pct, c.collected > 0 ? 4 : 0)}%`, height: '100%', borderRadius: 4.5, background: 'linear-gradient(90deg, #FC2222 0%, #FE8D1A 75%, #FFB01A 100%)' }} />
      </div>
    </div>
  )

  return c.to ? (
    <Link to={c.to} aria-label={`${c.title}, ${c.status}`} className="block">
      {body}
    </Link>
  ) : (
    body
  )
}
