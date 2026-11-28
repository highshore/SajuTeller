import { describe, expect, it } from 'vitest';
import { directionsUrl, seoulToUtc, visitIcs } from './calendar';

describe('seoulToUtc', () => {
  // Boundary value analysis around midnight: KST is UTC+9 all year.
  it.each([
    ['2026-11-14', '13:00', '2026-11-14T04:00:00.000Z'],
    ['2026-11-14', '09:00', '2026-11-14T00:00:00.000Z'],
    ['2026-11-14', '08:59', '2026-11-13T23:59:00.000Z'],
    ['2027-01-01', '00:30', '2026-12-31T15:30:00.000Z'],
    ['2026-07-01', '10:00', '2026-07-01T01:00:00.000Z'], // no daylight saving in summer
  ])('[AC-16a] %s %s KST is %s', (date, time, utc) => {
    expect(seoulToUtc(date, time).toISOString()).toBe(utc);
  });
});

describe('visitIcs', () => {
  const ics = visitIcs({
    uid: 'req-1', title: 'Saju reading, Two Moons', date: '2026-11-14', time: '13:00', minutes: 50,
    location: 'Seongsu; Seoul, Korea', description: 'Line one\nLine two', now: new Date('2026-11-11T00:00:00Z'),
  });
  it('[AC-16b] is one VEVENT with UTC start and end from the session length', () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).toContain('DTSTART:20261114T040000Z');
    expect(ics).toContain('DTEND:20261114T045000Z');
    expect(ics).toContain('DTSTAMP:20261111T000000Z');
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR');
  });
  it('[AC-16b] escapes commas, semicolons and newlines (RFC 5545)', () => {
    expect(ics).toContain('SUMMARY:Saju reading\\, Two Moons');
    expect(ics).toContain('LOCATION:Seongsu\\; Seoul\\, Korea');
    expect(ics).toContain('DESCRIPTION:Line one\\nLine two');
  });
  it('[AC-16b] never makes an event shorter than 15 minutes', () => {
    expect(visitIcs({ uid: 'x', title: 't', date: '2026-11-14', time: '13:00', minutes: 0, location: '', description: '' })).toContain('DTEND:20261114T041500Z');
  });
});

describe('directionsUrl', () => {
  it('[AC-16c] points at the studio pin', () => {
    expect(directionsUrl(37.5446, 127.0557)).toBe('https://www.google.com/maps/dir/?api=1&destination=37.544600,127.055700');
  });
});
