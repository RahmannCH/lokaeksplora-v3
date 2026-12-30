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
import { workspace, workAction, posts, workChange } from './work.js'
const icons = ['handshake', 'users', 'trophy', 'hand-heart', 'megaphone', 'party-popper', 'code-xml']
const units = [...new Set(progs.map((p) => p.unit))]
const pub = events.filter(isPublic)
const deptName = (d) =>
  ['HARMONI', 'PADI'].includes(d.key) ? 'Kepanjangan nama menunggu pengesahan' : d.name
const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#174fb9')
const place = (e) =>
  e.room && !['belum ditentukan', 'belum dikonfirmasi'].includes(e.room.trim().toLowerCase())
    ? e.room
    : 'Belum ditentukan'
const faq = [
  [
    'Bagaimana cara bergabung dengan Loka Eksplora?',
    'Rekrutmen direncanakan dua gelombang pada Januari 2027, dilanjutkan wawancara dan pengumuman hasil pada 5 Februari 2027. Kanal pendaftaran resminya belum dibuka di situs ini. Formulir yang ada saat ini hanya simulasi dan tidak mendaftarkan siapa pun.',
  ],
  [
    'Apa arti tanggal pasti dan opsi?',
    'Tanggal Pasti mengikuti kalender perencanaan. Tanggal Opsi adalah alternatif yang belum ditetapkan. Tiga tanggal Opsi MUKER adalah alternatif untuk satu kegiatan yang sama, bukan tiga kegiatan. Tunggu pengumuman resmi sebelum membuat komitmen.',
  ],
  [
    'Bagaimana mencari kegiatan sesuai minat?',
    'Buka Program dan cari kata seperti teknologi, lomba, tari, atau donasi. Gunakan filter departemen dan status jadwal untuk mempersempit hasil.',
  ],
  [
    'Apakah aspirasi saya sudah terkirim kalau saya mengisi formulir di situs ini?',
    'Belum. Formulir aspirasi saat ini simulasi, pesannya tidak dikirim dan tidak disimpan. Kanal aspirasi resmi, termasuk aturan nama dan tindak lanjutnya, masih menunggu keputusan kabinet. Belum ada tanggal pengumuman.',
  ],
  [
    'Di mana kontak dan alamat sekretariat?',
    'Kontak resmi, media sosial, alamat sekretariat, dan jam layanan periode 2027 belum diumumkan. Situs ini tidak menampilkan kontak pribadi pengurus. Pengumuman kontak resmi akan dimuat di halaman ini dan kanal resmi HIMAKOM.',
  ],
  [
    'Dari mana informasi di portal ini?',
    'Informasi mengikuti Kalender HIMAKOM, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026. Jadwal dapat berubah mengikuti pengumuman resmi. Bila ada perbedaan, dokumen perencanaan yang disahkan forum yang berlaku, bukan halaman ini.',
  ],
]
const brand =
  '<a class="brand" href="#beranda"><img src="assets/logo-96.svg" width="44" height="44" alt=""><span>HIMAKOM<small>FMIPA ULM</small></span></a>'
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
  month = 1,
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
    '<nav class="navlinks" id="nav" aria-label="Menu utama">' +
    navs
      .map(([k, n]) => '<a href="#' + k + '" ' + (page === k ? 'aria-current="page"' : '') + '>' + n + '</a>')
      .join('') +
    '</nav><div class="navtools">' +
    ib('search', 'Pencarian (Ctrl+K)', 'search') +
    ib('theme', dark ? 'Tema terang' : 'Tema gelap', dark ? 'sun' : 'moon') +
    ib('menu', 'Menu', 'menu') +
    '</div></div>'
  $('[data-act=menu]').setAttribute('aria-controls', 'nav')
  $('[data-act=menu]').setAttribute('aria-expanded', 'false')
  $('[data-act=search]').setAttribute('aria-keyshortcuts', 'Control+K')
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
    b.setAttribute('aria-label', 'Menu')
    b.setAttribute('title', 'Menu')
  }
}
const badge = (s, c = '') => '<span class="badge ' + esc(c) + '">' + esc(s) + '</span>'
const eventRow = (e) =>
  '<button class="event" data-act="event:' +
  esc(e.id) +
  '" style="--event:' +
  safeColor(e.color) +
  '"><span class="datebox"><strong>' +
  e.start.slice(-2) +
  '</strong><span>' +
  months[+e.start.slice(5, 7) - 1].slice(0, 3) +
  '</span></span><span class="body"><b>' +
  esc(e.name) +
  '</b><span class="meta"><span>' +
  icon('calendar-days', 16) +
  range(e) +
  '</span><span>' +
  icon('map-pin', 16) +
  esc(place(e)) +
  '</span></span></span><span class="badge ' +
  (e.option ? 'warm' : '') +
  '"><i class="dot"></i>' +
  esc(phase(e)) +
  '</span>' +
  icon('chevron-right', 19) +
  '</button>'
