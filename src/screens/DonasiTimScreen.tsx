import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api, hasBackend, newIdempotencyKey } from '../api'
import { sandbox } from '../api/sandbox'
import iconShoes from '../assets/bcc/icon-shoes.png'
import iconTree from '../assets/bcc/icon-tree.png'
import header from '../assets/bcc/tim-header.webp'
import { Artboard } from '../components/Artboard'
import { ButtonPrimary } from '../components/ButtonPrimary'
import { BackHit } from '../components/Chrome'
import { FormBackground, FormInfo, GreyCheckbox, GreyFooter, Note, PaketCard, ProgramButton, SectionLabel } from '../components/DonasiForm'
import { at } from '../components/layout'
import { formatPoin } from '../lib/format'
import { validateNominal } from '../lib/points'
import { MIN_NOMINAL_BUAT_TIM, PAKET_BUMI, PAKET_SENYUMAN, PROGRAM_CODE, senyumanTersedia, TARGET_TIM_SENYUMAN, type Program } from '../lib/programs'
import { useSession, useWallet } from '../store'
import { notifPath } from '../lib/notif'

const W = 393
const H = 852
const ICON_TREE = { src: iconTree, x: 12, y: 8, w: 36, h: 46 }
const ICON_SHOES = { src: iconShoes, x: 12, y: 2, w: 86, h: 50 }
const INPUT = 'block border-[1.5px] border-donasi-border bg-white px-3 text-black outline-none placeholder:italic placeholder:text-donasi-muted focus:border-donasi-red'

/**
 * Donasi Tim (frame "[TIM] DONASI JAGA BUMI" & "... SAMBUNGKAN SENYUMAN"): nama tim, program,
 * target misi (paket), dan kontribusi pertama pembuat tim → `create_team` (FR-20, FR-21).
 */
