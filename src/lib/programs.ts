import { usesSupabase, type ProgramCode } from '../api'
import { POIN_PER_BENIH, POIN_PER_POHON } from './format'

export type Program = 'bumi' | 'senyuman'

export const PROGRAM_CODE: Record<Program, ProgramCode> = { bumi: 'JAGA_BUMI', senyuman: 'SAMBUNGKAN_SENYUMAN' }
export const isSenyuman = (code?: ProgramCode | string | null) => code === 'SAMBUNGKAN_SENYUMAN' || code === 'Sambungkan Senyuman'

/** Paket Jaga Bumi: 0,1 pohon (1 Benih) dan 1 pohon (FR-15). */
export const PAKET_BUMI = [
  { label: '0.1 Pohon', poin: POIN_PER_BENIH },
  { label: '1 Pohon', poin: POIN_PER_POHON },
] as const

export const PAKET_SENYUMAN = { label: 'Sepatu untuk anak pedalaman', unit: 'Sepatu', poin: 500 } as const

/**
 * Sambungkan Senyuman belum ada di backend MVP (hanya Jaga Bumi). Dengan Supabase aktif program
 * tampil "tidak tersedia" sesuai desain; dengan data contoh atau Live Demo alurnya bisa dicoba.
 */
export const senyumanTersedia = () => !usesSupabase()

/** Target misi tim Sambungkan Senyuman: 10 pasang sepatu (satu per anggota). Desain tidak menentukan target. */
export const TARGET_TIM_SENYUMAN = 10 * PAKET_SENYUMAN.poin

/** Donasi Tim: nominal pertama minimal 100 poin (placeholder desain "Minimal 100 poin"). */
export const MIN_NOMINAL_BUAT_TIM = 100
