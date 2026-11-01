// Store global (Zustand). Data diambil dari RPC Supabase; tanpa konfigurasi pakai seed.
import { useEffect } from 'react'
import { create } from 'zustand'
import { api, demo, hasBackend, type Leaderboard, type LeaderboardPeriod, type LeaderboardType, type ProgramCode, type Tier } from '../api'
import { seedLeaderboards, seedProfile, seedRekap, seedWallet } from './seed'

type Status = 'idle' | 'loading' | 'ready' | 'error'

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kesalahan. Coba lagi.')

/**
 * Akun demo bawaan. Citra punya data untuk semua layar demo: anggota tim aktif
 * (Tim Saya), anggota misi yang sudah tercapai (Rekap), dan masih bisa gabung tim lain.
 */
const DEFAULT_USER = 'citra'

/** Akun demo aktif. Ganti lewat `?as=raka` di URL (prototipe tanpa login). */
function initialUser() {
  const fromUrl = new URLSearchParams(window.location.search).get('as')
  try {
    if (fromUrl) localStorage.setItem('jaga.user', fromUrl)
    return fromUrl ?? localStorage.getItem('jaga.user') ?? DEFAULT_USER
  } catch {
    return fromUrl ?? DEFAULT_USER
  }
}

export const useSession = create<{ userId: string }>(() => ({ userId: initialUser() }))

