import { beforeEach, describe, expect, it } from 'vitest'
import { PERSONA, sandbox, sandboxApi } from './sandbox'

const team = (overrides: Partial<Parameters<typeof sandboxApi.createTeam>[0]> = {}) =>
  sandboxApi.createTeam({
    userId: PERSONA.utama,
    teamName: 'CACACA',
    targetPoints: 50000,
    amount: 5000,
    idempotencyKey: crypto.randomUUID(),
    acceptTnc: true,
    acceptTimeoutClause: true,
    ...overrides,
  })

describe('sandbox Live Demo', () => {
  beforeEach(() => sandbox.start())

  it('FR-04: Poin Aksi dipotong dulu, sisanya Telkomsel Poin', async () => {
    const r = await sandboxApi.donate(PERSONA.utama, 10000, 'k1')
    expect([r.pa_amount, r.tp_amount]).toEqual([1050, 8950])
    const w = await sandboxApi.wallet(PERSONA.utama)
    expect([w.poin_aksi, w.telkomsel_poin]).toEqual([0, 18050 - 8950])
  })

  it('FR-16: kunci idempoten yang sama tidak memotong dua kali', async () => {
    await sandboxApi.donate(PERSONA.utama, 5000, 'sama')
    await sandboxApi.donate(PERSONA.utama, 5000, 'sama')
    expect((await sandboxApi.myDonations(PERSONA.utama, 'INDIVIDUAL')).summary.total_points).toBe(5000)
  })

  it('tukar kuota hanya sekali', async () => {
    sandbox.convertKuota(PERSONA.utama, { pa: 900 })
    sandbox.convertKuota(PERSONA.utama, { pa: 900 })
    expect((await sandboxApi.wallet(PERSONA.utama)).poin_aksi).toBe(1950)
  })

  it('FR-20/21: tim wajib 2 persetujuan dan hanya tercatat bila kontribusi pertama sukses', async () => {
    await expect(team({ acceptTimeoutClause: false })).rejects.toMatchObject({ code: 'CONSENT_REQUIRED' })
    await expect(team({ amount: 50000 })).rejects.toMatchObject({ code: 'INSUFFICIENT_POINTS' })
    expect(sandbox.tourMission()).toBeNull()
    await team()
    expect(sandbox.tourMission()?.teamName).toBe('CACACA')
  })

  it('FR-32: tim maksimal 10 anggota, pengguna ke-11 melihat TEAM_FULL', async () => {
    const { mission } = await team()
    sandbox.fillTeam(mission.id)
    const detail = await sandboxApi.mission(mission.id)
    expect(detail.active_members).toBe(10)
    expect((await sandboxApi.invite(PERSONA.terlambat, mission.invite_code)).state).toBe('TEAM_FULL')
    await expect(sandboxApi.reserveSlot(PERSONA.terlambat, mission.id)).rejects.toMatchObject({ code: 'TEAM_FULL' })
  })

  it('FR-30/32: gabung butuh reservasi slot dan persetujuan', async () => {
    const { mission } = await team()
    const join = { userId: PERSONA.diundang, missionId: mission.id, amount: 500, idempotencyKey: 'j', acceptTnc: true, acceptTimeoutClause: true }
    await expect(sandboxApi.contribute(join)).rejects.toMatchObject({ code: 'RESERVATION_EXPIRED' })
    await sandboxApi.reserveSlot(PERSONA.diundang, mission.id)
    await expect(sandboxApi.contribute({ ...join, acceptTnc: false })).rejects.toMatchObject({ code: 'CONSENT_REQUIRED' })
    const res = await sandboxApi.contribute(join)
    expect(res.mission.active_members).toBe(2)
  })

  it('FR-41/50: nominal dibatasi sisa target dan misi selesai saat target tercapai', async () => {
    const { mission } = await team()
    await expect(sandboxApi.contribute({ userId: PERSONA.utama, missionId: mission.id, amount: 46000, idempotencyKey: 'x' })).rejects.toMatchObject({
      code: 'TARGET_EXCEEDED',
    })
    sandbox.fillTeam(mission.id)
    sandbox.completeMission(mission.id)
    const done = await sandboxApi.mission(mission.id)
    expect(done.status).toBe('COMPLETED')
    expect(done.collected_points).toBe(50000)
  })

  it('Sambungkan Senyuman: program skenario tersimpan dan donasi tercatat per program', async () => {
    sandbox.start('SAMBUNGKAN_SENYUMAN')
    expect(sandbox.tourProgram()).toBe('SAMBUNGKAN_SENYUMAN')
    const r = await sandboxApi.donate(PERSONA.utama, 1000, 's1', 'SAMBUNGKAN_SENYUMAN')
    expect(r.program).toBe('Sambungkan Senyuman')
  })

  it('simulasi menggenapkan donasi individu Jaga Bumi sampai 1 pohon', async () => {
    await sandboxApi.donate(PERSONA.utama, 10000, 'b1')
    sandbox.topUpIndividual(PERSONA.utama, 'JAGA_BUMI', 50000)
    expect((await sandboxApi.myDonations(PERSONA.utama, 'INDIVIDUAL')).summary.total_points).toBe(50000)
  })

  it('tim Sambungkan Senyuman (target 5.000) tetap bisa penuh sebelum target tercapai', async () => {
    const { mission } = await team({ program: 'SAMBUNGKAN_SENYUMAN', targetPoints: 5000, amount: 1000 })
    expect(mission.program).toBe('SAMBUNGKAN_SENYUMAN')
    sandbox.fillTeam(mission.id)
    const full = await sandboxApi.mission(mission.id)
    expect([full.active_members, full.status]).toEqual([10, 'ACTIVE'])
    sandbox.completeMission(mission.id)
    expect((await sandboxApi.mission(mission.id)).collected_points).toBe(5000)
  })
})
