// Event times are local to Livno (Europe/Sarajevo). These helpers turn them
// into real instants the same way on the server (UTC) and in any browser.
const TZ = 'Europe/Sarajevo'

/** Offset of Europe/Sarajevo from UTC (ms) at a given instant. */
function offsetMs(utc: number) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utc))
  const g = (t: string) => +parts.find((p) => p.type === t)!.value
  return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - utc
}

/** "2026-10-17T22:00" (local, Sarajevo) -> UTC epoch ms. */
export function localToUtc(iso: string) {
  const [d, t = '00:00'] = iso.split('T')
  const [y, mo, da] = d.split('-').map(Number)
  const [h, mi] = t.split(':').map(Number)
  const guess = Date.UTC(y, mo - 1, da, h, mi)
  return guess - offsetMs(guess - offsetMs(guess))
}

/** "2026-10-17T22:00" -> "2026-10-17T22:00:00+02:00" (ISO 8601 with the Sarajevo offset). */
export function localToIsoOffset(iso: string) {
  const off = Math.round(offsetMs(localToUtc(iso)) / 60000)
  const sign = off < 0 ? '-' : '+'
  const a = Math.abs(off)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${iso.length === 16 ? iso + ':00' : iso}${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`
}
