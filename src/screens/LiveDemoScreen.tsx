import { Link, useNavigate } from 'react-router-dom'
import { ScenarioChooser } from '../tour/ScenarioChooser'
import { useTour } from '../tour/store'

/** `/live-demo`: pilih skenario Live Demo (program × jenis donasi), bisa dibagikan ke juri. */
export default function LiveDemoScreen() {
  const navigate = useNavigate()
  const start = useTour((s) => s.start)
  return (
    <div className="min-h-dvh bg-[#FFF5F6] font-sans text-[#2B1A1D]">
      <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
        <Link to="/" className="text-xs font-semibold text-brand-primary">
          ‹ Menu Demo
        </Link>
        <LiveDemoIntro />
        <div className="mt-4">
          <ScenarioChooser onPick={(s) => start(s, navigate)} />
        </div>
      </div>
    </div>
  )
}

export function LiveDemoIntro() {
  return (
    <>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-primary">
        <span className="size-2 animate-pulse rounded-full bg-[#EC0225]" aria-hidden />
        Live Demo
      </p>
      <h2 className="mt-1 text-2xl font-bold leading-tight">Coba perjalanan pengguna end-to-end</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#4A3A3D]">
        Pilih program, lalu jenis donasinya. Setiap skenario dimulai dari sisa kuota yang hampir hangus sampai dampaknya dirangkum; tiap
        langkah dijelaskan beserta aturan PRD-nya. Kamu bisa mencoba langsung di layar atau menekan Lanjut. Data simulasi lokal: aman
        diulang dan tidak mengubah database.
      </p>
    </>
  )
}
