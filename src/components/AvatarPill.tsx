import type { CSSProperties } from 'react'
import { DROP } from './layout'
import { Avatar } from './Avatar'

export type PillTheme = 'bumi' | 'senyuman'

/** Warna pill sampel dari frame Green Heroes (hijau, teks putih) & Great Job (kuning, teks gelap). */
const THEME: Record<PillTheme, { background: string; text: string }> = {
  bumi: { background: 'linear-gradient(180deg, #84AA5E 0%, #A7C687 100%)', text: 'text-white' },
  senyuman: { background: 'linear-gradient(180deg, #F3D762 0%, #FCE57F 100%)', text: 'text-donasi-ink' },
}

const glass = (theme: PillTheme): CSSProperties => ({
  position: 'absolute',
  background: THEME[theme].background,
  border: '1.5px solid rgba(255,255,255,0.85)',
  boxShadow: DROP,
})

/** Pill kaca "avatar + nama" di notifikasi target individu tercapai (191×37). */
export function NamePill({ x, y, name, avatar, theme }: { x: number; y: number; name: string; avatar: string | null; theme: PillTheme }) {
  return (
    <div style={{ ...glass(theme), left: x, top: y, width: 191, height: 37, borderRadius: 18.5 }} className="flex items-center">
      <Avatar src={avatar} size={30} style={{ marginLeft: 26, flexShrink: 0 }} />
      <span style={{ fontSize: 16, lineHeight: '24px' }} className={`mx-2 flex-1 truncate text-center ${THEME[theme].text}`}>
        {name}
      </span>
    </div>
  )
}

/** Pill kaca "3 avatar + Anda dan N orang lainnya dalam tim ini" (236×40). */
export function TeamPill({
  x,
  y,
  avatars,
  others,
  theme,
}: {
  x: number
  y: number
  avatars: (string | null)[]
  others: number
  theme: PillTheme
}) {
  return (
    <div style={{ ...glass(theme), left: x, top: y, width: 236, height: 40, borderRadius: 20 }}>
      {avatars.slice(0, 3).map((a, i) => (
        <Avatar key={i} src={a} size={25} style={{ position: 'absolute', left: 12 + i * 14, top: 6.5, zIndex: 3 - i }} />
      ))}
      <p style={{ position: 'absolute', left: 88, top: 7, width: 140, fontSize: 11, lineHeight: '13px' }} className={THEME[theme].text}>
        Anda dan {others} orang
        <br />
        lainnya dalam tim ini
      </p>
    </div>
  )
}
