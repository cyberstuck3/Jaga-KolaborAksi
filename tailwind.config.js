// Dimuat oleh Tailwind v4 lewat `@config` di src/index.css.
import { color, font } from './src/styles/tokens.ts'

/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: color,
      fontFamily: font,
    },
  },
}
