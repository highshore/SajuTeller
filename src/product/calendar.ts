// E2: "Add to calendar" for an accepted visit (GetYourGuide's booking card keeps the visit in the traveller's own tools).
// Seoul has no daylight saving, so KST is always UTC+9. Times are written in UTC so every calendar app agrees.

const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
// RFC 5545 text escaping: backslash, semicolon, comma and newlines.
const text = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** A Seoul wall-clock date and time ("2026-11-14", "13:00") as a UTC instant. */
export function seoulToUtc(date: string, time: string) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh - 9, mm));
}

export type VisitEvent = { uid: string; title: string; date: string; time: string; minutes: number; location: string; description: string; now?: Date };

export function visitIcs(e: VisitEvent) {
  const start = seoulToUtc(e.date, e.time);
  const end = new Date(start.getTime() + Math.max(15, e.minutes) * 60_000);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SajuTeller//Visit//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${e.uid}@sajuteller.app`,
    `DTSTAMP:${stamp(e.now ?? new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(e.title)}`,
    `LOCATION:${text(e.location)}`,
    `DESCRIPTION:${text(e.description)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

/** Directions link that opens the phone's map app at the studio's pin. */
export const directionsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}`;
