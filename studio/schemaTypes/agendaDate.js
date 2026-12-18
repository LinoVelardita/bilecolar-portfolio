// The agenda "Data" field stores either an ISO date ("2026-11-13") or "upcoming".
// ISO dates sort chronologically as plain text and "upcoming" sorts after any
// digit, so ordering by date (newest first) puts UPCOMING events on top.

export const UPCOMING = 'upcoming'

export const isUpcoming = (value) =>
  typeof value === 'string' && value.trim().toLowerCase() === UPCOMING

const pad = (number) => String(number).padStart(2, '0')

// "2026", "11", "13" -> "2026-11-13", or null if that day does not exist
function toIsoDate(year, month, day) {
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  const date = new Date(Date.UTC(y, m - 1, d))
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null
  }
  return `${y}-${pad(m)}-${pad(d)}`
}

export function isIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof value === 'string' ? value : '')
  return Boolean(match && toIsoDate(match[1], match[2], match[3]))
}

// Text typed in the Studio -> value to store.
// "13/11/2026", "13.11.2026", "13-11-2026" -> "2026-11-13"; "Upcoming" -> "upcoming".
// Anything else is returned as typed, so validation can show an error.
export function parseAgendaDate(text) {
  const input = String(text ?? '').trim()
  if (!input) return ''
  if (isUpcoming(input)) return UPCOMING
  let match = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(input)
  if (match) return toIsoDate(match[3], match[2], match[1]) || input
  match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(input)
  if (match) return toIsoDate(match[1], match[2], match[3]) || input
  return input
}

// Stored value -> text shown in the Studio: "13/11/2026" or "UPCOMING".
export function formatAgendaDate(value) {
  if (!value) return ''
  if (isUpcoming(value)) return 'UPCOMING'
  return isIsoDate(value) ? value.split('-').reverse().join('/') : String(value)
}

// Year chosen for an UPCOMING event: required only when the date is UPCOMING.
export function validateUpcomingYear(year, date) {
  if (!isUpcoming(date)) return true
  if (year === undefined || year === null || year === '') {
    return 'Scegli sotto quale anno mostrare l’evento UPCOMING'
  }
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return 'Inserisci un anno valido, es. 2027'
  return true
}

// Empty values are left to rule.required().
export function validateAgendaDate(value) {
  if (!value || isUpcoming(value) || isIsoDate(value)) return true
  return 'Scrivi la data come GG/MM/AAAA (es. 13/11/2026) oppure UPCOMING'
}
