import type { ProgramCode } from '../api'
import { PERSONA, sandbox, sandboxApi } from '../api/sandbox'
import { POIN_PER_POHON } from '../lib/format'
import { TARGET_TIM_SENYUMAN } from '../lib/programs'

export type DemoProgram = 'bumi' | 'senyuman'
export type DemoMode = 'mandiri' | 'tim'

export interface Scenario {
  program: DemoProgram
  mode: DemoMode
}

type Rect = [number, number, number, number]

export interface TourStep {
  id: string
  chapter: string
  title: string
  /** Penjelasan untuk juri: apa yang terjadi dan kenapa. */
  body: string
  /** Instruksi yang bisa dicoba juri di layar. */
  hint?: string
  /** Rujukan PRD yang diperagakan. */
  refs?: string[]
  persona: string
  route: () => string
  /** Prefiks pathname yang dianggap masih di langkah ini; akhiri dengan `$` untuk pencocokan persis. */
  paths: string[]
  /** Sorotan pada koordinat artboard (x, y, lebar, tinggi). */
  spot?: Rect
  /** Kejadian simulasi saat langkah dimulai (mis. teman bergabung). */
  enter?: () => void
  /** Dijalankan saat juri menekan Lanjut tanpa melakukan aksinya sendiri; harus idempoten. */
  auto?: () => Promise<void>
}

export const PROGRAM_NAME: Record<DemoProgram, string> = { bumi: 'Jaga Bumi', senyuman: 'Sambungkan Senyuman' }
export const MODE_NAME: Record<DemoMode, string> = { mandiri: 'Donasi Mandiri', tim: 'Donasi Tim' }
export const DEMO_PROGRAM_CODE: Record<DemoProgram, ProgramCode> = { bumi: 'JAGA_BUMI', senyuman: 'SAMBUNGKAN_SENYUMAN' }

export const PERSONA_LABEL: Record<string, string> = {
  [PERSONA.utama]: 'Feisyaaa · pengguna utama',
  [PERSONA.diundang]: 'Hanifa · teman yang diundang',
  [PERSONA.terlambat]: 'Dina · pengguna ke-11',
}

const mission = () => sandbox.tourMission()
const missionId = () => mission()?.id ?? ''
const inviteCode = () => mission()?.code ?? ''

/** Langkah pembuka yang sama untuk semua skenario: dari mana Poin Aksi berasal. */
function intro({ program, mode }: Scenario): TourStep[] {
  const tim = mode === 'tim'
  return [
    {
      id: 'beranda',
      chapter: 'Dapatkan poin',
      title: 'Dua dompet poin di Beranda',
      body: 'Jaga KolaborAksi hidup di dalam MyTelkomsel. Di Beranda pengguna melihat dua saldo: Telkomsel Poin (ikon mahkota) dan Poin Aksi (ikon jabat tangan). Poin Aksi khusus untuk berdonasi; keduanya bisa dipakai di program Jaga Bumi dan Sambungkan Senyuman.',
      hint: 'Perhatikan dua pill saldo di kanan kartu nomor.',
      refs: ['PRD 4.2'],
      persona: PERSONA.utama,
      route: () => '/beranda',
      paths: ['/beranda'],
      spot: [286, 290, 90, 48],
    },
    {
      id: 'kuota',
      chapter: 'Dapatkan poin',
      title: 'Sisa kuota jadi Poin Aksi',
      body: 'Sehari sebelum periode paket berakhir, sisa kuota yang akan hangus ditawarkan untuk ditukar menjadi Poin Aksi. Pelanggan dengan kuota rollover mendapat tawaran versi Telkomsel Poin. Kuota yang biasanya terbuang berubah menjadi modal berdonasi.',
      hint: 'Ketuk SETUJU untuk menukar 1,2 GB menjadi 900 Poin Aksi.',
      refs: ['Konversi kuota H-1'],
      persona: PERSONA.utama,
      route: () => '/beranda?kuota=non-rollover',
      paths: ['/beranda'],
      spot: [77, 719, 106, 30],
      auto: async () => sandbox.convertKuota(PERSONA.utama, { pa: 900 }),
    },
    {
      id: 'home',
      chapter: 'Dapatkan poin',
      title: 'Home Poin Aksi & Donasi',
      body: `Saldo Poin Aksi naik 900 menjadi 1.950. Dari sini ada dua jalur aksi: Donasi Mandiri untuk berdonasi sendiri, dan Donasi Bersama Tim untuk patungan sampai target tercapai. Skenario ini memakai ${MODE_NAME[mode]} untuk program ${PROGRAM_NAME[program]}.`,
      hint: tim ? 'Ketuk "Buat Tim Sekarang" di kartu Donasi Bersama Tim.' : 'Ketuk "Donasi Sekarang" di kartu Donasi Mandiri.',
      persona: PERSONA.utama,
      route: () => '/donasi',
      paths: ['/donasi$'],
      spot: tim ? [26, 563, 341, 113] : [26, 401, 341, 112],
    },
  ]
}

