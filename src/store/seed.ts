// Data contoh dipakai bila Supabase belum dikonfigurasi (mis. deploy tanpa env),
// supaya semua layar tetap bisa dibuka. Angka mengikuti mockup desain.
import type { Leaderboard, LeaderboardRow, MissionDetail, Wallet } from '../api'
import cat from '../assets/figma/avatar-cat.jpg'
import duck from '../assets/figma/avatar-duck.jpg'
import globe from '../assets/figma/avatar-globe.jpg'
import type { MissionResult, Profile } from '.'

export const seedWallet: Wallet = { poin_aksi: 100, telkomsel_poin: 883, total: 983 }

export const seedProfile: Profile = { nickname: 'Feisyaaa', avatar: globe, tier: 'GOLD' }

/** Angka mengikuti mockup "wrapped": 1 pohon + 2 Sepatu + 1 Buku, 1 misi gagal. */
export const seedRekap: Omit<MissionResult, 'missionId'> = {
  teamName: 'CACACA',
  poinBumi: 50000,
  poinSesama: 1500,
  avatar: duck,
  sesama: [
    { label: 'Sepatu', unit: 'Sepatu', qty: 2, poin: 1000 },
    { label: 'Buku', unit: 'Buku', qty: 1, poin: 500 },
  ],
  misiGagal: 1,
}

const rows = (names: string[], points: number[], avatars?: string[]): LeaderboardRow[] =>
  names.map((name, i) => ({
    rank: i + 1,
    id: `seed-${i}`,
    display_name: name,
    avatar: avatars?.[i] ?? null,
    points: points[i],
    trees: points[i] / 50000,
    is_me: i === 0,
  }))

const board = (type: Leaderboard['type'], r: LeaderboardRow[]): Leaderboard => ({
  type,
  period: 'ALL',
  updated_at: new Date().toISOString(),
  rows: r,
  me: r.find((x) => x.is_me) ?? null,
})

const pts = [180000, 175000, 170000, 100000, 93000, 90000, 80000, 78000, 76000, 75000]

export const seedLeaderboards = {
  TEAM_INTERNAL: board(
    'TEAM_INTERNAL',
    rows(
      ['MARKICOB', 'SYUDUDU', 'liyley', 'Mako mako', 'sugar honey tea', 'AYE-AYE', 'Chikooo', 'Green', 'rollerblade', 'INFJ'],
      pts,
      [duck, cat, globe],
    ),
  ),
  INDIVIDUAL: board(
    'INDIVIDUAL',
    rows(['Dahlia', 'SAMUDRA', 'RARARARA', 'Fadil F', 'ANHAR', 'Bambang Anuar', 'Ghania', 'ROSETTA', 'TIFFANY', 'Paris'], pts),
  ),
  GROUP: board(
    'GROUP',
    rows(['Tim Green', 'Tim Cacaca', 'Pejuang Bibit', 'Kantor Hijau', 'Kelas 12 IPA', 'Sepeda Pagi', 'Tim Akar', 'Tim Daun', 'Tim Embun', 'Tim Fajar'], pts),
  ),
} satisfies Record<Leaderboard['type'], Leaderboard>

export const seedMission: MissionDetail = {
  id: 'seed-cacaca',
  team: { id: 'seed-team', name: 'CACACA', saved: false },
  status: 'ACTIVE',
  invite_code: 'JB-CACACA',
  target_points: 50000,
  collected_points: 44500,
  remaining_points: 5500,
  progress_pct: 89,
  target_trees: 1,
  collected_trees: 0.89,
  deadline_at: new Date(Date.now() + 60 * 86400000).toISOString(),
  days_left: 60,
  active_members: 9,
  reserved_slots: 0,
  capacity: 10,
  members: [
    { rank: 1, user_id: 'hanifa', nickname: 'Hanifa', avatar: cat, role: 'CREATOR', total_points: 10000, is_me: false },
    { rank: 2, user_id: 'b', nickname: 'Bebek', avatar: duck, role: 'MEMBER', total_points: 8000, is_me: false },
    { rank: 3, user_id: 'c', nickname: 'Laut', avatar: globe, role: 'MEMBER', total_points: 6000, is_me: false },
  ],
  events: [],
  me: null,
  my_refund: null,
  options: null,
}
