// Gera arquivos .ics com os compromissos para a agenda do celular.
import type { Event } from './types'
import { ymd, parseYmd } from './dates'

function icsFold(line: string) {
  let out = '', size = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (size + n > 74) { out += '\r\n '; size = 1 }
    out += ch
    size += n
  }
  return out
}

export function buildIcs(events: Event[]) {
  const esc = (s: string) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Te vejo quando//PT-BR', 'CALSCALE:GREGORIAN']
  events.forEach(ev => {
    const day = ev.date.replace(/-/g, '')
    lines.push('BEGIN:VEVENT', 'UID:' + ev.id + '@entrenos', 'DTSTAMP:' + stamp, 'SUMMARY:' + esc(ev.title))
    if (ev.time) lines.push('DTSTART:' + day + 'T' + ev.time.replace(':', '') + '00', 'DURATION:PT1H')
    else {
      const next = parseYmd(ev.date)
      next.setDate(next.getDate() + 1)
      lines.push('DTSTART;VALUE=DATE:' + day, 'DTEND;VALUE=DATE:' + ymd(next).replace(/-/g, ''))
    }
    if (ev.notes) lines.push('DESCRIPTION:' + esc(ev.notes))
    const remind = ev.remind ?? '1440'
    if (remind !== '') {
      // sem horário, o aviso toca às 9h
      const min = ev.time ? -Number(remind) : 540 - (Number(remind) >= 1440 ? Number(remind) : 0)
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(ev.title), 'TRIGGER:' + (min < 0 ? '-' : '') + 'PT' + Math.abs(min) + 'M', 'END:VALARM')
    }
    lines.push('END:VEVENT')
  })
  lines.push('END:VCALENDAR')
  return lines.map(icsFold).join('\r\n') + '\r\n'
}

export function downloadIcs(events: Event[], name: string) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([buildIcs(events)], { type: 'text/calendar;charset=utf-8' }))
  a.href = url
  a.download = (name.replace(/[\\/:*?"<>|]/g, '').trim() || 'lembrete') + '.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
