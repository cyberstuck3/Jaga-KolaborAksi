// Ikon SVG inline (mengikuti mockup): koin, pohon, jabat tangan, mahkota, panah.
type IconProps = { className?: string }

/** Koin kuning (poin). */
export const CoinIcon = ({ className = 'size-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <circle cx="12" cy="12" r="11" fill="#E8A92A" />
    <circle cx="12" cy="12" r="9" fill="#FDC84A" />
  </svg>
)

/** Pohon hijau (jumlah pohon). */
export const TreeIcon = ({ className = 'size-6', color = '#3BFF3B' }: IconProps & { color?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path
      d="M12 2a5 5 0 0 0-4.6 3.1A4.5 4.5 0 0 0 4 9.5a4.4 4.4 0 0 0 1 2.8A4 4 0 0 0 8 19h3v3h2v-3h3a4 4 0 0 0 3-6.7 4.4 4.4 0 0 0 1-2.8 4.5 4.5 0 0 0-3.4-4.4A5 5 0 0 0 12 2Z"
      fill={color}
    />
    <path d="M12 11v8M12 14l-2.5-2M12 16l2.5-2" stroke="#1C7A1C" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)

/** Jabat tangan (Poin Aksi). */
export const HandshakeIcon = ({ className = 'size-6', color = '#FFE31E' }: IconProps & { color?: string }) => (
  <svg viewBox="0 0 32 24" className={className} aria-hidden>
    <path
      d="M1 7l6-4 5 2 4-2 5 1 4-1 6 4-3 8-3 1-5 5c-1 1-2 1-3 0l-1-1-1 1c-1 1-2 1-3 0l-1-1-1 1c-1 .6-2 .4-2.6-.4l-5-5L1 7Z"
      fill={color}
    />
    <path d="M12 5l-4 5c1 1 2.4 1 3.4 0L14 8l7 6" stroke="#B8860B" strokeWidth="1.3" fill="none" strokeLinecap="round" />
  </svg>
)

/** Mahkota (Telkomsel Poin). */
export const CrownIcon = ({ className = 'size-5' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7Z" fill="#FDC84A" stroke="#E8A92A" strokeWidth="1.2" />
  </svg>
)

export const BackArrow = ({ className = 'size-8' }: IconProps) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden>
    <path d="M28 16H5m9-9-9 9 9 9" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ChevronIcon = ({ className = 'size-8', dir = 'right' }: IconProps & { dir?: 'left' | 'right' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path d={dir === 'right' ? 'M9 4l8 8-8 8' : 'M15 4l-8 8 8 8'} stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </svg>
)

export const StarIcon = ({ className = 'size-8', color = '#F7A843' }: IconProps & { color?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path
      d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7L12 2Z"
      fill={color}
      stroke="white"
      strokeWidth="1"
      strokeLinejoin="round"
    />
  </svg>
)

/** Kecambah dari mockup gabung tim (slide 1) dan banner beranda. */
export const SproutIllustration = ({ className = 'w-56' }: IconProps) => (
  <svg viewBox="0 0 220 220" className={className} aria-hidden>
    <ellipse cx="110" cy="190" rx="95" ry="22" fill="#2A1E17" />
    <path d="M28 190c10-30 40-46 82-46s72 16 82 46Z" fill="#3A2A20" />
    <path d="M107 150c0-30 2-58 6-80" stroke="#6FAE2E" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M112 76C96 50 70 42 44 46c14 24 40 36 68 30Z" fill="#7CC242" />
    <path d="M112 74c10-28 36-42 66-40-10 26-36 42-66 40Z" fill="#5FA830" />
  </svg>
)

/** Pohon besar di kartu Informasi Produk (slide 2). */
export const TreeIllustration = ({ className = 'w-36' }: IconProps) => (
  <svg viewBox="0 0 140 200" className={className} aria-hidden>
    <ellipse cx="70" cy="190" rx="60" ry="10" fill="#4A3426" />
    <path d="M70 188V30" stroke="#5C9A2E" strokeWidth="4" />
    {[40, 62, 84, 106, 128, 150].map((y, i) => (
      <g key={y}>
        <path d={`M70 ${y}c-20-10-38-4-48 6 16 8 34 6 48-6Z`} fill={i % 2 ? '#6DBF3B' : '#5FAE30'} />
        <path d={`M70 ${y - 8}c20-10 38-4 48 6-16 8-34 6-48-6Z`} fill={i % 2 ? '#5FAE30' : '#6DBF3B'} />
      </g>
    ))}
    <path d="M70 30c-6-10-6-20 0-26 6 6 6 16 0 26Z" fill="#7CC242" />
  </svg>
)
