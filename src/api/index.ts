// Klien backend Jaga KolaborAksi: pembungkus bertipe untuk RPC Supabase.
// Nama fungsi mengikuti kontrak API usulan di PRD Bagian 4.5.
import { createClient, type RealtimeChannel } from '@supabase/supabase-js'
import { ApiError } from './errors'
import { sandbox, sandboxApi, sandboxDemo } from './sandbox'
import type * as T from './types'

export type * from './types'
export { ApiError }

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const supabaseConfigured = Boolean(url && anonKey)

/** Ada backend (Supabase, atau sandbox Live Demo)? Tanpa backend layar memakai data contoh. */
export const hasBackend = () => supabaseConfigured || sandbox.active()

/** Data berasal dari Supabase asli (bukan data contoh/sandbox). */
export const usesSupabase = () => supabaseConfigured && !sandbox.active()

// `||` (bukan `??`): env yang ada tapi kosong juga dianggap belum dikonfigurasi.
export const supabase = createClient(url || 'http://localhost:54321', anonKey || 'missing-anon-key')

function parseDetail(details: string | null | undefined): Record<string, unknown> {
  if (!details) return {}
  try {
    return JSON.parse(details)
  } catch {
    return {}
  }
}

async function call<R>(fn: string, args: Record<string, unknown> = {}): Promise<R> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) {
    // Fungsi DB mengirim: message = kode galat, hint = pesan untuk pengguna, details = JSON.
    throw new ApiError(error.message, error.hint || error.message, parseDetail(error.details))
  }
  return data as R
}

/** FR-16: satu key per niat donasi; pakai ulang key yang sama saat retry atau tap ganda. */
export const newIdempotencyKey = () => crypto.randomUUID()

/** Pratinjau lokal FR-04 untuk validasi saat mengetik; server tetap menghitung ulang saat commit. */
export function previewSplit(wallet: Pick<T.Wallet, 'poin_aksi' | 'telkomsel_poin'>, amount: number) {
  const pa = Math.min(wallet.poin_aksi, amount)
  const tp = amount - pa
  return { pa, tp, sufficient: tp <= wallet.telkomsel_poin }
}

const fmt = new Intl.NumberFormat('id-ID')
/** 50000 → "50.000" (PUEBI). */
export const formatPoints = (n: number) => fmt.format(n)
/** FR-15: "0,02 Benih" atau "1,000 Pohon". */
export function formatImpact(points: number) {
  if (points >= 50000) {
    return `${(points / 50000).toLocaleString('id-ID', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} Pohon`
  }
  return `${(points / 5000).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Benih`
}

const supabaseApi = {
  // --- Baca ---
  wallet: (userId: string) => call<T.Wallet>('get_wallet', { p_user: userId }),
  eligibility: (userId: string) => call<T.Eligibility>('get_eligibility', { p_user: userId }),
  donationOptions: (userId: string, missionId?: string) =>
    call<T.DonationOptions>('donation_options', { p_user: userId, p_mission: missionId ?? null }),
  previewDonation: (userId: string, amount: number) =>
    call<T.DonationPreview>('preview_donation', { p_user: userId, p_amount: amount }),
  mission: (missionId: string, userId?: string) =>
    call<T.MissionDetail>('get_mission', { p_mission: missionId, p_user: userId ?? null }),
  invite: (userId: string, inviteCode: string) =>
    call<T.Invite>('get_invite', { p_user: userId, p_invite_code: inviteCode }),
  leaderboard: (
    type: T.LeaderboardType,
    userId: string,
    opts: { missionId?: string; period?: T.LeaderboardPeriod; limit?: number } = {},
  ) =>
    call<T.Leaderboard>('get_leaderboard', {
      p_type: type,
      p_user: userId,
      p_mission: opts.missionId ?? null,
      p_period: opts.period ?? 'ALL',
      p_limit: opts.limit ?? 50,
    }),
  myDonations: (userId: string, filter: 'ALL' | 'INDIVIDUAL' | 'TEAM' = 'ALL') =>
    call<T.MyDonations>('get_my_donations', { p_user: userId, p_filter: filter }),
  receipt: (contributionId: string) => call<T.Receipt>('get_receipt', { p_contribution: contributionId }),
  myTeams: (userId: string) => call<T.MyTeams>('get_my_teams', { p_user: userId }),
  async notifications(userId: string, limit = 30) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('id', { ascending: false })
      .limit(limit)
    if (error) throw new ApiError('NOT_FOUND', error.message, {})
    return data as T.Notification[]
  },

  // --- Tulis ---
  // `program` diabaikan Supabase MVP (hanya Jaga Bumi); dipakai sandbox Live Demo.
  donate: (userId: string, amount: number, idempotencyKey: string, _program?: T.ProgramCode) =>
    call<T.Receipt>('donate', { p_user: userId, p_amount: amount, p_idempotency_key: idempotencyKey }),
  createTeam: (input: {
    userId: string
    teamName: string
    targetPoints: number
    amount: number
    idempotencyKey: string
    acceptTnc: boolean
    acceptTimeoutClause: boolean
    program?: T.ProgramCode
  }) =>
    call<T.TeamResult>('create_team', {
      p_user: input.userId,
      p_team_name: input.teamName,
      p_target_points: input.targetPoints,
      p_amount: input.amount,
      p_idempotency_key: input.idempotencyKey,
      p_accept_tnc: input.acceptTnc,
      p_accept_timeout_clause: input.acceptTimeoutClause,
      p_device_id: navigator.userAgent.slice(0, 120),
    }),
  reserveSlot: (userId: string, missionId: string) =>
    call<T.Reservation>('reserve_slot', { p_user: userId, p_mission: missionId }),
  cancelReservation: (userId: string, missionId: string) =>
    call<void>('cancel_reservation', { p_user: userId, p_mission: missionId }),
  /** Kontribusi pertama (gabung, wajib consent) atau lanjutan. */
  contribute: (input: {
    userId: string
    missionId: string
    amount: number
    idempotencyKey: string
    acceptTnc?: boolean
    acceptTimeoutClause?: boolean
  }) =>
    call<T.TeamResult>('contribute', {
      p_user: input.userId,
      p_mission: input.missionId,
      p_amount: input.amount,
      p_idempotency_key: input.idempotencyKey,
      p_accept_tnc: input.acceptTnc ?? false,
      p_accept_timeout_clause: input.acceptTimeoutClause ?? false,
      p_device_id: navigator.userAgent.slice(0, 120),
    }),
  leaveTeam: (userId: string, missionId: string) =>
    call<T.MissionSummary & { new_creator: string | null }>('leave_team', { p_user: userId, p_mission: missionId }),
  saveTeam: (userId: string, missionId: string) =>
    call<{ team_id: string; saved: boolean }>('save_team', { p_user: userId, p_mission: missionId }),
  startSavedTeamMission: (input: {
    userId: string
    teamId: string
    targetPoints: number
    amount: number
    idempotencyKey: string
    acceptTnc: boolean
    acceptTimeoutClause: boolean
  }) =>
    call<T.TeamResult>('start_saved_team_mission', {
      p_user: input.userId,
      p_team: input.teamId,
      p_target_points: input.targetPoints,
      p_amount: input.amount,
      p_idempotency_key: input.idempotencyKey,
      p_accept_tnc: input.acceptTnc,
      p_accept_timeout_clause: input.acceptTimeoutClause,
      p_device_id: navigator.userAgent.slice(0, 120),
    }),
  markNotificationsRead: (userId: string) => call<void>('mark_notifications_read', { p_user: userId }),
  runSettlementBatch: () => call<{ batch: T.Audit['batches'][number] | null; pending_points: number }>('run_settlement_batch'),
}

