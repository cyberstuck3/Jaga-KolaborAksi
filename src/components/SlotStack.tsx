import { at, DROP } from './layout'
import { Avatar } from './Avatar'

const AVATAR_POS = [
  [8, 2, 30],
  [28, 3, 29],
  [43, 3, 29],
] as const

/**
 * Pill kaca "9 orang lainnya sudah bergabung di tim ini" (Figma "Rectangle 38" + "Group 71"),
 * 238×37, maks. 3 avatar bertumpuk. Kapasitas tim 10 (FR-32).
 */
export function SlotStack({ count, avatars = [] }: { count: number; avatars?: (string | null)[] }) {
  return (
    <div
      style={{ position: 'relative', width: 238, height: 37, borderRadius: 25, boxShadow: DROP, background: 'rgba(255,255,255,0.1)' }}
      className="backdrop-blur-sm"
    >
      {avatars.slice(0, 3).map((a, i) => (
        <Avatar key={i} src={a} size={AVATAR_POS[i][2]} style={at(AVATAR_POS[i][0], AVATAR_POS[i][1], undefined, undefined, { boxShadow: `${DROP}, inset 0 4px 4px rgba(0,0,0,0.25)` })} />
      ))}
      <p style={at(84, 6, 145, 24, { fontSize: 12, lineHeight: '12px' })} className="text-white">
        {count} orang lainnya sudah
        <br />
        bergabung di tim ini
      </p>
    </div>
  )
}