/** PRD 4.2: dua sumber poin, Poin Aksi (PA) dan Telkomsel Poin (TP). */
export const useWallet = create<{
  poinAksi: number
  telkomselPoin: number
  status: Status
  load: (userId: string) => Promise<void>
}>((set) => ({
  poinAksi: 0,
  telkomselPoin: 0,
  status: 'idle',
  async load(userId) {
    set({ status: 'loading' })
    try {
      const w = hasBackend() ? await api.wallet(userId) : seedWallet
      set({ poinAksi: w.poin_aksi, telkomselPoin: w.telkomsel_poin, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },
}))

export interface Profile {
  nickname: string
  avatar: string | null
  tier: Tier
}

const TIER_LABEL: Record<Tier, string> = { REGULER: 'Reguler', GOLD: 'Gold', PLATINUM: 'Platinum', DIAMOND: 'Diamond' }
export const tierLabel = (t: Tier) => TIER_LABEL[t]

/** Nama, avatar, dan tier akun demo aktif (judul "CONGRATULATION FEISYAAA", kartu Home). */
export const useProfile = create<{
  profile: Profile | null
  userId?: string
  load: (userId: string) => Promise<void>
}>((set, get) => ({
  profile: null,
  async load(userId) {
    if (get().userId === userId && get().profile) return
    set({ userId })
    try {
      if (!hasBackend()) {
        set({ profile: seedProfile })
        return
      }
      const u = (await demo.users()).find((x) => x.id === userId)
      set({ profile: u ? { nickname: u.nickname, avatar: u.avatar, tier: u.tier } : { nickname: userId, avatar: null, tier: 'REGULER' } })
    } catch {
      set({ profile: { nickname: userId, avatar: null, tier: 'REGULER' } })
    }
  },
}))

/** Profil akun aktif (dimuat sekali per akun). */
export function useMyProfile() {
  const userId = useSession((s) => s.userId)
  const { profile, load } = useProfile()
  useEffect(() => {
    void load(userId)
  }, [load, userId])
  return profile
}

export interface LeaderboardData {
  board: Leaderboard
  /** Nama tim untuk tab Tim Saya. */
  teamName?: string
  /** Program misi tab Tim Saya. */
  program?: ProgramCode
}

/** FR-70..73: tiga jenis leaderboard, periode bisa diatur. */
export const useLeaderboard = create<{
  data: Partial<Record<LeaderboardType, LeaderboardData>>
  status: Status
  error?: string
  load: (type: LeaderboardType, userId: string, period: LeaderboardPeriod) => Promise<void>
}>((set, get) => ({
  data: {},
  status: 'idle',
  async load(type, userId, period) {
    set({ status: 'loading', error: undefined })
    try {
      let result: LeaderboardData
      if (!hasBackend()) {
        result = { board: seedLeaderboards[type], teamName: type === 'TEAM_INTERNAL' ? 'CACACA' : undefined }
      } else if (type === 'TEAM_INTERNAL') {
        // Leaderboard internal butuh misi: ambil misi aktif (atau tercapai) terbaru milik pengguna.
        const { missions } = await api.myTeams(userId)
        const mine = missions.find((m) => m.my_status === 'ACTIVE' && m.status === 'ACTIVE')
          ?? missions.find((m) => m.my_status === 'ACTIVE')
        if (!mine) {
          set({ status: 'error', error: 'Kamu belum tergabung di tim mana pun.' })
          return
        }
        result = {
          board: await api.leaderboard(type, userId, { missionId: mine.id, period, limit: 30 }),
          teamName: mine.team.name,
          program: mine.program,
        }
      } else {
        result = { board: await api.leaderboard(type, userId, { period, limit: 30 }) }
      }
      set({ data: { ...get().data, [type]: result }, status: 'ready' })
    } catch (e) {
      set({ status: 'error', error: errorMessage(e) })
    }
  },
}))

export interface MissionResult {
  missionId: string
  teamName: string
  /** Total poin donasi Jaga Bumi pengguna. */
  poinBumi: number
  /** Poin program sosial (Berdampak untuk sesama); belum ada di backend MVP. */
  poinSesama: number
  avatar: string | null
  /** Rincian program sosial per paket, mis. 2 Sepatu = 1.000 poin. */
  sesama?: SesamaItem[]
  /** Jumlah misi tim pengguna yang gagal (lewat deadline). */
  misiGagal?: number
}

export interface SesamaItem {
  label: string
  unit: string
  qty: number
  poin: number
}

/** Hasil misi untuk layar Rekap Aksiku. */
export const useMissionResult = create<{
  result: MissionResult | null
  status: Status
  error?: string
  set: (r: MissionResult) => void
  load: (missionId: string, userId: string) => Promise<void>
}>((set, get) => ({
  result: null,
  status: 'idle',
  set: (result) => set({ result, status: 'ready' }),
  async load(missionId, userId) {
    set({ status: get().result?.missionId === missionId ? 'ready' : 'loading', error: undefined })
    try {
      if (!hasBackend()) {
        if (get().result?.missionId === missionId) return
        set({ result: { ...seedRekap, missionId }, status: 'ready' })
        return
      }
      const [m, mine, donations] = await Promise.all([api.mission(missionId, userId), api.myTeams(userId), api.myDonations(userId, 'ALL')])
      const me = m.members.find((x) => x.is_me)
      // "Rangkuman kebaikanmu" merangkum semua donasi pengguna, dipisah per program.
      const senyum = donations.items.filter((x) => x.program === 'Sambungkan Senyuman').reduce((a, x) => a + x.amount, 0)
      set({
        result: {
          missionId,
          teamName: m.team.name,
          poinBumi: donations.summary.total_points - senyum,
          poinSesama: senyum,
          avatar: me?.avatar ?? null,
          sesama: senyum > 0 ? [{ label: 'Sepatu', unit: 'Sepatu', qty: senyum / 500, poin: senyum }] : [],
          misiGagal: mine.missions.filter((x) => x.status === 'EXPIRED' || x.status === 'SETTLED').length,
        },
        status: 'ready',
      })
    } catch (e) {
      set({ status: 'error', error: errorMessage(e) })
    }
  },
}))

export interface DemoTargets {
  /** Undangan tim yang bisa digabung pengguna aktif. */
  invite: { code: string; missionId: string; teamName: string; inviter: string } | null
  /** Misi tercapai milik pengguna aktif, untuk Rekap Aksiku. */
  rekapMissionId: string | null
}

/** Tujuan kartu Menu Demo, dipilih dari data Supabase sesuai akun aktif. */
export const useDemoTargets = create<{
  targets: DemoTargets | null
  userId?: string
  status: Status
  load: (userId: string) => Promise<void>
}>((set, get) => ({
  targets: null,
  status: 'idle',
  async load(userId) {
    if (get().userId === userId && get().status !== 'error') return
    set({ status: 'loading', userId })
    try {
      if (!hasBackend()) {
        set({
          targets: { invite: { code: 'JB-CACACA', missionId: 'seed-cacaca', teamName: 'CACACA', inviter: 'Hanifa' }, rekapMissionId: 'seed-cacaca' },
          status: 'ready',
        })
        return
      }
      const [missions, mine] = await Promise.all([demo.missions(), api.myTeams(userId)])
      let invite: DemoTargets['invite'] = null
      // Utamakan sisa target terbesar supaya semua chip nominal aktif saat demo.
      const active = missions
        .filter((x) => x.status === 'ACTIVE')
        .sort((a, b) => b.target_points - b.collected_points - (a.target_points - a.collected_points))
      for (const m of active) {
        const inv = await api.invite(userId, m.invite_code)
        if (inv.state === 'CAN_JOIN' || inv.state === 'RESERVED') {
          invite = { code: m.invite_code, missionId: m.id, teamName: m.team.name, inviter: m.initiator.nickname }
          break
        }
      }
      const done = mine.missions.find((m) => m.status === 'COMPLETED' && m.my_status === 'ACTIVE')
      set({ targets: { invite, rekapMissionId: done?.id ?? null }, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },
}))