/**
 * Kontrol khusus demo pitching. Fungsi yang mengubah data (reset, mesin waktu, tambah poin,
 * settlement) dikunci untuk publishable key (migrasi lock_demo) dan akan gagal dari browser;
 * jalankan dari SQL Editor Supabase. state/users/audit/missions tetap bisa dipakai.
 */
const supabaseDemo = {
  state: () => call<T.DemoState>('demo_state'),
  users: () => call<T.DemoUser[]>('demo_list_users'),
  reset: () => call<{ missions: Record<string, string>; state: T.DemoState }>('demo_reset'),
  timeTravel: (days = 0, hours = 0, minutes = 0) =>
    call<T.DemoState>('demo_time_travel', { p_days: days, p_hours: hours, p_minutes: minutes }),
  /** 7*24*60 → H-7, 24*60 → H-1, -1 → lewat deadline. */
  jumpToDeadline: (missionId: string, minutesBefore: number) =>
    call<T.DemoState>('demo_jump_to_deadline', { p_mission: missionId, p_minutes_before: minutesBefore }),
  resetClock: () => call<T.DemoState>('demo_reset_clock'),
  setTpAdapterDown: (down: boolean) => call<T.DemoState>('demo_set_tp_adapter', { p_down: down }),
  grantPoints: (userId: string, poinAksi = 0, telkomselPoin = 0) =>
    call<T.Wallet>('demo_grant_points', { p_user: userId, p_poin_aksi: poinAksi, p_telkomsel_poin: telkomselPoin }),
  raceLastSlot: (missionId: string, userA: string, userB: string) =>
    call<{ results: { user_id: string; ok: boolean; code?: string }[]; mission: T.MissionSummary }>(
      'demo_race_last_slot',
      { p_mission: missionId, p_user_a: userA, p_user_b: userB },
    ),
  audit: () => call<T.Audit>('get_audit'),
  /** Semua misi + nama tim & pemrakarsa (baca tabel langsung; RLS mengizinkan select). */
  async missions() {
    const { data, error } = await supabase
      .from('missions')
      .select('id, invite_code, status, target_points, collected_points, team:teams(name), initiator:app_users!missions_initiator_user_id_fkey(nickname)')
      .order('created_at', { ascending: false })
    if (error) throw new ApiError('NOT_FOUND', error.message, {})
    return data as unknown as T.DemoMission[]
  },
}

/** Saat Live Demo aktif, fungsi yang punya padanan di sandbox dijalankan lokal (tanpa Supabase). */
function routed<L extends Record<string, (...args: never[]) => unknown>>(live: L, local: Partial<L>): L {
  return Object.fromEntries(
    Object.entries(live).map(([k, fn]) => [k, (...args: never[]) => (sandbox.active() && local[k] ? local[k] : fn)(...args)]),
  ) as L
}

export const api = routed(supabaseApi, sandboxApi)
export const demo = routed(supabaseDemo, sandboxDemo)

/** Halaman tim real-time (pengganti WS /v1/missions/{id}/stream): panggil onChange lalu muat ulang api.mission. */
export function subscribeMission(missionId: string, onChange: () => void): () => void {
  const channel: RealtimeChannel = supabase
    .channel(`mission:${missionId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'missions', filter: `id=eq.${missionId}` }, onChange)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'mission_events', filter: `mission_id=eq.${missionId}` },
      onChange,
    )
    .subscribe()
  return () => void supabase.removeChannel(channel)
}

export function subscribeNotifications(userId: string, onNew: (n: T.Notification) => void): () => void {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
      (payload) => onNew(payload.new as T.Notification),
    )
    .subscribe()
  return () => void supabase.removeChannel(channel)
}
