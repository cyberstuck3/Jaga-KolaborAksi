// Tes backend: menjalankan migration Supabase di Postgres (PGlite) lokal,
// lalu memverifikasi aturan PRD (FR-xx) dan edge case (E1–E12).
import { PGlite } from '@electric-sql/pglite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

const MIGRATIONS = join(import.meta.dirname, '..', 'migrations')

let db: PGlite
let seed: { kantor_hijau: string; pejuang_bibit: string; kelas_12_ipa: string; sepeda_pagi: string }

type Json = any // eslint-disable-line @typescript-eslint/no-explicit-any

async function rpc(fn: string, ...args: unknown[]): Promise<Json> {
  const params = args.map((_, i) => `$${i + 1}`).join(', ')
  const res = await db.query<{ r: Json }>(`select ${fn}(${params}) as r`, args)
  return res.rows[0].r
}

async function rpcError(fn: string, ...args: unknown[]): Promise<{ code: string; hint: string; detail: Json }> {
  try {
    await rpc(fn, ...args)
  } catch (e) {
    const err = e as { message: string; hint?: string; detail?: string }
    return { code: err.message, hint: err.hint ?? '', detail: err.detail ? JSON.parse(err.detail) : {} }
  }
  throw new Error(`${fn} seharusnya gagal`)
}

async function sql<T = Json>(query: string, args: unknown[] = []): Promise<T[]> {
  return (await db.query<T>(query, args)).rows
}

const wallet = (user: string) => rpc('get_wallet', user)
const audit = async () => (await rpc('get_audit')).checks

beforeAll(async () => {
  db = new PGlite()
  await db.exec('create role anon; create role authenticated;')
  for (const file of readdirSync(MIGRATIONS).sort()) {
    await db.exec(readFileSync(join(MIGRATIONS, file), 'utf8'))
  }
})

beforeEach(async () => {
  seed = (await rpc('demo_reset')).missions
})

describe('data contoh', () => {
  it('lolos semua cek integritas', async () => {
    expect(await audit()).toEqual({
      ledger_balanced: true,
      no_negative_user_balance: true,
      no_mission_over_capacity: true,
      no_mission_over_target: true,
      escrow_matches_contributions: true,
      settlement_pending_matches: true,
    })
  })

  it('menyiapkan skenario demo', async () => {
    const bibit = await rpc('get_mission', seed.pejuang_bibit, 'nadia')
    expect(bibit.active_members).toBe(9)
    const kelas = await rpc('get_mission', seed.kelas_12_ipa, 'dina')
    expect(kelas.remaining_points).toBe(30)
    const kantor = await rpc('get_mission', seed.kantor_hijau, 'raka')
    expect(kantor.status).toBe('ACTIVE')
    expect(kantor.days_left).toBeGreaterThan(0)
    expect(kantor.days_left).toBeLessThanOrEqual(7)
  })
})

describe('donasi individu', () => {
  it('FR-04: Poin Aksi dipakai dulu, kekurangan dari Telkomsel Poin', async () => {
    expect(await wallet('nadia')).toMatchObject({ poin_aksi: 250, telkomsel_poin: 200 })
    const r = await rpc('donate', 'nadia', 300, 'k1')
    expect(r).toMatchObject({ pa_amount: 250, tp_amount: 50, amount: 300, status: 'PENDING_SETTLEMENT' })
    expect(r.message).toBe('Berhasil, kamu mendapatkan 0,06 Benih')
    expect(await wallet('nadia')).toMatchObject({ poin_aksi: 0, telkomsel_poin: 150 })
  })

  it('FR-15: satuan Pohon bila ≥ 1 pohon', async () => {
    const r = await rpc('donate', 'bima', 50000, 'k1')
    expect(r.message).toBe('Berhasil, kamu mendapatkan 1,000 Pohon')
  })

  it('FR-16: tap ganda dengan idempotency key yang sama hanya memotong sekali', async () => {
    const a = await rpc('donate', 'raka', 100, 'same-key')
    const b = await rpc('donate', 'raka', 100, 'same-key')
    expect(b.contribution_id).toBe(a.contribution_id)
    expect((await wallet('raka')).total).toBe(26200 - 6000 - 500 - 100)
  })

  it('FR-12: minimum 50 poin dan saldo harus cukup', async () => {
    expect((await rpcError('donate', 'raka', 49, 'k1')).code).toBe('BELOW_MINIMUM')
    const e = await rpcError('donate', 'nadia', 1000, 'k2')
    expect(e.code).toBe('INSUFFICIENT_POINTS')
    expect(e.detail.shortfall).toBe(550)
  })

  it('FR-02: akun belum terverifikasi atau nomor tidak aktif ditolak', async () => {
    expect((await rpcError('donate', 'sari', 50, 'k1')).detail.reason).toBe('NOT_VERIFIED')
    expect((await rpcError('donate', 'tono', 50, 'k1')).detail.reason).toBe('NUMBER_INACTIVE')
  })

  it('E5: Telkomsel Poin gangguan → tidak ada poin terpotong sama sekali', async () => {
    await rpc('demo_set_tp_adapter', true)
    expect((await rpcError('donate', 'nadia', 300, 'k1')).code).toBe('POINT_SOURCE_UNAVAILABLE')
    expect(await wallet('nadia')).toMatchObject({ poin_aksi: 250, telkomsel_poin: 200 })
    // Nominal yang cukup dibayar Poin Aksi tetap berjalan (Bagian 4.9).
    expect((await rpc('donate', 'nadia', 200, 'k2')).tp_amount).toBe(0)
  })
})

