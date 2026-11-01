import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError, hasBackend, newIdempotencyKey, type DonationOptions, type Invite, type MissionDetail } from '../api'
import glow from '../assets/figma/bg-2295-1034.webp'
import wave from '../assets/figma/bg-2295-1051.webp'
import carbon from '../assets/figma/carbon.png'
import chevronLeft from '../assets/figma/chevron-left.svg'
import chevronRight from '../assets/figma/chevron-right.svg'
import productTree from '../assets/figma/product-tree.webp'
import sprout from '../assets/figma/sprout.webp'
import sun from '../assets/bcc/sun.png'
import { Artboard } from '../components/Artboard'
import { at, DROP } from '../components/layout'
import { ButtonPrimary } from '../components/ButtonPrimary'
import { Checkbox } from '../components/Checkbox'
import { ChipNominal, type ChipState } from '../components/ChipNominal'
import { BackButton, Footer, Pattern } from '../components/Chrome'
import { InputPoin } from '../components/InputPoin'
import { SlotStack } from '../components/SlotStack'
import { formatDesimal, formatPoin, KG_KARBON_PER_POHON } from '../lib/format'
import { maxNominal, splitPoints, validateNominal } from '../lib/points'
import { isSenyuman, PAKET_SENYUMAN } from '../lib/programs'
import { useMissionResult, useSession, useWallet } from '../store'
import { seedMission, seedWallet } from '../store/seed'
import { notifPath } from '../lib/notif'

const W = 393
const H = 852
const QUICK = [50, 100, 500]
const CHIP_X = [32, 134, 236]

/**
 * Layar "Mulai Bergabung" dari tautan undangan, sesuai frame Figma
 * "iPhone 16 - 2" (slide 1) dan "POV DIUNDAH SLIDE 2" (slide 2, Informasi Produk).
 * Gabung = pesan slot atomik (FR-32, E1) lalu kontribusi pertama + consent (FR-30).
 * Validasi nominal FR-11, FR-12, FR-31, FR-41.
 */