const eventList = (arr) =>
  arr.length
    ? arr.map(eventRow).join('')
    : empty(
        'Belum ada agenda terjadwal pada pilihan ini',
        'Program yang belum dijadwalkan ada di halaman Program.',
      )
function mini() {
  const start = (new Date(Date.UTC(2027, month - 1, 1)).getUTCDay() + 6) % 7,
    max = new Date(Date.UTC(2027, month, 0)).getUTCDate()
  let days = '<span></span>'.repeat(start),
    legend = new Map()
  for (let i = 1; i <= max; i++) {
    const date = '2027-' + pad(month) + '-' + pad(i),
      hits = pub.filter(
        (e) =>
          e.start <= date &&
          e.end >= date &&
          (filter === 'all'
            ? true
            : filter === 'pilihan'
              ? e.option && e.status !== 'Ditunda'
              : filter === 'pasti'
                ? !e.option && e.status !== 'Ditunda'
                : true),
      ),
      e = hits[0]
    const style = e ? ' style="--event:' + safeColor(e.color) + '"' : ''
    for (const hit of hits) {
      const key = hit.pid === 23 ? 'lkmm' : hit.option ? 'opsi-muker' : 'ev' + hit.id
      if (!legend.has(key))
        legend.set(key, {
          color: safeColor(hit.color),
          label:
            hit.pid === 23
              ? 'LKMM Pra Dasar'
              : hit.option
                ? 'Opsi MUKER, belum ditetapkan'
                : hit.name
                    .replace('OPREC Gelombang', 'Gelombang')
                    .replace('Wawancara OPREC', 'Wawancara'),
        })
    }
    days +=
      '<button type="button" class="day ' +
      (e ? 'has ' + (e.start === date ? 'begin ' : '') + (e.end === date ? 'finish ' : '') : '') +
      (date === day ? ' picked' : '') +
      '" data-act="day:' +
      date +
      '" aria-pressed="' +
      (date === day) +
      '" aria-label="' +
      esc(i + ' ' + months[month - 1] + ' 2027 ' + hits.map((t) => t.name).join(', ')) +
      '"' +
      style +
      '>' +
      i +
      (hits.length > 1
        ? '<span class="caldots" aria-hidden="true">' +
          hits
            .slice(0, 3)
            .map((t) => '<i class="dot" style="--event:' + safeColor(t.color) + '"></i>')
            .join('') +
          (hits.length > 3 ? '<small>+' + (hits.length - 3) + '</small>' : '') +
          '</span>'
        : '') +
      '</button>'
  }
  return (
    '<div class="calendar"><div class="bar"><h3>' +
    months[month - 1] +
    ' 2027</h3><div class="row">' +
    ib('month:-1', 'Bulan sebelumnya', 'chevron-left') +
    ib('month:1', 'Bulan berikutnya', 'chevron-right') +
    '</div></div><div class="calgrid">' +
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
      .map((v) => '<span class="weekday">' + v + '</span>')
      .join('') +
    days +
    '</div><div class="legend">' +
    ([...legend.values()]
      .map(
        (item) =>
          '<span><i class="dot" style="--event:' + item.color + '"></i>' + esc(item.label) + '</span>',
      )
      .join('') || 'Tidak ada agenda pada pilihan filter ini.') +
    '</div></div>'
  )
}
function monthEvents() {
  return pub.filter(
    (e) =>
      (filter === 'all'
        ? true
        : filter === 'pilihan'
          ? e.option && e.status !== 'Ditunda'
          : filter === 'pasti'
            ? !e.option && e.status !== 'Ditunda'
            : true) &&
      (!day
        ? e.start.slice(0, 7) <= '2027-' + pad(month) && e.end.slice(0, 7) >= '2027-' + pad(month)
        : e.start <= day && e.end >= day),
  ).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.id - b.id)
}
function agenda(home = false) {
  const arr = home && !homePicked ? upcoming(pub).slice(0, 3) : monthEvents()
  const label =
    home && !homePicked
      ? 'Agenda terdekat'
      : day
        ? Number(day.slice(8)) + ' ' + months[month - 1]
        : months[month - 1] + ' 2027'
  return (
    '<div class="split"><div><div class="bar sectiontop"><h2>' +
    star +
    label +
    '</h2>' +
    (home ? link('agenda', 'Lihat semua', '', 'txt') : btn('allmonth', 'Semua bulan', 'list', 'txt')) +
    '</div>' +
    (!home
      ? '<div class="filters"><label class="field"><span>Bulan</span><select id="bulan">' +
        opt(
          months.map((m, i) => [i + 1, m]),
          month,
        ) +
        '</select></label><label class="field"><span>Kepastian tanggal</span><select id="certainty">' +
        opt(
          [
            ['all', 'Semua'],
            ['pasti', 'Pasti'],
            ['pilihan', 'Opsi'],
          ],
          filter,
        ) +
        '</select></label></div>'
      : '') +
    (day || (homePicked && home)
      ? btn('resetday', day ? 'Hapus filter tanggal' : 'Kembali ke agenda terdekat', 'x', 'txt')
      : '') +
    '<div aria-live="polite">' +
    eventList(arr) +
    '</div>' +
    (home
      ? '<p class="mini space">Pratinjau kalender 2027 · Waktu Indonesia Tengah (WITA). Tanggal bertanda Opsi belum ditetapkan.</p>'
      : '<div class="space">' +
        note(
          'Tanggal Pasti mengikuti kalender perencanaan, tanggal Opsi belum ditetapkan. Tiga opsi MUKER merujuk pada satu kegiatan. Kegiatan rutin sampingan dapat berjalan bersamaan dengan kegiatan utama, dua kegiatan utama tidak boleh bersamaan. Jam dan lokasi yang belum ditentukan belum ada tanggal pengumumannya.',
        ) +
        '</div>') +
    '</div><aside class="sticky" aria-label="Kalender bulan">' +
    mini() +
    '</aside></div>'
  )
}
function home() {
  return (
    '<section class="hero"><div class="wrap"><div><div class="eyebrow">' +
    star +
    'Kabinet HIMAKOM 2027 · Pratinjau</div><h1>Loka <span>Eksplora</span></h1><p>Kalender kegiatan, 49 program kerja, dan tujuh departemen HIMAKOM FMIPA Universitas Lambung Mangkurat periode 2027.</p><p class="herostatus">Status pratinjau. Tanggal opsi belum ditetapkan. Ilustrasi hero adalah ilustrasi identitas kabinet, bukan dokumentasi kegiatan. Pendaftaran OPREC dan aspirasi di situs ini masih simulasi dan tidak mengirim data.</p><div class="actions">' +
    link('agenda', 'Lihat agenda 2027', 'calendar-days', 'btn primary') +
    link('program', 'Lihat 49 program', 'list', 'btn alt') +
    '</div></div></div></section><section class="wrap section" id="schedule">' +
    agenda(true) +
    '</section><section class="sub"><div class="wrap section"><div class="bar sectiontop"><div><h2>Tiga contoh program</h2><p class="small">Contoh dari direktori, urutannya bukan peringkat prioritas. Lihat semua 49 program di direktori.</p></div>' +
    link('program', 'Semua program') +
    '</div><div class="grid">' +
    [46, 35, 30]
      .map((n) => progs.find((prog) => prog.id === n))
      .filter(Boolean)
      .map(progCard)
      .join('') +
    '</div></div></section><section class="wrap section bar homefoot"><div><h2>Kanal aspirasi belum dibuka</h2><p>Pengiriman aspirasi resmi belum dibuka dan belum ada tanggal pembukaan. Formulir di situs ini hanya simulasi pengisian dan tidak mengirim pesan ke pengurus.</p></div>' +
    link('bantuan', 'Baca penjelasan di Bantuan', 'messages-square', 'btn alt') +
    '</section>'
  )
}
const uIcon = (u) => icons[deps.findIndex((d) => d.key === u)] || 'users-round'
const statusClass = (status) =>
  status === 'Sudah terjadwal'
    ? 'green'
    : status.startsWith('Opsi')
      ? 'warm'
      : status === 'Berjalan sepanjang 2027'
        ? 'green'
        : ''