export default function DonasiTimScreen() {
  const navigate = useNavigate()
  const [q] = useSearchParams()
  const userId = useSession((s) => s.userId)
  const { poinAksi, telkomselPoin, load: loadWallet } = useWallet()

  const [teamName, setTeamName] = useState('')
  // Live Demo: ikuti program skenario yang dipilih juri.
  const [program, setProgram] = useState<Program>(() =>
    senyumanTersedia() && (q.get('program') === 'senyuman' || (sandbox.active() && sandbox.tourProgram() === 'SAMBUNGKAN_SENYUMAN')) ? 'senyuman' : 'bumi',
  )
  const [target, setTarget] = useState<number>(PAKET_BUMI[0].poin)
  const [nominal, setNominal] = useState<number | null>(null)
  const [acceptTnc, setAcceptTnc] = useState(false)
  const [acceptTimeout, setAcceptTimeout] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const idemKey = useRef(newIdempotencyKey())

  useEffect(() => {
    void loadWallet(userId)
  }, [loadWallet, userId])

  const senyuman = program === 'senyuman'
  const saldo = poinAksi + telkomselPoin
  const targetPoin = senyuman ? TARGET_TIM_SENYUMAN : target
  const nameOk = teamName.trim().length >= 3
  const validation = nominal === null ? null : validateNominal(nominal, Math.min(saldo, targetPoin), MIN_NOMINAL_BUAT_TIM)
  // TODO(design): mockup hanya ada 1 checkbox, PRD FR-20 wajib 2
  const ready = nameOk && validation?.valid === true && acceptTnc && acceptTimeout && !submitting
  const dy = senyuman ? -10 : 0

  function change(next: () => void) {
    next()
    setError(undefined)
    idemKey.current = newIdempotencyKey()
  }

  async function submit() {
    if (nominal === null) return
    setSubmitting(true)
    setError(undefined)
    try {
      if (!hasBackend()) {
        // Tanpa backend (data contoh) alur hanya disimulasikan.
        navigate(notifPath('tim-terbentuk', { tim: teamName.trim() }))
        return
      }
      const res = await api.createTeam({
        userId,
        teamName: teamName.trim(),
        program: PROGRAM_CODE[program],
        targetPoints: targetPoin,
        amount: nominal,
        idempotencyKey: idemKey.current,
        acceptTnc,
        acceptTimeoutClause: acceptTimeout,
      })
      void loadWallet(userId)
      navigate(notifPath('tim-terbentuk', { mission: res.mission.id }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal membuat tim. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const info =
    error ??
    (!nameOk && teamName ? 'Nama tim minimal 3 karakter.' : undefined) ??
    (validation?.valid === false
      ? validation.error
      : `Target misi ${senyuman ? `${TARGET_TIM_SENYUMAN / PAKET_SENYUMAN.poin} pasang sepatu` : formatPoin(targetPoin) + ' poin'} · saldo ${formatPoin(saldo)} poin`)

  return (
    <Artboard width={W} height={H} pageBackground="#FFFFFF">
      <FormBackground y={372} />
      <img src={header} alt="" style={at(0, 0, W, 380)} />

      <SectionLabel y={401}>NAMA TIM</SectionLabel>
      <input
        aria-label="Nama tim"
        value={teamName}
        maxLength={40}
        onChange={(e) => change(() => setTeamName(e.target.value))}
        style={at(39, 421, 315, 31, { borderRadius: 3, fontSize: 13 })}
        className={INPUT}
      />

      <SectionLabel y={461}>PROGRAM DONASI</SectionLabel>
      <ProgramButton x={39} y={480} label="Jaga Bumi" state={senyuman ? 'idle' : 'selected'} onClick={() => change(() => setProgram('bumi'))} />
      <ProgramButton
        x={202}
        y={480}
        label="Sambungkan Senyuman"
        state={!senyumanTersedia() ? 'disabled' : senyuman ? 'selected' : 'idle'}
        onClick={() => change(() => setProgram('senyuman'))}
      />
      {!senyumanTersedia() && (
        <Note x={202} y={520} w={152}>
          *Program tidak tersedia saat ini
        </Note>
      )}

      <SectionLabel y={536 + dy}>PILIH PAKET DONASI</SectionLabel>
      {senyuman ? (
        <PaketCard x={38} y={545} w={316} h={61} icon={ICON_SHOES} label={PAKET_SENYUMAN.label} poin={PAKET_SENYUMAN.poin} state="selected" />
      ) : (
        PAKET_BUMI.map((p, i) => (
          <PaketCard
            key={p.poin}
            x={i === 0 ? 38 : 204}
            y={555}
            w={152}
            h={56}
            icon={ICON_TREE}
            label={p.label}
            poin={p.poin}
            state={target === p.poin ? 'selected' : 'idle'}
            onClick={() => change(() => setTarget(p.poin))}
          />
        ))
      )}

      <SectionLabel x={44} y={622 + (senyuman ? -4 : 0)}>NOMINAL DONASI POIN</SectionLabel>
      <input
        inputMode="numeric"
        aria-label="Nominal donasi poin"
        placeholder={`Minimal ${MIN_NOMINAL_BUAT_TIM} poin`}
        aria-invalid={validation?.valid === false}
        value={nominal === null ? '' : formatPoin(nominal)}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 9)
          change(() => setNominal(digits ? Number(digits) : null))
        }}
        style={at(38, 641 + (senyuman ? -4 : 0), 316, 31, { borderRadius: 3, fontSize: 13 })}
        className={INPUT}
      />
      <FormInfo y={676} error={!!error || validation?.valid === false || (!nameOk && !!teamName)}>
        {info}
      </FormInfo>

      <GreyCheckbox x={42} y={690} size={9.5} checked={acceptTnc} onChange={setAcceptTnc} label="Saya telah membaca dan menyetujui Syarat & Ketentuan yang berlaku" />
      <GreyCheckbox
        x={42}
        y={714}
        size={9.5}
        checked={acceptTimeout}
        onChange={setAcceptTimeout}
        label="Saya setuju bila misi gagal dalam 4 bulan, 50% poin kembali & 50% dialihkan"
      />
      <ButtonPrimary style={at(32, 744)} disabled={!ready} onClick={submit}>
        {submitting ? 'Memproses…' : 'Buat Tim'}
      </ButtonPrimary>

      <BackHit fallback="/donasi" />
      <GreyFooter />
    </Artboard>
  )
}
