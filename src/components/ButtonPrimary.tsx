import type { ButtonHTMLAttributes, ReactNode } from 'react'

/**
 * Tombol utama Jaga Bumi. `light`: putih teks merah ("MULAI BERGABUNG"),
 * `dark`: navy ("BAGIKAN"), `gradient`: merah ("UNDUH").
 */
export function ButtonPrimary({
  variant = 'light',
  icon,
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'light' | 'dark' | 'gradient'; icon?: ReactNode }) {
  const styles = {
    light: 'bg-white text-brand-primary',
    dark: 'bg-accent-navy text-white',
    gradient: 'bg-gradient-to-b from-brand-bright to-brand-primary text-white',
  }[variant]
  return (
    <button
      type="button"
      {...rest}
      className={`flex h-14 w-full items-center justify-center gap-3 rounded-full text-lg font-bold uppercase shadow-[0_6px_10px_rgba(0,0,0,0.25)] transition active:scale-[0.98] disabled:opacity-50 ${styles} ${className}`}
    >
      {icon}
      {children}
    </button>
  )
}
