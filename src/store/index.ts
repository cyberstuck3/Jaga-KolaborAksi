// Store global (Zustand). Data diambil dari RPC Supabase; tanpa konfigurasi pakai seed.
import { create } from 'zustand'
import { api, demo, isConfigured, type Leaderboard, type LeaderboardPeriod, type LeaderboardType } from '../api'
import duck from '../assets/figma/avatar-duck.jpg'
import { seedLeaderboards, seedWallet } from './seed'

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
      const w = isConfigured ? await api.wallet(userId) : seedWallet
      set({ poinAksi: w.poin_aksi, telkomselPoin: w.telkomsel_poin, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },
}))

export interface LeaderboardData {
  board: Leaderboard
  /** Nama tim untuk tab Tim Saya. */
  teamName?: string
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
      if (!isConfigured) {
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
          board: await api.leaderboard(type, userId, { missionId: mine.id, period, limit: 10 }),
          teamName: mine.team.name,
        }
      } else {
        result = { board: await api.leaderboard(type, userId, { period, limit: 10 }) }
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
  /** Poin pengguna untuk Jaga Bumi di misi ini. */
  poinBumi: number
  /** Poin program sosial (Berdampak untuk sesama); belum ada di backend MVP. */
  poinSesama: number
  avatar: string | null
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
      if (!isConfigured) {
        if (get().result?.missionId === missionId) return
        set({
          result: { missionId, teamName: 'CACACA', poinBumi: 50000, poinSesama: 150, avatar: duck },
          status: 'ready',
        })
        return
      }
      const m = await api.mission(missionId, userId)
      const me = m.members.find((x) => x.is_me)
      set({
        result: {
          missionId,
          teamName: m.team.name,
          poinBumi: m.me?.total_points ?? 0,
          poinSesama: 0,
          avatar: me?.avatar ?? null,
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
  invite: { code: string; teamName: string; inviter: string } | null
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
      if (!isConfigured) {
        set({
          targets: { invite: { code: 'JB-CACACA', teamName: 'CACACA', inviter: 'Hanifa' }, rekapMissionId: 'seed-cacaca' },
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
          invite = { code: m.invite_code, teamName: m.team.name, inviter: m.initiator.nickname }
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
