import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api, hasBackend, newIdempotencyKey } from '../api'
import { sandbox } from '../api/sandbox'
import iconShoes from '../assets/bcc/icon-shoes.png'
import iconTree from '../assets/bcc/icon-tree.png'
import header from '../assets/bcc/mandiri-header.webp'
import { Artboard } from '../components/Artboard'
import { ButtonPrimary } from '../components/ButtonPrimary'
import { BackHit } from '../components/Chrome'
import { FormBackground, FormInfo, GreyCheckbox, GreyFooter, Note, PaketCard, ProgramButton, SectionLabel, Stepper } from '../components/DonasiForm'
import { at } from '../components/layout'
import { formatPoin, POIN_PER_POHON } from '../lib/format'
import { splitPoints } from '../lib/points'
import { PAKET_BUMI, PAKET_SENYUMAN, PROGRAM_CODE, senyumanTersedia, type Program } from '../lib/programs'
import { useMyProfile, useSession, useWallet } from '../store'
import { notifPath } from '../lib/notif'

const W = 393
const H = 852
const ICON_TREE = { src: iconTree, x: 12, y: 8, w: 36, h: 46 }
const ICON_SHOES = { src: iconShoes, x: 12, y: 2, w: 86, h: 50 }

/**
 * Donasi Mandiri (frame "[INDIVIDU] DONASI JAGA BUMI" & "... SAMBUNGKAN SENYUMAN"): pilih program,
 * paket, dan jumlah paket. Jaga Bumi memanggil `donate` (FR-04: Poin Aksi dulu, sisanya Telkomsel
 * Poin); bila total donasi individu melewati kelipatan 1 pohon → notifikasi Green Heroes.
 */
