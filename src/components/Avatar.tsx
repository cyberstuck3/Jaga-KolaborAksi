import type { CSSProperties } from 'react'

/**
 * Avatar bulat seperti "Mask group" di Figma: lingkaran #D9D9D9, garis putih 1 px,
 * inner shadow. Isi: URL foto, emoji, atau kosong (leaderboard publik menyembunyikan
 * foto pengguna, FR-72).
 */
export function Avatar({ src, size, style }: { src?: string | null; size: number; style?: CSSProperties }) {
  const isImage = !!src && /^(https?:|\/|data:|blob:)/.test(src)
  return (
    <div
      style={{
        width: size,
        height: size,
        boxShadow: 'inset 2px 3px 2px rgba(0,0,0,0.25)',
        ...style,
      }}
      className="grid place-items-center overflow-hidden rounded-full border border-white bg-ink-avatar"
    >
      {src &&
        (isImage ? (
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <span style={{ fontSize: size * 0.55, lineHeight: 1 }}>{src}</span>
        ))}
    </div>
  )
}
