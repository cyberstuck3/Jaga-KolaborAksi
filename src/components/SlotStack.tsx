import { Avatar } from './Avatar'

/**
 * Pill bukti sosial di layar gabung tim: tumpukan maks. 3 avatar +
 * "N orang lainnya sudah bergabung di tim ini" (kapasitas tim 10, FR-32).
 */
export function SlotStack({ count, avatars = [] }: { count: number; avatars?: (string | null)[] }) {
  return (
    <div className="flex items-center gap-3 rounded-full border border-white/40 bg-white/20 py-1 pl-1 pr-5 shadow-lg backdrop-blur-sm">
      <div className="flex -space-x-3">
        {avatars.slice(0, 3).map((a, i) => (
          <Avatar key={i} src={a} className="size-9 border-2 border-white text-lg" />
        ))}
      </div>
      <p className="text-sm leading-tight text-white">{count} orang lainnya sudah bergabung di tim ini</p>
    </div>
  )
}
