import {
  $,
  btn,
  ib,
  link,
  icon,
  star,
  note,
  empty,
  line,
  modal,
  dialog,
  closeForNavigation,
  toast,
  opt,
  download,
  fold,
  title,
  esc,
  search,
} from './base.js'
import { months, range, wita, phase, upcoming, pad, ics, conflicts, isPublic } from './rules.js'
import { events } from './events.js'
import { departments as deps } from './departments.js'
import { programs as progs } from './programs.js'
import { workAction, posts, workChange } from './work.js'
const icons = ['handshake', 'users', 'trophy', 'hand-heart', 'megaphone', 'party-popper', 'code-xml']
const units = [...new Set(progs.map((p) => p.unit))]
const pub = events.filter(isPublic).sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end)||a.id-b.id)
const deptName = (d) =>
  ['HARMONI', 'PADI'].includes(d.key) ? 'Kepanjangan nama menunggu pengesahan' : d.name
const eventTone = (e) => (e.status === 'Ditunda' ? 'postponed' : e.option ? 'option' : 'scheduled')
const certaintyLabel = (e) => {
  const ph = phase(e)
  if (ph === 'Lewat') return 'Lewat · Tanggal terjadwal (rencana)'
  if (ph === 'Opsi lewat') return 'Opsi lewat · Belum ditetapkan'
  if (ph === 'Berlangsung') return 'Dalam rentang tanggal rencana · Belum ada konfirmasi pelaksanaan'
  if (ph === 'Mendatang') return 'Mendatang · Tanggal terjadwal (rencana)'
  return e.status === 'Ditunda'
    ? 'Ditunda'
    : e.option
      ? 'Opsi · Belum ditetapkan'
      : 'Tanggal terjadwal (rencana)'
}
const certaintyMatch = (e) =>
  filter === 'all' ||
  (filter === 'ditunda'
    ? e.status === 'Ditunda'
    : e.status !== 'Ditunda' && (filter === 'pilihan' ? e.option : !e.option))
const place = (e) =>
  e.room && !['belum ditentukan', 'belum dikonfirmasi'].includes(e.room.trim().toLowerCase())
    ? e.room
    : 'Belum ditentukan'
const faq = [
  [
    'Bagaimana cara bergabung dengan Loka Eksplora?',
    'OPREC (rekrutmen terbuka) direncanakan dua gelombang pada Januari 2027, dilanjutkan wawancara dan rencana pengumuman hasil pada 5 Februari 2027. Kanal pendaftaran resmi belum dibuka dan belum ditentukan. Formulir di situs ini hanya simulasi dan tidak mendaftarkan siapa pun.',
  ],
  [
    'Apa arti tanggal terjadwal (rencana), opsi, dan ditunda?',
    'Tanggal terjadwal (rencana) mengikuti kalender perencanaan dan masih dapat berubah mengikuti keputusan forum. Tanggal opsi adalah alternatif yang belum ditetapkan. Tiga tanggal opsi Musyawarah Kerja (MUKER) adalah alternatif untuk satu kegiatan yang sama, bukan tiga kegiatan. Kegiatan berlabel Ditunda jangan dijadikan acuan tanggal. Tunggu pengumuman resmi sebelum membuat komitmen.',
  ],
  [
    'Bagaimana mencari kegiatan sesuai minat?',
    'Buka Program dan cari kata seperti teknologi, lomba, atau tari. Gunakan filter departemen dan status jadwal untuk mempersempit hasil.',
  ],
  [
    'Apakah aspirasi saya sudah terkirim kalau saya mengisi formulir di situs ini?',
    'Belum. Formulir aspirasi saat ini simulasi, pesannya tidak dikirim ke server dan tidak disimpan permanen, hanya tampil di dialog sampai dialog ditutup. Kanal aspirasi resmi, termasuk aturan nama dan tindak lanjutnya, masih menunggu keputusan kabinet. Belum ada tanggal pengumuman.',
  ],
  [
    'Di mana kontak dan alamat sekretariat?',
    'Kontak resmi, media sosial, alamat sekretariat, dan jam layanan periode 2027 belum ditentukan. Situs ini tidak menampilkan kontak pribadi pengurus. Belum ada kepastian kanal dan waktu pengumuman kontak resmi.',
  ],
  [
    'Dari mana informasi di halaman ini?',
    'Informasi mengikuti Kalender HIMAKOM, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026. Jadwal dapat berubah mengikuti pengumuman resmi. Bila ada perbedaan, dokumen resmi yang ditetapkan forum yang berlaku, bukan halaman ini.',
  ],
]
const brand =
  '<a class="brand" href="#beranda" aria-label="Loka Eksplora, HIMAKOM FMIPA ULM, pratinjau, ke beranda"><img src="assets/logo-96.svg" width="44" height="44" alt=""><span>Loka Eksplora<small>HIMAKOM <span class="brand-fmipa">FMIPA ULM </span>· Pratinjau</small></span></a>'
const navs = [
  ['beranda', 'Beranda'],
  ['agenda', 'Agenda'],
  ['program', 'Program'],
  ['organisasi', 'Organisasi'],
  ['bantuan', 'Bantuan'],
]
const aliases = {
  oprec: 'agenda',
  transparansi: 'kabar',
  tentang: 'organisasi',
  struktur: 'organisasi',
  divisi: 'organisasi',
  'proker-dept': 'program',
  statistik: 'program',
  faq: 'bantuan',
  aspirasi: 'bantuan',
  arsip: 'kabar',
  galeri: 'kabar',
  'proker-pmb': 'program',
}
let orgfilter = ''
let page = '',
  sub = '',
  month = 0,
  calMonth = 1,
  day = '',
  filter = 'all',
  saved = [],
  category = '',
  term = '',
  status = '',
  onlySaved = false,
  homePicked = false,
  firstDraw = true
try {
  saved = JSON.parse(localStorage.getItem('lokaFav') || '[]')
} catch {}
saved = Array.isArray(saved) ? [...new Set(saved.filter((id) => progs.some((p) => p.id === id)))] : []
function header() {
  const dark = document.documentElement.dataset.mode === 'dark'
  $('#header').innerHTML =
    '<div class="wrap nav bar">' +
    brand +
    '<div class="navtools">' +
    ib('search', 'Pencarian', 'search') +
    ib('theme', dark ? 'Tema terang' : 'Tema gelap', dark ? 'sun' : 'moon') +
    ib('menu', 'Menu', 'menu') +
    '</div>' +
    '<nav class="navlinks" id="nav" aria-label="Menu utama">' +
    navs
      .map(([k, n]) => '<a href="#' + k + '" ' + (page === k ? 'aria-current="page"' : '') + '>' + n + '</a>')
      .join('') +
    '</nav></div>'
  $('[data-act=menu]').setAttribute('aria-controls', 'nav')
  $('[data-act=menu]').setAttribute('aria-expanded', 'false')
  $('[data-act=search]').setAttribute('aria-keyshortcuts', 'Control+K Meta+K')
}
$('#footer').innerHTML =
  '<div class="wrap"><div class="bar">' +
  brand +
  '<div class="actions">' +
  link('organisasi', 'Tentang kabinet') +
  link('agenda', 'Agenda') +
  link('program', 'Program') +
  link('bantuan', 'Bantuan') +
  '</div></div><p>Pratinjau Loka Eksplora 2027, HIMAKOM FMIPA Universitas Lambung Mangkurat. Data dari Kalender, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026, dapat berubah mengikuti keputusan forum.</p></div>'
function closeMenu() {
  document.body.classList.remove('menu')
  const b = $('[data-act=menu]')
  if (b) {
    b.innerHTML = icon('menu')
    b.setAttribute('aria-expanded', 'false')
  }
}
const badge = (s, c = '') => '<span class="badge ' + esc(c) + '">' + esc(s) + '</span>'
const eventRow = (e) =>
  '<button class="event tone-' +
  eventTone(e) +
  '" data-act="event:' +
  esc(e.id) +
  '"><span class="datebox"><strong>' +
  e.start.slice(-2) +
  '</strong><span>' +
  months[+e.start.slice(5, 7) - 1].slice(0, 3) +
  (e.option ? '<small class="dateopt">Opsi</small>' : e.status === 'Ditunda' ? '<small class="dateopt">Ditunda</small>' : '') +
  '</span></span><span class="body"><b>' +
  esc(e.name) +
  '</b><span class="meta"><span>' +
  icon('calendar-days', 16) +
  range(e) +
  '</span><span class="certainty"><i class="dot" aria-hidden="true"></i>' +
  esc(e.unit + ' · ' + certaintyLabel(e).replace('Mendatang · ','')) +
  '</span>' +
  (place(e) !== 'Belum ditentukan' ? '<span>' + icon('map-pin', 16) + esc(place(e)) + '</span>' : '') +
  '</span></span>' +
  icon('chevron-right', 19) +
  '</button>'
