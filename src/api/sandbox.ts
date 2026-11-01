// Backend simulasi untuk Live Demo: aturan inti PRD dijalankan di browser dengan state per tab
// (sessionStorage), supaya juri bisa mencoba alur end-to-end berulang kali tanpa menyentuh Supabase.
import cat from '../assets/figma/avatar-cat.jpg'
import duck from '../assets/figma/avatar-duck.jpg'
import globe from '../assets/figma/avatar-globe.jpg'
import { formatDampak, POIN_PER_BENIH, POIN_PER_POHON } from '../lib/format'
import { ApiError } from './errors'
import type * as T from './types'

const STATE_KEY = 'jaga.tour.sandbox'
const ACTIVE_KEY = 'jaga.tour.active'
const DAY = 86400000
/** FR-32: kapasitas tim 10 orang; FR-11: minimal 50 poin; misi berlaku 4 bulan. */
const CAPACITY = 10
const MIN = 50
const DURASI = 120 * DAY
const RESERVASI = 5 * 60000
/** Sambungkan Senyuman: 1 paket = sepasang sepatu = 500 poin. */
const POIN_PER_SEPATU = 500

/** Nama program di kwitansi (sama dengan `receipt_json` Supabase untuk Jaga Bumi). */
export const PROGRAM_LABEL: Record<T.ProgramCode, string> = { JAGA_BUMI: 'Jaga Bumi', SAMBUNGKAN_SENYUMAN: 'Sambungkan Senyuman' }

interface User {
  id: string
  nickname: string
  avatar: string | null
  tier: T.Tier
  pa: number
  tp: number
}

interface Mission {
  id: string
  program: T.ProgramCode
  teamName: string
  code: string
  status: T.MissionStatus
  target: number
  createdAt: number
  deadline: number
  members: { userId: string; role: 'CREATOR' | 'MEMBER'; joinedAt: number }[]
  reservations: { userId: string; expires: number }[]
}

interface Contribution {
  id: string
  userId: string
  program: T.ProgramCode
  missionId: string | null
  kind: T.Receipt['kind']
  amount: number
  pa: number
  tp: number
  at: number
  idem: string
}

interface State {
  users: Record<string, User>
  missions: Mission[]
  contributions: Contribution[]
  seq: number
  /** Penawaran tukar kuota hanya sekali per periode. */
  kuotaClaimed?: boolean
  /** Program skenario Live Demo yang dipilih juri. */
  tourProgram?: T.ProgramCode
}

/** Persona tur. */
export const PERSONA = { utama: 'feisyaaa', diundang: 'hanifa', terlambat: 'dina' } as const

/** Anggota simulasi yang ikut bergabung/berdonasi saat tur mempercepat waktu. */
const TEMAN = ['markicob', 'syududu', 'mako', 'sugar', 'aye', 'chikooo', 'green', 'roller', 'infj']