describe('buat tim', () => {
  const create = (user: string, target: number, amount: number, key: string, consent = true) =>
    rpc('create_team', user, 'Tim Uji', target, amount, key, consent, consent, 'tes')

  it('FR-20: consent klausul timeout wajib', async () => {
    expect((await rpcError('create_team', 'raka', 'Tim Uji', 5000, 50, 'k1', true, false, null)).code)
      .toBe('CONSENT_REQUIRED')
  })

  it('FR-22: target kelipatan 5.000 poin, maksimal 10 pohon', async () => {
    expect((await rpcError('create_team', 'raka', 'Tim Uji', 7000, 50, 'k1', true, true, null)).code)
      .toBe('INVALID_TARGET')
    expect((await rpcError('create_team', 'bima', 'Tim Uji', 505000, 50, 'k1', true, true, null)).code)
      .toBe('INVALID_TARGET')
  })

  it('FR-21/25: misi ACTIVE dengan deadline 23.59.59 WIB 4 bulan kemudian', async () => {
    const r = await create('raka', 50000, 100, 'k1')
    expect(r.mission).toMatchObject({ status: 'ACTIVE', active_members: 1, collected_points: 100 })
    const [row] = await sql(
      `select to_char(deadline_at at time zone 'Asia/Jakarta', 'HH24:MI:SS') as t,
              (deadline_at at time zone 'Asia/Jakarta')::date
                = ((app_now() at time zone 'Asia/Jakarta')::date + interval '4 months')::date as same_date
       from missions where id = $1`, [r.mission.id])
    expect(row).toEqual({ t: '23:59:59', same_date: true })
  })

  it('FR-21: gagal bayar → tidak ada tim yang terbentuk', async () => {
    const before = await sql('select count(*)::int as n from teams')
    await rpcError('create_team', 'nadia', 'Tim Uji', 5000, 5000, 'k1', true, true, null)
    expect(await sql('select count(*)::int as n from teams')).toEqual(before)
  })

  it('FR-46/E8: batas tim aktif sesuai tier (Reguler 2)', async () => {
    await create('nadia', 5000, 50, 'k1')
    await create('nadia', 5000, 50, 'k2')
    const e = await rpcError('create_team', 'nadia', 'Tim Uji', 5000, 50, 'k3', true, true, null)
    expect(e.code).toBe('TEAM_LIMIT_REACHED')
    expect(e.hint).toBe('Batas tim aktifmu (Reguler: 2) sudah tercapai.')
  })
})

