export const months =
  'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')
export const pad = (n) => String(n).padStart(2, '0')
const witaFmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Makassar' })
export const wita = (now = new Date()) => witaFmt.format(now)
export const iso = (s) => {
  const [d, m, y] = s.split(' ')
  return y + '-' + pad(1 + months.indexOf(m)) + '-' + pad(d)
}
export const validDate = (s) =>
  /^2027-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s
export const dateStr = (s) =>
  s ? Number(s.slice(8)) + ' ' + months[Number(s.slice(5, 7)) - 1] + ' ' + s.slice(0, 4) : 'Belum ditentukan'
export const range = (e) =>
  e.start === e.end
    ? dateStr(e.start)
    : (e.start.slice(0, 7) === e.end.slice(0, 7) ? Number(e.start.slice(8)) : dateStr(e.start)) +
      '–' +
      dateStr(e.end)
export const plusOne = (s) => new Date(Date.parse(s) + 86400000).toISOString().slice(0, 10)
export const isPublic = (e) =>
  e.show &&
  e.status !== 'Batal' &&
  e.name &&
  !e.name.startsWith('[CONTOH]') &&
  validDate(e.start) &&
  validDate(e.end) &&
  e.start <= e.end
export const phase = (e, d = wita()) =>
  ['Batal', 'Ditunda'].includes(e.status)
    ? e.status
    : e.end < d
      ? e.option
        ? 'Opsi lewat'
        : 'Lewat'
      : e.option
        ? 'Opsi tanggal'
        : e.start > d
          ? 'Mendatang'
          : 'Berlangsung'
export const upcoming = (events, day = wita()) =>
  events
    .filter((e) => isPublic(e) && e.status !== 'Ditunda' && e.end >= day)
    .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.id - b.id)
export function conflicts(e, events) {
  return events
    .filter(
      (o) =>
        o.id !== e.id &&
        isPublic(e) &&
        isPublic(o) &&
        e.start <= o.end &&
        e.end >= o.start &&
        ![o, e].some((t) => ['Batal', 'Ditunda'].includes(t.status)) &&
        !(e.option && o.option && e.pid && o.pid === e.pid),
    )
    .flatMap((o) => {
      const tags = []
      if (!e.routine && !o.routine)
        tags.push(e.option || o.option ? 'Tinjau alternatif' : 'Tanggal tumpang tindih, cek jam')
      else if (Boolean(e.routine) !== Boolean(o.routine)) tags.push('Rutin sampingan, tetap cek jam')
      else tags.push('Dua kegiatan rutin, cek jam')
      for (const [k, label] of [
        ['room', 'Tempat'],
        ['lead', 'Petugas'],
        ['gear', 'Peralatan'],
      ]) {
        const norm = (x) =>
          String(x || '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' ')
        if (
          norm(e[k]) &&
          ![
            '',
            'belum ditentukan',
            'belum dikonfirmasi',
            'lokasi menyusul',
            'daring',
            'online',
            'pengurus inti loka eksplora',
          ].includes(norm(e[k])) &&
          norm(e[k]) === norm(o[k])
        )
          tags.push(label + ' sama, cek jam')
      }
      return tags.length ? [{ o, tags }] : []
    })
}
export function ics(input) {
  const list = Array.isArray(input) ? input : [input]
  if (!list.length || list.some((e) => !isPublic(e) || e.option || e.status === 'Ditunda' || e.end < wita()))
    throw Error('Jadwal belum terjadwal')
  const clean = (s) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/[,;]/g, (c) => '\\' + c)
  const eventRows = (e) => [
    'BEGIN:VEVENT',
    'UID:loka-2027-' + e.id + '@himakom.invalid',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    'DTSTART;VALUE=DATE:' + e.start.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + plusOne(e.end).replaceAll('-', ''),
    'SUMMARY:' + clean('[Pratinjau rencana] ' + e.name),
    'LOCATION:' + clean(!e.room || ['belum dikonfirmasi','belum ditentukan'].includes(e.room.trim().toLowerCase()) ? 'Belum ditentukan' : e.room),
    'DESCRIPTION:' + clean('Pratinjau rencana HIMAKOM 2027, belum pengumuman resmi. Unit: ' + (e.unit||'') + '. Jam belum ditentukan. Tanggal dan tempat dapat berubah. Periksa pengumuman resmi sebelum membuat komitmen.'),
    'STATUS:TENTATIVE',
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ]
  const rows = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HIMAKOM//Loka Eksplora//ID',
    ...list.flatMap(eventRows),
    'END:VCALENDAR',
    '',
  ]
  return rows
    .map((row) => {
      let line = '',
        size = 0
      for (const ch of row) {
        let n = new TextEncoder().encode(ch).length
        if (size + n > 74) {
          line += '\r\n '
          size = 1
        }
        size += n
        line += ch
      }
      return line
    })
    .join('\r\n')
}
