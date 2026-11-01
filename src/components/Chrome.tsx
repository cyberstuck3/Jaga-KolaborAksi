import { useNavigate } from 'react-router-dom'
import backIcon from '../assets/figma/back.svg'
import pattern from '../assets/figma/pattern.webp'
import { at } from './layout'

/** Panah kembali (Figma "Vector 8"), posisi y mengikuti frame. */
export function BackButton({ y = 24.6 }: { y?: number }) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      aria-label="Kembali"
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
      style={at(9, y - 10, 40, 35)}
      className="z-30 grid place-items-center"
    >
      <img src={backIcon} alt="" width={20} height={14.7} />
    </button>
  )
}

/** Area ketuk kembali untuk frame yang panahnya sudah tergambar di latar. */
export function BackHit({ fallback = '/' }: { fallback?: string }) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      aria-label="Kembali"
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(fallback))}
      style={at(8, 14, 44, 36)}
      className="z-30"
    />
  )
}

/** Teks "MyTelkomsel" di dasar setiap layar. */
export function Footer({ y, width, size }: { y: number; width: number; size: 6 | 8 }) {
  return (
    <p style={at(0, y, width, size * 1.5, { fontSize: size, lineHeight: 1.5 })} className="text-center text-white">
      MyTelkomsel
    </p>
  )
}

/** Pola "+ ×" (Figma "Desain tanpa judul (12)"), 425×602. */
export function Pattern({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return <img src={pattern} alt="" style={at(x, y, 425, 602, { opacity })} className="pointer-events-none" />
}
