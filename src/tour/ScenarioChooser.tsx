import sun from '../assets/bcc/sun.png'
import sprout from '../assets/figma/sprout.webp'
import { buildSteps, MODE_NAME, PROGRAM_NAME, type DemoMode, type DemoProgram, type Scenario } from './steps'

const PROGRAMS: { program: DemoProgram; image: string; tagline: string; tone: string }[] = [
  { program: 'bumi', image: sprout, tagline: 'Tukar poin jadi pohon untuk mengurangi emisi karbon', tone: 'from-[#5FA62B] to-[#2F7A12]' },
  { program: 'senyuman', image: sun, tagline: 'Tukar poin jadi sepatu untuk anak pedalaman', tone: 'from-[#F7B500] to-[#E58A00]' },
]

const MODE_NOTE: Record<DemoMode, string> = {
  mandiri: 'Donasi sendiri, lihat dampak & leaderboard individu',
  tim: 'Buat tim, undang teman, sampai target tercapai',
}

/** Pilihan skenario Live Demo: 2 program × 2 jenis donasi. */
export function ScenarioChooser({ onPick, current, compact = false }: { onPick: (s: Scenario) => void; current?: Scenario; compact?: boolean }) {
  return (
    <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
      {PROGRAMS.map((p) => (
        <section key={p.program} className={`rounded-2xl bg-gradient-to-br ${p.tone} p-4 text-white shadow-md`}>
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h3 className={`${compact ? 'text-sm' : 'text-lg'} font-bold leading-tight`}>{PROGRAM_NAME[p.program]}</h3>
              {!compact && <p className="mt-0.5 text-xs leading-snug text-white/90">{p.tagline}</p>}
            </div>
            <img src={p.image} alt="" className={`shrink-0 object-contain drop-shadow-md ${compact ? 'size-10' : 'size-16'}`} />
          </div>
          <div className={`mt-3 grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {(['mandiri', 'tim'] as DemoMode[]).map((mode) => {
              const active = current?.program === p.program && current.mode === mode
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onPick({ program: p.program, mode })}
                  className={`rounded-xl px-3 py-2 text-left shadow-sm transition active:scale-[0.98] ${active ? 'bg-white/40 ring-2 ring-white' : 'bg-white text-[#2B1A1D] hover:bg-white/90'}`}
                >
                  <span className="flex items-center justify-between text-sm font-bold">
                    {MODE_NAME[mode]}
                    <span className={active ? 'text-white' : 'text-brand-primary'}>›</span>
                  </span>
                  {!compact && (
                    <span className="block text-[11px] leading-snug text-[#7A5A5F]">
                      {MODE_NOTE[mode]} · {buildSteps({ program: p.program, mode }).length} langkah
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