export default function GabungTimScreen({ inviteCode: fromProp }: { inviteCode?: string }) {
  const { teamId = '' } = useParams()
  const inviteCode = fromProp ?? teamId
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
      if (!hasBackend()) {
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
      if (!hasBackend()) {
        setResult({ missionId: mission.id, teamName: mission.team.name, poinBumi: nominal, poinSesama: 0, avatar: null })
        navigate(notifPath('gabung-tim'))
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
      setResult({ missionId: res.mission.id, teamName: res.mission.team.name, poinBumi: res.receipt.amount, poinSesama: 0, avatar: null })
      // FR-50: target tercapai → notifikasi Green Heroes (lalu Rekap); selain itu notifikasi gabung tim.
      navigate(notifPath(res.mission.status === 'COMPLETED' ? 'target-tim' : 'gabung-tim', { mission: res.mission.id }))
    } catch (e) {
      // FR-33: slot lepas setelah 5 menit; tap berikutnya memesan ulang.
      if (e instanceof ApiError && e.code === 'TEAM_FULL') {
        navigate(notifPath('tim-penuh', { tim: mission.team.name }), { replace: true })
        return
      }
      if (e instanceof ApiError && e.code === 'RESERVATION_EXPIRED' && invite) setInvite({ ...invite, state: 'CAN_JOIN' })
      setSubmitError(e instanceof Error ? e.message : 'Gagal bergabung. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const inviter = mission?.members.find((m) => m.role === 'CREATOR')?.nickname ?? 'Temanmu'
  const teamName = mission?.team.name.toUpperCase() ?? ''
  const title = `TIM ${teamName}`
  // Judul satu baris seperti desain (35 px untuk "TIM CACACA"); nama panjang diperkecil.
  const titleSize = Math.min(35, 340 / (title.length * 0.68))
  const info =
    submitError ??
    (!canJoin && invite ? invite.message : undefined) ??
    (validation?.valid === false
      ? validation.error
      : split && `Terpotong: ${formatPoin(split.paPakai)} Poin Aksi + ${formatPoin(split.tpPakai)} Telkomsel Poin`)

  if (invite?.state === 'TEAM_FULL') {
    return <Navigate to={notifPath('tim-penuh', { tim: invite.mission?.team.name })} replace />
  }

  return (
    <Artboard width={W} height={H} pageBackground="#001C4B">
      <div style={at(-12, 0, 418, H, { background: 'linear-gradient(180deg, #FE96A4 29%, #F9002B 51%, #001C4B 100%)' })} />
      <Pattern x={-6} y={-42} opacity={0.15} />
      <img src={glow} alt="" style={at(-389, 69, 1153, 559)} />
      <img src={wave} alt="" style={at(-35, 414, 467, 74)} />

      {(loadError || invite?.state === 'NOT_FOUND' || !mission) && (
        <p style={at(40, 380, 313, 60, { fontSize: 13 })} className="text-center font-medium text-white">
          {loadError ?? (invite?.state === 'NOT_FOUND' ? invite.message : 'Memuat…')}
        </p>
      )}

      {mission && (
        <>
          <h1 style={at(0, 81, W, 53, { fontSize: titleSize, lineHeight: '52.5px' })} className="whitespace-nowrap text-center font-bold text-white">
            {title}
          </h1>
          <p style={at(52, 128, 290, 60, { fontSize: 12, lineHeight: '15px', textAlignLast: 'left' })} className="text-justify font-medium text-white">
            {inviter} mengundangmu {isSenyuman(mission.program) ? 'menyambungkan senyuman anak pedalaman' : 'menghijaukan bumi'}.
            <br />
            Bergabunglah bersama tim {teamName} dan tukarkan poinmu untuk menjadi bagian dari perubahan sekarang!
          </p>

          {slide === 0 ? (
            isSenyuman(mission.program) ? (
              <img src={sun} alt="Maskot Sambungkan Senyuman" style={at(113, 236, 168, 196, { filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.25))' })} />
            ) : (
              <img src={sprout} alt="Kecambah" style={at(95, 229, 204, 219, { filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.25))' })} />
            )
          ) : (
            <ProductInfo mission={mission} />
          )}
          <button type="button" aria-label="Slide sebelumnya" onClick={() => setSlide((slide + 1) % 2)} style={at(40, 285, 36, 44)} className="grid place-items-center">
            <img src={chevronLeft} alt="" width={12.1} height={24.3} />
          </button>
          <button type="button" aria-label="Slide berikutnya" onClick={() => setSlide((slide + 1) % 2)} style={at(318, 285, 36, 44)} className="grid place-items-center">
            <img src={chevronRight} alt="" width={12.1} height={24.3} />
          </button>
          {/* Indikator slide: batang 18×4 untuk slide aktif, titik 4×4 untuk lainnya. */}
          <div style={at(0, 481, W, 4)} className="flex justify-center gap-[2px]">
            {[0, 1].map((i) => (
              <span key={i} style={{ width: i === slide ? 18 : 4, height: 4, borderRadius: 2 }} className="bg-white" />
            ))}
          </div>

          <div style={at(77, 498)}>
            <SlotStack count={mission.active_members} avatars={mission.members.filter((m) => !m.is_me).map((m) => m.avatar)} />
          </div>

          <p style={at(32, 558, 312, 15, { fontSize: 12, lineHeight: '15px' })} className="font-bold text-white">
            Masukkan Jumlah Poin
          </p>
          {QUICK.map((v, i) => (
            <div key={v} style={at(CHIP_X[i], 580)}>
              <ChipNominal
                value={v}
                state={chipState(v)}
                title={options?.quick_amounts.find((q) => q.amount === v)?.reason ?? undefined}
                onClick={() => changeNominal({ chip: chip === v ? null : v, custom: null })}
              />
            </div>
          ))}
          <div style={at(33, 609)}>
            <InputPoin value={custom} invalid={validation?.valid === false} onChange={(v) => changeNominal({ chip: null, custom: v })} />
          </div>
          <p style={at(33, 650, 328, 12, { fontSize: 9, lineHeight: '12px' })} className="truncate text-white" aria-live="polite">
            {info}
          </p>

          <div style={at(37, 664)}>
            <Checkbox checked={acceptTnc} onChange={setAcceptTnc} label="Saya telah membaca dan menyetujui Syarat & Ketentuan yang berlaku" />
          </div>
          <div style={at(37, 692)}>
            <Checkbox
              checked={acceptTimeout}
              onChange={setAcceptTimeout}
              label="Saya setuju bila misi gagal dalam 4 bulan, 50% poin kembali & 50% dialihkan"
            />
          </div>

          <ButtonPrimary style={at(33, 724)} disabled={!ready} onClick={join}>
            {submitting ? 'Memproses…' : 'Mulai Bergabung'}
          </ButtonPrimary>
        </>
      )}

      <BackButton />
      <Footer y={822} width={W} size={8} />
    </Artboard>
  )
}

/**
 * Slide 2 ("Group 73"): progres tim dan dampaknya. Jaga Bumi: potensi reduksi karbon (target pohon
 * × 19,5 kg). Sambungkan Senyuman (tanpa desain khusus): maskot matahari dan jumlah sepatu.
 */
function ProductInfo({ mission }: { mission: MissionDetail }) {
  const senyuman = isSenyuman(mission.program)
  return (
    <>
      <div style={at(75, 233, 244, 185, { borderRadius: 9, border: '3px solid white', boxShadow: DROP })} className="bg-product-card" />
      {senyuman ? <img src={sun} alt="" style={at(80, 262, 104, 122)} /> : <img src={productTree} alt="" style={at(79, 201, 126, 213)} />}
      <p style={at(187, 262, 125, 11, { fontSize: 12, lineHeight: '10px' })} className="whitespace-nowrap font-bold text-product-text">
        INFORMASI PRODUK
      </p>
      <p style={at(189, 273, 120, 15, { fontSize: 7, lineHeight: '15px' })} className="truncate font-semibold text-product-text">
        Tim {mission.team.name} mencapai progres
      </p>
      <p
        style={at(188, 278, 117, 72, { fontSize: 50, lineHeight: '75px', textShadow: '0 3px 4px rgba(0,0,0,0.25)' })}
        className="text-center font-bold text-product-text"
      >
        {mission.progress_pct}%
      </p>
      <div style={at(188, 350, 117, 16, { borderRadius: 21, boxShadow: DROP })} className="bg-product-text" />
      <div
        style={at(193, 354, Math.max(8, (107 * mission.progress_pct) / 100), 8, { borderRadius: 21, boxShadow: 'inset 1px 1px 1px rgba(0,0,0,0.25)' })}
        className="bg-product-bar"
      />
      {senyuman ? (
        <p style={at(189, 375, 120, 21, { fontSize: 7, lineHeight: '10px' })} className="font-semibold italic text-product-text">
          Setara {formatPoin(mission.target_points / PAKET_SENYUMAN.poin)} pasang sepatu untuk anak pedalaman
        </p>
      ) : (
        <>
          <img src={carbon} alt="" style={at(189, 370, 29, 34)} />
          <p style={at(220, 379, 92, 21, { fontSize: 7, lineHeight: '10px' })} className="font-semibold italic text-product-text">
            Berpotensi mereduksi {formatDesimal(mission.target_trees * KG_KARBON_PER_POHON)} Kg emisi karbon
          </p>
        </>
      )}
    </>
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