const eventList = (arr) =>
  arr.length
    ? arr.map(eventRow).join('')
    : empty(
        filter === 'pilihan' ? 'Tidak ada opsi tanggal pada pilihan ini' : filter === 'ditunda' ? 'Tidak ada kegiatan ditunda pada pilihan ini' : 'Belum ada entri bertanggal pada pilihan ini',
        'Program yang belum dijadwalkan ada di halaman Program.',
      ) + (month || day || filter !== 'all' ? '<div class="actions space">' + btn('allmonth', 'Hapus semua filter', 'list', 'btn alt') + '</div>' : '')
function mini() {
  const start = (new Date(Date.UTC(2027, calMonth - 1, 1)).getUTCDay() + 6) % 7,
    max = new Date(Date.UTC(2027, calMonth, 0)).getUTCDate()
  let days = '<span></span>'.repeat(start)
  const focusDate = day && day.slice(0,7) === '2027-' + pad(calMonth) ? day : '2027-' + pad(calMonth) + '-01'
  for (let i = 1; i <= max; i++) {
    const date = '2027-' + pad(calMonth) + '-' + pad(i),
      hits = pub.filter((e) => e.start <= date && e.end >= date && certaintyMatch(e)),
      e = hits.find((t) => t.status === 'Ditunda') || hits.find((t) => t.option) || hits[0]
    days +=
      '<button type="button" class="day ' +
      (e
        ? 'has tone-' +
          eventTone(e) +
          ' ' +
          (hits.some((t) => t.start === date) ? 'begin ' : '') +
          (hits.some((t) => t.end === date) ? 'finish ' : '')
        : '') +
      (date === day ? ' picked' : '') +
      '" data-date="' + date + '" tabindex="' + (date===focusDate?0:-1) + '" data-act="day:' +
      date +
      '" aria-pressed="' +
      (date === day) +
      '" aria-label="' +
      esc(
        i +
          ' ' +
          months[calMonth - 1] +
          ' 2027' +
          (hits.length
            ? ': ' + hits.map((t) => t.name + ' (' + certaintyLabel(t) + ')').join(', ')
            : ''),
      ) +
      '">' +
      i +
      (hits.length > 1
        ? '<span class="caldots" aria-hidden="true">' +
          hits
            .slice(0, 3)
            .map((t) => '<i class="dot tone-' + eventTone(t) + '"></i>')
            .join('') +
          (hits.length > 3 ? '<small>+' + (hits.length - 3) + '</small>' : '') +
          '</span>'
        : '') +
      '</button>'
  }
  const legend = [
    ['scheduled', 'Tanggal terjadwal (rencana)'],
    ['option', 'Opsi, belum ditetapkan'],
    ...(pub.some((e) => e.status === 'Ditunda') ? [['postponed', 'Ditunda']] : []),
  ]
  return (
    '<div class="calendar"><div class="bar"><h2 class="calmonth">' +
    months[calMonth - 1] +
    ' 2027</h2><div class="row">' +
    ib('month:-1', 'Bulan sebelumnya', 'chevron-left') +
    ib('month:1', 'Bulan berikutnya', 'chevron-right') +
    '</div></div><div class="calgrid">' +
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
      .map((v) => '<span class="weekday">' + v + '</span>')
      .join('') +
    days +
    '</div><div class="legend" role="group" aria-label="Keterangan warna tanggal">' +
    legend
      .map(
        ([tone, label]) =>
          '<span><i class="dot tone-' + tone + '" aria-hidden="true"></i>' + esc(label) + '</span>',
      )
      .join('') +
    '</div></div>'
  )
}
function datePanel() {
  const rows = [
    [
      'scheduled',
      'Tanggal terjadwal (rencana)',
      'Tanggal pada kalender perencanaan 2027. Masih dapat berubah mengikuti keputusan forum.',
    ],
    [
      'option',
      'Opsi, belum ditetapkan',
      'Tanggal alternatif. Tiga opsi Musyawarah Kerja (MUKER) adalah satu kegiatan, bukan tiga kegiatan.',
    ],
    ...(pub.some((e) => e.status === 'Ditunda') ? [['postponed','Ditunda','Kegiatan ditunda tetap tampil berlabel dan tidak masuk agenda terdekat.']] : []),
  ]
  return (
    '<aside class="card datepanel" aria-label="Cara membaca tanggal"><h3>Cara membaca tanggal</h3><ul>' +
    rows
      .map(
        ([tone, label, desc]) =>
          '<li>' +
          (tone ? '<i class="dot tone-' + tone + '" aria-hidden="true"></i>' : '<i class="dot plain" aria-hidden="true"></i>') +
          '<span><b>' +
          esc(label) +
          '</b><small>' +
          esc(desc) +
          '</small></span></li>',
      )
      .join('') +
    '</ul>' +
    '</aside>'
  )
}
function monthEvents() {
  return pub.filter(
    (e) =>
      certaintyMatch(e) &&
      (!day
        ? !month || (e.start.slice(0, 7) <= '2027-' + pad(month) && e.end.slice(0, 7) >= '2027-' + pad(month))
        : e.start <= day && e.end >= day),
  ).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.id - b.id)
}

