// Paleta de cores que o casal pode escolher para cada compromisso.
export const EVENT_COLORS = [
  { name: 'Roxo', hex: '#7B3FE4' },
  { name: 'Rosa', hex: '#D63B7A' },
  { name: 'Laranja', hex: '#E0661A' },
  { name: 'Amarelo', hex: '#E8B00E' },
  { name: 'Verde', hex: '#1F8A5B' },
  { name: 'Azul', hex: '#2563EB' },
  { name: 'Ciano', hex: '#0E7C90' },
  { name: 'Grafite', hex: '#2B2438' },
]

const lum = (hex: string) => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = c.map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
// Texto branco ou escuro, o que tiver mais contraste com o fundo.
export const textOn = (bg: string) => (contrast(bg, '#FFFFFF') >= contrast(bg, '#1B1424') ? '#FFFFFF' : '#1B1424')