function seed(): State {
  const now = Date.now()
  const u = (id: string, nickname: string, avatar: string | null, tier: T.Tier, pa = 0, tp = 0): User => ({ id, nickname, avatar, tier, pa, tp })
  const users = [
    // Saldo awal disusun agar angka sama dengan mockup: setelah tukar kuota +900 → 1.950 Poin Aksi, total 20.000.
    u('feisyaaa', 'Feisyaaa', globe, 'GOLD', 1050, 18050),
    u('hanifa', 'Hanifa', cat, 'REGULER', 500, 2000),
    u('dina', 'Dina', duck, 'PLATINUM', 0, 6800),
    u('dahlia', 'Dahlia', duck, 'DIAMOND'),
    u('reisa', 'Reisa', cat, 'GOLD'),
    u('liyley', 'liyley', globe, 'GOLD'),
    u('shane', 'SHANE', null, 'REGULER'),
    u('ahmadd', 'Ahmadd', null, 'REGULER'),
    u('diva', 'Diva', null, 'REGULER'),
    u('meisya', 'Meisya', null, 'REGULER'),
    u('zaid', 'zaid', null, 'REGULER'),
    u('markicob', 'MARKICOB', duck, 'GOLD'),
    u('syududu', 'SYUDUDU', cat, 'REGULER'),
    u('mako', 'Mako mako', globe, 'REGULER'),
    u('sugar', 'sugar honey tea', null, 'REGULER'),
    u('aye', 'AYE-AYE', null, 'REGULER'),
    u('chikooo', 'Chikooo', null, 'REGULER'),
    u('green', 'Green', null, 'REGULER'),
    u('roller', 'rollerblade', null, 'REGULER'),
    u('infj', 'INFJ', null, 'REGULER'),
  ]
  const s: State = { users: Object.fromEntries(users.map((x) => [x.id, x])), missions: [], contributions: [], seq: 1 }

  const team = (name: string, status: T.MissionStatus, target: number, ageDays: number, gifts: [string, number][]) => {
    const createdAt = now - ageDays * DAY
    const m: Mission = {
      id: `sb-m${s.seq++}`,
      program: 'JAGA_BUMI',
      teamName: name,
      code: `SB-${name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)}`,
      status,
      target,
      createdAt,
      deadline: createdAt + DURASI,
      members: gifts.map(([userId], i) => ({ userId, role: i === 0 ? 'CREATOR' : 'MEMBER', joinedAt: createdAt + i * 3600000 })),
      reservations: [],
    }
    s.missions.push(m)
    gifts.forEach(([userId, amount], i) =>
      record(s, { userId, missionId: m.id, kind: i === 0 ? 'TEAM_CREATE' : 'TEAM_JOIN', amount, pa: 0, tp: amount, at: createdAt + i * 3600000 }),
    )
  }
  team('Pejuang Bibit', 'COMPLETED', 150000, 40, [['dahlia', 60000], ['reisa', 50000], ['liyley', 40000]])
  team('Kantor Hijau', 'ACTIVE', 100000, 20, [['shane', 36000], ['ahmadd', 28000]])
  team('Kelas 12 IPA', 'COMPLETED', 50000, 30, [['diva', 25000], ['meisya', 14000], ['zaid', 11000]])
  // Misi lama Feisyaaa yang gagal (lewat 4 bulan), muncul di Progress Report & "MISI GAGAL" Rekap.
  team('Embun Pagi', 'SETTLED', 50000, 150, [['feisyaaa', 2000], ['dina', 3000]])
  for (const [userId, amount] of [['dahlia', 55000], ['reisa', 50000], ['liyley', 35000], ['shane', 30000], ['ahmadd', 25000], ['diva', 20000], ['meisya', 12000], ['zaid', 10000]] as const) {
    record(s, { userId, missionId: null, kind: 'INDIVIDUAL', amount, pa: amount, tp: 0, at: now - 5 * DAY })
  }
  return s
}

function record(s: State, c: Omit<Contribution, 'id' | 'idem' | 'program'> & { idem?: string; program?: T.ProgramCode }) {
  const program = c.program ?? (c.missionId ? s.missions.find((m) => m.id === c.missionId)!.program : 'JAGA_BUMI')
  const full: Contribution = { ...c, program, id: `sb-c${s.seq++}`, idem: c.idem ?? `seed-${s.seq}` }
  s.contributions.push(full)
  return full
}

let memory: State | null = null
let activeMemory = false

function read<V>(key: string): V | null {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as V) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Mode privat / penyimpanan diblokir: state tetap di memori.
  }
}

function state(): State {
  if (!memory) memory = read<State>(STATE_KEY) ?? seed()
  return memory
}

/** Ubah state lalu simpan; galat dilempar sebelum apa pun tersimpan. */
function tx<R>(fn: (s: State) => R): R {
  const draft = structuredClone(state())
  const result = fn(draft)
  memory = draft
  write(STATE_KEY, draft)
  return result
}

const fail = (code: T.ErrorCode, message: string): never => {
  throw new ApiError(code, message)
}

const user = (s: State, id: string) => s.users[id] ?? fail('NOT_FOUND', 'Akun tidak ditemukan.')
const missionById = (s: State, id: string) => s.missions.find((m) => m.id === id) ?? fail('NOT_FOUND', 'Data tidak ditemukan.')
const collected = (s: State, m: Mission) => s.contributions.filter((c) => c.missionId === m.id).reduce((a, c) => a + c.amount, 0)
const pointsIn = (s: State, m: Mission, userId: string) =>
  s.contributions.filter((c) => c.missionId === m.id && c.userId === userId).reduce((a, c) => a + c.amount, 0)
