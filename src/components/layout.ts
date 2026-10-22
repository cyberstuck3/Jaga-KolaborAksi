import type { CSSProperties } from 'react'

/**
 * Posisi absolut dengan koordinat Figma (x, y, lebar, tinggi). Lebar/tinggi yang
 * tidak diisi tidak ditulis sama sekali, supaya tidak menimpa ukuran bawaan komponen.
 */
export const at = (x: number, y: number, w?: number, h?: number, extra?: CSSProperties): CSSProperties => ({
  position: 'absolute',
  left: x,
  top: y,
  ...(w !== undefined && { width: w }),
  ...(h !== undefined && { height: h }),
  ...extra,
})

/** Bayangan standar desain: drop shadow 0 4 4 25%. */
export const DROP = '0 4px 4px rgba(0,0,0,0.25)'