export default function DonasiMandiriScreen() {
  const [q] = useSearchParams()
  const navigate = useNavigate()
  const userId = useSession((s) => s.userId)
  const { poinAksi, telkomselPoin, load: loadWallet } = useWallet()
  const profile = useMyProfile()

  // Live Demo: ikuti program skenario yang dipilih juri.
  const [program, setProgram] = useState<Program>(() =>
    senyumanTersedia() && (q.get('program') === 'senyuman' || (sandbox.active() && sandbox.tourProgram() === 'SAMBUNGKAN_SENYUMAN')) ? 'senyuman' : 'bumi',
  )
  const [paket, setPaket] = useState<number>(PAKET_BUMI[0].poin)
  const [qty, setQty] = useState(1)
  const [accept, setAccept] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const [individuSebelum, setIndividuSebelum] = useState(0)
  const idemKey = useRef(newIdempotencyKey())

  useEffect(() => {
    void loadWallet(userId)
    if (!hasBackend()) return
    let cancelled = false
    api
      .myDonations(userId, 'INDIVIDUAL')
      .then((d) => !cancelled && setIndividuSebelum(d.summary.total_points))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [loadWallet, userId])

  const saldo = poinAksi + telkomselPoin
  const senyuman = program === 'senyuman'
  const harga = senyuman ? PAKET_SENYUMAN.poin : paket
  const maxQty = Math.max(1, Math.floor(saldo / harga))
  const total = harga * qty
  const cukup = total <= saldo
  const ready = accept && cukup && !submitting
  const split = splitPoints(poinAksi, telkomselPoin, total)
  const dy = senyuman ? -8 : 0

  function change(next: () => void) {
    next()
    setError(undefined)
    idemKey.current = newIdempotencyKey()
  }

  async function submit() {
    setSubmitting(true)
    setError(undefined)
    try {
      if (hasBackend()) {
        // Sambungkan Senyuman hanya aktif di sandbox Live Demo (Supabase MVP menonaktifkannya).
        await api.donate(userId, total, idemKey.current, PROGRAM_CODE[program])
        void loadWallet(userId)
      }
      if (senyuman) {
        navigate(notifPath('target-individu', { program: 'senyuman', poin: total }))
        return
      }
      const pohonBaru = Math.floor((individuSebelum + total) / POIN_PER_POHON) - Math.floor(individuSebelum / POIN_PER_POHON)
      navigate(pohonBaru > 0 ? notifPath('target-individu', { pohon: pohonBaru }) : notifPath('donasi', { poin: total }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Donasi gagal. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const name = (profile?.nickname ?? '').toUpperCase()
  const info = error ?? (!cukup ? 'Saldo poinmu belum cukup.' : `Terpotong: ${formatPoin(split.paPakai)} Poin Aksi + ${formatPoin(split.tpPakai)} Telkomsel Poin`)

  return (
    <Artboard width={W} height={H} pageBackground="#FFFFFF">
      <FormBackground y={410} />
      <img src={header} alt="" style={at(0, 0, W, 418)} />
      <h1 style={at(0, 67, W, 50, { fontSize: Math.min(22, 330 / (Math.max(14, name.length) * 0.7)), lineHeight: '25px' })} className="whitespace-nowrap text-center font-bold text-donasi-ink">
        DONASI MANDIRI
        <br />
        {name}
      </h1>
      <div style={at(0, 128, W, 23)} className="flex justify-center">
        <span
          style={{ height: 23, borderRadius: 11.5, padding: '0 16px', fontSize: 13, lineHeight: '23px', background: 'linear-gradient(90deg, #2EA396 0%, #3CB6AA 100%)', boxShadow: '0 2px 3px rgba(0,0,0,0.15)' }}
          className="whitespace-nowrap font-bold text-white"
        >
          POIN SAAT INI: {formatPoin(saldo)}
        </span>
      </div>

      <SectionLabel y={432}>PROGRAM DONASI</SectionLabel>
      <ProgramButton x={39} y={452} label="Jaga Bumi" state={senyuman ? 'idle' : 'selected'} onClick={() => change(() => setProgram('bumi'))} />
      <ProgramButton
        x={202}
        y={452}
        label="Sambungkan Senyuman"
        state={!senyumanTersedia() ? 'disabled' : senyuman ? 'selected' : 'idle'}
        onClick={() => change(() => {
          setProgram('senyuman')
          setQty(1)
        })}
      />
      {!senyumanTersedia() && (
        <Note x={202} y={492} w={152}>
          *Program tidak tersedia saat ini
        </Note>
      )}

      <SectionLabel y={515 + dy}>PILIH PAKET DONASI</SectionLabel>
      {senyuman ? (
        <PaketCard x={38} y={530} w={316} h={61} icon={ICON_SHOES} label={PAKET_SENYUMAN.label} poin={PAKET_SENYUMAN.poin} state="selected" />
      ) : (
        PAKET_BUMI.map((p, i) => {
          const disabled = p.poin > saldo
          const x = i === 0 ? 38 : 204
          return (
            <div key={p.poin}>
              <PaketCard
                x={x}
                y={535}
                w={152}
                h={63}
                icon={ICON_TREE}
                label={p.label}
                poin={p.poin}
                state={disabled ? 'disabled' : paket === p.poin ? 'selected' : 'idle'}
                onClick={() => change(() => {
                  setPaket(p.poin)
                  setQty(1)
                })}
              />
              {disabled && (
                <Note x={x} y={600} w={152}>
                  *Poin Aksi tidak mencukupi
                </Note>
              )}
            </div>
          )
        })
      )}

      <p style={at(38, 627 + dy, 230, 15, { fontSize: 11, lineHeight: '15px' })} className="font-medium text-donasi-ink">
        JUMLAH PAKET DONASI
      </p>
      <p style={at(40, 642 + dy, 120, 15, { fontSize: 11, lineHeight: '15px' })} className="font-bold text-donasi-ink">
        TOTAL
      </p>
      <Stepper x={298} y={627 + dy} value={qty} min={1} max={maxQty} onChange={(v) => change(() => setQty(v))} />
      <p style={at(196, 643 + dy, 160, 17, { fontSize: 12.5, lineHeight: '17px' })} className="text-right font-bold text-donasi-ink">
        {formatPoin(total)} POIN
      </p>
      <FormInfo y={668} error={!!error || !cukup}>
        {info}
      </FormInfo>

      <GreyCheckbox x={42} y={686} checked={accept} onChange={setAccept} label="Saya telah membaca dan menyetujui Syarat & Ketentuan yang berlaku" />
      <ButtonPrimary style={at(32, 729)} disabled={!ready} onClick={submit}>
        {submitting ? 'Memproses…' : 'Mulai Berdonasi'}
      </ButtonPrimary>

      <BackHit fallback="/donasi" />
      <GreyFooter />
    </Artboard>
  )
}