function mandiri({ program }: Scenario): TourStep[] {
  const senyuman = program === 'senyuman'
  const amount = senyuman ? 1000 : 10000
  const steps: TourStep[] = [
    {
      id: 'mandiri',
      chapter: 'Donasi mandiri',
      title: `Donasi Mandiri ${PROGRAM_NAME[program]}`,
      body: senyuman
        ? 'Program Sambungkan Senyuman sudah terpilih. Satu paket = sepasang sepatu untuk anak pedalaman = 500 poin; jumlah paket dibatasi saldo. Saat donasi, Poin Aksi dipotong lebih dulu, kekurangannya dari Telkomsel Poin (lihat baris "Terpotong"). Tiap niat donasi punya kunci idempoten, jadi tap ganda tidak memotong dua kali.'
        : 'Program Jaga Bumi sudah terpilih. Satu paket = 0,1 pohon = 5.000 poin; paket di atas saldo otomatis nonaktif. Saat donasi, Poin Aksi dipotong lebih dulu, kekurangannya dari Telkomsel Poin (lihat baris "Terpotong"). Tiap niat donasi punya kunci idempoten, jadi tap ganda tidak memotong dua kali.',
      hint: senyuman
        ? 'Tambah jadi 2 paket (2 pasang sepatu), centang S&K, lalu MULAI BERDONASI.'
        : 'Tambah jadi 2 paket (10.000 poin), centang S&K, lalu MULAI BERDONASI.',
      refs: ['FR-04', 'FR-11', 'FR-15', 'FR-16'],
      persona: PERSONA.utama,
      route: () => `/donasi/mandiri${senyuman ? '?program=senyuman' : ''}`,
      paths: ['/donasi/mandiri'],
      spot: [32, 729, 328, 50],
      auto: async () => {
        await sandboxApi.donate(PERSONA.utama, amount, 'tour-donasi-mandiri', DEMO_PROGRAM_CODE[program])
      },
    },
    senyuman
      ? {
          id: 'notif-mandiri',
          chapter: 'Donasi mandiri',
          title: 'Great Job: donasi tersalurkan',
          body: 'Poin langsung tersalurkan menjadi sepatu untuk anak pedalaman. Notifikasi "Great Job" menampilkan total poin yang didonasikan dan bisa dibagikan lewat ikon di kanan atas.',
          hint: 'Coba ikon bagikan di kanan atas.',
          refs: ['Sambungkan Senyuman'],
          persona: PERSONA.utama,
          route: () => `/notif/target-individu?program=senyuman&poin=${amount}`,
          paths: ['/notif/target-individu', '/donasi$'],
          spot: [312, 14, 36, 34],
        }
      : {
          id: 'notif-mandiri',
          chapter: 'Donasi mandiri',
          title: 'Donasi tercatat, dampak langsung terlihat',
          body: 'Pengguna langsung melihat dampaknya: 10.000 poin = 0,2 pohon. Donasi masuk antrean penyaluran ke mitra penanaman.',
          refs: ['FR-15'],
          persona: PERSONA.utama,
          route: () => `/notif/donasi?poin=${amount}`,
          paths: ['/notif/donasi', '/donasi$'],
        },
  ]
  if (!senyuman) {
    steps.push({
      id: 'target-individu',
      chapter: 'Donasi mandiri',
      title: 'Genap 1 pohon: Green Heroes',
      body: 'Simulasi waktu berjalan: donasi mandiri berikutnya menggenapkan total donasi individu menjadi 1 pohon (50.000 poin). Saat itu muncul notifikasi "Green Heroes": 1 pohon baru dan 19,5 kg emisi karbon berkurang, lengkap dengan tombol bagikan.',
      refs: ['FR-15'],
      persona: PERSONA.utama,
      route: () => '/notif/target-individu?pohon=1',
      paths: ['/notif/target-individu'],
      enter: () => sandbox.topUpIndividual(PERSONA.utama, 'JAGA_BUMI', POIN_PER_POHON),
    })
  }
  steps.push(
    {
      id: 'progress',
      chapter: 'Pantau & rayakan',
      title: 'Progress Report',
      body: senyuman
        ? 'Donasi Sambungkan Senyuman tampil sebagai kartu berpanel matahari: jumlah sepatu dan progres per 10 pasang. Di sini juga ada misi tim (termasuk yang gagal). Bisa dicari dan difilter TIM/INDIVIDU.'
        : 'Donasi Jaga Bumi tampil sebagai kartu progres menuju pohon berikutnya. Di sini juga ada misi tim (termasuk yang gagal). Bisa dicari dan difilter TIM/INDIVIDU.',
      hint: 'Coba filter INDIVIDU.',
      persona: PERSONA.utama,
      route: () => '/progress',
      paths: ['/progress'],
      spot: [44, 217, 306, 23],
    },
    {
      id: 'leaderboard',
      chapter: 'Pantau & rayakan',
      title: 'Jejak Aksiku: leaderboard individu',
      body: 'Semua donatur diurutkan berdasarkan poin. Ini leaderboard publik, jadi foto disamarkan. Tekan panah untuk "Jejak Aksi Kelompok" dan "Timku", dan ketuk badge periode untuk Daily/Weekly/Monthly.',
      hint: 'Cari baris "Feisyaaa", lalu ketuk badge periode.',
      refs: ['FR-70', 'FR-72', 'FR-73'],
      persona: PERSONA.utama,
      route: () => '/leaderboard/individu',
      paths: ['/leaderboard'],
      spot: [130, 39, 133, 22],
    },
    rekap(program),
  )
  return steps
}

