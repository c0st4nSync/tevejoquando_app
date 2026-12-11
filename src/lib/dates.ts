const pad = (n: number) => String(n).padStart(2, '0')

export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const todayStr = () => ymd(new Date())
export const addDays = (s: string, n: number) => {
  const d = parseYmd(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}
export const weekStart = (s: string) => {
  const d = parseYmd(s)
  d.setDate(d.getDate() - d.getDay())
  return ymd(d)
}
export const dayDiff = (a: string, b: string) =>
  Math.round((parseYmd(a).getTime() - parseYmd(b).getTime()) / 864e5)

export const fmtLong = (s: string) =>
  parseYmd(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
export const fmtShort = (s: string) =>
  parseYmd(s).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