const liveReservations = (m: Mission, except?: string) => m.reservations.filter((r) => r.expires > Date.now() && r.userId !== except)
const iso = (t: number) => new Date(t).toISOString()

function validAmount(amount: number) {
  if (!Number.isInteger(amount) || amount <= 0) fail('INVALID_AMOUNT', 'Nominal harus bilangan bulat positif.')
}

/** FR-04: Poin Aksi dipakai dulu, kekurangannya ditutup Telkomsel Poin. */
function pay(u: User, amount: number) {
  const pa = Math.min(u.pa, amount)
  const tp = amount - pa
  if (tp > u.tp) fail('INSUFFICIENT_POINTS', 'Saldo poinmu belum cukup.')
  u.pa -= pa
  u.tp -= tp
  return { pa, tp }
}

function receipt(s: State, c: Contribution): T.Receipt {
  const m = c.missionId ? missionById(s, c.missionId) : null
  return {
    contribution_id: c.id,
    tx_id: `tx-${c.id}`,
    committed_at: iso(c.at),
    program: PROGRAM_LABEL[c.program],
    kind: c.kind,
    mission_id: m?.id ?? null,
    team_name: m?.teamName ?? null,
    amount: c.amount,
    pa_amount: c.pa,
    tp_amount: c.tp,
    tp_external_ref: null,
    trees: c.amount / POIN_PER_POHON,
    benih: c.amount / POIN_PER_BENIH,
    impact_unit: c.amount >= POIN_PER_POHON ? 'POHON' : 'BENIH',
    impact_text: c.program === 'SAMBUNGKAN_SENYUMAN' ? `${c.amount / POIN_PER_SEPATU} pasang sepatu` : formatDampak(c.amount),
    message: 'Donasi berhasil.',
    status: 'PENDING_SETTLEMENT',
    status_label: 'Menunggu penyaluran',
    settlement_batch_id: null,
  }
}

function summary(s: State, m: Mission): T.MissionSummary {
  const got = collected(s, m)
  return {
    id: m.id,
    team: { id: `team-${m.id}`, name: m.teamName, saved: false },
    status: m.status,
    invite_code: m.code,
    target_points: m.target,
    collected_points: got,
    remaining_points: Math.max(0, m.target - got),
    progress_pct: Math.min(100, Math.floor((got / m.target) * 100)),
    target_trees: m.target / POIN_PER_POHON,
    collected_trees: got / POIN_PER_POHON,
    deadline_at: iso(m.deadline),
    days_left: Math.max(0, Math.ceil((m.deadline - Date.now()) / DAY)),
    active_members: m.members.length,
    reserved_slots: liveReservations(m).length,
    capacity: CAPACITY,
    program: m.program,
  }
}

function options(s: State, userId: string, m: Mission | null): T.DonationOptions {
  const u = user(s, userId)
  const balance = u.pa + u.tp
  const remaining = m ? Math.max(0, m.target - collected(s, m)) : null
  const max = remaining === null ? balance : Math.min(balance, remaining)
  const min = remaining === null ? MIN : Math.min(MIN, remaining)
  return {
    poin_aksi: u.pa,
    telkomsel_poin: u.tp,
    balance,
    remaining_points: remaining,
    min_amount: min,
    max_amount: max,
    can_donate: max >= min,
    shortfall: Math.max(0, min - balance),
    quick_amounts: [50, 100, 500].map((amount) => ({
      amount,
      enabled: amount <= max,
      reason: amount > balance ? 'melebihi saldo' : remaining !== null && amount > remaining ? 'melebihi sisa target' : null,
    })),
    settle_remaining: remaining !== null && remaining < MIN ? remaining : null,
  }
}

function inviteState(s: State, userId: string, m: Mission): { state: T.InviteState; message: string } {
  const u = user(s, userId)
  if (m.status !== 'ACTIVE') return { state: 'MISSION_CLOSED', message: 'Misi tim ini sudah selesai.' }
  if (m.members.some((x) => x.userId === userId)) return { state: 'ALREADY_MEMBER', message: 'Kamu sudah jadi anggota tim ini.' }
  if (liveReservations(m).some((r) => r.userId === userId)) return { state: 'RESERVED', message: '' }
  if (m.members.length + liveReservations(m, userId).length >= CAPACITY) return { state: 'TEAM_FULL', message: 'Tim penuh. Yuk buat tim baru!' }
  if (u.pa + u.tp < MIN) return { state: 'INSUFFICIENT_POINTS', message: 'Saldo poinmu belum cukup untuk bergabung.' }
  return { state: 'CAN_JOIN', message: '' }
}