function tim({ program }: Scenario): TourStep[] {
  const senyuman = program === 'senyuman'
  const ensureTeam = async () => {
    if (mission()) return
    await sandboxApi.createTeam({
      userId: PERSONA.utama,
      teamName: 'CACACA',
      program: DEMO_PROGRAM_CODE[program],
      targetPoints: senyuman ? TARGET_TIM_SENYUMAN : POIN_PER_POHON,
      amount: senyuman ? 1000 : 5000,
      idempotencyKey: 'tour-buat-tim',
      acceptTnc: true,
      acceptTimeoutClause: true,
    })
  }
  return [
    {
      id: 'buat-tim',
      chapter: 'Donasi bersama tim',
      title: `Buat tim ${PROGRAM_NAME[program]}`,
      body: senyuman
        ? 'Program Sambungkan Senyuman sudah terpilih. Pemrakarsa mengisi nama tim dan kontribusi pertama; target misi tim 10 pasang sepatu (5.000 poin). Dua persetujuan wajib: S&K, dan klausul bila misi gagal dalam 4 bulan maka 50% poin kembali, 50% dialihkan. Tim baru tercatat hanya jika kontribusi pertama berhasil.'
        : 'Program Jaga Bumi sudah terpilih. Pemrakarsa mengisi nama tim, target misi (kelipatan 0,1 pohon, maksimal 10 pohon), dan kontribusi pertama. Dua persetujuan wajib: S&K, dan klausul bila misi gagal dalam 4 bulan maka 50% poin kembali, 50% dialihkan. Tim baru tercatat hanya jika kontribusi pertama berhasil.',
      hint: senyuman ? 'Nama "CACACA", nominal 1.000, centang keduanya, lalu BUAT TIM.' : 'Nama "CACACA", paket 1 POHON, nominal 5.000, centang keduanya, lalu BUAT TIM.',
      refs: ['FR-20', 'FR-21'],
      persona: PERSONA.utama,
      route: () => `/donasi/tim${senyuman ? '?program=senyuman' : ''}`,
      paths: ['/donasi/tim'],
      spot: [32, 744, 328, 50],
      auto: ensureTeam,
    },
    {
      id: 'tim-terbentuk',
      chapter: 'Donasi bersama tim',
      title: 'Undang teman lewat tautan',
      body: 'Tim resmi terbentuk dengan pemrakarsa sebagai anggota pertama. Tautan undangan dibagikan ke teman; satu tim maksimal 10 orang dan berlaku 4 bulan. Berikutnya kita pindah ke sudut pandang teman yang menerima tautan.',
      hint: 'Ketuk ikon salin atau UNDANG SEKARANG untuk mencoba berbagi.',
      refs: ['FR-32'],
      persona: PERSONA.utama,
      route: () => `/notif/tim-terbentuk?mission=${missionId()}`,
      paths: ['/notif/tim-terbentuk'],
      spot: [64, 680, 267, 32],
      auto: ensureTeam,
    },
    {
      id: 'undangan',
      chapter: 'Donasi bersama tim',
      title: 'Sudut pandang teman: membuka undangan',
      body: `Hanifa membuka tautan dari Feisyaaa dan melihat tim, ${senyuman ? 'progres pengumpulan sepatu' : 'progres dan potensi reduksi karbon'}, serta anggota (geser slide untuk Informasi Produk). Bergabung terjadi dua tahap: slot dipesan secara atomik (aman bila dua orang menekan bersamaan), lalu kontribusi pertama dengan persetujuan. Chip nominal nonaktif bila melebihi saldo atau sisa target.`,
      hint: 'Pilih 500 Poin, centang dua persetujuan, lalu MULAI BERGABUNG.',
      refs: ['FR-30', 'FR-31', 'FR-32', 'FR-41'],
      persona: PERSONA.diundang,
      route: () => `/tim/gabung/${inviteCode()}`,
      paths: ['/tim/gabung'],
      spot: [33, 724, 328, 50],
      auto: async () => {
        const id = missionId()
        const detail = await sandboxApi.mission(id, PERSONA.diundang)
        if (detail.me) return
        await sandboxApi.reserveSlot(PERSONA.diundang, id)
        await sandboxApi.contribute({ userId: PERSONA.diundang, missionId: id, amount: 500, idempotencyKey: 'tour-gabung', acceptTnc: true, acceptTimeoutClause: true })
      },
    },
    {
      id: 'gabung',
      chapter: 'Donasi bersama tim',
      title: 'Berhasil bergabung',
      body: `Hanifa kini anggota Tim CACACA. Kontribusinya langsung menambah ${senyuman ? 'sepatu yang terkumpul' : 'progres tim'} dan tercatat di leaderboard internal.`,
      persona: PERSONA.diundang,
      route: () => `/notif/gabung-tim?mission=${missionId()}`,
      paths: ['/notif/gabung-tim'],
    },
    {
      id: 'tim-penuh',
      chapter: 'Donasi bersama tim',
      title: 'Tim penuh: pengguna ke-11',
      body: 'Simulasi: teman-teman lain ikut bergabung sehingga tim penuh (10/10). Dina membuka tautan yang sama dan otomatis diarahkan ke layar ini, lalu diajak membuat timnya sendiri. Batas 10 anggota dijaga di server, termasuk slot yang sedang dipesan.',
      hint: 'Coba BUAT TIMKU untuk melihat Dina diarahkan ke Donasi Tim.',
      refs: ['FR-32', 'E1'],
      persona: PERSONA.terlambat,
      route: () => `/tim/gabung/${inviteCode()}`,
      paths: ['/tim/gabung', '/notif/tim-penuh', '/donasi'],
      enter: () => {
        const id = missionId()
        if (id) sandbox.fillTeam(id)
      },
    },
    {
      id: 'leaderboard',
      chapter: 'Pantau & rayakan',
      title: 'Jejak Aksi Timku',
      body: `Kembali sebagai Feisyaaa. Leaderboard internal mengurutkan anggota tim (foto tampil karena privat)${senyuman ? '; untuk tim Sambungkan Senyuman kolom pohon diganti poin saja' : ''}. Tekan panah untuk "Jejak Aksiku" (individu) dan "Kelompok"; di leaderboard publik foto disamarkan. Ketuk badge periode untuk Daily/Weekly/Monthly.`,
      hint: 'Tekan panah kanan untuk pindah tab, lalu ketuk badge periode.',
      refs: ['FR-62', 'FR-70', 'FR-72', 'FR-73'],
      persona: PERSONA.utama,
      route: () => '/leaderboard',
      paths: ['/leaderboard'],
      spot: [341, 222, 24, 40],
    },
    {
      id: 'progress',
      chapter: 'Pantau & rayakan',
      title: 'Progress Report',
      body: `Misi Tim CACACA tampil dengan ${senyuman ? 'panel matahari dan target dalam pasang sepatu' : 'panel pohon dan target dalam pohon'}, anggota, tenggat, dan progres poin. Misi yang gagal dan donasi individu juga tercatat. Bisa dicari dan difilter TIM/INDIVIDU.`,
      hint: 'Coba filter TIM.',
      persona: PERSONA.utama,
      route: () => '/progress',
      paths: ['/progress'],
      spot: [44, 217, 306, 23],
    },
    {
      id: 'target-tim',
      chapter: 'Pantau & rayakan',
      title: senyuman ? 'Target tercapai: Great Job Tim' : 'Target tercapai: Green Heroes',
      body: senyuman
        ? 'Simulasi: anggota terus berdonasi sampai target 10 pasang sepatu (5.000 poin) terpenuhi. Semua anggota mendapat notifikasi "Great Job", dan poin tim tersalurkan menjadi sepatu untuk anak pedalaman.'
        : 'Simulasi: anggota terus berdonasi sampai target 1 pohon (50.000 poin) terpenuhi. Semua anggota mendapat notifikasi "Green Heroes", dan poin tim disalurkan ke mitra penanaman. Satu pohon diperhitungkan mengurangi 19,5 kg emisi karbon.',
      hint: 'Ketuk ✕ di kanan atas untuk membuka Rekap Aksiku.',
      refs: ['FR-50'],
      persona: PERSONA.utama,
      route: () => `/notif/target-tim?mission=${missionId()}`,
      paths: ['/notif/target-tim'],
      spot: [346, 14, 36, 34],
      enter: () => {
        const id = missionId()
        if (id) sandbox.completeMission(id)
      },
    },
    rekap(program),
  ]
}

