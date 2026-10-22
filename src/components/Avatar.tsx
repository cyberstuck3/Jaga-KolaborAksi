/**
 * Avatar bulat: emoji/URL foto, atau lingkaran abu-abu bila tidak ada
 * (leaderboard publik tidak menampilkan foto pengguna, FR-72).
 */
export function Avatar({ src, className = 'size-16' }: { src?: string | null; className?: string }) {
  const isUrl = src?.startsWith('http') || src?.startsWith('/')
  return (
    <div className={`grid place-items-center overflow-hidden rounded-full bg-ink-placeholder ${className}`}>
      {src && (isUrl ? <img src={src} alt="" className="size-full object-cover" /> : <span className="text-[length:inherit]">{src}</span>)}
    </div>
  )
}