function yearStrip() {
  const inMonth = (e, i) => e.start.slice(0,7) <= '2027-' + pad(i+1) && e.end.slice(0,7) >= '2027-' + pad(i+1)
  const shown = pub.filter(certaintyMatch)
  const counts = months.map((m, i) => shown.filter((e) => inMonth(e, i)).length)
  const sched = months.map((m, i) => shown.filter((e) => inMonth(e, i) && !e.option && e.status !== 'Ditunda').length)
  const opts = months.map((m, i) => shown.filter((e) => inMonth(e, i) && e.option).length)
  const max = Math.max(1, ...counts)
  const icsEligible = pub.filter((e) => !e.option && e.status !== 'Ditunda' && e.end >= wita()).length
  const filterNote = filter === 'pilihan' ? ' Angka mengikuti filter Opsi yang aktif.' : filter === 'terjadwal' ? ' Angka mengikuti filter Terjadwal (rencana) yang aktif.' : filter === 'ditunda' ? ' Angka mengikuti filter Ditunda yang aktif.' : ''
  return '<p class="small strip-caption">Filter bulan. Angka adalah jumlah entri bertanggal pada bulan itu, batang hijau terjadwal rencana dan batang kuning tua opsi.' + filterNote + ' Tiga opsi MUKER dihitung pada bulan opsinya masing-masing.</p><div class="yearstrip" role="group" aria-label="Filter bulan agenda 2027">' + months.map((m,i) => {
    const hS = sched[i] ? Math.round(6 + 26*sched[i]/max) : 0
    const hO = opts[i] ? Math.round(6 + 26*opts[i]/max) : 0
    const comp = counts[i] + ' entri bertanggal, ' + sched[i] + ' terjadwal rencana dan ' + opts[i] + ' opsi'
    return '<button type="button" class="monthcell' + (month===i+1?' active':'') + (counts[i]?' has':' zero') + '" data-act="stripmonth:' + (i+1) + '" aria-pressed="' + (month===i+1) + '" aria-label="' + m + ' 2027, ' + comp + '"><span class="monthbars" aria-hidden="true"><span class="monthbar sched mh' + hS + '"></span><span class="monthbar opt mh' + hO + '"></span></span><b>' + m.slice(0,3) + '</b><small>' + counts[i] + '</small></button>'
  }).join('') + '</div>' +
    '<div class="actions space">' + (icsEligible ? btn('icsall', 'Unduh berkas kalender rencana (.ics)', 'calendar-plus', 'btn alt') + '<span class="small">Opsi MUKER dan tanggal lewat tidak ikut.</span>' : '<button type="button" class="btn alt" disabled>Unduh berkas kalender rencana (.ics)</button><span class="small">Tidak ada tanggal terjadwal tersisa.</span>') + '</div>'
}
function statusBar() {
  const order = ['Terjadwal (rencana)', 'Opsi tanggal, belum ditetapkan', 'Direncanakan sepanjang 2027', 'Belum dijadwalkan']
  const present = [...new Set(progs.map((p) => progStatus(p)))]
  const groups = [...order.filter((s) => present.includes(s)), ...present.filter((s) => !order.includes(s))].map((s) => [s, progs.filter((p) => progStatus(p) === s).length])
  return '<p class="small strip-caption">Filter status jadwal, angka adalah jumlah program dari ' + progs.length + '. Batang kecil di tiap kotak menunjukkan proporsinya.</p><div class="statusbar" role="group" aria-label="Filter status program">' + groups.map(([s,n]) => {
    const pct = Math.round(n/progs.length*100)
    return '<button type="button" class="statusseg' + (status===s?' active':'') + '" data-act="statusseg:' + esc(s) + '" aria-pressed="' + (status===s) + '" aria-label="Filter status ' + esc(s) + ', ' + n + ' program, ' + pct + ' persen"><b>' + n + '</b><span>' + esc(s) + '</span><small>' + pct + '%</small><span class="segtrack" aria-hidden="true"><span class="segfill pw' + pct + '"></span></span></button>'
  }).join('') + '</div>'
}
function agenda(home = false) {
  const arr = home ? upcoming(pub).filter((e,i,a)=>!e.option || a.findIndex(t=>t.option && t.pid===e.pid)===i).slice(0, 3) : monthEvents()
  const label = home
    ? 'Agenda rencana terdekat'
    : day
      ? Number(day.slice(8)) + ' ' + months[+day.slice(5, 7) - 1]
      : month ? months[month - 1] + ' 2027' : 'Agenda bertanggal 2027'
  return (
    '<div class="split agenda-split">' + (home ? '' : '<aside class="sticky agenda-cal" aria-label="Kalender bulan">' + mini() + '</aside>') + '<div class="agenda-main"><div class="bar sectiontop"><h2>' +
    label + (home ? '' : ' <small class="small">' + arr.length + ' entri bertanggal, ' + arr.filter((e) => !e.option && e.status !== 'Ditunda').length + ' terjadwal rencana dan ' + arr.filter((e) => e.option).length + ' opsi</small>') +
    '</h2>' +
    (home ? link('agenda', 'Lihat agenda bertanggal', '', 'txt') : (month||day||filter!=='all' ? btn('allmonth', 'Hapus semua filter', 'list', 'txt') : '')) +
    '</div>' +
    (!home
      ? '<div class="filters agenda-filters"><label class="field"><span>Bulan</span><select id="bulan">' +
        opt(
          [[0, 'Semua bulan'], ...months.map((m, i) => [i + 1, m])],
          month,
        ) +
        '</select></label><label class="field"><span>Status tanggal</span><select id="certainty">' +
        opt(
          [
            ['all', 'Semua'],
            ['terjadwal', 'Terjadwal (rencana)'],
            ['pilihan', 'Opsi'],
            ...(pub.some((e) => e.status === 'Ditunda') ? [['ditunda', 'Ditunda']] : []),
          ],
          filter,
        ) +
        '</select></label></div>'
      : '') +
    (!home ? yearStrip() : '') +
    (!home && day ? btn('resetday', 'Hapus filter tanggal', 'x', 'txt') : '') +
    '<div>' +
    eventList(arr) +
    '</div>' +
    (home
      ? '<p class="mini space">Tanggal acuan Waktu Indonesia Tengah (WITA). Tanggal rencana dapat berubah.</p>'
      : '<div class="space">' +
        note(
          'Jam dan lokasi belum ditentukan dan belum ada tanggal pengumumannya.' + (pub.some((e) => e.status === 'Ditunda') ? ' Kegiatan Ditunda tidak masuk agenda terdekat dan tidak dapat disimpan ke kalender.' : ' Saat ini belum ada kegiatan ditunda.'),
        ) +
        '</div>') +
    '</div>' +
    (home ? datePanel() : '') +
    '</div>'
  )
}
function home() {
  return (
    '<section class="hero"><div class="wrap"><div><div class="eyebrow">' +
    star +
    'Kabinet HIMAKOM 2027 · Pratinjau</div><h1>Loka Eksplora</h1><p>Kalender kegiatan, ' + progs.length + ' program dan tanggung jawab, dan tujuh departemen Himpunan Mahasiswa Ilmu Komputer (HIMAKOM) periode 2027.</p><p class="herostatus">Pratinjau perencanaan, belum pengumuman resmi. OPREC (rekrutmen terbuka) dan aspirasi masih simulasi. Gambar latar ilustrasi identitas, bukan dokumentasi.</p><div class="actions">' +
    link('agenda', 'Lihat agenda 2027', 'calendar-days', 'btn primary') +
    link('program', 'Lihat direktori program', 'chevron-right', 'txt') +
    '</div></div></div></section><section class="wrap section" id="schedule">' +
    agenda(true) +
    '</section><section class="sub"><div class="wrap section"><div class="bar sectiontop"><div><h2>Tiga contoh program</h2><p class="small">Tiga contoh rencana program dari tiga departemen berbeda. Ketiganya belum dijadwalkan dan pelaksanaannya belum dipastikan.</p></div>' +
    link('program', 'Semua program') +
    '</div><div class="grid">' +
    [46, 35, 30]
      .map((n) => progs.find((prog) => prog.id === n))
      .filter(Boolean)
      .map(progCard)
      .join('') +
    '</div></div></section><section class="wrap section bar homefoot"><div><h2>Kanal aspirasi belum dibuka</h2><p>Tanggal pembukaannya belum diumumkan. Formulir di situs ini hanya simulasi pengisian dan tidak mengirim pesan ke pengurus.</p></div>' +
    link('bantuan', 'Baca penjelasan di Bantuan', 'messages-square', 'btn alt') +
    '</section>'
  )
}
const uIcon = (u) => icons[deps.findIndex((d) => d.key === u)] || 'users-round'
const statusClass = (status) =>
  status === 'Terjadwal (rencana)' || status.startsWith('Dalam rentang')
    ? 'green'
    : status.startsWith('Opsi')
      ? 'warm'
      : status === 'Direncanakan sepanjang 2027'
        ? 'green'
        : ''