describe('gabung tim & slot terakhir', () => {
  it('E1: dua orang berebut slot terakhir → hanya satu yang lolos', async () => {
    const r = await rpc('demo_race_last_slot', seed.pejuang_bibit, 'nadia', 'raka')
    expect(r.results).toEqual([
      { user_id: 'nadia', ok: true },
      { user_id: 'raka', ok: false, code: 'TEAM_FULL' },
    ])
    expect(r.mission).toMatchObject({ active_members: 9, reserved_slots: 1 })
  })

  it('E6/FR-33: reservasi kedaluwarsa setelah 5 menit dan slot dilepas', async () => {
    await rpc('reserve_slot', 'nadia', seed.pejuang_bibit)
    expect((await rpc('get_invite', 'raka', (await rpc('get_mission', seed.pejuang_bibit)).invite_code)).state)
      .toBe('TEAM_FULL')
    await rpc('demo_time_travel', 0, 0, 6)
    expect((await rpcError('contribute', 'nadia', seed.pejuang_bibit, 50, 'k1', true, true, null)).code)
      .toBe('RESERVATION_EXPIRED')
    await rpc('reserve_slot', 'raka', seed.pejuang_bibit)
    expect(await wallet('nadia')).toMatchObject({ poin_aksi: 250, telkomsel_poin: 200 })
  })

  it('FR-30: resmi bergabung setelah kontribusi pertama, dengan consent', async () => {
    await rpc('reserve_slot', 'nadia', seed.pejuang_bibit)
    expect((await rpcError('contribute', 'nadia', seed.pejuang_bibit, 50, 'k1', false, false, null)).code)
      .toBe('CONSENT_REQUIRED')
    const r = await rpc('contribute', 'nadia', seed.pejuang_bibit, 100, 'k2', true, true, null)
    expect(r.receipt).toMatchObject({ kind: 'TEAM_JOIN', status: 'HELD', pa_amount: 100 })
    expect(r.mission).toMatchObject({ active_members: 10, reserved_slots: 0, collected_points: 34100 })
    const consents = await sql('select clause from consents where user_id = $1 order by clause', ['nadia'])
    expect(consents.map((c) => c.clause)).toEqual(['TIMEOUT_50_50', 'TNC_DONASI_TIM'])
    // Anggota lain mendapat notifikasi.
    const [n] = await sql(`select title from notifications where user_id = 'bima' and type = 'MEMBER_JOINED' order by id desc limit 1`)
    expect(n.title).toBe('Nadia bergabung ke tim')
  })

  it('E7: membuka tautan tim sendiri → ALREADY_MEMBER', async () => {
    const code = (await rpc('get_mission', seed.pejuang_bibit)).invite_code
    expect((await rpc('get_invite', 'bima', code)).state).toBe('ALREADY_MEMBER')
  })

  it('E4: saldo < 50 dan sisa target ≥ 50 → tidak bisa bergabung', async () => {
    await rpc('donate', 'nadia', 410, 'drain')
    const code = (await rpc('get_mission', seed.pejuang_bibit)).invite_code
    const inv = await rpc('get_invite', 'nadia', code)
    expect(inv.state).toBe('INSUFFICIENT_POINTS')
  })
})

describe('batas target', () => {
  it('E3/FR-41: sisa 30 poin → tombol cepat nonaktif, muncul Lunasi sisa', async () => {
    const opt = await rpc('donation_options', 'dina', seed.kelas_12_ipa)
    expect(opt.quick_amounts.every((q: Json) => !q.enabled && q.reason === 'melebihi sisa target')).toBe(true)
    expect(opt).toMatchObject({ settle_remaining: 30, min_amount: 30, max_amount: 30 })
  })

  it('FR-40: nominal di atas sisa target ditolak dengan sisa terbaru', async () => {
    const e = await rpcError('contribute', 'dina', seed.kelas_12_ipa, 50, 'k1', false, false, null)
    expect(e).toMatchObject({ code: 'TARGET_EXCEEDED', detail: { remaining_points: 30 } })
    expect(e.hint).toBe('Sisa target sekarang 30 poin. Ubah nominalmu.')
    expect((await rpcError('contribute', 'dina', seed.kelas_12_ipa, 20, 'k2', false, false, null)).code)
      .toBe('BELOW_MINIMUM')
  })

  it('FR-50: target 100% → COMPLETED, escrow pindah ke settlement', async () => {
    const r = await rpc('contribute', 'dina', seed.kelas_12_ipa, 30, 'k1', false, false, null)
    expect(r.mission.status).toBe('COMPLETED')
    expect(r.receipt.status).toBe('PENDING_SETTLEMENT')
    const statuses = await sql('select distinct status from contributions where mission_id = $1', [seed.kelas_12_ipa])
    expect(statuses).toEqual([{ status: 'PENDING_SETTLEMENT' }])
    const [n] = await sql(`select data from notifications where user_id = 'joko' and type = 'MISSION_COMPLETED'`)
    expect(n.data.ask_save_team).toBe(true)
    // FR-35: tautan tidak menerima anggota baru.
    expect((await rpc('get_invite', 'raka', r.mission.invite_code)).state).toBe('MISSION_CLOSED')
    expect(await audit()).toMatchObject({ escrow_matches_contributions: true, settlement_pending_matches: true })
  })
})

