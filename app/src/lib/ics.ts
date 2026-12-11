// Leitor de arquivos .ics (iCalendar). Porte do código original, com tipos.
import type { IcsItem } from './types'

type DateVal = { wall: number; allDay: boolean; zone: string | null }
type Prop = { name: string; params: Record<string, string>; value: string }
type Raw = {
  ex: DateVal[]
  start?: DateVal
  end?: DateVal
  rid?: DateVal
  UID?: string
  SUMMARY?: string
  DESCRIPTION?: string
  LOCATION?: string
  RRULE?: string
  STATUS?: string
}

const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']
const DAY_MS = 864e5
const p2 = (n: number) => String(n).padStart(2, '0')
const unescapeText = (v: string) => v.replace(/\\([;,nN])/g, (_, c) => (c === 'n' || c === 'N' ? '\n' : c))
const key = (ms: number) => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`
}

function line(raw: string): Prop | null {
  const m = raw.match(/^([A-Za-z0-9-]+)((?:;[^=;:]+=(?:"[^"]*"|[^;:]*))*):(.*)$/)
  if (!m) return null
  const params: Record<string, string> = {}
  for (const x of m[2].matchAll(/;([^=]+)=("[^"]*"|[^;]*)/g)) params[x[1].toUpperCase()] = x[2].replace(/"/g, '')
  return { name: m[1].toUpperCase(), params, value: m[3] }
}

function zoneOffset(instant: number, zone: string) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
  const o: Record<string, number> = {}
  f.formatToParts(new Date(instant)).forEach(x => (o[x.type] = +x.value))
  return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - Math.floor(instant / 6e4) * 6e4
}

function parseDate(prop: { params: Record<string, string> }, value: string): DateVal | null {
  const m = value.trim().match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/)
  if (!m) return null
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0))
  return { wall, allDay: !m[4], zone: m[7] ? 'UTC' : prop.params.TZID || null }
}

function instant(wall: number, zone: string | null): number {
  if (!zone) {
    const d = new Date(wall)
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()).getTime()
  }
  try {
    const t = wall - zoneOffset(wall, zone)
    return wall - zoneOffset(t, zone)
  } catch {
    return instant(wall, null)
  }
}

function occKey(date: DateVal, zone: string | null): string {
  if (date.allDay || date.zone === zone || !date.zone) return key(date.wall)
  const t = instant(date.wall, date.zone)
  if (!zone) {
    const d = new Date(t)
    return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
  }
  try {
    return key(t + zoneOffset(t, zone))
  } catch {
    return key(date.wall)
  }
}

function expand(start: DateVal, rule: string | undefined, from: number, to: number): number[] | null {
  if (!rule) return [start.wall]
  const r = Object.fromEntries(rule.split(';').map(x => x.split('='))) as Record<string, string>
  if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(r.FREQ) || r.BYSETPOS || r.BYYEARDAY || r.BYWEEKNO) return null
  const interval = +r.INTERVAL || 1
  const count = +r.COUNT || Infinity
  const until = r.UNTIL ? parseDate({ params: {} }, r.UNTIL) : null
  const untilDay = until ? occKey(until, start.zone) : '9999'
  const first = new Date(start.wall)
  const byDay = r.BYDAY ? r.BYDAY.split(',').map(x => ({ n: parseInt(x, 10) || 0, d: DAYS.indexOf(x.slice(-2)) })) : null
  const byMonthDay = r.BYMONTHDAY ? r.BYMONTHDAY.split(',').map(Number) : null
  const byMonth = r.BYMONTH ? r.BYMONTH.split(',').map(Number) : null
  const wkst = Math.max(0, DAYS.indexOf(r.WKST || 'MO'))
  const weekStart = (ms: number) => Math.floor(ms / DAY_MS) - ((new Date(ms).getUTCDay() - wkst + 7) % 7)
  const out: number[] = []
  let n = 0
  for (let ms = start.wall, i = 0; ms <= to && n < count && i < 40000; ms += DAY_MS, i++) {
    if (key(ms) > untilDay) break
    const d = new Date(ms), mon = d.getUTCMonth() + 1, dom = d.getUTCDate(), wd = d.getUTCDay()
    const years = d.getUTCFullYear() - first.getUTCFullYear()
    const months = years * 12 + d.getUTCMonth() - first.getUTCMonth()
    const len = new Date(Date.UTC(d.getUTCFullYear(), mon, 0)).getUTCDate()
    const dayOk = () => (byDay ?? []).some(b => b.d === wd && (b.n === 0 || (b.n > 0 ? Math.ceil(dom / 7) === b.n : Math.ceil((len - dom + 1) / 7) === -b.n)))
    const mdOk = () => (byMonthDay ?? []).some(x => (x > 0 ? x === dom : len + x + 1 === dom))
    let ok: boolean
    if (r.FREQ === 'DAILY') ok = i % interval === 0 && (!byDay || dayOk()) && (!byMonthDay || mdOk())
    else if (r.FREQ === 'WEEKLY') ok = ((weekStart(ms) - weekStart(start.wall)) / 7) % interval === 0 && (byDay ? dayOk() : wd === first.getUTCDay())
    else {
      ok = r.FREQ === 'MONTHLY' ? months % interval === 0 : years % interval === 0 && (!!byMonth || mon === first.getUTCMonth() + 1)
      if (ok && byDay) ok = dayOk() && (!byMonthDay || mdOk())
      else if (ok) ok = byMonthDay ? mdOk() : dom === first.getUTCDate()
    }
    if (ok && byMonth) ok = byMonth.includes(mon)
    if (!ok && i > 0) continue // o DTSTART sempre conta como a primeira ocorrência
    n++
    if (ms >= from) out.push(ms)
  }
  return out
}

export function parseIcs(text: string, from: number, to: number): { items: IcsItem[]; unsupported: number } {
  if (!/BEGIN:VCALENDAR/i.test(text)) throw new Error('Isso não parece um calendário .ics.')
  const events: Raw[] = []
  const stack: string[] = []
  let ev: Raw | null = null
  for (const rawLine of text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    const l = line(rawLine)
    if (!l) continue
    if (l.name === 'BEGIN') {
      stack.push(l.value.toUpperCase())
      if (l.value.toUpperCase() === 'VEVENT') ev = { ex: [] }
      continue
    }
    if (l.name === 'END') {
      stack.pop()
      if (l.value.toUpperCase() === 'VEVENT' && ev) { events.push(ev); ev = null }
      continue
    }
    if (!ev || stack[stack.length - 1] !== 'VEVENT') continue
    if (l.name === 'EXDATE') l.value.split(',').forEach(v => { const d = parseDate(l, v); if (d) ev!.ex.push(d) })
    else if (l.name === 'DTSTART') ev.start = parseDate(l, l.value) ?? undefined
    else if (l.name === 'DTEND') ev.end = parseDate(l, l.value) ?? undefined
    else if (l.name === 'RECURRENCE-ID') ev.rid = parseDate(l, l.value) ?? undefined
    else if (['UID', 'SUMMARY', 'DESCRIPTION', 'LOCATION', 'RRULE', 'STATUS'].includes(l.name)) {
      (ev as unknown as Record<string, string>)[l.name] = l.value
    }
  }

  const uidOf = (e: Raw) => e.UID || `${e.SUMMARY}-${e.start?.wall}`
  const zones: Record<string, string | null> = {}
  const replaced = new Set<string>()
  events.forEach(e => { if (e.start && !e.rid) zones[uidOf(e)] = e.start.zone })
  events.forEach(e => { if (e.start && e.rid) replaced.add(uidOf(e) + '|' + occKey(e.rid, zones[uidOf(e)] ?? e.rid.zone)) })

  const items = new Map<string, IcsItem>()
  let unsupported = 0
  for (const e of events) {
    if (!e.start || e.STATUS === 'CANCELLED') continue
    const uid = uidOf(e), s = e.start
    const ex = new Set(e.ex.map(d => occKey(d, s.zone)))
    let walls: number[] | null = e.rid ? [s.wall] : expand(s, e.RRULE, from - 31 * DAY_MS, to)
    if (!walls) { unsupported++; walls = [s.wall] }
    const days = s.allDay && e.end ? Math.min(31, Math.max(1, Math.round((e.end.wall - s.wall) / DAY_MS))) : 1
    for (const wall of walls) {
      const occ = e.rid ? occKey(e.rid, zones[uid] ?? e.rid.zone) : key(wall)
      if (!e.rid && (ex.has(occ) || replaced.has(uid + '|' + occ))) continue
      for (let i = 0; i < days; i++) {
        let date: string, time = '', ms: number
        if (s.allDay) { ms = wall + i * DAY_MS; date = key(ms) }
        else {
          const d = new Date(instant(wall, s.zone))
          date = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
          time = `${p2(d.getHours())}:${p2(d.getMinutes())}`
          ms = d.getTime()
        }
        if (ms < from || ms > to) continue
        const notes = [e.LOCATION && 'Local: ' + unescapeText(e.LOCATION), e.DESCRIPTION && unescapeText(e.DESCRIPTION)]
          .filter(Boolean).join('\n').slice(0, 500)
        const id = `ics:${uid}:${occ}${i ? ':' + i : ''}`
        items.set(id, { id, date, time, title: unescapeText(e.SUMMARY || '(sem título)').slice(0, 120), notes })
      }
    }
  }
  return { items: [...items.values()], unsupported }
}
