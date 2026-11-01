// Design token diambil langsung dari file Figma "ppko" halaman "bcc" (frame Android Compact 1–3,
// iPhone 16 1–2, POV DIUNDAH SLIDE 2, wrapped). Didaftarkan ke Tailwind lewat tailwind.config.js.

export const color = {
  brand: {
    /** Baris peringkat, pill skor, tombol UNDUH, strip atas. */
    primary: '#AF1227',
    /** Badge "Daily Leaderboard". */
    bright: '#F30027',
    /** Latar frame gabung tim & rekap. */
    red: '#FF002C',
    /** Teks tombol MULAI BERGABUNG. */
    buttonText: '#B62B2B',
  },
  surface: {
    /** Gradien latar leaderboard: atas → bawah. */
    leaderboard: '#FF94A2',
    leaderboardEnd: '#BB1329',
    /** Isi baris peringkat 4–10. */
    row: '#FF94A2',
    /** Cahaya radial di belakang podium / carousel. */
    glow: '#FDD87F',
    card: '#FFFFFF',
  },
  join: {
    /** Gradien layar gabung tim (stop 29% / 51% / 100%). */
    top: '#FE96A4',
    mid: '#F9002B',
    bottom: '#001C4B',
  },
  accent: {
    coin: '#FDC84A',
    /** Cincin avatar podium. */
    ring: '#FADF23',
    star: '#F7A843',
    tree: '#3BFF3B',
    handshake: '#FFE31E',
    /** Chip nominal, tombol BAGIKAN, pusat gradien rekap. */
    navy: '#001C4B',
  },
  product: {
    card: '#FDD87F',
    text: '#6C321C',
    bar: '#9AC532',
  },
  /** Alur donasi baru (Home Donasi, Donasi Mandiri/Tim, notifikasi, Progress Report). */
  donasi: {
    /** Tombol notifikasi, chip terpilih, label status kartu. */
    red: '#EC0225',
    redTop: '#FB0325',
    redBottom: '#C6021D',
    greyTop: '#D7D7D7',
    greyBottom: '#AAAAAA',
    /** Pill saldo "POIN SAAT INI" (kiri → kanan). */
    teal: '#2EA396',
    tealEnd: '#3CB6AA',
    /** Judul & label form. */
    ink: '#434343',
    muted: '#ACA7A7',
    border: '#808080',
    /** Catatan merah miring "*Program tidak tersedia saat ini". */
    note: '#FC4F66',
    track: '#ECECEC',
    barStart: '#FC2222',
    barEnd: '#FE8D1A',
  },
  ink: {
    /** Teks kartu rangkuman (hitam 70%). */
    DEFAULT: 'rgba(0,0,0,0.7)',
    placeholder: '#C2B8B8',
    avatar: '#D9D9D9',
    divider: '#D9D9D9',
  },
} as const

export const font = {
  sans: ['Poppins', 'system-ui', 'sans-serif'],
  /** Teks "Good job" di Rekap Aksiku. */
  display: ['Parkinsans', 'Poppins', 'sans-serif'],
}
