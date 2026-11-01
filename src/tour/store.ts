import { create } from 'zustand'
import { sandbox } from '../api/sandbox'
import { useDemoTargets, useLeaderboard, useMissionResult, useProfile, useSession } from '../store'
import { buildSteps, DEMO_PROGRAM_CODE, type Scenario, type TourStep } from './steps'

const KEY = 'jaga.live-demo.progress'

interface Saved {
  index: number
  prevUser: string
  scenario: Scenario
}

function load(): Saved | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw && sandbox.active() ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

function save(v: Saved | null) {
  try {
    if (v) sessionStorage.setItem(KEY, JSON.stringify(v))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Penyimpanan diblokir: progres Live Demo hanya di memori.
  }
}

/** Data akun berubah (persona/sandbox): buang cache store agar layar memuat ulang. */
function resetCaches() {
  useProfile.setState({ profile: null, userId: undefined })
  useLeaderboard.setState({ data: {}, status: 'idle', error: undefined })
  useMissionResult.setState({ result: null, status: 'idle', error: undefined })
  useDemoTargets.setState({ targets: null, userId: undefined, status: 'idle' })
}

function setPersona(userId: string) {
  if (useSession.getState().userId === userId) return
  resetCaches()
  useSession.setState({ userId })
}

type Navigate = (to: string, opts?: { replace?: boolean }) => void

const DEFAULT_SCENARIO: Scenario = { program: 'bumi', mode: 'mandiri' }
const saved = load()
// Muat ulang halaman di tengah Live Demo: pulihkan persona langkah yang sedang berjalan.
if (saved) {
  const steps = buildSteps(saved.scenario)
  useSession.setState({ userId: (steps[saved.index] ?? steps[steps.length - 1]).persona })
}

/** Live Demo: langkah end-to-end skenario terpilih di atas sandbox lokal. `index === steps.length` = selesai. */
export const useTour = create<{
  active: boolean
  scenario: Scenario
  steps: TourStep[]
  index: number
  prevUser: string
  busy: boolean
  start: (scenario: Scenario, navigate: Navigate) => void
  goTo: (index: number, navigate?: Navigate) => void
  next: (navigate: Navigate) => Promise<void>
  exit: (navigate: Navigate, to?: string) => void
}>((set, get) => ({
  active: !!saved,
  scenario: saved?.scenario ?? DEFAULT_SCENARIO,
  steps: buildSteps(saved?.scenario ?? DEFAULT_SCENARIO),
  index: saved?.index ?? 0,
  prevUser: saved?.prevUser ?? useSession.getState().userId,
  busy: false,

  start(scenario, navigate) {
    const prevUser = get().active ? get().prevUser : useSession.getState().userId
    sandbox.start(DEMO_PROGRAM_CODE[scenario.program])
    resetCaches()
    set({ active: true, prevUser, scenario, steps: buildSteps(scenario) })
    get().goTo(0, navigate)
  },

  goTo(index, navigate) {
    const step = get().steps[index]
    set({ index })
    save({ index, prevUser: get().prevUser, scenario: get().scenario })
    if (!step) return
    setPersona(step.persona)
    step.enter?.()
    navigate?.(step.route())
  },

  async next(navigate) {
    const { index, steps } = get()
    set({ busy: true })
    try {
      await steps[index]?.auto?.()
    } catch {
      // Aksi otomatis gagal (mis. saldo habis karena juri berdonasi lebih banyak): tetap lanjut.
    } finally {
      set({ busy: false })
    }
    get().goTo(index + 1, navigate)
  },

  exit(navigate, to = '/') {
    sandbox.stop()
    save(null)
    resetCaches()
    useSession.setState({ userId: get().prevUser })
    set({ active: false, index: 0 })
    navigate(to)
  },
}))