const progStatus = (p, day = wita()) => {
  const ev = pub.filter((e) => e.pid === p.id)
  if (!ev.length) return p.status === 'Direncanakan sepanjang 2027' && day > '2027-12-31' ? 'Periode 2027 lewat' : p.status
  if (ev.every((e) => e.status === 'Ditunda')) return 'Ditunda'
  const live = ev.filter((e) => e.status !== 'Ditunda')
  if (live.every((e) => e.end < day)) return live.some((e) => e.option) && live.every((e) => e.option) ? 'Semua opsi tanggal lewat · Belum ditetapkan' : 'Tanggal rencana lewat · Belum ada konfirmasi pelaksanaan'
  if (live.some((e) => e.start <= day && e.end >= day && !e.option)) return 'Dalam rentang tanggal rencana · Belum ada konfirmasi pelaksanaan'
  return p.status
}
const isException = (p) => progStatus(p) !== 'Belum dijadwalkan'
function progCard(p) {
  return (
    '<article class="card"><span class="eyeline row">' +
    icon(uIcon(p.unit), 21) +
    '<span class="unitlabel">' + esc(p.unit) + '</span>' +
    (['HARMONI', 'PADI'].includes(p.unit)
      ? '<span class="pending">Kepanjangan nama menunggu pengesahan</span>'
      : '') +
    '</span><h3><button type="button" class="cardlink" data-act="prog:' +
    esc(p.id) +
    '">' +
    esc(p.name) +
    '</button></h3><p>' +
    esc(p.desc) +
    '</p><span class="bottom">' +
    (isException(p) ? badge(progStatus(p), statusClass(progStatus(p))) : '<span class="small">Belum dijadwalkan</span>') +
    (saved.includes(p.id)
      ? '<span class="small">' + icon('bookmark', 18) + ' Tersimpan</span>'
      : icon('chevron-right', 18)) +
    '</span></article>'
  )
}
function progRow(p) {
  return (
    '<article class="progrow"><div class="progmain"><h4><button type="button" class="cardlink" data-act="prog:' +
    esc(p.id) +
    '">' +
    esc(p.name) +
    '</button></h4><p>' +
    esc(p.desc) +
    '</p></div><span class="progmeta">' +
    (isException(p)
      ? badge(progStatus(p), statusClass(progStatus(p))) +
        (p.when && p.when !== '—' ? '<small>' + esc(p.when) + '</small>' : '')
      : '<span class="small">Belum dijadwalkan</span>') +
    (saved.includes(p.id)
      ? '<span class="small">' + icon('bookmark', 16) + ' Tersimpan di browser ini</span>'
      : '') +
    icon('chevron-right', 18) +
    '</span></article>'
  )
}
const normText = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const wordMatch = (haystack, query) => {
  if (String(query ?? '').trim() && !normText(query)) return false
  const words = normText(haystack).split(' ').filter(Boolean)
  const monthAbbr = { januari: 'jan', februari: 'feb', maret: 'mar', april: 'apr', mei: 'mei', juni: 'jun', juli: 'jul', agustus: 'agu', september: 'sep', oktober: 'okt', november: 'nov', desember: 'des' }
  const abbrs = new Set(Object.values(monthAbbr))
  const stop = new Set(['dan', 'di', 'ke', 'dari', 'yang', 'untuk'])
  let tokens = normText(query).split(' ').filter(Boolean).flatMap((t) => t === 'proker' ? ['program'] : t === 'ig' ? ['instagram'] : [t])
  if (tokens.length > 1) { tokens = tokens.filter((t) => !stop.has(t)); if (!tokens.length) return false }
  else if (stop.has(tokens[0])) return false
  return tokens.every((token) => {
    if (monthAbbr[token]) return words.includes(token) || words.includes(monthAbbr[token])
    if (abbrs.has(token)) return words.includes(token) || words.includes(Object.keys(monthAbbr).find(k=>monthAbbr[k]===token))
    if (token === 'tari') return words.includes('tari')
    return words.some((word) => word === token || (token.length >= 4 && word.startsWith(token)))
  })
}
const matches = (p, q) => {
  const dept = deps.find((d) => d.key === p.unit)
  return wordMatch(
    [
      p.name,
      'program',
      p.desc,
      p.status,
      pub.filter((e) => e.pid === p.id).map((e) => (e.cat || '') + ' ' + e.name).join(' '),
      /visit/i.test(p.name) ? 'kunjungan' : '',
      p.field,
      p.unit,
      progStatus(p),
      p.when,
      dept && !['HARMONI', 'PADI'].includes(dept.key) ? dept.name : 'kepanjangan nama menunggu pengesahan',
      p.id === 1 ? 'pendaftaran' : '',
      /danusan/i.test(p.name) ? 'jualan' : '',
      /penyewaan/i.test(p.name) ? 'sewa' : '',
      p.id === 3 ? 'sdm sumber daya manusia' : '',
      /esport/i.test(p.name+p.desc) ? 'e-sport esport' : '',
      p.id === 48 ? 'lomba kompetisi' : '',
    ].join(' '),
    q,
  )
}
function progResults() {
  const a = progs.filter(
    (p) =>
      matches(p, term) &&
      (!category || p.unit === category) &&
      (!status || progStatus(p) === status) &&
      (!onlySaved || saved.includes(p.id)),
  )
  const live = $('#live')
  if (live) { clearTimeout(progResults._t); progResults._t = setTimeout(() => { live.textContent = ''; live.textContent = a.length + ' dari ' + progs.length + ' program' }, 400) }
  const groups = units
    .map((unit) => [unit, a.filter((p) => p.unit === unit)])
    .filter(([, rows]) => rows.length)
  const unitLabel = (unit) => {
    const dept = deps.find((d) => d.key === unit)
    if (['HARMONI', 'PADI'].includes(unit))
      return unit + ' · Kepanjangan nama menunggu pengesahan'
    return dept ? unit + ' · ' + dept.name : unit
  }
  return (
    '<div class="bar sectiontop"><p class="small">' +
    a.length +
    ' dari ' +
    progs.length +
    ' program.</p>' +
    (term||category||status||onlySaved ? btn('clear', 'Atur ulang', 'rotate-ccw', 'txt') : '') +
    '</div>' +
    (groups
      .map(
        ([unit, rows]) =>
          '<section class="proggroup" aria-label="Program ' +
          esc(unit) +
          '"><div class="bar proghead"><h3>' +
          esc(unitLabel(unit)) +
          '</h3><span class="small">' +
          ((term||category||status||onlySaved) ? rows.length + ' dari ' + progs.filter((p) => p.unit === unit).length : rows.length) +
          ' program</span></div><div class="progindex">' +
          rows.map(progRow).join('') +
          '</div></section>',
      )
      .join('') ||
      (empty('Tidak ada program yang cocok', 'Gunakan kata lain atau atur ulang filter.') + '<div class="actions space">' + btn('clear', 'Atur ulang filter', 'rotate-ccw', 'btn alt') + '</div>'))
  )
}
function directory() {
  if (status && !progs.some((p) => progStatus(p) === status)) status = ''
  if (category && !units.includes(category)) category = ''
  return (
    title(
      'Pratinjau · Direktori 2027',
      'Program dan tanggung jawab',
      progs.length + ' program dan tanggung jawab, dikelompokkan menurut penanggung jawabnya. Sebanyak ' + progs.filter((p) => progStatus(p) === 'Belum dijadwalkan').length + ' belum dijadwalkan, artinya tanggalnya belum dikunci, pelaksanaannya belum dipastikan.',
    ) +
    statusBar() + '<h2 class="sr-only">Daftar program</h2><div class="filters program-filters"><div class="field grow"><label for="find">Cari program</label>' +
    search('find', 'Contoh: lomba, tari', 'Cari program') +
    '</div><label class="field"><span>Penanggung jawab</span><select id="unit">' +
    opt([['', 'Semua'], ...units.map(u=>[u, ['HARMONI','PADI'].includes(u)?u+' (kepanjangan menunggu pengesahan)':u])], category) +
    '</select></label><label class="field"><span>Status jadwal</span><select id="status">' +
    opt([['', 'Semua status'], ...new Set(progs.map((p) => progStatus(p)))], status) +
    '</select></label>' +
    btn('saved', 'Tersimpan di browser ini (' + saved.length + ')', 'bookmark', 'chip ' + (onlySaved ? 'active' : '')) +
    '</div><div id="results">' +
    progResults() +
    '</div>'
  )
}
const leaders = [
  ['Ketua Umum', 'Rencana tugas: memimpin kabinet serta mengoordinasikan pengurus inti dan departemen.'],
  [
    'Wakil Ketua',
    'Rencana tugas: mengelola Internal Connections and Resource Control (ICRC) untuk memantau koneksi dan kinerja pengurus, serta menyusun Kalender HIMAKOM.',
  ],
  [
    'Sekretaris Umum',
    'Rencana tugas: mengelola surat, arsip, sekretariat dan basis data anggota serta mendampingi sekretaris kegiatan.',
  ],
  [
    'Bendahara Umum',
    'Rencana pengelolaan iuran dan pencatatan keuangan serta pendampingan bendahara kegiatan. Mekanisme dan laporan menunggu keputusan kabinet.',
  ],
]
function organisation() {
  return (
    title(
      'Pratinjau · Kabinet 2027',
      'Rencana struktur Loka Eksplora',
      'Rencana empat pengurus inti dan tujuh departemen. Wakil Ketua mengelola Internal Connections and Resource Control (ICRC), yaitu pemantauan koneksi dan kinerja pengurus, serta Kalender HIMAKOM. Nama dan foto pengurus belum ditampilkan.',
    ) +
    '<div class="stack">' +
    note(
      'Visi dan misi belum ditampilkan sebelum disahkan. HARMONI dan PADI: kepanjangan nama menunggu pengesahan.',
    ) +
    '</div><section class="block"><h2>Pengurus inti</h2><div class="orgchart">' +
    leaders
      .map(
        ([n, t], i) =>
          '<article class="card"><h3>' +
          esc(n) +
          '</h3><p>' +
          esc(t) +
          '</p><span class="bottom leader-bottom"><span class="small">Nama belum ditampilkan</span>' +
          btn('unitlink:' + (i ? n : 'Pengurus Inti'), i ? 'Lihat tanggung jawab' : 'Lihat program Pengurus Inti', 'list', 'txt') +
          '</span></article>',
      )
      .join('') +
    '</div></section><section class="block"><h2>Tujuh departemen</h2><div class="grid deptgrid">' +
    deps
      .map(
        (d, i) =>
          '<article class="card">' +
          icon(icons[i], 26) +
          '<h3><button type="button" class="cardlink" data-act="dep:' +
          i +
          '">' +
          esc(d.key) +
          '</button></h3><p>' +
          esc(deptName(d)) +
          '</p><span class="bottom">' +
          (() => { const mine = progs.filter((prog) => prog.unit === d.key); const sched = mine.filter((prog) => progStatus(prog) === 'Terjadwal (rencana)').length; const unsched = mine.filter((prog) => progStatus(prog) === 'Belum dijadwalkan').length; return mine.length + ' program, ' + (sched ? sched + ' terjadwal rencana, ' : '') + unsched + ' belum dijadwalkan' })() +
          icon('chevron-right') +
          '</span></article>',
      )
      .join('') +
    '</div></section>'
  )
}
function news() {
  let tabs = [
    ['kabar', 'Kabar'],
    ['galeri', 'Galeri'],
    ['arsip', 'Arsip'],
    ['transparansi', 'Transparansi'],
  ]
  let t = tabs.find(([k]) => k === sub)?.[1] || 'Kabar'
  return (
    title('Pratinjau · Kabar dan dokumen 2027', t) +
    '<div class="tabs">' +
    tabs
      .map(
        ([k, label]) =>
          '<a class="chip ' +
          (label === t ? 'active' : '') +
          '" href="#' +
          k +
          '"' +
          (label === t ? ' aria-current="page"' : '') +
          '>' +
          esc(label) +
          '</a>',
      )
      .join('') +
    '</div>' +
    (t === 'Kabar'
      ? '<h2 class="sr-only">Daftar kabar</h2><div class="grid">' +
        (posts()
          .map(
            (post, i) =>
              '<article class="card">' +
              badge('Kabar') +
              '<h3><button type="button" class="cardlink" data-act="news:' +
              i +
              '">' +
              esc(post.name) +
              '</button></h3><p>' +
              esc(post.desc.slice(0, 125)) +
              '</p></article>',
          )
          .join('') ||
          empty(
            'Belum ada kabar yang disahkan',
            'Belum ada kabar yang disahkan untuk halaman ini. Rencana kegiatan ada di halaman Agenda.',
          )) +
        '</div><div class="space">' +
        link('agenda', 'Lihat rencana kegiatan', 'calendar-days', 'btn alt') +
        '</div>'
      : t === 'Galeri'
        ? '<div class="grid galgrid"><article class="card"><img class="gal" src="assets/latar-640.svg" width="640" height="656" alt="Monogram L dengan bintang empat arah" loading="lazy" decoding="async"><h2 class="galh"><button type="button" class="cardlink" data-act="gallery:0">Identitas Loka Eksplora</button></h2><span class="small">Aset kabinet, bukan dokumentasi kegiatan · Dua versi logo</span></article>' +
          empty(
            'Dokumentasi kegiatan belum tersedia',
            'Dokumentasi kegiatan 2027 belum tersedia di halaman ini. Yang tampil baru aset identitas kabinet.',
          ) +
          '</div>'
        : t === 'Transparansi'
          ? note(
              'Laporan keuangan 2027 belum terbit di halaman ini. Bentuk dan jadwal laporan menunggu keputusan kabinet.',
            )
          : '<div class="stack">' +
            note(
              'Belum ada arsip publik periode 2027. Kriteria dokumen yang akan ditampilkan menunggu keputusan kabinet.',
            ) +
            fold(
              'Periode 2027',
              'Loka Eksplora, pratinjau kepengurusan 2027. Dokumen arsip publik periode ini belum tersedia di halaman ini.',
            ) +
            fold(
              'Periode sebelumnya',
              'Ringkasan referensi periode sebelumnya belum tersedia di halaman ini. Dokumen lengkapnya tidak ditautkan di halaman publik ini.',
            ) +
            '</div>')
  )
}
function help() {
  return (
    title('Pratinjau · Pertanyaan dan simulasi', 'Bantuan dan simulasi aspirasi') +
    '<div class="split"><div>' +
    faq.map(([q, a]) => fold(q, esc(a))).join('') +
    '</div><aside class="card" aria-label="Simulasi aspirasi"><h2>Simulasi aspirasi</h2><p>Pratinjau. Formulir ini tidak mengirim data ke pengurus dan tidak menyimpan identitas. Gunakan data contoh.</p>' +
    link('aspirasi', 'Coba formulir simulasi', 'messages-square', 'btn alt') +
    '</aside></div>'
  )
}
function invalidLink() {
  modal(
    'Tautan tidak tersedia',
    '<div class="stack">' +
      note(
        'Tautan yang dibuka tidak tersedia atau sudah tidak berlaku. Alamat di bilah peramban sudah diarahkan ke halaman terdekat yang tersedia.',
      ) +
      '<div class="actions">' +
      btn('close', 'Tutup') +
      link('beranda', 'Ke beranda', 'house', 'btn alt') +
      '</div></div>',
  )
}
function draw() {
  closeForNavigation()
  closeMenu()
  const raw = location.hash.slice(1) || 'beranda'
  const parts = raw.split('/')
  const key = parts[0]
  const id = parts[1]
  if (key === 'main' && parts.length === 1 && !$('#header').innerHTML) { location.hash='#beranda'; return }
  const numericId = /^\d+$/.test(id || '') ? Number(id) : NaN
  const plainPages = ['beranda', 'agenda', 'program', 'organisasi', 'bantuan', 'kabar', 'galeri', 'arsip', 'transparansi']
  let invalid = parts.length > 2
  let canonical = key
  let action = ''
  if (!invalid && plainPages.includes(key) && !id) {
    page = ['galeri', 'arsip', 'transparansi'].includes(key) ? 'kabar' : key
    sub = key
  } else if (!invalid && key === 'program' && progs.some((prog) => prog.id === numericId)) {
    page = 'program'
    sub = key
    canonical = 'program/' + numericId
    action = 'program'
  } else if (!invalid && key === 'agenda' && pub.some((e) => e.id === numericId)) {
    page = 'agenda'
    sub = key
    canonical = 'agenda/' + numericId
    action = 'agenda'
    month = calMonth = +pub.find((e) => e.id === numericId).start.slice(5, 7)
    day = ''
    filter = 'all'
  } else if (!invalid && key === 'kabar' && posts().some((r) => r.id === numericId)) {
    page = 'kabar'
    sub = key
    canonical = 'kabar/' + numericId
    action = 'kabar'
  } else if (!invalid && key === 'oprec' && !id) {
    page = 'agenda'
    sub = 'agenda'
    canonical = 'agenda'
    action = 'oprec'
  } else if (!invalid && key === 'aspirasi' && !id) {
    page = 'bantuan'
    sub = 'bantuan'
    canonical = 'bantuan'
    action = 'aspirasi'
  } else if (!invalid && key === 'proker-pmb' && !id) {
    page = 'program'
    sub = 'program'
    canonical = 'program/30'
    action = 'program'
  } else if (!invalid && aliases[key] && !id) {
    page = aliases[key]
    sub = page
    canonical = page==='kabar'&&['galeri','arsip','transparansi'].includes(key)?key:page
  } else {
    invalid = true
    page = plainPages.includes(key) ? (['galeri','arsip','transparansi'].includes(key)?'kabar':key) : key==='oprec'?'agenda':key==='aspirasi'?'bantuan':key==='proker-pmb'?'program':aliases[key]||'beranda'
    sub = ['galeri','arsip','transparansi'].includes(key)?key:page
    canonical = page==='kabar'&&['galeri','arsip','transparansi'].includes(key)?key:page
  }
  if (location.hash !== '#' + canonical)
    history.replaceState(null, '', '#' + canonical)
  if (page === 'beranda') {
    day = ''
    filter = 'all'
    month = 0
    calMonth = +(upcoming(pub)[0]?.start.slice(5, 7) || 1)
  }
  document.body.classList.toggle('home', page === 'beranda')
  header()
  let content =
    page === 'beranda'
      ? home()
      : page === 'agenda'
        ? title(
            'Pratinjau · Kalender 2027',
            'Agenda HIMAKOM',
            pub.filter((e) => !e.option && e.status !== 'Ditunda').length + ' entri bertanggal terjadwal rencana untuk OPREC (rekrutmen terbuka), Training Organization, dan Latihan Kepemimpinan Manajemen Mahasiswa (LKMM) Pra Dasar, ditambah ' + pub.filter((e) => e.option && e.status !== 'Ditunda').length + ' opsi tanggal Musyawarah Kerja (MUKER) untuk satu kegiatan. Tanggal acuan Waktu Indonesia Tengah (WITA), jam kegiatan belum ditentukan.',
          ) +
          '<section id="schedule">' +
          agenda() +
          '</section>'
        : page === 'program'
          ? directory()
          : page === 'organisasi'
            ? organisation()
            : page === 'kabar'
              ? news()
              : help()
  $('#main').innerHTML = page === 'beranda' ? content : '<div class="wrap section">' + content + '</div>'
  document.title =
    'Pratinjau ' + (page === 'beranda' ? 'Loka Eksplora 2027' : $('#main h1')?.textContent || 'Loka Eksplora') +
    ' | HIMAKOM FMIPA ULM'
  if ($('#find')) $('#find').value = term
  const savedButton = $('[data-act=saved]')
  if (savedButton) savedButton.setAttribute('aria-pressed', String(onlySaved))
  window.scrollTo(0, 0)
  if (invalid || action) $('#main').focus({ preventScroll: true })
  if (invalid) invalidLink()
  else if (action === 'program') program(key === 'proker-pmb' ? 30 : numericId)
  else if (action === 'agenda') detail(numericId)
  else if (action === 'kabar') article(posts().findIndex((r) => r.id === numericId))
  else if (action === 'oprec') simulate('oprec')
  else if (action === 'aspirasi') simulate('aspirasi')
  else if (!firstDraw) $('#main').focus({ preventScroll: true })
  firstDraw = false
}
function refreshCal() {
  let key = document.activeElement?.dataset.act
  $('#schedule').innerHTML = agenda(page === 'beranda')
  const live = $('#live')
  if (live) {
    if (page === 'beranda') {
      const shown = document.querySelectorAll('#schedule .event').length
      live.textContent = 'Agenda terdekat, ' + shown + ' kegiatan'
    } else {
      const count = monthEvents().length
      live.textContent =
        (day
          ? 'Agenda ' + Number(day.slice(8)) + ' ' + months[+day.slice(5, 7) - 1] + ' 2027'
          : month ? 'Agenda ' + months[month - 1] + ' 2027' : 'Agenda bertanggal 2027') +
        ', ' + count + ' kegiatan'
    }
  }
  if (key && key.match(/^(day|month|stripmonth):/))
    document.querySelector('[data-act="' + key + '"]')?.focus({ preventScroll: true })
}
function detail(id) {
  const e = pub.find((t) => t.id === id)
  if (!e) return
  const bentrok = conflicts(e, pub)
  modal(
    e.name,
    '<div class="stack"><div class="actions">' +
      badge(certaintyLabel(e), e.status === 'Ditunda' ? 'postponed' : e.option ? 'warm' : 'green') +
      '</div><p class="small">Pratinjau rencana 2027. Belum pengumuman resmi.</p><p>' +
      esc(e.desc) +
      '</p><div>' +
      line('Tanggal', range(e)) +
      line('Unit', e.unit) + line('Kategori', e.cat || '') +
      line('Jam (Waktu Indonesia Tengah)', '') +
      line('Lokasi', place(e)) + line('Penanggung jawab', e.lead || '') +
      '</div>' +
      (e.status === 'Ditunda'
        ? note('Kegiatan ini ditunda. Tanggal di atas adalah tanggal rencana sebelumnya dan belum menjadi acuan baru.')
        : e.option
          ? note(e.pid === 2 ? 'Satu Musyawarah Kerja (MUKER) dengan tiga alternatif. Tanggal akhir menunggu keputusan forum.' : 'Tanggal opsi belum ditetapkan dan menunggu keputusan forum.')
          : '') +
      '<div><h3>Pemeriksaan bentrok tanggal</h3>' +
      (bentrok.length
        ? bentrok.map((c) => line(c.o.name, c.tags.join(' · '))).join('')
        : e.status === 'Ditunda'
          ? '<p>Pemeriksaan bentrok tidak berlaku selama kegiatan ditunda.</p>'
          : '<p>Berdasarkan tanggal, tidak ada agenda lain di halaman ini yang tumpang tindih dengan kegiatan ini. Jam belum ditentukan, jadi hasil ini perlu diperiksa lagi setelah jam diumumkan.</p>') +
      '</div>' +
      '<div class="actions">' +
      (!e.option && e.status !== 'Ditunda' && e.end >= wita()
        ? btn('ics:' + id, 'Unduh kalender rencana (.ics)', 'calendar-plus')
        : '') +
      btn('copy:agenda/' + id, 'Salin tautan', 'copy', 'btn alt') +
      '</div>' +
      btn('prog:' + e.pid, 'Lihat rangkaian program', 'list', 'txt') +
      (e.pid === 1
        ? '<p class="small">OPREC adalah rekrutmen terbuka. Pendaftaran resmi belum dibuka di situs ini dan kanal pendaftarannya belum ditentukan.</p>' +
          btn('try:oprec', 'Simulasi pendaftaran', 'clipboard-list', 'btn alt')
        : '') +
      '</div>',
  )
}
function program(id) {
  const p = progs.find((prog) => prog.id === id),
    es = pub.filter((e) => e.pid === id)
  if (!p) return
  modal(
    p.name,
    '<div class="stack"><div class="actions">' +
      badge(p.unit) +
      (['HARMONI', 'PADI'].includes(p.unit)
        ? '<span class="small">Kepanjangan nama menunggu pengesahan</span>'
        : '') +
      badge(progStatus(p), statusClass(progStatus(p))) +
      '</div><p class="small">Rencana program 2027. Jadwal dan pelaksanaan mengikuti pengumuman resmi.' + (progStatus(p) === 'Belum dijadwalkan' ? ' Pelaksanaannya belum dipastikan.' : '') + '</p><p>' +
      esc(p.desc) +
      '</p>' +
      (es.length
        ? '<div><h3>Rangkaian kegiatan</h3>' + eventList(es) + '</div>'
        : line('Jadwal', p.when === '—' ? 'Belum dijadwalkan' : p.when)) +
      (p.field && p.field !== 'Umum' ? line('Bidang', p.field) : '') +
      (id === 1
        ? '<p class="small">Pendaftaran resmi belum dibuka di situs ini. Kanal pendaftarannya belum ditentukan.</p>' +
          btn('try:oprec', 'Simulasi pendaftaran', 'clipboard-list')
        : '') +
      '<div class="actions">' +
      btn(
        'save:' + id,
        saved.includes(id) ? 'Hapus dari tersimpan di browser ini' : 'Simpan program di browser ini',
        'bookmark',
        'btn alt',
      ) +
      btn('copy:program/' + id, 'Salin tautan', 'copy', 'btn alt') +
      '</div></div>',
  )
}
function simulate(type) {
  const op = type === 'oprec'
  modal(
    op ? 'Simulasi OPREC' : 'Simulasi aspirasi',
    '<form id="simulate" data-type="' +
      esc(type) +
      '" novalidate autocomplete="off">' +
      note(
        op
          ? 'Pratinjau OPREC (rekrutmen terbuka). Formulir ini tidak mengirim data ke pengurus. Gunakan data contoh. Isian akan hilang saat dialog ditutup.'
          : 'Pratinjau. Formulir ini tidak mengirim data ke pengurus. Gunakan data contoh. Isian akan hilang saat dialog ditutup.',
      ) +
      '<p id="formError" class="formerror" role="alert" hidden></p>' +
      '<p class="small">Format ini contoh latihan, bukan format resmi. Daftar pilihan ini contoh, bukan daftar tujuan resmi. Syarat, berkas, aturan nama, dan tindak lanjut belum ditetapkan.</p><label>Nama contoh ' +
      (op ? '(wajib)' : '(opsional)') +
      '<input name="nick" maxlength="40" ' +
      (op ? 'required aria-required="true"' : '') +
      ' autocomplete="off"></label><label>' +
      (op ? 'Contoh minat departemen (wajib)' : 'Contoh tujuan (wajib)') +
      '<select name="unit" required aria-required="true">' +
      opt([['', 'Pilih tujuan'], ...(op ? deps.map((d) => d.key) : units).map(u=>[u, ['HARMONI','PADI'].includes(u)?u+' (kepanjangan menunggu pengesahan)':u])]) +
      '</select></label><label>' +
      (op ? 'Contoh alasan bergabung (wajib)' : 'Contoh pesan (wajib)') +
      '<textarea name="msg" minlength="10" maxlength="500" required aria-required="true" autocomplete="off" aria-describedby="msgHint counter"></textarea><small id="msgHint">Minimal 10 karakter, maksimal 500.</small><small id="counter">0 / 500</small></label><button class="btn">Tinjau isian</button></form>',
  )
}
function lookup(s) {
  const q = s.trim()
  const item = ([a, t, d]) =>
    '<button class="listitem" data-act="' +
    esc(a) +
    '"><span><b>' +
    esc(t) +
    '</b><small>' +
    esc(d) +
    '</small></span>' +
    icon('chevron-right') +
    '</button>'
  if (!q) {
    $('#hits').innerHTML = [
      ['prog:1', 'OPREC Kabinet Loka Eksplora', 'Rekrutmen terbuka · Jadwal dan simulasi'],
      ['prog:2', 'Musyawarah Kerja (MUKER)', 'Tiga opsi tanggal'],
      ['prog:23', 'LKMM Pra Dasar', 'Latihan Kepemimpinan Manajemen Mahasiswa · Empat sesi'],
      ['try:aspirasi', 'Aspirasi', 'Simulasi'],
    ]
      .map(item)
      .join('')
    return
  }
  const allGroups = [
    [
      'Program',
      progs
        .filter((prog) => matches(prog, q))
        .map((prog) => ['prog:' + prog.id, prog.name, prog.unit + ' · ' + progStatus(prog)]),
    ],
    [
      'Agenda',
      pub
        .filter((e) =>
          wordMatch([e.name, e.desc, e.unit, e.cat || '', range(e), certaintyLabel(e), e.option ? 'opsi belum ditetapkan' : 'terjadwal rencana', progs.find((x) => x.id === e.pid)?.name || ''].join(' '), q),
        )
        .map((e) => ['event:' + e.id, e.name, range(e) + ' · ' + certaintyLabel(e)]),
    ],
    [
      'Unit',
      deps
        .map((d, i) => [d, i])
        .filter(([d]) =>
          wordMatch(
            [d.key, ['HARMONI', 'PADI'].includes(d.key) ? '' : d.name, d.roles].join(' '),
            q,
          ),
        )
        .map(([d, i]) => ['dep:' + i, d.key, deptName(d)]),
    ],
  ].filter(([, rows]) => rows.length)
  const totalHits = allGroups.reduce((n, [, rows]) => n + rows.length, 0)
  $('#hits').innerHTML =
    '<p class="sr-only" role="status">' + totalHits + ' hasil pencarian</p>' +
    allGroups
      .map(
        ([label, rows]) =>
          '<h3 class="hitgroup">' +
          esc(label) +
          ' · ' +
          rows.length +
          ' hasil</h3>' +
          rows.slice(0, 8).map(item).join('') +
          (rows.length > 8
            ? '<p class="mini space">Menampilkan 8 dari ' +
              rows.length +
              ' hasil. Persempit kata kunci untuk melihat sisanya.</p>'
            : ''),
      )
      .join('') || empty('Tidak ada hasil', 'Coba kata kunci lain.')
}
function article(n) {
  const list = posts(),
    p = list[n]
  modal(
    p.name,
    '<div class="inside">' +
      esc(p.desc) +
      '</div>' +
      note('Kabar pratinjau, status peninjauan belum dinyatakan.') +
      '<div class="actions">' +
      (n ? btn('news:' + (n - 1), 'Sebelumnya', '', 'btn alt') : '') +
      (n + 1 < list.length ? btn('news:' + (n + 1), 'Berikutnya', '', 'btn alt') : '') +
      btn('copy:kabar/' + p.id, 'Salin tautan', 'copy', 'txt') +
      '</div>',
  )
}
function gallery(i) {
  modal(
    'Identitas Loka Eksplora',
    '<img class="gal" src="assets/' +
      (i ? 'logo' : 'latar') +
      '-640.svg" width="640" height="' +
      (i ? '602' : '656') +
      '" alt="' +
      (i ? 'Logo Loka Eksplora tanpa latar' : 'Logo Loka Eksplora dengan latar') +
      '" loading="lazy" decoding="async"><div class="bar space"><b>' +
      (i ? 'Logo bersih' : 'Logo dengan latar') +
      '</b>' +
      btn('gallery:' + (1 - i), i ? 'Sebelumnya' : 'Berikutnya', '', 'btn alt') +
      '</div>',
  )
}
document.addEventListener('keydown', (e) => {
  if (dialog.open && $('dialog [data-act^="gallery:"]') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    $('dialog [data-act^="gallery:"]').click()
  }
})
document.addEventListener(
  'error',
  (e) => {
    if (e.target.matches?.('img.gal')) e.target.outerHTML = empty('Gambar tidak tersedia', 'Coba lagi nanti.')
  },
  true,
)
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  $('#main').focus()
  $('#main').scrollIntoView()
})
function go(hash) {
  closeForNavigation()
  if (location.hash === '#' + hash) draw()
  else location.hash = hash
}
document.addEventListener('click', async (e) => {
  if (document.body.classList.contains('menu') && e.detail !== 0 && !e.target.closest('header')) {
    closeMenu()
    return
  }
  const a = e.target.closest('a[href^="#"]')
  if (a) {
    closeMenu()
    if (a.hash === location.hash && a.hash !== '#main') {
      e.preventDefault()
      draw()
    }
    return
  }
  const b = e.target.closest('[data-act]')
  if (!b) {
    if (!e.target.closest('header')) closeMenu()
    return
  }
  const [k, v] = b.dataset.act.split(':'),
    n = +v
  if (k !== 'menu') closeMenu()
  switch (k) {
    case 'menu':
      if (document.body.classList.toggle('menu')) {
        b.setAttribute('aria-expanded', 'true')
        b.innerHTML = icon('x')
      } else closeMenu()
      break
    case 'theme': {
      const mode = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.mode = mode
      try {
        localStorage.setItem('kabinet-theme', mode)
      } catch {}
      header()
      document.body.classList.remove('menu')
      $('[data-act=theme]').focus()
      break
    }
    case 'search':
      if (dialog.open && dialog.querySelector('form')) {
        toast('Formulir masih terbuka. Tutup formulir dulu untuk membuka pencarian.')
        break
      }
      modal('Cari di pratinjau Loka Eksplora', search('quick', 'Cari agenda, program, atau unit') + '<div id="hits"></div>')
      lookup('')
      $('#quick').focus()
      break
    case 'close':
      dialog.close()
      break
    case 'prog':
      history.pushState({modal:'program/'+n, origin:/^#(program|agenda|kabar)\/\d+$/.test(location.hash)?'#program':(location.hash||'#beranda')}, '', '#program/' + n)
      program(n)
      break
    case 'event':
      history.pushState({modal:'agenda/'+n, origin:/^#(program|agenda|kabar)\/\d+$/.test(location.hash)?'#agenda':(location.hash||'#beranda')}, '', '#agenda/' + n)
      detail(n)
      break
    case 'stripmonth':
      month = month === n ? 0 : n
      if (month) calMonth = month
      day = ''
      refreshCal()
      break
    case 'statusseg': {
      const y = window.scrollY
      status = status === v ? '' : v
      draw()
      window.scrollTo(0, y)
      document.querySelector('[data-act="statusseg:' + v + '"]')?.focus({ preventScroll: true })
      break }
    case 'allmonth':
      month = 0
      day = ''
      filter = 'all'
      refreshCal()
      $('#bulan')?.focus({ preventScroll: true })
      break
    case 'month':
      calMonth = Math.min(12, Math.max(1, calMonth + n))
      month = calMonth
      day = ''
      homePicked = true
      refreshCal()
      break
    case 'day':
      day = day === v ? '' : v
      if (day) { month = +day.slice(5, 7); calMonth = month }
      homePicked = true
      refreshCal()
      break
    case 'resetday':
      day = ''
      homePicked = false
      if (page === 'beranda') { month = 0; calMonth = +(upcoming(pub)[0]?.start.slice(5, 7) || 1) }
      refreshCal()
      const h=document.querySelector('#schedule h2, .agenda-main h2'); h?.setAttribute('tabindex','-1'); h?.focus({preventScroll:true})
      break
    case 'clear': {
      const y = window.scrollY
      term = category = status = ''
      onlySaved = false
      draw()
      window.scrollTo(0, y)
      $('#find')?.focus({ preventScroll: true })
      break }
    case 'saved': {
      const y = window.scrollY
      onlySaved = !onlySaved
      draw()
      window.scrollTo(0, y)
      $('[data-act=saved]')?.focus({ preventScroll: true })
      break }
    case 'save':
      saved = saved.includes(n) ? saved.filter((i) => i !== n) : [...saved, n]
      try {
        localStorage.setItem('lokaFav', JSON.stringify(saved))
      } catch {}
      program(n)
      if ($('#results')) {
        $('#results').innerHTML = progResults()
        const sb=$('[data-act=saved]'); if(sb) sb.lastChild.textContent='Tersimpan di browser ini ('+saved.length+')'
      }
      break
    case 'dep': {
      const d = deps[n]
      const mine = progs.filter((prog) => prog.unit === d.key)
      const fields = [...new Set(mine.map((prog) => prog.field))]
      modal(
        d.key + ' · ' + deptName(d),
        '<div class="stack">' + note('Rencana pembagian bidang dan program 2027. Jadwal dan pelaksanaannya mengikuti pengumuman resmi.') +
          (d.roles ? '<p class="roles">' + esc(d.roles) + '</p>' : '') +
          (['HARMONI', 'PADI'].includes(d.key)
            ? note(d.key + ': kepanjangan nama menunggu pengesahan.')
            : d.key === 'PSDM'
              ? note('LKMM adalah Latihan Kepemimpinan Manajemen Mahasiswa.')
              : '') +
          fields
            .map(
              (field) =>
                '<div><h3>' +
                esc(field === 'Umum' ? 'Program ' + d.key : field) +
                '</h3>' +
                mine
                  .filter((prog) => prog.field === field)
                  .map((prog) => btn('prog:' + prog.id, prog.name, '', 'txt'))
                  .join('') +
                '</div>',
            )
            .join('') +
          btn('unitlink:' + d.key, 'Telusuri program', 'list') +
          '</div>',
      )
      break
    }
    case 'unitlink':
      category = v
      status = term = ''
      onlySaved = false
      go('program')
      break
    case 'icsall':
      try {
        const list = pub.filter((e) => !e.option && e.status !== 'Ditunda' && e.end >= wita())
        download('HIMAKOM-2027-rencana-tanggal-terjadwal.ics', ics(list), 'text/calendar')
        toast('Satu berkas .ics berisi ' + list.length + ' tanggal rencana sudah diunduh. Tanggal masih dapat berubah.')
      } catch { toast('Berkas kalender rencana belum bisa diunduh') }
      break
    case 'ics':
      try {
        download('HIMAKOM-2027-rencana-agenda-' + n + '.ics', ics(pub.find((e) => e.id === n)), 'text/calendar')
      } catch {
        toast('Berkas kalender rencana belum bisa diunduh')
      }
      break
    case 'copy': {
      let url = location.href.split('#')[0] + '#' + v
      try {
        await navigator.clipboard.writeText(url)
        toast('Tautan tersalin')
      } catch {
        modal('Salin tautan', '<input aria-label="Tautan" readonly value="' + esc(url) + '">')
        $('dialog input').select()
      }
      break
    }
    case 'try':
      simulate(v)
      break
    case 'done':
      modal(
        'Simulasi selesai',
        '<div class="stack">' +
          note(
            v === 'aspirasi' ? 'Simulasi selesai. Ini bukan aspirasi yang terkirim. Tidak ada data yang disimpan permanen atau dikirim ke pengurus.' : 'Simulasi selesai. Tidak ada data yang disimpan permanen atau dikirim. Ini bukan bukti pendaftaran dan tidak memberi nomor antrean atau prioritas seleksi.',
          ) +
          btn('close', 'Tutup') +
          '</div>',
      )
      break
    case 'gallery':
      gallery(n)
      break
    case 'news':
      go('kabar/' + posts()[n].id)
      break
    default:
      workAction(k, v)
  }
})
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'simulate') return
  e.preventDefault()
  const f = e.target,
    d = Object.fromEntries(new FormData(f))
  const invalid = []
  if (f.dataset.type === 'oprec' && !d.nick.trim()) invalid.push(['nick', 'Nama contoh wajib diisi.'])
  if (!d.unit) invalid.push(['unit', 'Tujuan wajib dipilih.'])
  if (d.msg.trim().length < 10) invalid.push(['msg', 'Pesan minimal 10 karakter.'])
  for (const field of f.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid')
  const errorBox = $('#formError')
  if (invalid.length) {
    for (const [name] of invalid) f.elements[name]?.setAttribute('aria-invalid', 'true')
    if (errorBox) {
      errorBox.textContent = invalid.map(([, message]) => message).join(' ')
      errorBox.hidden = false
    }
    f.elements[invalid[0][0]]?.focus()
    return
  }
  if (errorBox) errorBox.hidden = true
  f.hidden = true
  f.insertAdjacentHTML(
    'afterend',
    '<div id="review" class="stack"><h3>Tinjau sebelum menyelesaikan simulasi</h3><p class="small">Simulasi pratinjau. Isian ini tidak dikirim, tidak disimpan, dan bukan pendaftaran atau aspirasi resmi.</p>' +
      line('Nama', d.nick || 'Kosong pada simulasi') +
      line('Tujuan contoh', d.unit + (['HARMONI','PADI'].includes(d.unit) ? ' (kepanjangan menunggu pengesahan)' : '')) +
      '<p>' +
      esc(d.msg) +
      '</p><div class="actions"><button id="revise" class="btn alt">Ubah isian</button>' +
      btn('done:' + f.dataset.type, 'Selesaikan simulasi') +
      '</div></div>',
  )
  $('#revise').onclick = () => {
    $('#review').remove()
    f.hidden = false
    f.elements.msg.focus()
  }
  $('#revise').focus()
})
document.addEventListener('input', (e) => {
  let t = e.target
  if (t.id === 'quick') lookup(t.value)
  if (t.id === 'find') {
    term = t.value
    $('#results').innerHTML = progResults()
  }
  if (t.name === 'msg' && $('#counter')) $('#counter').textContent = t.value.length + ' / 500'
})
document.addEventListener('change', (e) => {
  let t = e.target
  if (t.id === 'orgfilter') {
    orgfilter = t.value
    document
      .querySelectorAll('#main [data-act^="dep:"]')
      .forEach((b, i) => (b.hidden = !!orgfilter && deps[i].key !== orgfilter))
    return
  }
  if (['unit', 'status'].includes(t.id)) {
    if (t.id === 'unit') category = t.value
    else { status = t.value; document.querySelectorAll('.statusseg').forEach((b) => { const on = b.dataset.act === 'statusseg:' + status; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)) }) }
    $('#results').innerHTML = progResults()
  } else if (['bulan', 'certainty'].includes(t.id)) {
    if (t.id === 'bulan') { month = +t.value; if (month) calMonth = month; day = '' }
    else filter = t.value
    refreshCal()
    $('#' + t.id).focus({ preventScroll: true })
  } else workChange(t)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu')) {
    closeMenu()
    $('[data-act=menu]').focus()
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (dialog.open && dialog.querySelector('form')) {
      toast('Formulir masih terbuka. Tutup formulir dulu untuk membuka pencarian.')
      return
    }
    if (dialog.open && $('#quick')) {
      $('#quick').focus()
      return
    }
    $('[data-act=search]').click()
  }
})

