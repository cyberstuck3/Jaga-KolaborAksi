import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, ApiError, isConfigured, newIdempotencyKey, type DonationOptions, type Invite, type MissionDetail } from '../api'
import { ButtonPrimary } from '../components/ButtonPrimary'
import { Checkbox } from '../components/Checkbox'
import { ChipNominal, type ChipState } from '../components/ChipNominal'
import { ChevronIcon, SproutIllustration, TreeIllustration } from '../components/icons'
import { InputPoin } from '../components/InputPoin'
import { Screen } from '../components/Screen'
import { SlotStack } from '../components/SlotStack'
import { formatDesimal, formatPoin, KG_KARBON_PER_POHON } from '../lib/format'
import { maxNominal, splitPoints, validateNominal } from '../lib/points'
import { useMissionResult, useSession, useWallet } from '../store'
import { seedMission, seedWallet } from '../store/seed'

const QUICK = [50, 100, 500]

/**
 * Layar "Mulai Bergabung" dari tautan undangan (FR-30..34, FR-40..42).
 * Satu carousel 2 slide: visual kecambah dan kartu Informasi Produk.
 * Gabung = pesan slot atomik (FR-32, E1) lalu kontribusi pertama + consent (FR-30).
 */
export default function GabungTimScreen() {
  const { teamId: inviteCode = '' } = useParams()
  const navigate = useNavigate()
  const userId = useSession((s) => s.userId)
  const setResult = useMissionResult((s) => s.set)
  const reloadWallet = useWallet((s) => s.load)

  const [invite, setInvite] = useState<Invite | null>(null)
  const [mission, setMission] = useState<MissionDetail | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [slide, setSlide] = useState(0)
  const [chip, setChip] = useState<number | null>(null)
  const [custom, setCustom] = useState<number | null>(null)
  const [acceptTnc, setAcceptTnc] = useState(false)
  const [acceptTimeout, setAcceptTimeout] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string>()
  // FR-16: satu key per niat donasi; dipakai ulang saat retry, diganti bila nominal berubah.
  const idemKey = useRef(newIdempotencyKey())

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!isConfigured) {
        setInvite({ state: 'CAN_JOIN', message: '', mission: seedMission, options: seedOptions(seedMission) })
        setMission(seedMission)
        return
      }
      try {
        const inv = await api.invite(userId, inviteCode)
        if (cancelled) return
        setInvite(inv)
        if (inv.mission) setMission(await api.mission(inv.mission.id, userId))
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Gagal memuat undangan.')
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [inviteCode, userId])

  const options = invite?.options ?? null
  const remaining = mission?.remaining_points
  const nominal = chip ?? custom
  const maks = options ? maxNominal(options.poin_aksi, options.telkomsel_poin, remaining) : 0
  const validation = nominal === null ? null : validateNominal(nominal, maks, 50, remaining)
  const canJoin = invite?.state === 'CAN_JOIN' || invite?.state === 'RESERVED'
  // TODO(design): mockup hanya ada 1 checkbox, PRD FR-20 wajib 2
  const ready = canJoin && validation?.valid === true && acceptTnc && acceptTimeout && !submitting
  const split = options && nominal ? splitPoints(options.poin_aksi, options.telkomsel_poin, nominal) : null

  const chipState = (v: number): ChipState => {
    const q = options?.quick_amounts.find((x) => x.amount === v)
    if (!q?.enabled) return 'disabled'
    return chip === v ? 'selected' : 'default'
  }

  function changeNominal(next: { chip: number | null; custom: number | null }) {
    setChip(next.chip)
    setCustom(next.custom)
    setSubmitError(undefined)
    idemKey.current = newIdempotencyKey()
  }

  async function join() {
    if (!mission || nominal === null) return
    setSubmitting(true)
    setSubmitError(undefined)
    try {
      if (!isConfigured) {
        setResult({ missionId: mission.id, teamName: mission.team.name, poinBumi: nominal, poinSesama: 0, avatar: null })
        navigate(`/tim/${mission.id}`)
        return
      }
      if (invite?.state === 'CAN_JOIN') {
        await api.reserveSlot(userId, mission.id)
        setInvite({ ...invite, state: 'RESERVED' })
      }
      const res = await api.contribute({
        userId,
        missionId: mission.id,
        amount: nominal,
        idempotencyKey: idemKey.current,
        acceptTnc,
        acceptTimeoutClause: acceptTimeout,
      })
      void reloadWallet(userId)
      setResult({
        missionId: res.mission.id,
        teamName: res.mission.team.name,
        poinBumi: res.receipt.amount,
        poinSesama: 0,
        avatar: mission.members.find((m) => m.is_me)?.avatar ?? null,
      })
      // FR-50: target tercapai → rekap; selain itu ke halaman tim.
      navigate(res.mission.status === 'COMPLETED' ? `/rekap/${res.mission.id}` : `/tim/${res.mission.id}`)
    } catch (e) {
      // FR-33: slot lepas setelah 5 menit; tap berikutnya memesan ulang.
      if (e instanceof ApiError && e.code === 'RESERVATION_EXPIRED' && invite) setInvite({ ...invite, state: 'CAN_JOIN' })
      setSubmitError(e instanceof Error ? e.message : 'Gagal bergabung. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const inviter = mission?.members.find((m) => m.role === 'CREATOR')?.nickname ?? 'Temanmu'
  const teamName = mission?.team.name.toUpperCase() ?? ''

  return (
    <Screen background="bg-gradient-to-b from-join-top via-join-mid via-55% to-join-bottom">
      {loadError && <p className="mx-6 mt-24 rounded-2xl bg-white/90 p-4 text-center text-sm text-ink">{loadError}</p>}
      {!loadError && !mission && invite?.state !== 'NOT_FOUND' && <p className="mt-24 text-center text-white">Memuat…</p>}
      {invite?.state === 'NOT_FOUND' && (
        <p className="mx-6 mt-24 rounded-2xl bg-white/90 p-4 text-center text-sm text-ink">{invite.message}</p>
      )}

      {mission && (
        <>
          <section className="px-14 pt-24 text-white">
            <h1 className="text-center text-[38px] font-extrabold leading-none">TIM {teamName}</h1>
            <p className="mt-3 text-justify text-sm leading-snug">
              {inviter} mengundangmu menghijaukan bumi. Bergabunglah bersama tim {teamName} dan tukarkan poinmu untuk
              menjadi bagian dari perubahan sekarang!
            </p>
          </section>

          <section className="relative mt-4 flex h-64 items-center justify-center" aria-roledescription="carousel">
            <button type="button" aria-label="Slide sebelumnya" onClick={() => setSlide((slide + 1) % 2)} className="absolute left-6">
              <ChevronIcon dir="left" />
            </button>
            {slide === 0 ? <SproutIllustration className="w-56" /> : <ProductInfo mission={mission} />}
            <button type="button" aria-label="Slide berikutnya" onClick={() => setSlide((slide + 1) % 2)} className="absolute right-6">
              <ChevronIcon />
            </button>
          </section>
          <div className="flex justify-center gap-1.5">
            {[0, 1].map((i) => (
              <span key={i} className={`h-1.5 rounded-full bg-white ${i === slide ? 'w-6' : 'w-1.5'}`} />
            ))}
          </div>

          <div className="mt-5 flex justify-center px-10">
            <SlotStack
              count={mission.active_members}
              avatars={mission.members.filter((m) => !m.is_me).map((m) => m.avatar)}
            />
          </div>

          <section className="mt-6 px-8">
            {!canJoin && invite && (
              <p className="mb-4 rounded-2xl bg-white/90 p-3 text-center text-sm text-ink">{invite.message}</p>
            )}
            <h2 className="text-base font-bold text-white">Masukkan Jumlah Poin</h2>
            <div className="mt-2 flex gap-3">
              {QUICK.map((v) => (
                <ChipNominal
                  key={v}
                  value={v}
                  state={chipState(v)}
                  title={options?.quick_amounts.find((q) => q.amount === v)?.reason ?? undefined}
                  onClick={() => changeNominal({ chip: chip === v ? null : v, custom: null })}
                />
              ))}
            </div>
            <div className="mt-3">
              <InputPoin value={custom} invalid={validation?.valid === false} onChange={(v) => changeNominal({ chip: null, custom: v })} />
            </div>
            <p className="mt-1.5 min-h-5 text-xs text-white" aria-live="polite">
              {validation?.valid === false
                ? validation.error
                : split && `Terpotong: ${formatPoin(split.paPakai)} Poin Aksi + ${formatPoin(split.tpPakai)} Telkomsel Poin`}
            </p>

            <div className="mt-3 flex flex-col gap-3 pl-1">
              <Checkbox checked={acceptTnc} onChange={setAcceptTnc} label="Saya telah membaca dan menyetujui Syarat & Ketentuan yang berlaku" />
              <Checkbox
                checked={acceptTimeout}
                onChange={setAcceptTimeout}
                label="Saya setuju bila misi tidak tercapai dalam 4 bulan, 50% poin saya dikembalikan dan 50% dialihkan ke Misi Kolektif Jaga Bumi"
              />
            </div>

            {submitError && <p className="mt-4 rounded-2xl bg-white/90 p-3 text-center text-sm text-brand-primary">{submitError}</p>}

            <ButtonPrimary className="mt-6" disabled={!ready} onClick={join}>
              {submitting ? 'Memproses…' : 'Mulai Bergabung'}
            </ButtonPrimary>
          </section>
        </>
      )}
    </Screen>
  )
}

/** Slide 2: progres tim dan potensi reduksi karbon (target pohon × 19,5 kg). */
function ProductInfo({ mission }: { mission: MissionDetail }) {
  return (
    <div className="flex h-60 w-[280px] items-center rounded-2xl border-4 border-white bg-product-card p-3 shadow-xl">
      <TreeIllustration className="w-24 shrink-0" />
      <div className="text-product-text">
        <p className="text-sm font-bold">INFORMASI PRODUK</p>
        <p className="text-[10px]">Tim {mission.team.name} mencapai progres</p>
        <p className="text-5xl font-extrabold leading-tight">{mission.progress_pct}%</p>
        <div className="h-4 rounded-full bg-product-text p-1">
          <div className="h-full rounded-full bg-product-bar" style={{ width: `${mission.progress_pct}%` }} />
        </div>
        <p className="mt-2 text-[10px] italic leading-tight">
          Berpotensi mereduksi {formatDesimal(mission.target_trees * KG_KARBON_PER_POHON)} Kg emisi karbon
        </p>
      </div>
    </div>
  )
}

function seedOptions(m: MissionDetail): DonationOptions {
  const balance = seedWallet.poin_aksi + seedWallet.telkomsel_poin
  return {
    poin_aksi: seedWallet.poin_aksi,
    telkomsel_poin: seedWallet.telkomsel_poin,
    balance,
    remaining_points: m.remaining_points,
    min_amount: 50,
    max_amount: Math.min(balance, m.remaining_points),
    can_donate: true,
    shortfall: 0,
    quick_amounts: QUICK.map((amount) => ({ amount, enabled: amount <= Math.min(balance, m.remaining_points), reason: null })),
    settle_remaining: null,
  }
}