describe('keluar tim', () => {
  it('FR-43/45: slot dibebaskan, peran pembuat pindah ke peringkat teratas', async () => {
    const r = await rpc('leave_team', 'bima', seed.pejuang_bibit)
    // Semua anggota 3.000 poin; yang lebih dulu mencapai akumulasi (Budi) di atas.
    expect(r).toMatchObject({ active_members: 8, new_creator: 'budi', collected_points: 34000 })
    expect((await rpcError('contribute', 'bima', seed.pejuang_bibit, 50, 'k1', true, true, null)).code)
      .toBe('ALREADY_LEFT')
  })
})

describe('timeout & refund 50:50', () => {
  it('FR-51: pengingat H-1 ke anggota aktif', async () => {
    await rpc('demo_jump_to_deadline', seed.kantor_hijau, 12 * 60)
    const rows = await sql(`select user_id from notifications where type = 'REMINDER_H1' order by user_id`)
    expect(rows.map((r) => r.user_id)).toEqual(['dina', 'raka'])
  })

  it('FR-52/53/44: refund pro-rata ke sumber asal, anggota keluar tanpa refund', async () => {
    const rakaBefore = await wallet('raka')
    const dinaBefore = await wallet('dina')
    await rpc('demo_jump_to_deadline', seed.kantor_hijau, -1)

    const m = await rpc('get_mission', seed.kantor_hijau, 'raka')
    expect(m.status).toBe('SETTLED')
    // Raka: K = 6.000 (PA 1.200, TP 4.800) → R = 3.000 → PA 600, TP 2.400
    expect(m.my_refund).toMatchObject({ contributed: 6000, refund_pa: 600, refund_tp: 2400, redirected: 3000 })
    const rakaAfter = await wallet('raka')
    expect(rakaAfter.poin_aksi - rakaBefore.poin_aksi).toBe(600)
    expect(rakaAfter.telkomsel_poin - rakaBefore.telkomsel_poin).toBe(2400)
    // Dina: K = 3.000 (PA 800, TP 2.200) → R = 1.500 → PA ⌊1.500×800/3.000⌋ = 400, TP 1.100
    expect((await wallet('dina')).poin_aksi - dinaBefore.poin_aksi).toBe(400)

    const refunds = await sql('select user_id, member_status, refund_pa + refund_tp as refund, redirected from mission_refunds order by user_id')
    expect(refunds).toEqual([
      { user_id: 'ayu', member_status: 'LEFT', refund: 0, redirected: 2000 },
      { user_id: 'dina', member_status: 'ACTIVE', refund: 1500, redirected: 1500 },
      { user_id: 'raka', member_status: 'ACTIVE', refund: 3000, redirected: 3000 },
    ])
    expect((await rpc('get_audit')).pools.redirect_pool).toBe(6500)

    const [n] = await sql(`select body from notifications where user_id = 'raka' and type = 'MISSION_SETTLED'`)
    expect(n.body).toBe('Total kontribusimu 6.000 poin. Dikembalikan 600 Poin Aksi + 2.400 Telkomsel Poin. 3.000 poin dialihkan ke Misi Kolektif Jaga Bumi.')
    expect(await audit()).toMatchObject({ ledger_balanced: true, escrow_matches_contributions: true })
  })

  it('E11: kontribusi setelah deadline ditolak', async () => {
    await rpc('demo_jump_to_deadline', seed.kantor_hijau, -1)
    expect((await rpcError('contribute', 'raka', seed.kantor_hijau, 100, 'k1', false, false, null)).code)
      .toBe('MISSION_EXPIRED')
  })

  it('Isu #2: porsi refund/pengalihan tidak dihitung ke dampak pengguna', async () => {
    await rpc('demo_jump_to_deadline', seed.kantor_hijau, -1)
    const d = await rpc('get_my_donations', 'raka', 'TEAM')
    expect(d.items.map((i: Json) => i.status_label)).toEqual(['Dikembalikan 50%', 'Dikembalikan 50%'])
    expect(d.summary.impact_points).toBe(500) // hanya donasi individu 500 poin
  })
})