function progCard(p, grouped = false) {
  const tag = grouped ? 'h4' : 'h3'
  return (
    '<article class="card">' +
    (grouped
      ? ''
      : '<span class="eyeline row">' + icon(uIcon(p.unit), 21) + esc(p.unit) + '</span>') +
    '<' +
    tag +
    '><button type="button" class="cardlink" data-act="prog:' +
    esc(p.id) +
    '">' +
    esc(p.name) +
    '</button></' +
    tag +
    '><p>' +
    esc(p.desc) +
    '</p><span class="bottom">' +
    badge(p.status, statusClass(p.status)) +
    (saved.includes(p.id)
      ? '<span class="small">' + icon('bookmark', 18) + ' Tersimpan</span>'
      : icon('chevron-right', 18)) +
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
  const tokens = normText(query).split(' ').filter(Boolean)
  return tokens.every((token) =>
    words.some((word) => word === token || (token.length >= 4 && word.startsWith(token))),
  )
}
const matches = (p, q) => {
  const dept = deps.find((d) => d.key === p.unit)
  return wordMatch(
    [
      p.name,
      p.desc,
      p.field,
      p.unit,
      p.status,
      p.when,
      dept && !['HARMONI', 'PADI'].includes(dept.key) ? dept.name : '',
      p.id === 1 ? 'pendaftaran' : '',
    ].join(' '),
    q,
  )
}
function progResults() {
  const a = progs.filter(
    (p) =>
      matches(p, term) &&
      (!category || p.unit === category) &&
      (!status || p.status === status) &&
      (!onlySaved || saved.includes(p.id)),
  )
  const live = $('#live')
  if (live) live.textContent = a.length + ' dari ' + progs.length + ' program'
  const groups = units
    .map((unit) => [unit, a.filter((p) => p.unit === unit)])
    .filter(([, rows]) => rows.length)
  const unitLabel = (unit) => {
    const dept = deps.find((d) => d.key === unit)
    return dept && !['HARMONI', 'PADI'].includes(dept.key) ? unit + ' · ' + dept.name : unit
  }
  return (
    '<div class="bar sectiontop"><p class="small">' +
    a.length +
    ' dari ' +
    progs.length +
    ' entri</p>' +
    btn('clear', 'Atur ulang', 'rotate-ccw', 'txt') +
    '</div>' +
    (groups
      .map(
        ([unit, rows]) =>
          '<section class="proggroup" aria-label="Program ' +
          esc(unit) +
          '"><div class="bar proghead"><h3>' +
          esc(unitLabel(unit)) +
          '</h3><span class="small">' +
          rows.length +
          ' program</span></div><div class="grid">' +
          rows.map((p) => progCard(p, true)).join('') +
          '</div></section>',
      )
      .join('') ||
      '<div class="grid">' +
        empty('Tidak ada program yang cocok', 'Gunakan kata lain atau atur ulang filter.') +
        '</div>')
  )
}
function directory() {
  return (
    title(
      'Direktori 2027',
      'Program kerja',
      '37 program departemen dan 12 program atau tanggung jawab pengurus inti, berkelompok per unit. Dari 49 program, 3 sudah terjadwal, 1 menunggu penetapan tanggal MUKER, 1 berjalan sepanjang 2027, dan 44 belum dijadwalkan. Belum dijadwalkan berarti tanggalnya belum dikunci, bukan dibatalkan.',
    ) +
    '<h2 class="sr-only">Daftar program</h2><div class="filters"><label class="field grow"><span>Cari program</span>' +
    search('find', 'Contoh: lomba, tari, teknologi') +
    '</label><label class="field"><span>Unit</span><select id="unit">' +
    opt([['', 'Semua unit'], ...units], category) +
    '</select></label><label class="field"><span>Status jadwal</span><select id="status">' +
    opt([['', 'Semua status'], ...new Set(progs.map((p) => p.status))], status) +
    '</select></label>' +
    btn('saved', 'Tersimpan (' + saved.length + ')', 'bookmark', 'chip ' + (onlySaved ? 'active' : '')) +
    '</div><div id="results">' +
    progResults() +
    '</div>'
  )
}
const leaders = [
  ['Ketua Umum', 'Memimpin kabinet serta mengoordinasikan pengurus inti dan departemen.'],
  [
    'Wakil Ketua',
    'Mengelola ICRC untuk memantau koneksi dan kinerja pengurus, serta menyusun Kalender HIMAKOM.',
  ],
  [
    'Sekretaris Umum',
    'Mengelola surat, arsip, sekretariat dan basis data anggota serta mendampingi sekretaris kegiatan.',
  ],
  [
    'Bendahara Umum',
    'Mengelola iuran, mencatat dan melaporkan keuangan serta mendampingi bendahara kegiatan.',
  ],
]
function organisation() {
  return (
    title(
      'Kabinet 2027',
      'Struktur Loka Eksplora',
      'Empat pengurus inti dan tujuh departemen. Wakil Ketua mengelola ICRC, yaitu pemantauan koneksi dan kinerja pengurus, serta Kalender HIMAKOM. Nama dan foto pengurus ditampilkan setelah persetujuan dan pelantikan.',
    ) +
    '<div class="stack">' +
    note(
      'Visi, misi, dan arah gerak kabinet ditampilkan di sini setelah disahkan forum. Teks rancangan yang belum disahkan tidak ditampilkan sebagai arah resmi kabinet.',
    ) +
    note(
      'Istilah departemen mengikuti Organigram 2027. Kepanjangan nama HARMONI dan PADI ditampilkan setelah pengesahan.',
    ) +
    '</div><section class="block"><h2>Pengurus inti</h2><div class="orgchart">' +
    leaders
      .map(
        ([n, t], i) =>
          '<article class="card"><h3>' +
          esc(n) +
          '</h3><p>' +
          esc(t) +
          '</p><span class="small">Nama menunggu persetujuan</span><br>' +
          btn('unitlink:' + (i ? n : 'Pengurus Inti'), 'Lihat tanggung jawab', 'list', 'txt') +
          '</article>',
      )
      .join('') +
    '</div></section><section class="block"><h2>Tujuh departemen</h2><div class="grid">' +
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
          progs.filter((prog) => prog.unit === d.key).length +
          ' program' +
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
    title('Informasi HIMAKOM', t) +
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
            'Kabar kegiatan diterbitkan setelah kegiatan berjalan dan laporannya ditinjau pengurus. Rencana kegiatan ada di halaman Agenda.',
          )) +
        '</div><div class="space">' +
        link('agenda', 'Lihat rencana kegiatan', 'calendar-days', 'btn alt') +
        '</div>'
      : t === 'Galeri'
        ? '<div class="grid galgrid"><article class="card"><img class="gal" src="assets/latar-640.svg" width="640" height="656" alt="Monogram L dengan bintang empat arah" loading="lazy" decoding="async"><h3><button type="button" class="cardlink" data-act="gallery:0">Identitas Loka Eksplora</button></h3><span class="small">Aset kabinet, bukan dokumentasi kegiatan · Dua versi logo</span></article>' +
          empty(
            'Dokumentasi kegiatan belum tersedia',
            'Dokumentasi kegiatan 2027 belum tersedia karena kegiatannya belum berjalan. Foto diterbitkan dengan keterangan kegiatan, tanggal, dan izin tampil dari yang ada di foto.',
          ) +
          '</div>'
        : t === 'Transparansi'
          ? note(
              'Laporan keuangan 2027 diterbitkan setelah diverifikasi Bendahara Umum dan disahkan sesuai mekanisme kabinet. Angka periode 2026 tidak menjadi saldo awal 2027 secara otomatis.',
            )
          : '<div class="stack">' +
            note(
              'Arsip publik memuat dokumen yang sudah disahkan dan boleh dibaca mahasiswa. Dokumen internal, data pribadi pengurus, dan berkas yang belum disahkan tidak ditampilkan di sini.',
            ) +
            fold(
              'Periode 2027',
              'Loka Eksplora, pratinjau kepengurusan 2027. Dokumen arsip publik periode ini belum diterbitkan di halaman ini.',
            ) +
            fold(
              'Periode sebelumnya',
              'Ringkasan referensi periode sebelumnya diterbitkan setelah selesai ditinjau. Dokumen lengkapnya tidak ditautkan di halaman publik ini.',
            ) +
            '</div>')
  )
}
function help() {
  return (
    title('Pertanyaan dan simulasi', 'Bantuan dan aspirasi') +
    '<div class="split"><div>' +
    faq.map(([q, a]) => fold(q, esc(a))).join('') +
    '</div><aside class="card" aria-label="Simulasi aspirasi"><h2>Simulasi aspirasi</h2><p>Pratinjau. Formulir ini tidak mengirim data ke pengurus dan tidak menyimpan identitas. Gunakan data contoh.</p>' +
    link('aspirasi', 'Coba formulir simulasi', 'messages-square', 'btn') +
    '</aside></div>'
  )
}
function draw() {
  if (dialog.open) dialog.close()
  closeMenu()
  const raw = location.hash.slice(1) || 'beranda'
  let [key, id] = raw.split('/')
  if (key === 'main') {
    $('#main').focus()
    return
  }
  if (key === 'beranda' && page !== 'beranda') {
    homePicked = false
    day = ''
    filter = 'all'
    month = +(upcoming(pub)[0]?.start.slice(5, 7) || 1)
  }
  if (key === 'agenda' && id && pub.find((e) => e.id === +id)) {
    month = +pub.find((e) => e.id === +id).start.slice(5, 7)
    day = ''
    filter = 'all'
  }
  page = aliases[key] || key
  sub = id || key
  if (key === 'transparansi') page = 'kabar'
  document.body.classList.toggle('home', page === 'beranda')
  header()
  let content =
    page === 'beranda'
      ? home()
      : page === 'agenda'
        ? title(
            'Kalender 2027',
            'Agenda HIMAKOM',
            '10 jadwal bertanggal pasti dan 3 opsi MUKER dalam rencana kegiatan. Semua waktu menggunakan WITA.',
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
              : page === 'bantuan'
                ? help()
                : page === 'pengurus'
                  ? workspace(id)
                  : title(
                      'Loka Eksplora',
                      'Halaman tidak tersedia',
                      'Halaman ini tidak tersedia. Kembali ke beranda untuk melihat agenda dan program 2027.',
                    ) + link('beranda', 'Ke beranda', 'house', 'btn')
  $('#main').innerHTML = page === 'beranda' ? content : '<div class="wrap section">' + content + '</div>'
  document.title =
    (page === 'beranda' ? 'Loka Eksplora 2027' : $('#main h1')?.textContent || 'Loka Eksplora') +
    ' | HIMAKOM FMIPA ULM'
  if ($('#find')) $('#find').value = term
  if (key === 'aspirasi') simulate('aspirasi')
  if (key === 'proker-pmb') program(30)
  if (page === 'program' && progs.some((prog) => prog.id === +id)) program(+id)
  if (page === 'agenda' && pub.some((e) => e.id === +id)) detail(+id)
  if (key === 'oprec') simulate('oprec')
  if (key === 'kabar' && id) {
    const n = posts().findIndex((r) => r.id === Number(id))
    if (n >= 0) article(n)
    else
      modal(
        'Kabar tidak tersedia',
        note('Kabar ini belum diterbitkan. Rencana kegiatan ada di halaman Agenda.'),
      )
  }
  const savedButton = $('[data-act=saved]')
  if (savedButton) savedButton.setAttribute('aria-pressed', String(onlySaved))
  if (!dialog.open && !firstDraw) $('#main').focus({ preventScroll: true })
  firstDraw = false
  window.scrollTo(0, 0)
}
function refreshCal() {
  let key = document.activeElement?.dataset.act
  $('#schedule').innerHTML = agenda(page === 'beranda')
  const live = $('#live')
  if (live) {
    const count = monthEvents().length
    live.textContent =
      (day
        ? 'Agenda ' + Number(day.slice(8)) + ' ' + months[month - 1] + ' 2027'
        : 'Agenda ' + months[month - 1] + ' 2027') +
      ', ' +
      count +
      ' kegiatan'
  }
  if (key && key.match(/^(day|month):/))
    document.querySelector('[data-act="' + key + '"]')?.focus({ preventScroll: true })
}
function detail(id) {
  const e = pub.find((t) => t.id === id)
  if (!e) return
  const bentrok = conflicts(e, pub)
  modal(
    e.name,
    '<div class="stack"><div class="actions">' +
      badge(
        e.option ? 'Opsi · Belum ditetapkan' : 'Tanggal pasti',
        e.option ? 'warm' : 'green',
      ) +
      badge(e.status, 'warm') +
      '</div><p>' +
      esc(e.desc) +
      '</p><div>' +
      line('Tanggal', range(e)) +
      line('Jam (WITA)', '') +
      line('Lokasi', place(e)) +
      line('Penanggung jawab', e.lead) +
      line('Kategori', e.cat) +
      line('Jenis', e.routine ? 'Rutin / Sampingan' : 'Utama') +
      '</div>' +
      (e.option
        ? note('Satu Musyawarah Kerja dengan tiga alternatif. Tanggal akhir menunggu keputusan forum.')
        : '') +
      '<div><h3>Pemeriksaan bentrok tanggal</h3>' +
      (bentrok.length
        ? bentrok.map((c) => line(c.o.name, c.tags.join(' · '))).join('')
        : '<p>Berdasarkan tanggal, tidak ada agenda publik lain yang tumpang tindih dengan kegiatan ini. Kegiatan rutin sampingan dapat berjalan bersamaan dengan kegiatan utama, dua kegiatan utama tidak boleh bersamaan. Jam belum ditentukan, jadi hasil ini perlu diperiksa lagi setelah jam diumumkan.</p>') +
      '</div>' +
      '<div class="actions">' +
      (!e.option && e.status !== 'Ditunda' && e.end >= wita()
        ? btn('ics:' + id, 'Simpan kalender', 'calendar-plus')
        : '') +
      btn('copy:agenda/' + id, 'Salin tautan', 'copy', 'btn alt') +
      '</div>' +
      btn('prog:' + e.pid, 'Lihat rangkaian program', 'list', 'txt') +
      (e.pid === 1
        ? '<p class="small">Pendaftaran resmi belum dibuka di situs ini. Tahap seleksi mengikuti jadwal di atas, kanal pendaftarannya belum ditentukan.</p>' +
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
      badge(p.status, statusClass(p.status)) +
      '</div><p>' +
      esc(p.desc) +
      '</p>' +
      (p.field && p.field !== 'Umum' ? line('Bidang', p.field) : '') +
      (es.length
        ? '<div><h3>Rangkaian kegiatan</h3>' + eventList(es) + '</div>'
        : line('Jadwal', p.when === '—' ? 'Belum dijadwalkan' : p.when)) +
      (id === 1
        ? '<p class="small">Pendaftaran resmi belum dibuka di situs ini. Kanal pendaftarannya belum ditentukan.</p>' +
          btn('try:oprec', 'Simulasi pendaftaran', 'clipboard-list')
        : '') +
      '<div class="actions">' +
      btn(
        'save:' + id,
        saved.includes(id) ? 'Hapus dari tersimpan' : 'Simpan program',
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
        'Pratinjau. Formulir ini tidak mengirim data ke pengurus. Gunakan data contoh. Isian akan hilang saat dialog ditutup.',
      ) +
      '<p id="formError" class="formerror" role="alert" hidden></p>' +
      '<label>Nama samaran ' +
      (op ? '(wajib)' : '(opsional)') +
      '<input name="nick" maxlength="40" ' +
      (op ? 'required aria-required="true"' : '') +
      ' autocomplete="off"></label><label>' +
      (op ? 'Minat departemen (wajib)' : 'Tujuan (wajib)') +
      '<select name="unit" required aria-required="true">' +
      opt([['', 'Pilih tujuan'], ...(op ? deps.map((d) => d.key) : units)]) +
      '</select></label><label>' +
      (op ? 'Alasan bergabung (wajib)' : 'Pesan (wajib)') +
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
      ['prog:1', 'OPREC Kabinet Loka Eksplora', 'Jadwal dan simulasi'],
      ['prog:2', 'Musyawarah Kerja', 'Tiga opsi tanggal'],
      ['prog:23', 'LKMM Pra Dasar', 'Empat sesi'],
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
        .map((prog) => ['prog:' + prog.id, prog.name, prog.unit + ' · ' + prog.status]),
    ],
    [
      'Agenda',
      pub
        .filter((e) =>
          wordMatch([e.name, e.desc, e.unit, e.cat, range(e), e.option ? 'opsi' : 'pasti'].join(' '), q),
        )
        .map((e) => ['event:' + e.id, e.name, range(e) + (e.option ? ' · Opsi, belum ditetapkan' : '')]),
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
  $('#hits').innerHTML =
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
      note('Kabar ini diterbitkan setelah ditinjau pengurus.') +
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
  if (e.key === 'Tab' && document.body.classList.contains('menu')) {
    const items = [...document.querySelectorAll('#nav a'), $('[data-act=menu]')]
    const i = items.indexOf(document.activeElement)
    e.preventDefault()
    items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus()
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
  if (dialog.open) dialog.close()
  if (location.hash === '#' + hash) draw()
  else location.hash = hash
}
document.addEventListener('click', async (e) => {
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
        b.setAttribute('aria-label', 'Tutup menu')
        b.setAttribute('title', 'Tutup menu')
        b.innerHTML = icon('x')
        $('#nav a').focus()
      } else closeMenu()
      break
    case 'theme': {
      const mode = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.mode = mode
      try {
        localStorage.setItem('kabinet-theme', mode)
      } catch {}
      header()
      $('[data-act=theme]').focus()
      break
    }
    case 'search':
      modal('Cari di HIMAKOM', search('quick', 'Cari agenda, program, atau unit') + '<div id="hits"></div>')
      lookup('')
      $('#quick').focus()
      break
    case 'close':
      dialog.close()
      break
    case 'prog':
      program(n)
      break
    case 'event':
      detail(n)
      break
    case 'allmonth':
      modal('Agenda setahun', '<p>Rencana 2027 · WITA. Tanggal bertanda Opsi belum ditetapkan.</p>' + eventList(pub))
      break
    case 'month':
      month = ((month - 1 + n + 12) % 12) + 1
      day = ''
      homePicked = true
      refreshCal()
      break
    case 'day':
      day = day === v ? '' : v
      homePicked = true
      refreshCal()
      break
    case 'resetday':
      day = ''
      homePicked = false
      if (page === 'beranda') month = +(upcoming(pub)[0]?.start.slice(5, 7) || 1)
      refreshCal()
      document.querySelector('#schedule h2')?.setAttribute('tabindex', '-1')
      document.querySelector('#schedule h2')?.focus({ preventScroll: true })
      break
    case 'clear':
      term = category = status = ''
      onlySaved = false
      draw()
      $('#find')?.focus({ preventScroll: true })
      break
    case 'saved':
      onlySaved = !onlySaved
      draw()
      $('[data-act=saved]')?.focus({ preventScroll: true })
      break
    case 'save':
      saved = saved.includes(n) ? saved.filter((i) => i !== n) : [...saved, n]
      try {
        localStorage.setItem('lokaFav', JSON.stringify(saved))
      } catch {}
      program(n)
      if ($('#results')) {
        $('#results').innerHTML = progResults()
        $('[data-act=saved]').lastChild.textContent = 'Tersimpan (' + saved.length + ')'
      }
      break
    case 'dep': {
      const d = deps[n]
      const mine = progs.filter((prog) => prog.unit === d.key)
      const fields = [...new Set(mine.map((prog) => prog.field))]
      modal(
        d.key + ' · ' + deptName(d),
        '<div class="stack">' +
          line('Kepala departemen', '') +
          line('Wakil / Sekretaris', '') +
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
    case 'ics':
      download('HIMAKOM-2027-' + n + '.ics', ics(pub.find((e) => e.id === n)), 'text/calendar')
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
            'Simulasi selesai. Tidak ada data yang disimpan atau dikirim. Ini bukan bukti pendaftaran dan tidak memberi nomor antrean atau prioritas seleksi.',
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
  if (f.dataset.type === 'oprec' && !d.nick.trim()) invalid.push(['nick', 'Nama samaran wajib diisi.'])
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
    '<div id="review" class="stack"><h3>Tinjau sebelum menyelesaikan simulasi</h3>' +
      line('Nama', d.nick || 'Anonim') +
      line('Unit', d.unit) +
      '<p>' +
      esc(d.msg) +
      '</p><div class="actions"><button id="revise" class="btn alt">Ubah isian</button>' +
      btn('done', 'Selesaikan simulasi') +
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
    else status = t.value
    $('#results').innerHTML = progResults()
  } else if (['bulan', 'certainty'].includes(t.id)) {
    if (t.id === 'bulan') month = +t.value
    else filter = t.value
    day = ''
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
    $('[data-act=search]').click()
  }
})
dialog.addEventListener('close', () => {
  if (dialog.open) return
  const match = location.hash.match(/^#(program|agenda|kabar)\/\d+$/)
  if (match) history.replaceState(null, '', '#' + match[1])
  else if (['#oprec', '#aspirasi'].includes(location.hash)) history.replaceState(null, '', '#' + page)
})
window.addEventListener('hashchange', draw)
window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 8), {
  passive: true,
})
matchMedia('(max-width:960px)').addEventListener('change', closeMenu)
month = +(upcoming(pub)[0]?.start.slice(5, 7) || 1)
let today = wita()
setInterval(() => {
  if (today !== wita()) {
    today = wita()
    if ($('#schedule')) refreshCal()
  }
}, 30000)
draw()
