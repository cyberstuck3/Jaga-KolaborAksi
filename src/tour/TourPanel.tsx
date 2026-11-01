import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { at } from '../components/layout'
import { ScenarioChooser } from './ScenarioChooser'
import { chaptersOf, MODE_NAME, onStep, PERSONA_LABEL, PROGRAM_NAME } from './steps'
import { useTour } from './store'

/** Cincin sorotan di atas elemen yang perlu diketuk, digambar di dalam artboard (ikut skala). */
function Spot({ rect }: { rect: [number, number, number, number] }) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const find = () => setHost(document.querySelector<HTMLElement>('.artboard'))
    find()
    const mo = new MutationObserver(find)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])
  if (!host) return null
  const [x, y, w, h] = rect
  return createPortal(
    <div
      aria-hidden
      style={at(x - 4, y - 4, w + 8, h + 8, { borderRadius: 16, zIndex: 45 })}
      className="pointer-events-none animate-pulse border-[3px] border-[#FDC84A] shadow-[0_0_0_5px_rgba(253,200,74,0.35)]"
    />,
    host,
  )
}

/** Panel pemandu Live Demo: penjelasan tiap langkah skenario end-to-end. */
export function TourPanel() {
  const { active, scenario, steps, index, busy, start, goTo, next, exit } = useTour()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [detail, setDetail] = useState(false)

  const step = steps[index]
  const onTrack = !step || onStep(step, pathname)
  const chapters = chaptersOf(steps)

  // Juri melakukan aksinya sendiri dan layar berpindah ke langkah berikutnya → majukan Live Demo.
  // Hanya bereaksi pada perpindahan halaman: saat goTo() berjalan, indeks sudah berganti sebelum
  // pathname ikut berganti, dan kombinasi sesaat itu tidak boleh dianggap aksi juri.
  const lastPath = useRef(pathname)
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    const { active: on, index: i, steps: all } = useTour.getState()
    const current = all[i]
    const following = all[i + 1]
    if (on && current && following && !onStep(current, pathname) && onStep(following, pathname)) goTo(i + 1)
  }, [pathname, goTo])

  // Di Menu Demo & halaman pilih skenario panel tidak perlu (ada tombol "Lanjutkan Live Demo").
  if (!active || pathname === '/' || pathname.startsWith('/live-demo')) return null

  const chapterIndex = step ? chapters.indexOf(step.chapter) : chapters.length
  const chapterProgress = (chapter: string) => {
    const inChapter = steps.map((s, i) => [s, i] as const).filter(([s]) => s.chapter === chapter)
    return inChapter.filter(([, i]) => i <= index).length / inChapter.length
  }

  return (
    <>
      {step?.spot && onTrack && <Spot rect={step.spot} />}
      <aside
        aria-label="Live Demo"
        // ≥1120 px: panel di samping artboard (430 px) tanpa menutupinya; lebih sempit: sheet bawah.
        className="fixed inset-x-0 bottom-0 z-[60] max-h-[75dvh] overflow-y-auto rounded-t-2xl bg-white font-sans text-[#2B1A1D] shadow-[0_-8px_30px_rgba(0,0,0,0.3)] min-[1120px]:inset-x-auto min-[1120px]:bottom-auto min-[1120px]:top-1/2 min-[1120px]:left-[calc(50%+235px)] min-[1120px]:w-[330px] min-[1120px]:-translate-y-1/2 min-[1120px]:rounded-2xl"
      >
        <div className="sticky top-0 bg-white px-4 pb-2 pt-3">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#AF1227]">
            <span className="flex items-center gap-1.5">
              <span className="size-2 animate-pulse rounded-full bg-[#EC0225]" aria-hidden />
              Live Demo · {PROGRAM_NAME[scenario.program]} · {MODE_NAME[scenario.mode]}
            </span>
            <button type="button" onClick={() => exit(navigate)} className="shrink-0 rounded px-1 normal-case text-[#7A5A5F] hover:text-[#AF1227]">
              Keluar
            </button>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden>
            {chapters.map((c, i) => (
              <span key={c} className="h-1 flex-1 overflow-hidden rounded-full bg-[#F2D3D8]">
                <span
                  className="block h-full bg-[#AF1227] transition-all"
                  style={{ width: i < chapterIndex ? '100%' : i === chapterIndex ? `${Math.max(15, chapterProgress(c) * 100)}%` : '0%' }}
                />
              </span>
            ))}
          </div>
        </div>

        {step ? (
          <div className="px-4 pb-4">
            <p className="text-[11px] text-[#7A5A5F]">
              Bab {chapterIndex + 1}/{chapters.length}: {step.chapter} · Langkah {index + 1} dari {steps.length}
              <br />
              Sebagai <b className="text-[#2B1A1D]">{PERSONA_LABEL[step.persona]}</b>
            </p>
            <h2 className="mt-1 text-base font-bold leading-snug">{step.title}</h2>

            <p className={`mt-2 text-[13px] leading-relaxed text-[#4A3A3D] ${detail ? '' : 'hidden'} min-[1120px]:block`}>{step.body}</p>
            {step.refs && (
              <div className={`mt-2 flex-wrap gap-1 ${detail ? 'flex' : 'hidden'} min-[1120px]:flex`}>
                {step.refs.map((r) => (
                  <span key={r} className="rounded-full bg-[#FFF0F2] px-2 py-0.5 text-[10px] font-semibold text-[#AF1227]">
                    {r}
                  </span>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setDetail(!detail)} className="mt-1 text-xs font-semibold text-[#AF1227] min-[1120px]:hidden">
              {detail ? 'Sembunyikan penjelasan' : 'Baca penjelasan'}
            </button>

            {onTrack ? (
              step.hint && (
                <p className="mt-2 rounded-xl bg-[#FFF6D6] px-3 py-2 text-xs leading-relaxed text-[#6B4E00]">
                  <b>Coba:</b> {step.hint}
                </p>
              )
            ) : (
              <div className="mt-2 rounded-xl bg-[#FFF0F2] px-3 py-2 text-xs text-[#7A1020]">
                Kamu sedang di luar alur langkah ini.{' '}
                <button type="button" onClick={() => goTo(index, navigate)} className="font-bold underline">
                  Kembali ke langkah ini
                </button>
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={index === 0 || busy}
                onClick={() => goTo(index - 1, navigate)}
                className="rounded-xl border border-[#F2D3D8] px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
              >
                ‹ Kembali
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void next(navigate)}
                className="flex-1 rounded-xl bg-[#AF1227] px-4 py-2.5 text-sm font-bold text-white shadow-md active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? 'Menjalankan…' : index === steps.length - 1 ? 'Selesai' : 'Lanjut ›'}
              </button>
            </div>
            {step.auto && <p className="mt-1.5 text-center text-[10px] text-[#7A5A5F]">Lanjut tanpa mencoba: aksi langkah ini dijalankan otomatis.</p>}
          </div>
        ) : (
          <div className="px-4 pb-4">
            <h2 className="text-base font-bold">Skenario selesai</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#4A3A3D]">
              Kamu sudah mencoba {MODE_NAME[scenario.mode]} {PROGRAM_NAME[scenario.program]} dari awal sampai akhir:
            </p>
            <ul className="mt-2 space-y-1 text-xs text-[#4A3A3D]">
              {chapters.map((c) => (
                <li key={c}>
                  <b>{c}:</b> {steps.filter((s) => s.chapter === c).map((s) => s.title).join(' → ')}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs font-semibold">Coba skenario lain</p>
            <div className="mt-2">
              <ScenarioChooser compact current={scenario} onPick={(s) => start(s, navigate)} />
            </div>
            <p className="mt-2 text-[11px] text-[#7A5A5F]">Semua data Live Demo adalah simulasi lokal di browser ini dan tidak mengubah database.</p>
            <button type="button" onClick={() => exit(navigate)} className="mt-3 w-full rounded-xl border border-[#F2D3D8] px-4 py-2.5 text-sm font-semibold">
              Ke Menu Demo
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
