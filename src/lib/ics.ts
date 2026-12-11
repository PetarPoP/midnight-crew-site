import { EVENTS, SITE_URL, type CrewEvent } from './data'
import { localToUtc } from './time'

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const utf8 = new TextEncoder()
/** Folds a content line at 75 octets (RFC 5545), never splitting a character. */
function fold(line: string) {
  const out: string[] = []
  let cur = ''
  let bytes = 0
  for (const ch of line) {
    const n = utf8.encode(ch).length
    if (bytes + n > 75) {
      out.push(cur)
      cur = ' '
      bytes = 1
    }
    cur += ch
    bytes += n
  }
  out.push(cur)
  return out.join('\r\n')
}

function vevent(e: CrewEvent) {
  const start = localToUtc(e.iso)
  const url = `${SITE_URL}/?e=${e.id}`
  return [
    'BEGIN:VEVENT',
    `UID:${e.id}@midnight-crew`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(start + 3 * 3600e3)}`,
    `SUMMARY:${esc(`${e.title} · Midnight Crew`)}`,
    `LOCATION:${esc(e.place)}`,
    `DESCRIPTION:${esc(`${e.description ? e.description + '\n' : ''}${url}`)}`,
    `URL:${url}`,
    'END:VEVENT',
  ]
}

/** An iCalendar document with the given events (default: all of them). */
export function buildIcs(events: CrewEvent[] = EVENTS) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Midnight Crew//Meetovi//HR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Midnight Crew meetovi', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', ...events.flatMap(vevent), 'END:VCALENDAR']
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** Downloads one event as an .ics file (works with Apple, Google and Outlook calendars). */
export function downloadIcs(e: CrewEvent) {
  const blob = new Blob([buildIcs([e])], { type: 'text/calendar;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${e.id}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