document.addEventListener('keydown', (e) => {
  const btn = e.target.closest?.('.calgrid .day[data-date]')
  if (!btn || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return
  e.preventDefault()
  const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
  const cur = new Date(btn.dataset.date + 'T00:00:00Z')
  let target
  if (e.key === 'Home') target = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), 1))
  else if (e.key === 'End') target = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth()+1, 0))
  else { target = new Date(cur); target.setUTCDate(target.getUTCDate()+delta) }
  if (target.getUTCFullYear() !== 2027) return
  const iso = target.toISOString().slice(0,10)
  if (target.getUTCMonth()+1 !== calMonth) { calMonth = target.getUTCMonth()+1; month = calMonth; day = ''; refreshCal() }
  document.querySelectorAll('.calgrid .day').forEach(b=>b.tabIndex=-1)
  const next = document.querySelector('.calgrid .day[data-date="'+iso+'"]')
  if (next) { next.tabIndex=0; next.focus() }
})
let closingViaBack=false
dialog.addEventListener('close', () => {
  if (dialog.open || closingViaBack) return
  const match = location.hash.match(/^#(program|agenda|kabar)\/\d+$/)
  if (match && history.state?.modal) { closingViaBack=true; history.back(); setTimeout(()=>closingViaBack=false,50) }
  else if (match) { const o=(history.state&&history.state.origin)||'#'+match[1]; history.replaceState(null,'',o); if(page!==o.slice(1)) draw() }
})
$('#header').addEventListener('focusout', (e) => {
  if (document.body.classList.contains('menu') && !$('#header').contains(e.relatedTarget)) closeMenu()
})
let lastDrawHash='',lastDrawAt=0
function drawOnce(){const h=location.hash,t=Date.now();if(t-lastDrawAt<80&&h===lastDrawHash)return;lastDrawHash=h;lastDrawAt=t;draw()}
window.addEventListener('hashchange', drawOnce)
window.addEventListener('popstate', drawOnce)
window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 8), {
  passive: true,
})
matchMedia('(max-width:960px)').addEventListener('change', (e) => {
  const inNav = document.activeElement?.closest?.('#nav')
  closeMenu()
  if (e.matches && inNav) $('[data-act=menu]')?.focus()
})
calMonth = +(upcoming(pub)[0]?.start.slice(5, 7) || 1)
let today = wita()
setInterval(() => {
  if (today !== wita()) {
    today = wita()
    if (dialog.open) { /* modal dibiarkan, halaman disegarkan saat ditutup */ } else draw()
  }
}, 30000)
draw()
