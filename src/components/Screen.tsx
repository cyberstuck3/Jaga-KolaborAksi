import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackArrow } from './icons'

/**
 * Kerangka layar Jaga Bumi: kolom mobile 390 px, latar bergradien + pola "+",
 * tombol kembali, dan footer "MyTelkomsel".
 */
export function Screen({ background, children }: { background: string; children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <div className={`relative mx-auto flex min-h-dvh max-w-[430px] flex-col overflow-hidden ${background}`}>
      <div className="bg-plus pointer-events-none absolute inset-0" />
      <button
        type="button"
        aria-label="Kembali"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        className="absolute left-4 top-4 z-20 p-1"
      >
        <BackArrow />
      </button>
      <div className="relative flex flex-1 flex-col">{children}</div>
      <p className="relative py-4 text-center text-[11px] text-white">MyTelkomsel</p>
    </div>
  )
}
