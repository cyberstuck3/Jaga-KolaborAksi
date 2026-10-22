// Design token dari 6 layar desain tim (design/figma-exports), bukan dari Beranda MyTelkomsel asli.
// Didaftarkan ke Tailwind lewat tailwind.config.js → kelas seperti `bg-brand-primary`.

export const color = {
  brand: {
    /** Merah utama: baris peringkat, tombol UNDUH, teks MULAI BERGABUNG. */
    primary: '#AF1227',
    /** Merah badge "Daily Leaderboard". */
    bright: '#F30027',
    /** Merah podium (atas → bawah gradien). */
    podium: '#B41B2F',
    podiumDark: '#7E0C1B',
  },
  surface: {
    /** Latar merah muda layar leaderboard & gabung tim. */
    leaderboard: '#FC97A3',
    /** Isi baris peringkat 4–10. */
    row: '#FF94A2',
    /** Cahaya tengah di belakang podium / carousel. */
    glow: '#F8BF95',
    /** Bagian bawah latar leaderboard. */
    leaderboardEnd: '#BC152B',
    card: '#FFFFFF',
  },
  join: {
    /** Gradien layar gabung tim: merah muda → oranye → navy. */
    top: '#FE96A4',
    mid: '#E85A3B',
    bottom: '#101B49',
  },
  rekap: {
    /** Gradien Rekap Aksiku: merah tua → ungu → magenta. */
    top: '#AD0936',
    mid: '#2D1746',
    bottom: '#810E3C',
  },
  accent: {
    /** Koin poin (kuning). */
    coin: '#FDC84A',
    /** Cincin avatar podium. */
    ring: '#FDE21F',
    star: '#F7A843',
    /** Ikon pohon. */
    tree: '#3BFF3B',
    /** Ikon jabat tangan (Poin Aksi) di leaderboard. */
    handshake: '#FFE31E',
    /** Navy: chip nominal, tombol BAGIKAN. */
    navy: '#001C4B',
  },
  product: {
    /** Kartu "Informasi Produk". */
    card: '#FDD87F',
    text: '#6C321C',
    bar: '#9AC532',
  },
  ink: {
    DEFAULT: '#3D3D3D',
    muted: '#9A9A9A',
    placeholder: '#D9D9D9',
  },
} as const

export const font = {
  sans: ['Poppins', 'system-ui', 'sans-serif'],
}
