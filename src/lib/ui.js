/** Classes Tailwind partagées des boutons de la charte (primaire, secondaire). */
const base =
  'inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition-colors duration-150'

export const btnPrimary = `${base} bg-molten text-on-molten hover:brightness-110`
export const btnSecondary = `${base} border border-line text-ink hover:bg-surface-raised`