function detail(s: State, m: Mission, userId?: string): T.MissionDetail {
  const members = m.members
    .map((x) => ({ ...x, points: pointsIn(s, m, x.userId), u: user(s, x.userId) }))
    .sort((a, b) => b.points - a.points || a.joinedAt - b.joinedAt)
  const me = members.find((x) => x.userId === userId)
  const events: T.MissionEvent[] = [
    ...m.members.map((x) => ({ type: 'JOINED' as const, userId: x.userId, amount: null, at: x.joinedAt })),
    ...s.contributions.filter((c) => c.missionId === m.id).map((c) => ({ type: 'CONTRIBUTION' as const, userId: c.userId, amount: c.amount, at: c.at })),
  ]
    .sort((a, b) => b.at - a.at)
    .map((e, i) => ({ id: i + 1, type: e.type, user_id: e.userId, nickname: user(s, e.userId).nickname, amount: e.amount, data: {}, created_at: iso(e.at) }))
  return {
    ...summary(s, m),
    members: members.map((x, i) => ({
      rank: i + 1,
      user_id: x.userId,
      nickname: x.u.nickname,
      avatar: x.u.avatar,
      role: x.role,
      total_points: x.points,
      is_me: x.userId === userId,
    })),
    events,
    me: me ? { role: me.role, status: 'ACTIVE', total_points: me.points } : null,
    my_refund: null,
    options: userId ? options(s, userId, m) : null,
  }
}

function row(rank: number, id: string, name: string, avatar: string | null, points: number, isMe: boolean): T.LeaderboardRow {
  return { rank, id, display_name: name, avatar, points, trees: points / POIN_PER_POHON, is_me: isMe }
}

function rank(rows: Omit<T.LeaderboardRow, 'rank'>[]) {
  return rows
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .map((r, i) => ({ ...r, rank: i + 1 }))
}