describe('leaderboard', () => {
  it('FR-70/72: individu urut poin, anonim disamarkan', async () => {
    const lb = await rpc('get_leaderboard', 'INDIVIDUAL', 'nadia', null, 'ALL', 50)
    expect(lb.rows.slice(0, 3).map((r: Json) => r.display_name)).toEqual(['Bima', 'Gita', 'Dina'])
    expect(lb.rows.find((r: Json) => r.id === 'eka').display_name).toMatch(/^Penjaga Bumi #\d{4}$/)
    expect(lb.me).toMatchObject({ id: 'nadia', points: 50 })
  })

  it('FR-55/71: tim 1 orang dan misi timeout tidak masuk leaderboard kelompok', async () => {
    await rpc('create_team', 'raka', 'Solo Raka', 5000, 100, 'k1', true, true, null)
    await rpc('demo_jump_to_deadline', seed.kantor_hijau, -1)
    const lb = await rpc('get_leaderboard', 'GROUP', 'raka', null, 'ALL', 50)
    expect(lb.rows.map((r: Json) => r.display_name)).toEqual(['Pejuang Bibit', 'Kelas 12 IPA', 'Komunitas Sepeda Pagi'])
  })

  it('leaderboard tim bersifat privat', async () => {
    expect((await rpcError('get_leaderboard', 'TEAM_INTERNAL', 'nadia', seed.pejuang_bibit, 'ALL', 50)).code)
      .toBe('NOT_MEMBER')
    const lb = await rpc('get_leaderboard', 'TEAM_INTERNAL', 'bima', seed.pejuang_bibit, 'ALL', 50)
    expect(lb.rows[0]).toMatchObject({ display_name: 'Bima', points: 10000 })
  })
})

describe('settlement ke mitra', () => {
  it('disetor per kelipatan 5.000 poin, sisa dibawa', async () => {
    expect((await rpc('get_audit')).pools.settlement_pending).toBe(4150)
    expect((await rpc('run_settlement_batch')).batch).toBeNull()
    await rpc('contribute', 'dina', seed.kelas_12_ipa, 30, 'k1', false, false, null)
    const r = await rpc('run_settlement_batch')
    expect(r.batch).toMatchObject({ points: 10000, partner: 'JEJAKIN' })
    expect(r.pending_points).toBe(4150)
    expect(await audit()).toMatchObject({ settlement_pending_matches: true, ledger_balanced: true })
  })
})

describe('tim tersimpan', () => {
  it('FR-61/63: misi baru mengajak anggota lama, maksimal 2 misi aktif', async () => {
    const [{ team_id }] = await sql('select team_id from missions where id = $1', [seed.sepeda_pagi])
    await sql(`update app_users set tier = 'DIAMOND' where id = 'joko'`)
    const r = await rpc('start_saved_team_mission', 'joko', team_id, 5000, 100, 'k1', true, true, null)
    const [n] = await sql(`select data from notifications where user_id = 'citra' and type = 'SAVED_TEAM_INVITE'`)
    expect(n.data.invite_code).toBe(r.mission.invite_code)
    await rpc('start_saved_team_mission', 'joko', team_id, 5000, 100, 'k2', true, true, null)
    expect((await rpcError('start_saved_team_mission', 'joko', team_id, 5000, 100, 'k3', true, true, null)).code)
      .toBe('TEAM_MISSION_LIMIT')
  })
})

describe('hak akses klien publik', () => {
  const canExec = async (role: string, fn: string) =>
    (await sql<{ ok: boolean }>(`select has_function_privilege($1, $2, 'execute') as ok`, [role, fn]))[0].ok

  it('kontrol demo hanya dari SQL Editor', async () => {
    for (const fn of ['demo_reset()', 'demo_time_travel(int, int, int)', 'demo_grant_points(text, bigint, bigint)', 'run_settlement_batch()']) {
      expect(await canExec('anon', fn)).toBe(false)
    }
  })

  it('RPC aplikasi & fungsi baca tetap terbuka', async () => {
    for (const fn of ['get_wallet(text)', 'contribute(text, uuid, bigint, text, boolean, boolean, text)', 'demo_state()', 'get_audit()']) {
      expect(await canExec('anon', fn)).toBe(true)
    }
  })

  it('fungsi baru tidak otomatis terbuka', async () => {
    await db.exec('create function zz_baru() returns int language sql as $$ select 1 $$')
    expect(await canExec('anon', 'zz_baru()')).toBe(false)
    await db.exec('drop function zz_baru()')
  })
})
