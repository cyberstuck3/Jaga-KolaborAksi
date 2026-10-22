import type { ButtonHTMLAttributes, ReactNode } from 'react'

/**
 * Tombol utama Jaga Bumi sesuai Figma: radius 18, drop shadow 0 4 4 + inner shadow -2 -4 9.
 * `light`: putih teks #B62B2B 328×50 ("MULAI BERGABUNG"), `gradient`: merah #AF1227
 * ("UNDUH"), `dark`: navy #001C4B ("BAGIKAN"), keduanya 158×43.
 */
export function ButtonPrimary({
  variant = 'light',
  icon,
  children,
  style,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'light' | 'dark' | 'gradient'; icon?: ReactNode }) {
  const light = variant === 'light'
  return (
    <button
      type="button"
      {...rest}
      style={{
        width: light ? 328 : 158,
        height: light ? 50 : 43,
        borderRadius: 18,
        fontSize: 15,
        lineHeight: '22.5px',
        boxShadow: '0 4px 4px rgba(0,0,0,0.25), inset -2px -4px 9px rgba(0,0,0,0.25)',
        ...style,
      }}
      className={`flex items-center justify-center gap-3 font-bold uppercase transition active:scale-[0.98] disabled:opacity-60 ${
        { light: 'bg-white text-brand-buttonText', gradient: 'bg-brand-primary text-white', dark: 'bg-accent-navy text-white' }[variant]
      }`}
    >
      {icon}
      {children}
    </button>
  )
}