/** Implementasi `api.*` yang dipakai layar, dengan kontrak sama seperti RPC Supabase. */
export const sandboxApi = {
  async wallet(userId: string): Promise<T.Wallet> {
    const u = user(state(), userId)
    return { poin_aksi: u.pa, telkomsel_poin: u.tp, total: u.pa + u.tp }
  },
  async mission(missionId: string, userId?: string): Promise<T.MissionDetail> {
    const s = state()
    return detail(s, missionById(s, missionId), userId)
  },
  async invite(userId: string, inviteCode: string): Promise<T.Invite> {
    const s = state()
    const m = s.missions.find((x) => x.code === inviteCode)
    if (!m) return { state: 'NOT_FOUND', message: 'Tautan undangan tidak ditemukan.' }
    return { ...inviteState(s, userId, m), mission: summary(s, m), options: options(s, userId, m) }
  },
  async leaderboard(type: T.LeaderboardType, userId: string, opts: { missionId?: string; period?: T.LeaderboardPeriod; limit?: number } = {}): Promise<T.Leaderboard> {
    const s = state()
    let rows: T.LeaderboardRow[]
    if (type === 'TEAM_INTERNAL') {
      const m = missionById(s, opts.missionId ?? '')
      rows = rank(m.members.map((x) => {
        const u = user(s, x.userId)
        return row(0, u.id, u.nickname, u.avatar, pointsIn(s, m, u.id), u.id === userId)
      }))
    } else if (type === 'INDIVIDUAL') {
      rows = rank(Object.values(s.users).map((u) =>
        row(0, u.id, u.nickname, u.avatar, s.contributions.filter((c) => c.userId === u.id).reduce((a, c) => a + c.amount, 0), u.id === userId),
      ))
    } else {
      rows = rank(s.missions
        .filter((m) => m.status === 'ACTIVE' || m.status === 'COMPLETED')
        .map((m) => row(0, m.id, `Tim ${m.teamName}`, null, collected(s, m), m.members.some((x) => x.userId === userId))))
    }
    return {
      type,
      period: opts.period ?? 'ALL',
      updated_at: new Date().toISOString(),
      rows: rows.slice(0, opts.limit ?? 50),
      me: rows.find((r) => r.is_me) ?? null,
    }
  },
  async myDonations(userId: string, filter: 'ALL' | 'INDIVIDUAL' | 'TEAM' = 'ALL'): Promise<T.MyDonations> {
    const s = state()
    const items = s.contributions
      .filter((c) => c.userId === userId && (filter === 'ALL' || (filter === 'INDIVIDUAL') === (c.kind === 'INDIVIDUAL')))
      .sort((a, b) => b.at - a.at)
    const total = items.reduce((a, c) => a + c.amount, 0)
    return {
      summary: { total_points: total, impact_points: total, impact_text: formatDampak(total), trees: total / POIN_PER_POHON },
      items: items.map((c) => receipt(s, c)),
    }
  },
  async myTeams(userId: string): Promise<T.MyTeams> {
    const s = state()
    const mine = s.missions.filter((m) => m.members.some((x) => x.userId === userId)).sort((a, b) => b.createdAt - a.createdAt)
    return {
      missions: mine.map((m) => ({
        ...summary(s, m),
        my_role: m.members.find((x) => x.userId === userId)!.role,
        my_status: 'ACTIVE' as const,
        my_points: pointsIn(s, m, userId),
      })),
      saved_teams: [],
      active_teams: mine.filter((m) => m.status === 'ACTIVE').length,
    }
  },
  async donate(userId: string, amount: number, idempotencyKey: string, program: T.ProgramCode = 'JAGA_BUMI'): Promise<T.Receipt> {
    return tx((s) => {
      const again = s.contributions.find((c) => c.userId === userId && c.idem === idempotencyKey)
      if (again) return receipt(s, again)
      validAmount(amount)
      if (amount < MIN) fail('BELOW_MINIMUM', 'Minimal donasi 50 poin.')
      const paid = pay(user(s, userId), amount)
      return receipt(s, record(s, { userId, program, missionId: null, kind: 'INDIVIDUAL', amount, ...paid, at: Date.now(), idem: idempotencyKey }))
    })
  },
  async createTeam(input: {
    userId: string
    teamName: string
    targetPoints: number
    amount: number
    idempotencyKey: string
    acceptTnc: boolean
    acceptTimeoutClause: boolean
    program?: T.ProgramCode
  }): Promise<T.TeamResult> {
    return tx((s) => {
      const again = s.contributions.find((c) => c.userId === input.userId && c.idem === input.idempotencyKey)
      if (again) return { receipt: receipt(s, again), mission: summary(s, missionById(s, again.missionId!)) }
      const name = input.teamName.trim()
      if (name.length < 3 || name.length > 40) fail('INVALID_AMOUNT', 'Nama tim 3–40 karakter.')
      if (input.targetPoints < 5000 || input.targetPoints > 500000 || input.targetPoints % 5000 !== 0) {
        fail('INVALID_TARGET', 'Target misi harus kelipatan 0,1 pohon (5.000 poin), maksimal 10 pohon.')
      }
      validAmount(input.amount)
      if (input.amount < MIN) fail('BELOW_MINIMUM', 'Minimal donasi 50 poin.')
      if (input.amount > input.targetPoints) fail('TARGET_EXCEEDED', 'Nominal melebihi target tim.')
      if (!input.acceptTnc || !input.acceptTimeoutClause) fail('CONSENT_REQUIRED', 'Centang S&K Donasi Tim dan persetujuan klausul timeout 50:50.')
      // FR-21: tim hanya tercatat bila kontribusi pemrakarsa sukses (pay gagal → tidak ada yang tersimpan).
      const paid = pay(user(s, input.userId), input.amount)
      const now = Date.now()
      const m: Mission = {
        id: `sb-m${s.seq++}`,
        program: input.program ?? 'JAGA_BUMI',
        teamName: name,
        code: `SB-${name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)}-${s.seq}`,
        status: 'ACTIVE',
        target: input.targetPoints,
        createdAt: now,
        deadline: now + DURASI,
        members: [{ userId: input.userId, role: 'CREATOR', joinedAt: now }],
        reservations: [],
      }
      s.missions.push(m)
      const c = record(s, { userId: input.userId, missionId: m.id, kind: 'TEAM_CREATE', amount: input.amount, ...paid, at: now, idem: input.idempotencyKey })
      if (collected(s, m) >= m.target) m.status = 'COMPLETED'
      return { receipt: receipt(s, c), mission: summary(s, m) }
    })
  },
  async reserveSlot(userId: string, missionId: string): Promise<T.Reservation> {
    return tx((s) => {
      const m = missionById(s, missionId)
      const st = inviteState(s, userId, m)
      if (st.state !== 'CAN_JOIN' && st.state !== 'RESERVED') fail(st.state as T.ErrorCode, st.message)
      // FR-32: slot dipesan atomik; maksimal 10 anggota termasuk reservasi aktif.
      const expires = Date.now() + RESERVASI
      m.reservations = [...liveReservations(m, userId), { userId, expires }]
      return { reservation_id: `res-${userId}-${m.id}`, expires_at: iso(expires), mission: summary(s, m), options: options(s, userId, m) }
    })
  },
  async contribute(input: {
    userId: string
    missionId: string
    amount: number
    idempotencyKey: string
    acceptTnc?: boolean
    acceptTimeoutClause?: boolean
  }): Promise<T.TeamResult> {
    return tx((s) => {
      const again = s.contributions.find((c) => c.userId === input.userId && c.idem === input.idempotencyKey)
      if (again) return { receipt: receipt(s, again), mission: summary(s, missionById(s, input.missionId)) }
      const m = missionById(s, input.missionId)
      if (m.status !== 'ACTIVE') fail('MISSION_CLOSED', 'Misi tim ini sudah selesai.')
      const member = m.members.some((x) => x.userId === input.userId)
      if (!member) {
        if (!liveReservations(m).some((r) => r.userId === input.userId)) fail('RESERVATION_EXPIRED', 'Waktu pemesanan slot (5 menit) habis. Silakan gabung ulang.')
        if (!input.acceptTnc || !input.acceptTimeoutClause) fail('CONSENT_REQUIRED', 'Centang S&K Donasi Tim dan persetujuan klausul timeout 50:50.')
      }
      validAmount(input.amount)
      const remaining = m.target - collected(s, m)
      if (input.amount > remaining) fail('TARGET_EXCEEDED', 'Nominal melebihi sisa target tim. Ubah nominalmu.')
      if (input.amount < Math.min(MIN, remaining)) fail('BELOW_MINIMUM', `Minimal donasi ${Math.min(MIN, remaining)} poin.`)
      const paid = pay(user(s, input.userId), input.amount)
      const now = Date.now()
      if (!member) {
        m.members.push({ userId: input.userId, role: 'MEMBER', joinedAt: now })
        m.reservations = liveReservations(m, input.userId)
      }
      const c = record(s, {
        userId: input.userId,
        missionId: m.id,
        kind: member ? 'TEAM_TOPUP' : 'TEAM_JOIN',
        amount: input.amount,
        ...paid,
        at: now,
        idem: input.idempotencyKey,
      })
      // FR-50: target tercapai → misi selesai.
      if (collected(s, m) >= m.target) m.status = 'COMPLETED'
      return { receipt: receipt(s, c), mission: summary(s, m) }
    })
  },
}