function rekap(program: DemoProgram): TourStep {
  return {
    id: 'rekap',
    chapter: 'Pantau & rayakan',
    title: 'Rekap Aksiku',
    body: `Rangkuman semua kebaikan pengguna yang bisa diunduh dan dibagikan: "Berdampak untuk Bumi" dari Jaga Bumi${program === 'senyuman' ? ', dan "Berdampak untuk sesama" yang menampilkan sepatu dari Sambungkan Senyuman' : ''}. Misi gagal juga tercatat: bila target tidak tercapai dalam 4 bulan, 50% poin kembali secara pro-rata (Poin Aksi/Telkomsel Poin) dan 50% dialihkan ke Misi Kolektif.`,
    hint: 'Coba UNDUH untuk menyimpan kartu rekap.',
    refs: ['FR-50', 'FR-52', 'FR-53'],
    persona: PERSONA.utama,
    route: () => `/rekap/${(mission() ?? sandbox.latestMissionOf(PERSONA.utama))?.id ?? ''}`,
    paths: ['/rekap'],
    spot: [31, 745, 158, 43],
  }
}

/** Langkah Live Demo untuk skenario terpilih. */
export function buildSteps(s: Scenario): TourStep[] {
  return [...intro(s), ...(s.mode === 'tim' ? tim(s) : mandiri(s))]
}

export const chaptersOf = (steps: TourStep[]) => [...new Set(steps.map((s) => s.chapter))]

/** Pathname cocok dengan pola langkah (`$` di akhir = persis). */
export const onStep = (step: TourStep, pathname: string) =>
  step.paths.some((p) => (p.endsWith('$') ? pathname === p.slice(0, -1) : pathname.startsWith(p)))