export const sandboxDemo = {
  async users(): Promise<T.DemoUser[]> {
    const s = state()
    return Object.values(s.users).map((u) => ({
      id: u.id,
      nickname: u.nickname,
      avatar: u.avatar,
      tier: u.tier,
      verified: true,
      number_active: true,
      show_anonymous: false,
      active_teams: s.missions.filter((m) => m.status === 'ACTIVE' && m.members.some((x) => x.userId === u.id)).length,
      team_limit: 3,
      poin_aksi: u.pa,
      telkomsel_poin: u.tp,
      total: u.pa + u.tp,
    }))
  },
  async missions(): Promise<T.DemoMission[]> {
    const s = state()
    return s.missions.map((m) => ({
      id: m.id,
      invite_code: m.code,
      status: m.status,
      target_points: m.target,
      collected_points: collected(s, m),
      team: { name: m.teamName },
      initiator: { nickname: user(s, m.members[0].userId).nickname },
    }))
  },
}

/** Kontrol sandbox untuk Live Demo (bukan bagian produk). */
export const sandbox = {
  active: () => activeMemory || read<boolean>(ACTIVE_KEY) === true,
  start(program: T.ProgramCode = 'JAGA_BUMI') {
    memory = { ...seed(), tourProgram: program }
    write(STATE_KEY, memory)
    activeMemory = true
    write(ACTIVE_KEY, true)
  },
  stop() {
    activeMemory = false
    memory = null
    write(ACTIVE_KEY, null)
    write(STATE_KEY, null)
  },
  /** Tukar sisa kuota (H- konversi): kredit Poin Aksi (non-rollover) atau Telkomsel Poin (rollover). */
  convertKuota(userId: string, credit: { pa?: number; tp?: number }) {
    tx((s) => {
      if (s.kuotaClaimed) return
      s.kuotaClaimed = true
      const u = user(s, userId)
      u.pa += credit.pa ?? 0
      u.tp += credit.tp ?? 0
    })
  },
  /** Program skenario Live Demo yang sedang berjalan. */
  tourProgram(): T.ProgramCode {
    return state().tourProgram ?? 'JAGA_BUMI'
  },
  /** Misi terbaru tempat pengguna menjadi anggota (untuk Rekap di skenario donasi mandiri). */
  latestMissionOf(userId: string) {
    return [...state().missions].reverse().find((m) => m.members.some((x) => x.userId === userId)) ?? null
  },
  /** Simulasi waktu berjalan: donasi individu berikutnya menggenapkan total sampai `target` poin. */
  topUpIndividual(userId: string, program: T.ProgramCode, target: number) {
    tx((s) => {
      const total = s.contributions.filter((c) => c.userId === userId && c.kind === 'INDIVIDUAL' && c.program === program).reduce((a, c) => a + c.amount, 0)
      if (total >= target) return
      const amount = target - total
      record(s, { userId, program, missionId: null, kind: 'INDIVIDUAL', amount, pa: 0, tp: amount, at: Date.now() })
    })
  },
  /** Misi tim terbaru yang dibuat persona utama. */
  tourMission() {
    const s = state()
    return [...s.missions].reverse().find((m) => m.members[0]?.userId === PERSONA.utama && m.status !== 'SETTLED') ?? null
  },
  /**
   * Teman simulasi bergabung sampai tim penuh (10/10). Sumbangan dibagi proporsional dari sisa
   * target (menyisakan 10%) agar misi belum tercapai saat tim penuh, berapa pun targetnya.
   */
  fillTeam(missionId: string) {
    tx((s) => {
      const m = missionById(s, missionId)
      const joining = TEMAN.filter((id) => !m.members.some((x) => x.userId === id)).slice(0, Math.max(0, CAPACITY - m.members.length))
      if (m.status !== 'ACTIVE' || joining.length === 0) return
      const budget = Math.max(0, m.target - collected(s, m) - Math.ceil(m.target * 0.1))
      const weights = [1.4, 1.2, 1.1, 1, 1, 0.9, 0.8, 0.7, 0.6].slice(0, joining.length)
      const sum = weights.reduce((a, w) => a + w, 0)
      joining.forEach((id, i) => {
        const amount = Math.max(MIN, Math.floor((budget * weights[i]) / sum / 50) * 50)
        const at = Date.now() + i
        m.members.push({ userId: id, role: 'MEMBER', joinedAt: at })
        record(s, { userId: id, missionId: m.id, kind: 'TEAM_JOIN', amount, pa: amount, tp: 0, at })
      })
      if (collected(s, m) >= m.target) m.status = 'COMPLETED'
    })
  },
  /** Anggota simulasi melunasi sisa target sehingga misi tercapai. */
  completeMission(missionId: string) {
    tx((s) => {
      const m = missionById(s, missionId)
      if (m.status !== 'ACTIVE') return
      const helpers = m.members.filter((x) => TEMAN.includes(x.userId))
      const payers = helpers.length ? helpers : m.members
      let remaining = m.target - collected(s, m)
      payers.forEach((x, i) => {
        const amount = i === payers.length - 1 ? remaining : Math.floor(remaining / (payers.length - i) / 50) * 50
        if (amount <= 0) return
        remaining -= amount
        record(s, { userId: x.userId, missionId: m.id, kind: 'TEAM_TOPUP', amount, pa: amount, tp: 0, at: Date.now() + i })
      })
      m.status = 'COMPLETED'
    })
  },
}
