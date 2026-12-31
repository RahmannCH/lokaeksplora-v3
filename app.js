import {
  $,
  btn,
  ib,
  link,
  icon,
  note,
  empty,
  line,
  modal,
  noteClickOpener,
  noteLinkOpener,
  clearLinkOpener,
  setModalOpenerKey,
  dialog,
  closeForNavigation,
  modalOpenerKey,
  toast,
  opt,
  download,
  fold,
  title,
  esc,
  search,
} from './base.js'
import { months, range, wita, phase, upcoming, pad, ics, conflicts, isPublic, normText, wordMatch, parsePureDate, extractDate, deptPhraseMatch, deptPhraseRest, progStatus as progStatusRules, boundEntryMatch, atomEntryMatch, jamQuery, jamInvalidTail, jamInvalidAny, listIntent, expandSessionAlts, unitIntent, parseExactRange, relativeQuery, parseDateUnion, sessionInvalidIntrinsic, knownText, trioText, normalizeJamWords } from './rules.js'
import { events } from './events.js'
import { departments as deps } from './departments.js'
import { programs as progs } from './programs.js'
import { workAction, posts, workChange } from './work.js'
const icons = ['handshake', 'users', 'trophy', 'hand-heart', 'megaphone', 'compass', 'code-xml']
const units = [...new Set(progs.map((p) => p.unit))]
const pub = events.filter(isPublic).sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end)||a.id-b.id)
const deptName = (d) =>
  ['HARMONI', 'PADI'].includes(d.key) ? 'Kepanjangan nama menunggu pengesahan' : d.name
const unitLabelOpt = (u) => { const d = deps.find((x) => x.key === u); return d ? u + ' · ' + deptName(d) : u }
const unitLabelSelect = (u) => ['HARMONI','PADI'].includes(u) ? u + ' · kepanjangan menunggu pengesahan' : u
const statusLabelSelect = (s) => s.replace(' · Belum ada konfirmasi pelaksanaan',' · belum ada konfirmasi')
const unitLabelHtml = (u) => ['HARMONI','PADI'].includes(u) ? esc(u) + ' · <span class="pending">Kepanjangan nama menunggu pengesahan</span>' : esc(unitLabelOpt(u))
const eventTone = (e) => (e.status === 'Ditunda' ? 'postponed' : e.option ? 'option' : 'scheduled')
const certaintyLabel = (e) => {
  const ph = phase(e)
  if (ph === 'Lewat') return 'Lewat · Tanggal rencana, belum ada konfirmasi pelaksanaan'
  if (ph === 'Opsi lewat') return 'Opsi lewat · Belum ditetapkan, belum ada konfirmasi pelaksanaan'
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
const place = (e) => knownText(e.room) || 'Belum ditentukan'
const faq = () => [
  [
    'Bagaimana cara bergabung dengan Loka Eksplora?',
    wita() > '2027-02-05' ? 'Tanggal rencana rangkaian OPREC (rekrutmen terbuka) pada 5 Januari sampai 5 Februari 2027 sudah lewat menurut kalender rencana, dan halaman ini belum memuat konfirmasi pelaksanaan atau pembukaan kanal resmi. Formulir di situs ini hanya simulasi dan tidak mendaftarkan siapa pun.' : 'Menurut data yang diperiksa 30 Desember 2026, rangkaian OPREC (rekrutmen terbuka) direncanakan pada 5 Januari sampai 5 Februari 2027 dengan dua gelombang pendaftaran pada Januari 2027, dilanjutkan wawancara, dan rencana pengumuman hasil pada 5 Februari 2027. Rentang itu bukan masa pendaftaran terus-menerus, dan halaman ini tidak menyatakan gelombang mana yang sedang dibuka. Kanal pendaftaran resmi tidak diumumkan di pratinjau ini. Formulir di situs ini hanya simulasi dan tidak mendaftarkan siapa pun.',
  ],
  [
    'Apa arti tanggal terjadwal (rencana), opsi, dan ditunda?',
    'Tanggal terjadwal (rencana) mengikuti kalender perencanaan dan masih dapat berubah mengikuti keputusan forum. Tanggal opsi adalah alternatif yang belum ditetapkan. Tiga tanggal opsi Musyawarah Kerja (MUKER) adalah alternatif untuk satu kegiatan yang sama, bukan tiga kegiatan. Kegiatan berlabel Ditunda jangan dijadikan acuan tanggal. Pada data yang diperiksa 30 Desember 2026, belum ada entri berlabel Ditunda di pratinjau ini. Tunggu pengumuman resmi sebelum membuat komitmen.',
  ],
  [
    'Bagaimana mencari kegiatan sesuai minat?',
    'Buka Program dan cari kata seperti teknologi, lomba, atau tari. Gunakan filter penanggung jawab dan status jadwal untuk mempersempit hasil.',
  ],
  [
    'Apakah aspirasi saya sudah terkirim kalau saya mengisi formulir di situs ini?',
    'Belum terkirim. Formulir aspirasi di pratinjau ini adalah simulasi, pesannya tidak dikirim ke server dan tidak disimpan permanen, hanya tampil pada tahap tinjau di dialog dan hilang setelah simulasi diselesaikan atau dialog ditutup. Kanal aspirasi resmi tidak diumumkan di pratinjau ini, dan pratinjau ini tidak memuat aturan nama, tindak lanjut, atau tanggal pengumumannya.',
  ],
  [
    'Di mana kontak dan alamat sekretariat?',
    'Kontak resmi, media sosial, alamat sekretariat, dan jam layanan periode 2027 tidak ditampilkan di pratinjau ini. Situs ini tidak menampilkan kontak pribadi pengurus. Pratinjau ini tidak memuat kepastian kanal dan waktu pengumuman kontak resmi.',
  ],
  [
    'Dari mana informasi di halaman ini?',
    'Informasi diringkas dari Kalender HIMAKOM, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026. Deskripsi di halaman ini adalah ringkasan rencana, bukan komitmen pelaksanaan. Jadwal dapat berubah mengikuti pengumuman resmi. Bila ada perbedaan, dokumen resmi yang ditetapkan forum yang berlaku, bukan halaman ini.',
  ],
  [
    'Apa yang tersimpan di browser saya?',
    'Tema pilihan dan daftar program yang kamu simpan bertahan bila browser mengizinkan penyimpanan lokal, sampai kamu menghapusnya lewat pengaturan browser. Kunci uji penyimpanan ditulis sesaat lalu langsung dihapus untuk menguji browser. Formulir simulasi tidak disimpan permanen dan tidak dikirim ke server aplikasi, karena pratinjau ini belum punya backend. Penyedia hosting tetap menerima permintaan halaman seperti situs statis pada umumnya.',
  ],
]
const brand =
  '<a class="brand" href="#beranda"><img src="assets/logo-96.svg" width="44" height="44" alt=""><span>Loka Eksplora<small>HIMAKOM <span class="brand-fmipa">FMIPA ULM </span>· Pratinjau</small></span><span class="sr-only">, ke beranda</span></a>'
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
let page = '',
  sub = '',
  month = 0,
  calMonth = 1,
  day = '',
  filter = 'all',
  saved = [],
  storageOk = true,
  category = '',
  term = '',
  status = '',
  onlySaved = false,
  calFocus = '',
  prevMonth = 0,
  pendingFaq = -1,
  firstDraw = true,
  themeExplicit = false,
  savedDirty = false
const detailsByHash = {}
document.addEventListener('toggle', (e) => { const d = e.target; if ((typeof printing !== 'undefined' && printing) || !d?.matches?.('#main details')) return; detailsByHash[location.hash || '#beranda'] = [...document.querySelectorAll('#main details')].map((x, i) => x.open ? i : -1).filter((i) => i >= 0) }, true)
try { themeExplicit = ['dark','light'].includes(localStorage.getItem('kabinet-theme')) } catch {}
try { localStorage.setItem('lokaProbe','1'); localStorage.removeItem('lokaProbe') } catch { storageOk = false }
const parseSaved = (raw) => { try { const v = JSON.parse(raw || '[]'); return Array.isArray(v) ? [...new Set(v.filter((id) => progs.some((p) => p.id === id)))] : null } catch { return null } }
try { saved = parseSaved(localStorage.getItem('lokaFav')) || [] } catch { storageOk = false; saved = [] }
let savedBaseline = [...saved]
const mergeSaved = (fresh) => { const adds = saved.filter((id) => !savedBaseline.includes(id)); const removes = savedBaseline.filter((id) => !saved.includes(id)); return [...new Set([...fresh.filter((id) => !removes.includes(id)), ...adds])] }
const syncThemeColor = () => { const mode = document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light'; document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.removeAttribute('media'); m.content = mode === 'dark' ? '#09172b' : '#021238' }) }
function header() {
  syncThemeColor()
  const dark = document.documentElement.dataset.mode === 'dark'
  $('#header').innerHTML =
    '<div class="wrap nav bar">' +
    brand +
    '<nav class="navlinks" id="nav" aria-label="Menu utama">' +
    navs
      .map(([k, n]) => '<a href="#' + k + '" ' + (page === k ? 'aria-current="page"' : '') + '>' + n + '</a>')
      .join('') +
    '</nav>' +
    '<div class="navtools">' +
    ib('search', 'Pencarian', 'search') +
    ib('theme', dark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap', dark ? 'sun' : 'moon') +
    ib('menu', 'Buka menu', 'menu') +
    '</div></div>'

  $('[data-act=menu]').setAttribute('aria-controls', 'nav')
  $('[data-act=menu]').setAttribute('aria-expanded', 'false')
  $('[data-act=search]').setAttribute('aria-keyshortcuts', 'Control+K Meta+K')
}
$('#footer').innerHTML =
  '<div class="wrap"><div class="bar">' +
  brand +
  '<div class="actions">' +
  link('agenda', 'Agenda') +
  link('program', 'Program') +
  link('organisasi', 'Organisasi') +
  link('bantuan', 'Bantuan') +
  '</div></div><p>Pratinjau Loka Eksplora 2027, belum situs resmi dan belum pengumuman resmi. HIMAKOM FMIPA Universitas Lambung Mangkurat. Data dari Kalender, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026, dapat berubah mengikuti keputusan forum.</p></div>'
let menuTabOnce = false
function closeMenu() {
  menuTabOnce = false
  document.body.classList.remove('menu')
  const b = $('[data-act=menu]')
  if (b) {
    b.innerHTML = icon('menu')
    b.setAttribute('aria-expanded', 'false')
    b.setAttribute('aria-label', 'Buka menu'); b.title = 'Buka menu'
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
  '</span><span class="certainty"><i class="dot tone-' + eventTone(e) + '" aria-hidden="true"></i>' +
  esc(e.unit + ' · ' + certaintyLabel(e).replace('Mendatang · ','') + (e.status==='Ditunda' ? ' · Tanggal rencana sebelumnya, belum acuan baru' : '')) + '</span>' + ((e.pid===1||e.pid===2) ? '<span class="small eventcaveat">' + esc(e.pid===1 ? 'Kanal resmi tidak diumumkan di pratinjau ini' + (/gelombang/i.test(e.name) ? ' · Rentang tanggal rencana, bukan masa pendaftaran terus-menerus' : '') : 'Satu dari tiga opsi untuk satu kegiatan') + '</span>' : '') +
  (place(e) !== 'Belum ditentukan' ? '<span>' + icon('map-pin', 16) + esc(place(e)) + '</span>' : '') +
  '</span></span>' +
  icon('chevron-right', 19) +
  '</button>'
const eventList = (arr) =>
  arr.length
    ? arr.map(eventRow).join('')
    : empty(
        filter === 'pilihan' ? 'Tidak ada opsi tanggal pada pilihan ini' : filter === 'ditunda' ? 'Tidak ada kegiatan ditunda pada pilihan ini' : pub.length && pub.every((e) => e.end < wita()) ? 'Tidak ada agenda rencana tersisa di halaman ini' : 'Belum ada entri bertanggal pada pilihan ini',
        pub.length && pub.every((e) => e.end < wita()) ? 'Tanggal rencana sudah lewat dan belum ada konfirmasi pelaksanaan di halaman ini. Lihat halaman Agenda untuk riwayat rencana.' : 'Program yang belum dijadwalkan ada di halaman Program.',
      ) + (month || day || filter !== 'all' ? '<div class="actions space">' + btn('allmonth', 'Hapus semua filter', 'list', 'btn alt') + '</div>' : '')
function mini() {
  const start = (new Date(Date.UTC(2027, calMonth - 1, 1)).getUTCDay() + 6) % 7,
    max = new Date(Date.UTC(2027, calMonth, 0)).getUTCDate()
  let days = '<span></span>'.repeat(start)
  let anyMulti = false
  const focusDate = calFocus && calFocus.slice(0,7) === '2027-' + pad(calMonth) ? calFocus : day && day.slice(0,7) === '2027-' + pad(calMonth) ? day : wita().slice(0,7) === '2027-' + pad(calMonth) ? wita() : '2027-' + pad(calMonth) + '-01'
  for (let i = 1; i <= max; i++) {
    const date = '2027-' + pad(calMonth) + '-' + pad(i),
      hits = pub.filter((e) => e.start <= date && e.end >= date && certaintyMatch(e)),
      e = hits.find((t) => t.status === 'Ditunda') || hits.find((t) => t.option) || hits[0]
    if (hits.length > 1) anyMulti = true
    days +=
      '<button type="button" class="day ' +
      (e
        ? 'has tone-' +
          eventTone(e) +
          ' ' +
          (hits.some((t) => t.start === date) ? 'begin ' : '') +
          (hits.some((t) => t.end === date) ? 'finish ' : '')
        : '') +
      (date === day ? ' picked' : '') + (date === wita() ? ' today' : '') +
      '" data-date="' + date + '" tabindex="' + (date===focusDate?0:-1) + '"' + (date===focusDate ? ' aria-describedby="calhint"' : '') + ' data-act="day:' +
      date +
      '" aria-pressed="' +
      (date === day) +
      '" aria-label="' +
      esc(
        i +
          ' ' +
          months[calMonth - 1] +
          ' 2027, ' +
          ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][new Date(Date.UTC(2027, calMonth - 1, i)).getUTCDay()] +
          (date === wita() ? ', hari ini' : '') +
          (hits.length
            ? ': ' + hits.map((t) => t.name + ' (' + certaintyLabel(t) + (t.pid === 1 ? ', kanal resmi tidak diumumkan di pratinjau ini' + (/gelombang/i.test(t.name) ? ', rentang tanggal rencana, bukan masa pendaftaran terus-menerus' : '') : t.pid === 2 ? ', satu dari tiga opsi untuk satu kegiatan' : t.status==='Ditunda' ? ', tanggal rencana sebelumnya, belum acuan baru' : '') + ')').join(', ')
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
    ['option', 'Opsi, belum ditetapkan (MUKER: satu dari tiga opsi untuk satu kegiatan)'],
    ...(pub.some((e) => e.status === 'Ditunda') ? [['postponed', 'Ditunda']] : []),
  ]
  return (
    '<div class="calendar"><div class="bar"><h2 class="calmonth">' +
    months[calMonth - 1] +
    ' 2027</h2><div class="row">' +
    ib('month:-1', calMonth <= 1 ? 'Bulan sebelumnya tidak tersedia, sudah Januari 2027' : 'Bulan sebelumnya, ' + months[calMonth - 2] + ' 2027', 'chevron-left').replace('class="ib"', 'class="ib' + (calMonth <= 1 ? ' is-disabled" aria-disabled="true' : '') + '"') +
    ib('month:1', calMonth >= 12 ? 'Bulan berikutnya tidak tersedia, sudah Desember 2027' : 'Bulan berikutnya, ' + months[calMonth] + ' 2027', 'chevron-right').replace('class="ib"', 'class="ib' + (calMonth >= 12 ? ' is-disabled" aria-disabled="true' : '') + '"') +
    '</div></div><p id="calhint" class="sr-only">Gunakan tombol panah untuk berpindah hari.</p><div class="calgrid">' +
    [['Sen','Senin'],['Sel','Selasa'],['Rab','Rabu'],['Kam','Kamis'],['Jum','Jumat'],['Sab','Sabtu'],['Min','Minggu']]
      .map(([v, full]) => '<span class="weekday"><span aria-hidden="true">' + v + '</span><span class="sr-only">' + full + '</span></span>')
      .join('') +
    days +
    '</div><div class="legend" role="group" aria-label="Keterangan tanggal">' +
    legend
      .map(
        ([tone, label]) =>
          '<span><i class="dot legendcell tone-' + tone + '" aria-hidden="true"></i>' + esc(label) + '</span>',
      )
      .join('') +
    (wita().slice(0,7)==='2027-'+pad(calMonth) ? '<span><i class="dot legendcell tone-today" aria-hidden="true"></i>Hari ini</span>' : '') + '<span class="legendtext">' + 'Tepi kiri/kanan: ada entri yang mulai/selesai hari itu' + (anyMulti ? ' · titik bawah: lebih dari satu entri' : '') + '</span></div>' + (day && day.slice(0,7) !== '2027-' + pad(calMonth) ? '<p class="small calnote">Kalender menampilkan ' + months[calMonth - 1] + ' 2027; daftar tetap mengikuti pilihan hari ' + Number(day.slice(8)) + ' ' + months[+day.slice(5,7)-1] + ' 2027. Panah hanya mengganti tampilan kalender.</p>' : month && month !== calMonth ? '<p class="small calnote">Kalender menampilkan ' + months[calMonth - 1] + ' 2027; daftar tetap mengikuti filter ' + months[month - 1] + ' 2027. Panah hanya mengganti tampilan kalender.</p>' : '') + '</div>'
  )
}
function datePanel() {
  const rows = [
    [
      'scheduled',
      'Tanggal terjadwal (rencana)',
      'Rencana kalender 2027, dapat berubah mengikuti keputusan forum.',
    ],
    [
      'option',
      'Opsi, belum ditetapkan',
      'Tanggal alternatif. Tiga opsi MUKER adalah satu kegiatan.',
    ],
    ...(pub.some((e) => e.status === 'Ditunda') ? [['postponed','Ditunda','Kegiatan ditunda tetap tampil berlabel dan tidak masuk agenda terdekat.']] : []),
  ]
  return (
    '<aside class="card datepanel" aria-label="Cara membaca tanggal"><h3>Cara membaca tanggal</h3><p class="small">Warna yang sama dipakai pada kalender halaman Agenda.</p><ul>' +
    rows
      .map(
        ([tone, label, desc]) =>
          '<li>' +
          (tone ? '<i class="dot legendcell tone-' + tone + '" aria-hidden="true"></i>' : '<i class="dot plain" aria-hidden="true"></i>') +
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
  const opts = months.map((m, i) => shown.filter((e) => inMonth(e, i) && e.option && e.status !== 'Ditunda').length)
  const allCounts = months.map((m, i) => pub.filter((e) => inMonth(e, i)).length)
  const max = Math.max(1, ...allCounts)
  const filterNote = filter === 'pilihan' ? ' Angka mengikuti filter Opsi yang aktif.' : filter === 'terjadwal' ? ' Angka mengikuti filter Terjadwal (rencana) yang aktif.' : filter === 'ditunda' ? ' Angka mengikuti filter Ditunda yang aktif.' : ''
  return '<p class="small strip-caption">' + (filterNote ? filterNote.trim() + ' ' : '') + 'Batang kiri terjadwal rencana, kanan bergaris opsi' + (pub.some((e)=>e.status==='Ditunda') ? ', ketiga ditunda' : '') + '; angka terjadwal · opsi' + (pub.some((e)=>e.status==='Ditunda') ? ' · ditunda' : '') + '. Tiga opsi MUKER satu kegiatan. Angka 0 berarti tidak ada entri jenis itu pada tampilan ini; klik lagi bulan aktif untuk semua bulan. Skala tetap sebelum filter, penuh = ' + max + ' entri/bulan.</p><div class="yearstrip" role="group" aria-label="Filter bulan agenda 2027'+(filterNote?'.'+filterNote:'')+'">' + months.map((m,i) => {
    const hS = sched[i] ? Math.max(4, Math.round(20*sched[i]/max)) : 0
    const hO = opts[i] ? Math.max(4, Math.round(20*opts[i]/max)) : 0
    const dit = counts[i] - sched[i] - opts[i]
    const hD = dit ? Math.max(4, Math.round(20*dit/max)) : 0
    const anyDit = pub.some((e) => e.status === 'Ditunda')
    const comp = (counts[i] ? counts[i] + ' entri bertanggal, ' : (filter==='all' ? 'belum ada entri bertanggal pada bulan ini, ' : 'tidak ada entri pada filter status tanggal yang aktif, ')) + + sched[i] + ' terjadwal rencana dan ' + opts[i] + ' opsi' + (anyDit ? ' dan ' + dit + ' ditunda' : '')
    return '<button type="button" class="monthcell' + (month===i+1?' active':'') + (counts[i]?' has':' zero') + '" data-act="stripmonth:' + (i+1) + '" aria-pressed="' + (month===i+1) + '" aria-label="' + m.slice(0,3) + ' ' + sched[i] + ' · ' + opts[i] + (anyDit ? ' · ' + dit : '') + ', ' + m + ' 2027, ' + comp + ((i===1||i===2||i===3) && opts[i] ? ', termasuk opsi MUKER, satu dari tiga opsi untuk satu kegiatan' : '') + filterNote + '"><span class="monthbars" aria-hidden="true"><span class="monthbar sched mh' + hS + '"></span><span class="monthbar opt mh' + hO + '"></span>' + (anyDit ? '<span class="monthbar postponed mh' + hD + '"></span>' : '') + '</span><b>' + m.slice(0,3) + '</b><small><span class="' + (sched[i] ? 'n-sched' : 'n-zero') + '">' + sched[i] + '</span> · <span class="' + (opts[i] ? 'n-opt' : 'n-zero') + '">' + opts[i] + '</span>' + (anyDit ? ' · <span class="' + (dit ? 'n-postponed' : 'n-zero') + '">' + dit + '</span>' : '') + '</small></button>'
  }).join('') + '</div>'
}
function icsBlock() {
  const icsEligible = pub.filter((e) => !e.option && e.status !== 'Ditunda' && e.end >= wita()).length
  return '<div class="actions space">' + (icsEligible ? btn('icsall', 'Unduh semua tanggal rencana terjadwal yang belum berakhir (.ics)', 'calendar-plus', 'btn alt') + '<span class="small">Mengabaikan filter bulan dan status. Opsi MUKER, Ditunda, dan tanggal yang sudah berakhir tidak ikut. Termasuk tanggal rangkaian OPREC; belum pengumuman resmi, kanal resmi tidak diumumkan, rentang gelombang bukan masa pendaftaran terus-menerus. ' + trioText(pub.filter((e) => !e.option && e.status !== 'Ditunda' && e.end >= wita())) + ', tanggal dapat berubah. Bila tanggal berubah, hapus entri lama di kalender sebelum impor ulang agar tidak dobel atau basi.</span>' : '<button type="button" class="btn alt" disabled>Unduh semua tanggal rencana terjadwal yang belum berakhir (.ics)</button><span class="small">Tidak ada tanggal terjadwal yang belum berakhir.</span>') + '</div>'
}
const STATUS_ORDER = ['Dalam rentang tanggal rencana · Belum ada konfirmasi pelaksanaan','Terjadwal (rencana)','Opsi tanggal, belum ditetapkan','Direncanakan sepanjang 2027','Ditunda','Tanggal rencana lewat · Belum ada konfirmasi pelaksanaan','Semua opsi tanggal lewat · Belum ditetapkan','Periode 2027 lewat','Belum dijadwalkan pada periode 2027','Belum dijadwalkan']
function statusBar() {
  const order = STATUS_ORDER
  const present = [...new Set(progs.map((p) => progStatus(p)))]
  const groups = [...order.filter((s) => present.includes(s)), ...present.filter((s) => !order.includes(s))].map((s) => [s, progs.filter((p) => progStatus(p) === s).length])
  return '<p class="small strip-caption">Angka dari ' + progs.length + ' adalah acuan global dan tidak mengikuti pencarian, penanggung jawab, atau tersimpan. Bilah kasar, bilah kecil diberi lebar minimum sehingga tidak proporsional persis. Ketuk untuk memfilter.</p><div class="statusbar" role="group" aria-label="Filter status program">' + groups.map(([s,n]) => {
    const pct = Math.round(n/progs.length*100)
    const shortLabel = {'Opsi tanggal, belum ditetapkan':'Opsi, belum ditetapkan','Direncanakan sepanjang 2027':'Sepanjang 2027, rencana','Dalam rentang tanggal rencana · Belum ada konfirmasi pelaksanaan':'Dalam rentang rencana, belum terkonfirmasi','Tanggal rencana lewat · Belum ada konfirmasi pelaksanaan':'Tanggal lewat, belum terkonfirmasi','Semua opsi tanggal lewat · Belum ditetapkan':'Semua opsi lewat, belum ditetapkan','Belum dijadwalkan pada periode 2027':'Belum dijadwalkan 2027'}[s] || s; const segCls = (s.startsWith('Opsi')||s.startsWith('Semua opsi')) ? ' seglabel-opt' : s.startsWith('Ditunda') ? ' seglabel-postponed' : ''; return '<button type="button" class="statusseg' + (status===s?' active':'') + '" data-act="statusseg:' + esc(s) + '" aria-pressed="' + (status===s) + '" aria-label="' + n + ' ' + esc(shortLabel) + ', ' + esc(s) + ', dari ' + progs.length + ' program dan tanggung jawab, filter status, ' + n + ' program dan tanggung jawab, ' + pct + ' persen"><b>' + n + '</b><span class="seglabel' + segCls + '">' + esc(shortLabel) + '</span><span class="segtrack" aria-hidden="true"><span class="segfill seg-' + ((s.startsWith('Terjadwal')||s.startsWith('Dalam rentang'))?'sched':(s.startsWith('Opsi')||s.startsWith('Semua opsi'))?'opt':s.startsWith('Direncanakan')?'year':s.startsWith('Ditunda')?'postponed':'unsched') + ' pw' + pct + '"></span></span></button>'
  }).join('') + '</div>'
}
function agenda(home = false) {
  if (!['all','terjadwal','pilihan','ditunda'].includes(filter) || (filter==='ditunda' && !pub.some(e=>e.status==='Ditunda'))) filter='all'
  if (!(month>=0 && month<=12)) month=0
  if (day && !/^2027-\d{2}-\d{2}$/.test(day)) day=''
  const arr = home ? upcoming(pub).filter((e,i,a)=>!e.option || a.findIndex(t=>t.option && t.pid===e.pid)===i).slice(0, 3) : monthEvents()
  const label = home
    ? (arr.length ? (['','Satu','Dua','Tiga'][arr.length] || arr.length) + ' agenda rencana terdekat' : 'Agenda rencana terdekat')
    : day
      ? Number(day.slice(8)) + ' ' + months[+day.slice(5, 7) - 1]
      : month ? months[month - 1] + ' 2027' : 'Agenda bertanggal 2027'
  return (
    '<div class="split agenda-split"><div class="agenda-main"><div class="bar sectiontop"><h2' + (!home && !month && !day && filter==='all' ? ' class="sr-only"' : '') + '>' +
    label + '</h2>' + (!home && (month||day||filter!=='all') ? '<p class="small agenda-count">' + arr.length + ' entri bertanggal, ' + arr.filter((e) => !e.option && e.status !== 'Ditunda').length + ' terjadwal rencana dan ' + arr.filter((e) => e.option && e.status !== 'Ditunda').length + ' opsi' + (arr.some((e) => e.option) ? ', opsi adalah alternatif satu kegiatan MUKER, belum ditetapkan' : '') + (arr.some((e) => e.status === 'Ditunda') ? ' dan ' + arr.filter((e) => e.status === 'Ditunda').length + ' ditunda' : '')  + '</p>' : '') +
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
    (!home && day ? btn('resetday', 'Hapus pilihan hari ' + Number(day.slice(8)) + ' ' + months[+day.slice(5, 7) - 1] + ' 2027', 'x', 'txt') : '') +
    '<div>' +
    (!home && !month && !day && arr.length ? [...new Set(arr.map((e) => e.start.slice(0, 7)))].map((ym) => { const rows = arr.filter((e) => e.start.slice(0, 7) === ym); const o = rows.filter((e) => e.option && e.status !== 'Ditunda').length; const dt = rows.filter((e) => e.status === 'Ditunda').length; return '<section class="monthgroup"><h3>' + months[+ym.slice(5, 7) - 1] + ' 2027 · ' + rows.length + ' entri' + (o ? ', ' + o + ' opsi MUKER untuk satu kegiatan, belum ditetapkan' : '') + (dt ? ', ' + dt + ' ditunda' : '') + '</h3>' + eventList(rows) + '</section>' }).join('') : eventList(arr)) +
    '</div>' +
    (!home ? icsBlock() : '') +
    (home
      ? '<p class="mini space">Tanggal acuan Waktu Indonesia Tengah (WITA). Tanggal rencana dapat berubah.' + (arr.length ? ' ' + trioText(arr) + '.' : '') + '</p>'
      : '<div class="space">' +
        note(
          'Di seluruh entri agenda rencana: ' + trioText(pub).replace(/^Jam/, 'jam') + '. Kanal dan tanggal pengumuman resmi jam, lokasi, dan petugas tidak ditampilkan di pratinjau ini. Unit penanggung jawab tampil pada tiap entri.' + (pub.some((e) => e.status === 'Ditunda') ? ' Kegiatan Ditunda tidak masuk agenda terdekat dan tidak dapat disimpan ke kalender.' : ' Pada data yang diperiksa 30 Desember 2026, belum ada entri Ditunda di halaman ini.'),
        ) +
        '</div>') +
    '</div>' +
    (home ? datePanel() : '<aside class="sticky agenda-cal" aria-label="Kalender bulan">' + mini() + '</aside>') +
    '</div>'
  )
}
function home() {
  return (
    '<section class="hero"><div class="wrap"><div><h1>Loka Eksplora</h1><p>Rencana kalender kegiatan, ' + progs.length + ' program dan tanggung jawab, dan tujuh departemen Himpunan Mahasiswa Ilmu Komputer (HIMAKOM) periode 2027.</p><p class="herostatus">Pratinjau perencanaan, belum situs resmi dan belum pengumuman resmi. Kanal OPREC (rekrutmen terbuka) dan aspirasi resmi tidak diumumkan di pratinjau ini; formulir di situs ini hanya simulasi contoh. <span id="heroBgNote">'+(document.documentElement.dataset.saveData||matchMedia('(prefers-reduced-data: reduce)').matches?'Latar ilustrasi dimatikan untuk hemat data.':matchMedia('(forced-colors: active)').matches?'Latar ilustrasi dimatikan pada mode kontras paksa.':'Latar adalah ilustrasi generik, bukan foto pengurus dan bukan dokumentasi kegiatan.')+'</span> Data diperiksa 30 Desember 2026.</p><div class="actions">' +
    link('agenda', 'Lihat agenda 2027', 'calendar-days', 'btn primary') +
    link('program', 'Lihat direktori program', 'chevron-right', 'txt') +
    '</div></div></div></section><section class="wrap section" id="schedule">' +
    agenda(true) +
    '</section><section class="sub"><div class="wrap section"><div class="bar sectiontop"><div><h2>Tiga contoh program</h2><p class="small">Contoh isi direktori dari tiga departemen berbeda, bukan agenda terdekat. Status jadwal tampil pada tiap kartu dan pelaksanaannya belum dipastikan.</p></div>' +
    '<a href="#program" data-act="allprog" class="txt">Semua program</a>' +
    '</div><div class="grid">' +
    [46, 35, 30]
      .map((n) => progs.find((prog) => prog.id === n))
      .filter(Boolean)
      .map(progCard)
      .join('') +
    '</div></div></section><section class="wrap section bar homefoot"><div><h2>Kanal aspirasi tidak diumumkan di pratinjau ini</h2><p>Pratinjau ini tidak memuat tanggal pembukaan kanal resmi. Formulir di situs ini hanya simulasi pengisian dan tidak mengirim pesan ke pengurus.</p></div>' +
    link('bantuan', 'Baca penjelasan di Bantuan', 'messages-square', 'btn alt') +
    '</section>'
  )
}
const uIcon = (u) => icons[deps.findIndex((d) => d.key === u)] || 'users-round'
const statusClass = (status) =>
  status === 'Terjadwal (rencana)' || status.startsWith('Dalam rentang')
    ? 'green'
    : status.startsWith('Opsi') || status.startsWith('Semua opsi')
      ? 'warm'
      : status === 'Direncanakan sepanjang 2027'
        ? 'year'
        : status === 'Ditunda'
          ? 'postponed'
          : status.startsWith('Tanggal rencana lewat') || status === 'Periode 2027 lewat' || status.startsWith('Belum dijadwalkan')
            ? 'muted'
            : ''
const progStatus = (p, day = wita()) => progStatusRules(p, pub, day)
const isException = (p, st = progStatus(p)) => !['Belum dijadwalkan','Belum dijadwalkan pada periode 2027'].includes(st)
const descText = (p) => (!/^\s*(Rencana|Merencanakan)\b/i.test(p.desc) ? 'Rencana: ' + p.desc.charAt(0).toLowerCase() + p.desc.slice(1) : p.desc)
const partialPostponed = (p) => { const ev = pub.filter((e) => e.pid === p.id); return ev.some((e) => e.status === 'Ditunda') && !ev.every((e) => e.status === 'Ditunda') ? badge('Sebagian sesi ditunda', 'postponed') : '' }
const partialPassed = (p) => { const ev = pub.filter((e) => e.pid === p.id && e.status !== 'Ditunda' && !e.option); const day=wita(); return ev.length > 1 && ev.some((e) => e.end < day) && ev.some((e) => e.end >= day) ? badge('Sebagian sesi sebelumnya lewat · belum ada konfirmasi pelaksanaan', 'muted') : '' }
const descCaveat = (p) => p.desc.split('. ').map((x) => x.trim()).filter((x) => /(belum (dibuka|ditentukan|ditetapkan|ditampilkan|tersedia|terbit)|tidak diumumkan|menunggu keputusan|PADI \(kepanjangan nama menunggu pengesahan\))/i.test(x)).map((x) => x.replace(/\.$/, '').charAt(0).toLowerCase() + x.replace(/\.$/, '').slice(1)).join('; ')
const progCaveatText = (p) => p.id === 49 ? 'bukan kalender akademik resmi ULM; tanggal akademik resmi mengikuti pengumuman ULM' : p.id === 37 ? 'tidak ada donasi melalui pratinjau ini; kanal donasi tidak diumumkan' : [9,18,19,21,22].includes(p.id) ? 'tidak ada transaksi melalui pratinjau ini' + (descCaveat(p) ? '; ' + descCaveat(p) : '') : p.id===3 ? 'data ICRC tidak ditampilkan atau dikumpulkan melalui pratinjau ini; mekanisme belum ditentukan' : [17,20].includes(p.id) ? 'data usaha mahasiswa tidak dikumpulkan melalui pratinjau ini; mekanisme belum ditentukan' : p.id===27 ? 'data pemetaan kader tidak dikumpulkan melalui pratinjau ini; mekanisme belum ditentukan' : p.id===16 ? 'kanal kemitraan tidak diumumkan di pratinjau ini' : false ? '' : p.id === 7 ? 'data anggota tidak ditampilkan dan tidak dikumpulkan melalui pratinjau ini' : p.id === 4 ? 'direncanakan sepanjang 2027, bukan bukti layanan aktif sepanjang tahun' : p.id === 1 ? 'kanal resmi tidak diumumkan di pratinjau ini, formulir hanya simulasi' : p.id === 2 ? 'tiga opsi tanggal untuk satu kegiatan' : p.desc.split('. ').map((x) => x.trim()).filter((x) => /(belum (dibuka|ditentukan|ditetapkan|ditampilkan|tersedia|terbit)|tidak diumumkan|menunggu keputusan|PADI \(kepanjangan nama menunggu pengesahan\))/i.test(x)).map((x) => x.replace(/\.$/, '').charAt(0).toLowerCase() + x.replace(/\.$/, '').slice(1)).join('; ')
const progCaveat = (p) => p.id === 37 ? '<small class="progcaveat">Tidak ada donasi melalui pratinjau ini; kanal donasi tidak diumumkan.</small>' : [9,18,19,21,22].includes(p.id) ? '<small class="progcaveat">Tidak ada transaksi melalui pratinjau ini.</small>' : [3,17,20,27,16].includes(p.id) ? '<small class="progcaveat">' + progCaveatText(p).charAt(0).toUpperCase() + progCaveatText(p).slice(1) + '.</small>' : p.id === 7 ? '<small class="progcaveat">Data anggota tidak ditampilkan dan tidak dikumpulkan melalui pratinjau ini.</small>' : p.id === 4 ? '<small class="progcaveat">Direncanakan sepanjang 2027, bukan bukti layanan aktif sepanjang tahun.</small>' : p.id === 1 ? '<small class="progcaveat">Kanal resmi tidak diumumkan di pratinjau ini. Formulir hanya simulasi.</small>' : p.id === 2 ? '<small class="progcaveat">Tiga opsi tanggal untuk satu kegiatan.</small>' : ''
function progCard(p) {
  const st = progStatus(p); const pp = partialPostponed(p); const pa = partialPassed(p)
  return (
    '<article class="card"><span class="eyeline row">' +
    icon(uIcon(p.unit), 21) +
    '<span class="unitlabel">' + unitLabelHtml(p.unit) + '</span>' +
    '</span><h3><button type="button" class="cardlink" aria-label="' + esc(p.name + ', penanggung jawab ' + p.unit + (['HARMONI','PADI'].includes(p.unit) ? ', kepanjangan nama menunggu pengesahan' : '') + ', ' + st + (progCaveatText(p) ? ', ' + progCaveatText(p) : '') + (pp ? ', sebagian sesi ditunda' : '') + (pa ? ', sebagian sesi sebelumnya lewat, belum ada konfirmasi pelaksanaan' : '')) + '" data-act="prog:' +
    esc(p.id) +
    '">' +
    esc(p.name) +
    '</button></h3><p>' +
    esc(descText(p)) +
    '</p>' + progCaveat(p) + '<span class="bottom">' +
    (isException(p, st) ? badge(st, statusClass(st)) : '<span class="small">' + esc(st) + '</span>') + pp + pa +
    (saved.includes(p.id)
      ? '<span class="small savedlabel">' + icon('bookmark', 18) + ' ' + (storageOk ? 'Tersimpan di browser ini' : 'Tersimpan sementara') + '</span>' + icon('chevron-right', 18)
      : icon('chevron-right', 18)) +
    '</span></article>'
  )
}
function progRow(p) {
  const st = progStatus(p); const pp = partialPostponed(p); const pa = partialPassed(p)
  return (
    '<article class="progrow"><div class="progmain"><h4><button type="button" class="cardlink" aria-label="' + esc(p.name + ', penanggung jawab ' + p.unit + (['HARMONI','PADI'].includes(p.unit) ? ', kepanjangan nama menunggu pengesahan' : '') + ', ' + st + (progCaveatText(p) ? ', ' + progCaveatText(p) : '') + (pp ? ', sebagian sesi ditunda' : '') + (pa ? ', sebagian sesi sebelumnya lewat, belum ada konfirmasi pelaksanaan' : '')) + '" data-act="prog:' +
    esc(p.id) +
    '">' +
    esc(p.name) +
    '</button></h4><p>' +
    esc(descText(p)) +
    '</p>' + progCaveat(p) + '</div><span class="progmeta">' +
    (isException(p, st)
      ? badge(st, statusClass(st)) + pp + pa +
        (p.when && p.when !== '—' && !st.toLowerCase().includes(p.when.toLowerCase()) ? '<small>' + esc(p.id === 1 ? 'Rangkaian ' + p.when + ', bukan masa pendaftaran terus-menerus' : p.when) + '</small>' : '')
      : '<span class="small">' + esc(st) + '</span>') +
    (saved.includes(p.id)
      ? '<span class="small savedlabel">' + icon('bookmark', 16) + ' ' + (storageOk ? 'Tersimpan di browser ini' : 'Tersimpan sementara') + '</span>'
      : '') +
    icon('chevron-right', 18) +
    '</span></article>'
  )
}
const progHaystack = (p) => [
      p.name,
      p.desc,
      pub.filter((e) => e.pid === p.id).map((e) => (e.cat && e.cat !== 'Lainnya' ? e.cat + ' ' : '') + e.name + ' ' + range(e)).join(' '),
      /visit/i.test(p.name) ? 'kunjungan' : '',
      p.field === 'Umum' ? '' : p.field,
      p.unit,
      progStatus(p),
      p.when,
      ['HARMONI', 'PADI'].includes(p.unit) ? 'kepanjangan nama menunggu pengesahan' : '',
      p.id === 1 ? 'wawancara sesi pertama pendaftaran daftar mendaftar gabung bergabung join open recruitment recruitment registrasi register formulir' : '',
      partialPostponed(p) ? 'sebagian sesi ditunda' : '',
      /danusan/i.test(p.name) ? 'jualan' : '',
      /penyewaan/i.test(p.name) ? 'sewa' : '',
      p.id === 3 || p.unit === 'PSDM' ? 'sdm sumber daya manusia' : '',
      /esport/i.test(p.name+p.desc) ? 'e-sport esport esports e sports' : '',
      p.id === 48 ? 'lomba kompetisi' : '',
      p.id === 30 ? 'pmb' : '',
      /partnership/i.test(p.name) ? 'kemitraan' : '',
      [9,18,19,21,22].includes(p.id) ? 'transaksi bayar pembayaran membayar bertransaksi dibayar' : '',
      p.id === 37 ? 'donasi berdonasi menyumbang sumbangan infak sedekah donatur transaksi bayar pembayaran' : '',
      [19,22].includes(p.id) ? 'beli membeli pesan order berjualan' : '',
      p.id === 16 ? 'sponsor sponsorship' : '',
      p.id === 21 ? 'pinjam peminjaman menyewa' : '',
      p.id === 42 ? 'nama pengurus foto pengurus struktural kabinet logo departemen' : '',
      /\btari\b/i.test(p.name) ? 'tarian menari penari' : '',
      p.id === 25 ? 'latihan' : '', p.id === 47 ? 'pendampingan' : '', [39,47,48].includes(p.id) ? 'perlombaan' : '',
      p.id === 27 ? 'pengkaderan' : '', [19,22].includes(p.id) ? 'pembelian' : '', p.id === 21 ? 'persewaan' : '',
      [7,9].includes(p.id) ? 'keanggotaan' : '', p.id === 5 ? 'persuratan' : '', p.id === 1 ? 'terdaftar wawancara pertama pengumuman pertama sesi 2 kedua' : p.id === 23 ? 'audiensi pertama outdoor pertama sesi 2 kedua' : '',
      p.id === 18 ? 'digital usaha digital' : '', p.id === 24 ? 'maba' : '',
      p.unit === 'Sekretaris Umum' ? 'sekum' : '', p.unit === 'Bendahara Umum' ? 'bendum' : '',
      [38,40,41].includes(p.id) ? 'sosmed media sosial' : '',
      (() => { const w = p.name.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean); return w.flatMap((_,i) => w.slice(i).map((_,j) => w.slice(i,i+j+1).join(''))).join(' ') })(),
    ].join(' ')
const progHayCache = new Map()
const progHaystackMemo = (p) => { const day = wita(); const hit = progHayCache.get(p.id); if (hit && hit.day === day) return hit.text; const text = progHaystack(p); progHayCache.set(p.id, { day, text }); return text }
const restMatches = (p, rest) => { if (!rest) return true; const dept = deps.find((d) => d.key === p.unit); if (dept && !['HARMONI','PADI'].includes(dept.key)) { const drest = deptPhraseRest(rest, dept.name); if (drest !== null) return !drest || wordMatch(progHaystackMemo(p), drest) } return wordMatch(progHaystackMemo(p), rest) }
const queryBundleCache = new Map()
const queryBundle = (q, global) => { const key = (global ? 'g:' : 'l:') + q; let b = queryBundleCache.get(key); if (!b) { b = { jamInvalid: jamInvalidAny(q), jam: jamQuery(q), list: listIntent(q), relative: relativeQuery(q), dateUnion: parseDateUnion(q), exactRange: parseExactRange(q), pureDate: parsePureDate(q), mixed: extractDate(q), unitKey: unitIntent(q), bound: new Map() }; if (queryBundleCache.size > 32) queryBundleCache.clear(); queryBundleCache.set(key, b) } return b }
const stripJamDept110 = (q) => { let s = normalizeJamWords(String(q ?? '').trim().toLowerCase()); const suf = s.match(/^(.+?)\s+(?:jam|pukul)\s*(\d{1,2})(?:[:.](\d{1,2}))?(?:\s+(?:pagi|siang|sore|malam|wib|wita|wit))?$/); let rest = null; if (suf && +suf[2] <= 23 && (suf[3] === undefined || +suf[3] <= 59)) rest = suf[1].trim(); else { const m = s.match(/^(?:jam|pukul)\s+(.+?)\s+([a-z].*)$/); if (!m) return null; const chain = m[1].replace(/\s+(?:dan|atau)\s+(?:(?:jam|pukul)\s*)?/g, ',').replace(/\s+/g,''); const toks = chain.split(',').filter(Boolean); const nums = toks.map((t) => { const mm = t.match(/^(\d{1,2})(?:[:.](\d{1,2}))?(?:pagi|siang|sore|malam|wib|wita|wit)?$/); return mm ? [+mm[1], mm[2] === undefined ? null : +mm[2]] : null }); if (!nums.length || nums.some((x) => !x)) return null; const pairOk = nums.length % 2 === 0 && nums.every((x, i) => i % 2 === 0 ? x[0] <= 23 : x[0] <= 59); const hourOk = nums.every((x) => x[0] <= 23 && (x[1] === null || x[1] <= 59)); if (!hourOk && !pairOk) return null; rest = m[2].trim() } const single = unitIntent(rest) || deps.find((d) => deptPhraseMatch(rest, d.name))?.key || null; if (single) return { rest, key: single, keys: [single] }; const masked = rest.replace(/hubungan dan relasi/g,'hubungan-relasi').replace(/komunikasi dan informasi/g,'komunikasi-informasi').replace(/olahraga dan seni/g,'olahraga-seni').replace(/pengembangan sumber daya mahasiswa/g,'pengembangan-sumber-daya-mahasiswa').replace(/sosial masyarakat/g,'sosial-masyarakat'); const parts = masked.split(/\s+(?:dan|atau)\s+|,\s*/).map((x) => x.trim().replace(/hubungan-relasi/g,'hubungan dan relasi').replace(/komunikasi-informasi/g,'komunikasi dan informasi').replace(/olahraga-seni/g,'olahraga dan seni').replace(/pengembangan-sumber-daya-mahasiswa/g,'pengembangan sumber daya mahasiswa').replace(/sosial-masyarakat/g,'sosial masyarakat')).filter(Boolean); if (parts.length < 2) return null; const keys = parts.map((x) => unitIntent(x) || deps.find((d) => deptPhraseMatch(x, d.name))?.key || null); return keys.every(Boolean) ? { rest, key: keys[0], keys } : null }
const matches = (p, q, global = false) => {
  if (!String(q ?? '').trim()) return true
  const qb = queryBundle(q, global)
  if (qb.jamInvalid) return false
  if (!global && qb.jam) return false
  if (!global && qb.list) return true
  if (global && qb.list) return false
  if (qb.relative) return false
  if (sessionInvalidIntrinsic(q)) return false
  const dateUnion = qb.dateUnion; if (dateUnion) return !dateUnion.invalid && dateUnion.atoms.some((atom) => pub.some((e) => e.pid === p.id && atomEntryMatch(atom, e, restMatches(p, atom.rest))))
  const jamDept110 = stripJamDept110(q); if (jamDept110) return jamDept110.keys.includes(p.unit)
  if (!qb.exactRange) { const alts110 = expandSessionAlts(q); if (alts110.length > 1) { const nameAlt110 = (alt) => /^(muker|musyawarah kerja|oprec|lkmm)$/.test(alt); const sessAlt110 = (alt) => alt === 'daftar oprec' || /\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan|sesi)\b/.test(alt); if (alts110.every((alt) => nameAlt110(alt) || sessAlt110(alt))) { const hay110 = progHaystackMemo(p); const entries110 = pub.filter((e) => e.pid === p.id); const altHit110 = (alt) => nameAlt110(alt) ? (boundEntryMatch(alt, entries110) !== false && wordMatch(hay110, alt) && ((alt === 'oprec' && p.id === 1) || (alt === 'lkmm' && p.id === 23) || ((alt === 'muker' || alt === 'musyawarah kerja') && p.id === 2))) : alt === 'daftar oprec' ? p.id === 1 : (entries110.length > 0 && boundEntryMatch(alt, entries110) !== false && (boundEntryMatch(alt, entries110) === true || wordMatch(hay110, alt))); if (alts110.some(altHit110)) return true } } }
  const jamContTail = String(q).match(/^(.*?)\s+(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:dan|atau|,\s+)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/i); if (jamContTail && jamContTail[1].trim()) { if (+jamContTail[2] > 23 || +jamContTail[4] > 23 || (jamContTail[3] !== undefined && +jamContTail[3] > 59) || (jamContTail[5] !== undefined && +jamContTail[5] > 59)) return false; return matches(p, jamContTail[1].trim(), global) }
  const jamTail = String(q).match(/^(.*?)\s+(?:jam|pukul)\s*(\d{1,2})(?:[:.](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/i) || String(q).match(/^(.*?)\s+(\d{1,2}):(\d{1,2})\s*(?:wib|wita|wit)$/i) || String(q).match(/^(.*?)\s+(\d{1,2})\.(\d{1,2})\s+(?:wib|wita|wit)$/i) || String(q).match(/^(.*?)\s+(?:jam|pukul)\s*(\d{1,2}),(\d{1,2})\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/i) || String(q).match(/^(.*?)\s+(\d{1,2}),(\d{1,2})\s+(?:pagi|siang|sore|malam|wib|wita|wit)$/i) || String(q).match(/^(.*?)\s+(\d{1,2})\.(\d)\s+(?:pagi|siang|sore|malam)$/i) || String(q).match(/^(.*?)\s+(\d{1,2})\.(\d{2})$/); if (jamTail && jamTail[1].trim() && !(/\.\d{2}$/.test(String(q).trim()) && +jamTail[3] >= 1 && +jamTail[3] <= 12)) { if (+jamTail[2] > 23 || (jamTail[3] !== undefined && +jamTail[3] > 59)) return false; return matches(p, jamTail[1].trim(), global) }
  if (!qb.bound.has(p.id)) qb.bound.set(p.id, boundEntryMatch(q, pub.filter((e) => e.pid === p.id)))
  if (qb.bound.get(p.id) === false) return false
  const exactRange = qb.exactRange; if (exactRange) return !exactRange.invalid && pub.some((e) => e.pid === p.id && e.start === exactRange.start && e.end === exactRange.end && boundEntryMatch(exactRange.rest, [e]) !== false) && restMatches(p, exactRange.rest)
  const pureDate = qb.pureDate
  if (pureDate) return !!pureDate.iso && pub.some((e) => e.pid === p.id && e.start <= pureDate.iso && e.end >= pureDate.iso)
  const mixed = qb.mixed
  if (mixed) return !!mixed.date.iso && pub.some((e) => e.pid === p.id && e.start <= mixed.date.iso && e.end >= mixed.date.iso) && restMatches(p, mixed.rest)
  const unitKey = qb.unitKey; if (unitKey) return p.unit === unitKey
  const dept = deps.find((d) => d.key === p.unit)
  if (dept && !['HARMONI','PADI'].includes(dept.key)) { if (deptPhraseMatch(q, dept.name)) return true; const rest = deptPhraseRest(q, dept.name); if (rest !== null) return !rest || wordMatch(progHaystackMemo(p), rest) }
  if (qb.bound.get(p.id) === true && /^sesi (0?[12]|pertama|kesatu) (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/i.test(String(q).trim())) return true
  return wordMatch(progHaystackMemo(p), q)
}
const makeTermProgramContext = (q, global = false) => {
  const whole = new Set(progs.filter((p) => matches(p, q, global)).map((p) => p.id))
  if (!q || !/(?:\b(?:dan|atau)\b|,)/i.test(q)) return whole
  const rawParts = q.split(/\s+(?:dan|atau)\s+|,/i)
  const unitParts = [...new Set(rawParts.map((x) => unitIntent(x.trim())).filter(Boolean))]
  if (unitParts.length && rawParts.every((x) => unitIntent(x.trim()))) { progs.forEach((p) => { if (unitParts.includes(p.unit)) whole.add(p.id) }); return whole }
  const masked0 = q.replace(/hubungan dan relasi/gi,'hubungan-relasi').replace(/komunikasi dan informasi/gi,'komunikasi-informasi').replace(/olahraga dan seni/gi,'olahraga-seni')
  const deptParts0 = masked0.split(/\s+(?:dan|atau)\s+|,/i).map((x) => x.trim().replace(/hubungan-relasi/gi,'hubungan dan relasi').replace(/komunikasi-informasi/gi,'komunikasi dan informasi').replace(/olahraga-seni/gi,'olahraga dan seni')).filter(Boolean)
  const deptUnits0 = deptParts0.map((x) => unitIntent(x) || deps.find((d) => deptPhraseMatch(x, d.name))?.key || null)
  if (deptParts0.length > 1 && deptUnits0.every(Boolean) && new Set(deptUnits0).size > 1) { const units0 = [...new Set(deptUnits0)]; progs.forEach((p) => { if (units0.includes(p.unit)) whole.add(p.id) }); return whole }
  if (sessionInvalidIntrinsic(q)) return whole
  if (relativeQuery(q) || parseDateUnion(q) || /\b(gelombang|indoor|opsi|wawancara|muker|musyawarah kerja)\b/i.test(q) || parsePureDate(q) || extractDate(q) || jamQuery(q) || jamInvalidAny(q)) return whole
  const masked = q.replace(/hubungan dan relasi/gi,'hubungan-relasi').replace(/komunikasi dan informasi/gi,'komunikasi-informasi').replace(/olahraga dan seni/gi,'olahraga-seni').replace(/(\d),(\d)/g,'$1.$2')
  const parts = masked.split(/\s+(?:dan|atau)\s+|,/i).map((x) => x.trim().replace(/hubungan-relasi/gi,'hubungan dan relasi').replace(/komunikasi-informasi/gi,'komunikasi dan informasi').replace(/olahraga-seni/gi,'olahraga dan seni')).filter((x) => x && !listIntent(x) && !/^\d+$/.test(x) && !jamQuery(x))
  if (parts.length < 2 || whole.size) return whole
  parts.forEach((part) => progs.forEach((p) => { if (matches(p, part, global)) whole.add(p.id) }))
  return whole
}
let termProgramCache = { key: '', set: new Set() }
const termShowsProgram = (p, q, global = false) => {
  const key = (global ? 'g:' : 'l:') + wita() + ':' + q
  if (termProgramCache.key !== key) termProgramCache = { key, set: makeTermProgramContext(q, global) }
  return termProgramCache.set.has(p.id)
}
const announceLive = (el, text, owner, guard) => { if (!el) return; const seq = (el._liveSeq = (el._liveSeq || 0) + 1); const blocked104 = () => el.id === 'live' && !!document.querySelector('dialog[open]'); const flush106 = () => { if (el._liveSeq !== seq || !el.isConnected || (guard && !guard())) return; if (blocked104()) { setTimeout(flush106, 400); return } el.textContent = ''; requestAnimationFrame(() => { if (el._liveSeq === seq && el.isConnected && !blocked104() && (!guard || guard())) el.textContent = typeof text === 'function' ? text() : text; else if (el._liveSeq === seq && blocked104()) setTimeout(flush106, 400) }) }; flush106() }
const syncCap = (input, fromInput = false) => { if (!input) return; const cap = document.getElementById(input.id + '-cap'); if (!cap) return; const seq = (cap._capSeq = (cap._capSeq || 0) + 1); if (input.value.length >= 160) { const announce104 = fromInput && !cap._capOn; cap._capOn = true; cap.hidden = false; if (announce104) { cap.setAttribute('aria-live', 'polite'); cap.textContent = ''; const setCap106 = () => { if (cap._capSeq !== seq || !cap.isConnected || input.value.length < 160) return; if (input.id === 'find' && document.querySelector('dialog[open]')) { cap._capPending106 = true; setTimeout(setCap106, 400); return } cap._capPending106 = false; cap.textContent = 'Batas 160 karakter tercapai.' }; requestAnimationFrame(setCap106) } else { cap.setAttribute('aria-live', 'off'); cap.textContent = 'Batas 160 karakter tercapai.'; requestAnimationFrame(() => { if (cap._capSeq === seq && cap.isConnected) cap.setAttribute('aria-live', 'polite') }) } } else { cap._capOn = false; cap.hidden = true; cap.textContent = '' } }
let announceNextResults = false
function progResults(announce = false) {
  const shouldAnnounce = announce || announceNextResults; announceNextResults = false
  let orParts = null
  const a0 = progs.filter(
    (p) =>
      matches(p, term) &&
      (!category || p.unit === category) &&
      (!status || progStatus(p) === status) &&
      (!onlySaved || saved.includes(p.id)),
  )
  let a = a0
  const unitParts = term ? [...new Set(term.split(/\s+(?:dan|atau)\s+|,/i).map((x) => unitIntent(x.trim())).filter(Boolean))] : []
  if (unitParts.length >= 1 && term.split(/\s+(?:dan|atau)\s+|,/i).length > 1 && term.split(/\s+(?:dan|atau)\s+|,/i).every((x) => unitIntent(x.trim()))) { a = progs.filter((p) => unitParts.includes(p.unit) && (!category || p.unit === category) && (!status || progStatus(p) === status) && (!onlySaved || saved.includes(p.id))); orParts = unitParts }
  if (term && /(?:\b(?:dan|atau)\b|,)/i.test(term)) { const maskedD = term.replace(/hubungan dan relasi/gi,'hubungan-relasi').replace(/komunikasi dan informasi/gi,'komunikasi-informasi').replace(/olahraga dan seni/gi,'olahraga-seni'); const deptPartsD = maskedD.split(/\s+(?:dan|atau)\s+|,/i).map((x) => x.trim().replace(/hubungan-relasi/gi,'hubungan dan relasi').replace(/komunikasi-informasi/gi,'komunikasi dan informasi').replace(/olahraga-seni/gi,'olahraga dan seni')).filter(Boolean); const deptUnitsD = deptPartsD.map((x) => unitIntent(x) || deps.find((d) => deptPhraseMatch(x, d.name))?.key || null); if (deptPartsD.length > 1 && deptUnitsD.every(Boolean) && new Set(deptUnitsD).size > 1) { const unitsD = [...new Set(deptUnitsD)]; a = progs.filter((p) => unitsD.includes(p.unit) && (!category || p.unit === category) && (!status || progStatus(p) === status) && (!onlySaved || saved.includes(p.id))); orParts = unitsD } }
  if (!a.length && term && /(?:\b(?:dan|atau)\b|,)/i.test(term) && !sessionInvalidIntrinsic(term) && !relativeQuery(term) && !parseDateUnion(term) && !/\b(gelombang|indoor|opsi|wawancara|muker|musyawarah kerja)\b/i.test(term) && !parsePureDate(term) && !extractDate(term) && !jamQuery(term) && !jamInvalidAny(term)) {
    const masked = term.replace(/hubungan dan relasi/gi,'hubungan-relasi').replace(/komunikasi dan informasi/gi,'komunikasi-informasi').replace(/olahraga dan seni/gi,'olahraga-seni').replace(/(\d),(\d)/g,'$1.$2')
    const parts = masked.split(/\s+(?:dan|atau)\s+|,/i).map((x) => x.trim().replace(/hubungan-relasi/gi,'hubungan dan relasi').replace(/komunikasi-informasi/gi,'komunikasi dan informasi').replace(/olahraga-seni/gi,'olahraga dan seni')).filter((x) => x && !listIntent(x) && !/^\d+$/.test(x) && !jamQuery(x))
    if (parts.length > 1) { const orRows = progs.filter((p) => parts.some((part) => matches(p, part)) && (!category || p.unit === category) && (!status || progStatus(p) === status) && (!onlySaved || saved.includes(p.id))); if (orRows.length) { a = orRows; orParts = parts } }
  }
  const live = $('#live')
  if (live && shouldAnnounce) { clearTimeout(progResults._t); const snap=[term,category,status,onlySaved,(orParts||[]).join('|')]; const check106 = () => { if(page!=='program'||snap[0]!==term||snap[1]!==category||snap[2]!==status||snap[3]!==onlySaved||snap[4]!==(orParts||[]).join('|'))return; if(document.querySelector('dialog[open]')){progResults._t=setTimeout(check106,400);return} announceLive(live, () => 'Pratinjau rencana: ' + document.querySelectorAll('#results .progrow').length + ' dari ' + progs.length + ' program dan tanggung jawab' + (orParts ? (orParts.every((x) => ['HR','PSDM','ORSE','SOSMA','KOMINFO','HARMONI','PADI'].includes(x)) ? ', menampilkan gabungan program penanggung jawab ' + orParts.join(', ') : ', tidak ada yang cocok dengan semua kata, menampilkan gabungan yang cocok dengan salah satu: ' + orParts.join(', ')) : '') + (term ? ', pencarian ' + term : '') + (category ? ', penanggung jawab ' + unitLabelOpt(category) : '') + (status ? ', status ' + status : '') + (onlySaved ? ', hanya tersimpan' : ''), progResults, () => page === 'program' && snap[0] === term && snap[1] === category && snap[2] === status && snap[3] === onlySaved) }; progResults._t = setTimeout(check106, 400) }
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
    ' program dan tanggung jawab.</p>' + (orParts ? '<p class="small">' + (orParts.every((x) => ['HR','PSDM','ORSE','SOSMA','KOMINFO','HARMONI','PADI'].includes(x)) ? 'Menampilkan gabungan program penanggung jawab: ' : 'Tidak ada yang cocok dengan semua kata; menampilkan yang cocok dengan salah satu: ') + esc(orParts.join(', ')) + '.</p>' : '') +
    (term||category||status||onlySaved ? btn('clear', 'Atur ulang', 'rotate-ccw', 'txt') : '') +
    '</div>' +
    (groups
      .map(
        ([unit, rows]) =>
          '<section class="proggroup"><div class="bar proghead"><h3>' +
          unitLabelHtml(unit) +
          '</h3><span class="small">' +
          ((term||category||status||onlySaved) ? rows.length + ' dari ' + progs.filter((p) => p.unit === unit).length : rows.length) +
          ' program</span></div><div class="progindex">' +
          rows.map(progRow).join('') +
          '</div></section>',
      )
      .join('') ||
      (term && relativeQuery(term) ? empty('Frasa waktu relatif belum didukung', 'Pratinjau ini tidak menafsirkan frasa waktu relatif seperti hari ini, besok, atau minggu depan. Gunakan tanggal atau bulan yang jelas, misalnya 21 Agustus 2027. Data diperiksa 30 Desember 2026.') : term && (jamQuery(term)==='invalid' || jamInvalidAny(term)) ? empty('Jam itu tidak ada atau belum lengkap', 'Jam yang valid 00.00 sampai 23.59. Jam kegiatan sendiri belum ditentukan di pratinjau ini.') : term && jamQuery(term)==='valid' ? empty('Jam belum ditentukan di pratinjau ini', 'Tambahkan nama kegiatan, misalnya OPREC atau MUKER, untuk melihat tanggal rencananya.') : term && extractDate(term)?.date?.dayMismatch ? empty('Hari dan tanggal tidak cocok', extractDate(term).date.dayLabel + ' jatuh pada ' + extractDate(term).date.expectedDay + ', bukan ' + extractDate(term).date.givenDay + '.') : term && parseExactRange(term)?.invalid ? empty('Rentang tanggal itu tidak ada', 'Periksa urutan dan tanggalnya. Rentang harus mulai sebelum atau pada tanggal selesai dan kedua tanggalnya ada pada kalender 2027.') : term && (parseDateUnion(term)?.invalid || parsePureDate(term)?.invalid || extractDate(term)?.date?.invalid) ? empty('Tanggal itu tidak ada pada kalender 2027', 'Periksa hari dan bulannya. Tanggal itu tidak dapat cocok dengan filter apa pun.') : onlySaved && !saved.length ? empty('Belum ada program tersimpan', 'Simpan program dari halaman detailnya, lalu daftar itu tampil di sini.') : term && (parsePureDate(term)?.iso || extractDate(term)?.date?.iso) ? (()=>{const iso=parsePureDate(term)?.iso||extractDate(term)?.date?.iso; const has=pub.some(e=>e.start<=iso&&e.end>=iso); const covering=pub.filter(e=>e.start<=iso&&e.end>=iso); return has?empty('Tidak ada program yang cocok pada tanggal itu',covering.length&&covering.every(e=>e.option)?'Tanggal itu dicakup opsi MUKER, satu dari tiga opsi untuk satu kegiatan dan belum ditetapkan, tetapi kata tambahan atau filter yang aktif tidak cocok.':'Tanggal itu dicakup entri agenda rencana, tetapi kata tambahan atau filter yang aktif tidak cocok.'):empty('Tidak ada program pada tanggal itu','Tanggalnya ada, tetapi tidak ada entri agenda rencana yang mencakupnya.');})() : empty('Tidak ada program yang cocok', 'Gunakan kata lain atau atur ulang filter.')))
  )
}
function directory() {
  if (status && !progs.some((p) => progStatus(p) === status)) status = ''
  if (category && !units.includes(category)) category = ''
  return (
    title(
      'Pratinjau · Direktori 2027',
      'Rencana program dan tanggung jawab',
      progs.length + ' program dan tanggung jawab, dikelompokkan menurut penanggung jawabnya. Sebanyak ' + progs.filter((p) => !isException(p)).length + (wita() > '2027-12-31' ? ' belum dijadwalkan pada periode 2027; periode itu sudah lewat dan halaman ini belum memuat konfirmasi pelaksanaan. Data diperiksa 30 Desember 2026.' : ' belum dijadwalkan, artinya tanggalnya belum dikunci, pelaksanaannya belum dipastikan. Data diperiksa 30 Desember 2026 dan dapat berubah mengikuti keputusan forum.'),
    ) +
    '<div class="filters program-filters"><div class="field grow"><label for="find">Cari program</label>' +
    search('find', 'Contoh: lomba, tari', 'Cari program') +
    '</div><label class="field"><span>Penanggung jawab</span><select id="unit">' +
    opt([['', 'Semua'], ...units.map(u=>[u, unitLabelSelect(u)])], category) +
    '</select></label><label class="field"><span>Status jadwal</span><select id="status">' +
    opt([['', 'Semua status'], ...STATUS_ORDER.filter(s=>progs.some(p=>progStatus(p)===s)).map(s=>[s,statusLabelSelect(s)])], status) +
    '</select></label>' +
    btn('saved', (storageOk ? 'Tersimpan di browser ini' : 'Tersimpan sementara') + ' (' + saved.length + ')', 'bookmark', 'chip ' + (onlySaved ? 'active' : '')) +
    '</div>' + statusBar() + '<h2 class="sr-only">Daftar program</h2><div id="results">' +
    progResults() +
    '</div>'
  )
}
const leaders = [
  ['Ketua Umum', 'Rencana tugas: memimpin kabinet serta mengoordinasikan pengurus inti dan departemen.'],
  [
    'Wakil Ketua',
    'Rencana tugas: mengelola Internal Connections and Resource Control (ICRC) untuk memantau koneksi dan kinerja pengurus, serta menyusun Kalender HIMAKOM. Pendataan ICRC tidak ditampilkan atau dikumpulkan melalui pratinjau ini; mekanismenya belum ditentukan.',
  ],
  [
    'Sekretaris Umum',
    'Rencana tugas: mengelola surat, arsip, sekretariat dan basis data anggota serta mendampingi sekretaris kegiatan. Data anggota tidak ditampilkan atau dikumpulkan melalui pratinjau ini.',
  ],
  [
    'Bendahara Umum',
    'Rencana pengelolaan iuran dan pencatatan keuangan serta pendampingan bendahara kegiatan. Mekanisme dan laporan belum ditetapkan. Iuran tidak dikumpulkan melalui pratinjau ini.',
  ],
]
const periodNote = () => wita() > '2027-12-31' ? note('Periode rencana 2027 sudah lewat menurut tanggal acuan WITA dan halaman ini belum memuat konfirmasi pelaksanaan atau status resmi sesudahnya.') : ''
function organisation() {
  return (
    title(
      'Pratinjau · Kabinet 2027',
      'Rencana struktur Loka Eksplora',
      'Data diperiksa 30 Desember 2026 dan dapat berubah mengikuti keputusan forum. Rencana empat pengurus inti dan tujuh departemen. Rencana: Wakil Ketua mengelola Internal Connections and Resource Control (ICRC), yaitu pemantauan koneksi dan kinerja pengurus, serta Kalender HIMAKOM. Nama dan foto pengurus belum ditampilkan. Pendataan ICRC dan data anggota tidak ditampilkan atau dikumpulkan melalui pratinjau ini; mekanismenya belum ditentukan.',
    ) +
    periodNote() + '<div class="stack">' +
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
          btn('unitlink:' + (i ? n : 'Pengurus Inti'), 'Lihat ' + progs.filter((p) => p.unit === (i ? n : 'Pengurus Inti')).length + (i ? ' tanggung jawab ' + n : ' program kolektif Pengurus Inti'), 'list', 'txt') +
          '</span></article>',
      )
      .join('') +
    '</div></section><section class="block"><h2>Tujuh departemen</h2><div class="grid deptgrid">' +
    deps
      .map(
        (d, i) =>
          '<article class="card">' +
           '<h3><button type="button" class="cardlink" aria-label="' + esc(d.key + ', ' + deptName(d)) + '" data-act="dep:' +
          i +
          '">' +
          esc(d.key) +
          '</button></h3><p>' +
          (['HARMONI','PADI'].includes(d.key) ? '<span class="pending">' + esc(deptName(d)) + '</span>' : esc(deptName(d))) +
          '</p><span class="bottom">' +
          (() => { const mine = progs.filter((prog) => prog.unit === d.key); const labels = {'Terjadwal (rencana)':'terjadwal rencana','Dalam rentang tanggal rencana, belum ada konfirmasi pelaksanaan':'dalam rentang rencana, belum ada konfirmasi pelaksanaan','Tanggal rencana lewat, belum ada konfirmasi pelaksanaan':'tanggal rencana lewat, belum ada konfirmasi pelaksanaan','Ditunda':'ditunda','Opsi tanggal, belum ditetapkan':'opsi tanggal, belum ditetapkan','Direncanakan sepanjang 2027':'direncanakan sepanjang 2027','Belum dijadwalkan':(wita() > '2027-12-31' ? 'belum dijadwalkan pada periode 2027' : 'belum dijadwalkan'),'Periode 2027 lewat':'periode 2027 lewat'}; const counts = {}; mine.forEach((prog) => { const st = progStatus(prog); counts[st] = (counts[st] || 0) + 1 }); const parts = Object.keys(labels).filter((st) => counts[st]).map((st) => counts[st] + ' ' + labels[st]); Object.keys(counts).filter((st) => !(st in labels)).forEach((st) => parts.push(counts[st] + ' ' + st.toLowerCase())); return mine.length + ' program rencana: ' + parts.join(', ') })() +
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
    title('Pratinjau · Kabar dan dokumen 2027', t, 'Data diperiksa 30 Desember 2026 dan dapat berubah mengikuti keputusan forum.') +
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
    '</div>' + periodNote() +
    (t === 'Kabar'
      ? '<h2 class="sr-only">Daftar kabar</h2><div class="grid">' +
        (posts()
          .map(
            (post, i) =>
              '<article class="card">' +
              badge('Kabar · Pratinjau') +
              '<h3><button type="button" class="cardlink" data-act="news:' +
              i +
              '">' +
              esc(post.name) +
              '</button></h3><p>' +
              esc(post.desc.slice(0, 125)) + (post.desc.length > 125 ? '…' : '') +
              '</p><p class="small">Status peninjauan belum dinyatakan</p></article>',
          )
          .join('') ||
          empty(
            'Tidak ada kabar yang ditampilkan di pratinjau ini',
            'Halaman ini tidak menyatakan kabar akan diterbitkan. Rencana kegiatan ada di halaman Agenda.',
          )) +
        '</div><div class="space">' +
        link('agenda', 'Lihat rencana kegiatan', 'calendar-days', 'btn alt') +
        '</div>'
      : t === 'Galeri'
        ? '<div class="grid galgrid"><article class="card"><img class="gal" src="assets/latar-640.svg" width="640" height="656" alt="Monogram L dengan bintang empat arah, aset identitas pratinjau, bukan dokumentasi kegiatan" loading="lazy" decoding="async"><h2 class="galh"><button type="button" class="cardlink" data-act="gallery:0" aria-label="Identitas Loka Eksplora, lihat aset, dua versi logo, bukan dokumentasi kegiatan">Identitas Loka Eksplora</button></h2><span class="small">Aset identitas yang tampil di pratinjau ini, bukan dokumentasi kegiatan · Dua versi logo</span><span class="bottom"><span class="small">Lihat aset</span>' + icon('chevron-right') + '</span></article>' +
          empty(
            'Dokumentasi kegiatan belum tersedia',
            'Dokumentasi kegiatan 2027 belum tersedia di halaman ini. Yang tampil baru aset identitas yang tampil di pratinjau ini.',
          ) +
          '</div>'
        : t === 'Transparansi'
          ? note(
              'Tidak ada laporan keuangan yang ditampilkan di halaman ini. Bentuk, jadwal, dan rencana penerbitannya belum dinyatakan.',
            )
          : '<div class="stack">' +
            note(
              'Belum ada arsip publik periode 2027 yang ditampilkan di pratinjau ini. Kriteria dokumen arsip publik belum ditetapkan, dan pratinjau ini tidak menyatakan dokumen akan ditampilkan.',
            ) +
            fold(
              'Periode 2027',
              'Loka Eksplora, pratinjau kepengurusan 2027. Dokumen arsip publik periode ini belum tersedia di halaman ini.',
            ) +
            fold(
              'Periode sebelumnya',
              'Ringkasan referensi periode sebelumnya belum tersedia di halaman ini. Dokumen lengkapnya tidak ditautkan di pratinjau ini.',
            ) +
            '</div>')
  )
}
function help() {
  return (
    title('Pratinjau · Pertanyaan dan simulasi', 'Bantuan dan simulasi', 'Data diperiksa 30 Desember 2026 dan dapat berubah mengikuti keputusan forum.') + periodNote() +
    '<div class="split"><div>' +
    faq().map(([q, a]) => fold(q, esc(a))).join('') +
    '</div><aside class="card help-aside" aria-label="Simulasi aspirasi dan OPREC"><h2>Simulasi aspirasi</h2><p>Pratinjau. Formulir ini tidak mengirim data ke pengurus dan tidak menyimpan isian secara permanen, isian hanya tampil pada tahap tinjau di dialog dan hilang setelah simulasi diselesaikan atau dialog ditutup. Gunakan data contoh. Kanal aspirasi resmi tidak diumumkan di pratinjau ini.</p>' +
    link('aspirasi', 'Coba formulir simulasi', 'messages-square', 'btn alt') +
    '<h2>Simulasi OPREC</h2><p>Kanal resmi OPREC (rekrutmen terbuka) tidak diumumkan di pratinjau ini. Formulir latihan ini tidak mengirim data dan bukan bukti pendaftaran.</p>' +
    btn('try:oprec', 'Simulasi OPREC', 'clipboard-list', 'btn alt') +
    '</aside></div>'
  )
}
function invalidLink() {
  modal(
    'Pratinjau: Tautan tidak tersedia',
    '<div class="stack">' +
      note(
        'Tautan yang dibuka tidak tersedia di pratinjau Loka Eksplora 2027, belum situs resmi, atau sudah tidak berlaku. Alamat di bilah peramban sudah diarahkan ke halaman terdekat yang tersedia.',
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
  const parts = raw.split('/').map((seg) => { try { return decodeURIComponent(seg) } catch { return seg } })
  const key = (parts[0] || '').toLowerCase()
  const id = parts[1]
  const numericId = /^\d+$/.test(id || '') ? Number(id) : NaN
  const plainPages = ['main', 'beranda', 'agenda', 'program', 'organisasi', 'bantuan', 'kabar', 'galeri', 'arsip', 'transparansi']
  let invalid = parts.length > 2
  let canonical = key
  let action = ''
  if (!invalid && plainPages.includes(key) && !id) {
    page = key === 'main' ? 'beranda' : ['galeri', 'arsip', 'transparansi'].includes(key) ? 'kabar' : key
    sub = ['galeri', 'arsip', 'transparansi'].includes(key) ? key : page
    if (key === 'main') canonical = 'beranda'
  } else if (!invalid && key === 'program' && progs.some((prog) => prog.id === numericId)) {
    const target = progs.find((prog) => prog.id === numericId)
    if (!draw._pop && !draw._popModal) { if (!termShowsProgram(target, term)) term = ''; if (category && target.unit !== category) category = ''; if (status && progStatus(target) !== status) status = ''; if (onlySaved && !saved.includes(target.id)) onlySaved = false }
    page = 'program'
    sub = key
    canonical = 'program/' + numericId
    action = 'program'
  } else if (!invalid && key === 'agenda' && pub.some((e) => e.id === numericId)) {
    page = 'agenda'
    sub = key
    canonical = 'agenda/' + numericId
    action = 'agenda'
    if (!draw._pop && !draw._popModal) { const ev = pub.find((e) => e.id === numericId); const evMonth = +ev.start.slice(5, 7); if (month && !(ev.start.slice(0, 7) <= '2027-' + pad(month) && ev.end.slice(0, 7) >= '2027-' + pad(month))) { month = calMonth = evMonth; day = '' } if (day && !(ev.start <= day && ev.end >= day)) day = ''; if (!certaintyMatch(ev)) filter = 'all' }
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
    month = 1; calMonth = 1; day = ''; filter = 'all'
  } else if (!invalid && key === 'aspirasi' && !id) {
    page = 'bantuan'
    sub = 'bantuan'
    canonical = 'bantuan'
    action = 'aspirasi'
  } else if (!invalid && key === 'proker-pmb' && !id) {
    const target = progs.find((prog) => prog.id === 30)
    if (!termShowsProgram(target, term)) term = ''
    if (category && target.unit !== category) category = ''
    if (status && progStatus(target) !== status) status = ''
    if (onlySaved && !saved.includes(target.id)) onlySaved = false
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
    page = plainPages.includes(key) ? (key==='main'?'beranda':['galeri','arsip','transparansi'].includes(key)?'kabar':key) : key==='oprec'?'agenda':key==='aspirasi'?'bantuan':key==='proker-pmb'?'program':aliases[key]||'beranda'
    sub = ['galeri','arsip','transparansi'].includes(key)?key:page
    canonical = page==='kabar'&&['galeri','arsip','transparansi'].includes(key)?key:page
  }
  if (location.hash !== '#' + canonical)
    history.replaceState(null, '', '#' + canonical)
  document.body.classList.toggle('home', page === 'beranda')
  header()
  let content =
    page === 'beranda'
      ? home()
      : page === 'agenda'
        ? title(
            'Pratinjau · Kalender 2027',
            'Agenda rencana Loka Eksplora',
            pub.filter((e) => !e.option && e.status !== 'Ditunda').length + ' entri bertanggal terjadwal rencana untuk OPREC (rekrutmen terbuka), Training Organization, dan Latihan Kepemimpinan Manajemen Mahasiswa (LKMM) Pra Dasar, ditambah ' + pub.filter((e) => e.option && e.status !== 'Ditunda').length + ' opsi tanggal Musyawarah Kerja (MUKER) untuk satu kegiatan' + (pub.some((e) => e.status === 'Ditunda') ? ' dan ' + pub.filter((e) => e.status === 'Ditunda').length + ' entri ditunda' : '') + '. Tanggal acuan Waktu Indonesia Tengah (WITA), ' + trioText(pub).replace(/^Jam/, 'jam') + ' di pratinjau ini. Data diperiksa 30 Desember 2026 dan dapat berubah mengikuti keputusan forum.' + (pub.some((e) => e.end < wita()) ? ' Termasuk tanggal rencana yang sudah lewat, belum ada konfirmasi pelaksanaan.' : ''),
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
  $('#main').innerHTML = page === 'beranda' ? content : '<div class="wrap section">' + content + '</div>'; document.querySelectorAll('#main summary').forEach((sm, i) => { sm.dataset.sumidx = i }); const h1104 = document.querySelector('#main h1'); if (h1104) $('#main').setAttribute('aria-label', h1104.textContent.trim()); if (draw._pop && Object.hasOwn(detailsByHash, '#' + canonical)) { const openIdx = detailsByHash['#' + canonical]; document.querySelectorAll('#main details').forEach((d, i) => { d.open = openIdx.includes(i) }) }
  document.title =
    ({ beranda: 'Pratinjau Loka Eksplora 2027', agenda: 'Pratinjau Agenda rencana Loka Eksplora 2027', program: 'Pratinjau Program Loka Eksplora 2027', organisasi: 'Pratinjau Organisasi Loka Eksplora 2027', kabar: 'Pratinjau ' + ({galeri:'Galeri',arsip:'Arsip',transparansi:'Transparansi'}[sub] || 'Kabar') + ' Loka Eksplora 2027', bantuan: 'Pratinjau Bantuan dan simulasi Loka Eksplora 2027' }[page] || 'Pratinjau Loka Eksplora 2027') +
    ' | HIMAKOM FMIPA ULM'
  if ($('#find')) { $('#find').value = term; syncCap($('#find')) }
  const savedButton = $('[data-act=saved]')
  if (savedButton) savedButton.setAttribute('aria-pressed', String(onlySaved))
  const popY=popRestore; const wasPop=!!draw._pop; if(popRestore!==null){window.scrollTo(0,popRestore);popRestore=null}else if(!restoreAfterModal)window.scrollTo(0, 0)
  if (invalid || action) $('#main').focus({ preventScroll: true })
  if (invalid) invalidLink()
  else if (action === 'program') program(key === 'proker-pmb' ? 30 : numericId)
  else if (action === 'agenda') detail(numericId)
  else if (action === 'kabar') article(posts().findIndex((r) => r.id === numericId))
  else if (action === 'oprec') simulate('oprec')
  else if (action === 'aspirasi') simulate('aspirasi')
  else if (draw._pop) { const pick105 = (v) => { if (!v) return null; const parts105 = String(v).split('|'); const els105 = document.querySelectorAll(parts105[0]); const idx106 = parts105.length > 1 ? +parts105[1] : 0; const el106 = Number.isInteger(idx106) && idx106 >= 0 ? els105[idx106] : null; return el106 && el106.offsetParent !== null ? el106 : null }; const modalEl = restoreAfterModal && restoreFocusSel && !dialog.open ? pick105(restoreFocusSel) : null; const savedEl = modalEl && modalEl.offsetParent !== null ? modalEl : popFocusSel ? pick105(popFocusSel) : null; if (savedEl && savedEl.offsetParent !== null) savedEl.focus({ preventScroll: true }); else if (popY > 0) { const near = [...document.querySelectorAll('#main a[href],#main button:not([disabled]),#main input,#main select,#main textarea,#main summary')].find((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight }); (near || $('#main'))?.focus({ preventScroll: true }) } else $('#main').focus({ preventScroll: true }); popFocusSel = '' }
  else if (!firstDraw && !restoreAfterModal && (!document.activeElement || document.activeElement===document.body)) $('#main').focus({ preventScroll: true }); draw._pop=false; draw._popModal=false
  if(restoreAfterModal&&restoreFocusSel){if(!wasPop){const el=document.querySelector(restoreFocusSel);(el&&el.offsetParent!==null?el:document.querySelector('#main'))?.focus({preventScroll:true})}restoreFocusSel=''}
  if (pendingFaq >= 0 && page === 'bantuan') { const det = document.querySelectorAll('#main details')[pendingFaq]; pendingFaq = -1; if (det) { det.open = true; det.querySelector('summary')?.focus({ preventScroll: true }); det.scrollIntoView({ block: 'start' }) } }
  restoreAfterModal=false
  firstDraw = false
  if (typeof pendingDayRedraw !== 'undefined') { today = wita(); pendingDayRedraw = false }
}
let lastClickedAct = ''
function refreshCal(reason) {
  const snapCal108 = [page, month, day, filter, calMonth, today]; const guard = () => page === snapCal108[0] && month === snapCal108[1] && day === snapCal108[2] && filter === snapCal108[3] && calMonth === snapCal108[4] && today === snapCal108[5]
  let key = document.activeElement?.dataset.act || (!document.activeElement || document.activeElement === document.body ? lastClickedAct : ''); lastClickedAct = ''
  $('#schedule').innerHTML = agenda(page === 'beranda')
  const live = $('#live')
  if (live) {
    if (page === 'beranda') {
      const shown = document.querySelectorAll('#schedule .event').length
      announceLive(live, 'Agenda rencana terdekat, ' + shown + ' entri', refreshCal, guard)
    } else {
      const count = monthEvents().length; const filterCtx = filter !== 'all' ? ', filter ' + ({terjadwal:'Terjadwal (rencana)',pilihan:'Opsi',ditunda:'Ditunda'}[filter] || filter) : ''
      if (reason === 'calendar' || (key && key.startsWith('month:'))) announceLive(live, 'Kalender menampilkan ' + months[calMonth - 1] + ' 2027' + (month && month !== calMonth ? ', daftar tetap mengikuti filter ' + months[month - 1] + ' 2027' : day ? ', daftar tetap mengikuti hari terpilih' : ', daftar agenda rencana bertanggal 2027') + ', ' + count + ' entri bertanggal' + filterCtx, refreshCal, guard)
      else announceLive(live,
        (day
          ? 'Agenda rencana ' + Number(day.slice(8)) + ' ' + months[+day.slice(5, 7) - 1] + ' 2027'
          : month ? 'Agenda rencana ' + months[month - 1] + ' 2027' : 'Agenda rencana bertanggal 2027') +
        ', ' + count + ' entri bertanggal' + filterCtx, refreshCal, guard)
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
    'Pratinjau: ' + e.name,
    '<div class="stack"><div class="actions">' +
      badge(certaintyLabel(e), e.status === 'Ditunda' ? 'postponed' : e.option ? 'warm' : 'green') +
      '</div><p class="small">Pratinjau rencana 2027, belum pengumuman resmi. Data diperiksa 30 Desember 2026.</p><p>' +
      esc(e.desc) +
      '</p><div>' +
      line('Tanggal', range(e)) +
      line('Unit penanggung jawab', unitLabelOpt(e.unit)) + (e.cat && e.cat!=='Lainnya' ? line('Kategori', e.cat) : '') +
      (place(e) === 'Belum ditentukan' && !knownText(e.lead) ? line('Jam, lokasi, petugas', '') : line('Jam (Waktu Indonesia Tengah)', '') + line('Lokasi', place(e)) + line('Penanggung jawab kegiatan', knownText(e.lead))) +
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
          : (pub.some((x) => x.status === 'Ditunda') ? '<p>Berdasarkan tanggal, tidak ada agenda lain di luar entri Ditunda yang tumpang tindih dengan kegiatan ini. Jam belum ditentukan, jadi hasil ini perlu diperiksa lagi setelah jam diumumkan.</p>' : '<p>Berdasarkan tanggal, tidak ada agenda lain di halaman ini yang tumpang tindih dengan kegiatan ini. Jam belum ditentukan, jadi hasil ini perlu diperiksa lagi setelah jam diumumkan.</p>')) +
      '</div>' +
      '<div class="actions">' +
      (!e.option && e.status !== 'Ditunda' && e.end >= wita()
        ? btn('ics:' + id, 'Unduh kalender rencana (.ics)', 'calendar-plus')
        : '') +
      btn('copy:agenda/' + id, 'Salin tautan', 'copy', 'btn alt') +
      '</div>' +
      btn('prog:' + e.pid, 'Lihat rangkaian program', 'list', 'txt') +
      (e.pid === 1
        ? '<p class="small">OPREC adalah rekrutmen terbuka. Rentang tanggal ini rencana, bukan masa pendaftaran terus-menerus dan belum tentu dibuka. Pendaftaran resmi dan kanal pendaftarannya tidak diumumkan di pratinjau ini; formulir di situs ini hanya simulasi dan tidak mendaftarkan siapa pun.</p>' +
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
    'Pratinjau: ' + p.name,
    '<div class="stack"><div class="actions">' +
      '<span class="unitlabel">' + esc(p.unit) + '</span>' +
      (['HARMONI', 'PADI'].includes(p.unit)
        ? '<span class="small">Kepanjangan nama menunggu pengesahan</span>'
        : '') +
      badge(progStatus(p), statusClass(progStatus(p))) + partialPostponed(p) + partialPassed(p) +
      '</div><p class="small">Pratinjau rencana program 2027, belum pengumuman resmi. Data diperiksa 30 Desember 2026. Jadwal dan pelaksanaan belum dipastikan dan dapat berubah mengikuti keputusan forum.' + '</p><p>' +
      esc(descText(p)) +
      '</p>' + ([3,17,20,27].includes(id) ? '<p class="small">Tidak dikumpulkan melalui pratinjau ini; mekanisme belum ditentukan.</p>' : id===7 ? '<p class="small">Data anggota tidak ditampilkan dan tidak dikumpulkan melalui pratinjau ini.</p>' : [9,18,19,21,22].includes(id) ? '<p class="small">Tidak ada transaksi melalui pratinjau ini.</p>' : id===37 ? '<p class="small">Tidak ada donasi melalui pratinjau ini.</p>' : '') + (id===4 ? '<p class="small">Direncanakan sepanjang 2027, bukan bukti layanan aktif sepanjang tahun. Jadwal dan pelaksanaannya belum dipastikan.</p>' : '') +
      (es.length
        ? '<div><h3>Rangkaian kegiatan</h3>' + eventList(es) + '</div>'
        : line('Jadwal', p.when === '—' ? progStatus(p) : p.id === 1 ? 'Rangkaian ' + p.when + ', bukan masa pendaftaran terus-menerus' : p.when)) +
      (p.field && p.field !== 'Umum' ? line('Bidang', p.field) : '') +
      (id === 1
        ? '<p class="small">Kanal resmi OPREC tidak diumumkan di pratinjau ini. Formulir di situs ini hanya simulasi.</p>' +
          btn('try:oprec', 'Simulasi pendaftaran', 'clipboard-list', 'btn alt')
        : '') +
      '<div class="actions">' +
      btn(
        'save:' + id,
        saved.includes(id) ? (storageOk ? 'Hapus dari tersimpan di browser ini' : 'Hapus dari tersimpan sementara') : (storageOk ? 'Simpan program di browser ini' : 'Simpan sementara selama halaman terbuka'),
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
    op ? 'Pratinjau: Simulasi OPREC, bukan pendaftaran resmi' : 'Pratinjau: Simulasi aspirasi, bukan kanal resmi',
    '<form id="simulate" data-type="' +
      esc(type) +
      '" novalidate autocomplete="off">' +
      note(
        op
          ? 'Pratinjau OPREC (rekrutmen terbuka). Kanal pendaftaran resmi tidak diumumkan di pratinjau ini. Formulir ini tidak mengirim data ke pengurus. Gunakan data contoh. Isian tidak disimpan permanen dan tidak tampil lagi sesudah dialog ditutup; tetap gunakan data contoh.'
          : 'Pratinjau. Kanal aspirasi resmi tidak diumumkan di pratinjau ini. Formulir ini tidak mengirim data ke pengurus. Gunakan data contoh. Isian tidak disimpan permanen dan tidak tampil lagi sesudah dialog ditutup; tetap gunakan data contoh.',
      ) +
      '<p id="formError" class="formerror" role="alert" hidden></p>' +
      '<p class="small">Format ini contoh latihan, bukan format resmi. Daftar pilihan ini contoh, bukan daftar tujuan resmi. Syarat, berkas, aturan nama, dan tindak lanjut belum ditetapkan.</p><label>Nama contoh ' +
      (op ? '(wajib)' : '(opsional)') +
      '<input name="nick" maxlength="40" ' +
      (op ? 'required aria-required="true"' : '') +
      ' autocomplete="off"></label><label>' +
      (op ? 'Contoh minat departemen (wajib)' : 'Contoh tujuan (wajib)') +
      '<select name="unit" required aria-required="true">' +
      opt([['', op ? 'Pilih contoh minat' : 'Pilih tujuan contoh'], ...(op ? deps.map((d) => d.key) : units).map(u=>[u, unitLabelOpt(u)])]) +
      '</select></label><label>' +
      (op ? 'Contoh alasan bergabung (wajib)' : 'Contoh pesan (wajib)') +
      '<textarea name="msg" minlength="10" maxlength="2000" required aria-required="true" autocomplete="off" aria-label="' + (op ? 'Contoh alasan bergabung (wajib)' : 'Contoh pesan (wajib)') + '" aria-describedby="msgHint"></textarea><small id="msgHint">Minimal 10 karakter isi, maksimal 500. Spasi awal dan akhir tidak dihitung.</small><small id="counter" aria-hidden="true">0 / 500</small></label><button class="btn">Tinjau isian</button></form>',
  )
}
function lookup(s, announceInitial = true) {
  const q = s.trim()
  const announce = (n, shown) => { const live = $('#searchlive'); if (!live) return; clearTimeout(lookup._t); lookup._t = setTimeout(() => announceLive(live, n + ' hasil pencarian di pratinjau' + (shown !== undefined && shown < n ? ', menampilkan ' + shown + ' tombol hasil, maksimal 8 per kelompok. Persempit kata kunci untuk melihat sisanya' : ''), lookup), 400) }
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
    clearTimeout(lookup._t); if (announceInitial) announceLive($('#searchlive'), 'Saran pencarian awal', lookup)
    $('#hits').innerHTML = [
      ['prog:1', 'OPREC Kabinet Loka Eksplora', 'Pratinjau rencana · Rekrutmen terbuka · ' + progStatus(progs[0]) + ' · Simulasi, kanal resmi tidak diumumkan di pratinjau ini'],
      ['prog:2', 'Musyawarah Kerja (MUKER)', 'Pratinjau rencana · Tiga opsi tanggal untuk satu kegiatan · ' + progStatus(progs[1])],
      ['prog:23', 'LKMM Pra Dasar', 'Pratinjau rencana · Latihan Kepemimpinan Manajemen Mahasiswa · Empat sesi 21, 28 Agu dan 11, 25–26 Sep 2027 · ' + trioText(pub.filter((e) => e.pid === 23)).toLowerCase() + ' · ' + progStatus(progs[22])],
      ['try:aspirasi', 'Aspirasi', 'Pratinjau rencana · Simulasi, kanal resmi tidak diumumkan di pratinjau ini'],
    ]
      .map(item)
      .join('')
    return
  }
  const dateUnion = parseDateUnion(q); const rangeQ = dateUnion ? null : parseExactRange(q); const pureDate = dateUnion || rangeQ ? null : parsePureDate(q); const mixed = dateUnion || rangeQ || pureDate ? null : extractDate(q); const effDate = pureDate || mixed?.date; const dateMatch = !!dateUnion || !!rangeQ || !!effDate; const dateValid = dateUnion ? !dateUnion.invalid : rangeQ ? !rangeQ.invalid : !!effDate?.iso; const agendaHay = (e) => [e.name, e.desc, e.unit, ['HARMONI','PADI'].includes(e.unit) ? '' : (deps.find((d) => d.key === e.unit)?.name || ''), e.cat && e.cat !== 'Lainnya' ? e.cat : '', range(e), certaintyLabel(e), progs.find((x) => x.id === e.pid)?.name || '', e.unit === 'PSDM' ? 'sdm sumber daya manusia' : '', e.pid === 1 ? (/gelombang/i.test(e.name) ? 'pendaftaran daftar mendaftar gabung bergabung join rekrutmen registrasi register formulir' : 'rekrutmen') : '', /\bwawancara\b/i.test(e.name) && !/susulan/i.test(e.name) ? 'pertama kesatu sesi pertama' : /\b(audiensi|outdoor|pengumuman)\b/i.test(e.name) && !/susulan/i.test(e.name) ? 'pertama kesatu' : ''].join(' '); const dateHits = sessionInvalidIntrinsic(q) ? [] : dateUnion ? (dateValid ? pub.filter((e) => dateUnion.atoms.some((atom) => atomEntryMatch(atom, e, restMatches(progs.find((x) => x.id === e.pid), atom.rest) || wordMatch(agendaHay(e), atom.rest)))) : []) : rangeQ ? (dateValid ? pub.filter((e) => e.start === rangeQ.start && e.end === rangeQ.end && boundEntryMatch(rangeQ.rest, [e]) !== false && (!rangeQ.rest || boundEntryMatch(rangeQ.rest, [e]) === true || restMatches(progs.find((x) => x.id === e.pid), rangeQ.rest) || wordMatch([e.name, e.unit, progs.find((x) => x.id === e.pid)?.name || ''].join(' '), rangeQ.rest))) : []) : pureDate ? (dateValid ? pub.filter((e) => e.start <= pureDate.iso && e.end >= pureDate.iso) : []) : mixed && dateValid ? pub.filter((e) => e.start <= effDate.iso && e.end >= effDate.iso && boundEntryMatch(q, [e]) !== false && wordMatch([e.name, e.desc, e.unit, e.cat && e.cat !== 'Lainnya' ? e.cat : '', range(e), certaintyLabel(e), progs.find((x) => x.id === e.pid)?.name || '', e.unit === 'PSDM' ? 'sdm sumber daya manusia' : '', e.pid === 1 ? (/gelombang/i.test(e.name) ? 'pendaftaran daftar mendaftar gabung bergabung join rekrutmen registrasi register formulir' : 'rekrutmen') : '' , /\bwawancara\b/i.test(e.name) && !/susulan/i.test(e.name) ? 'pertama kesatu sesi pertama' : /\b(audiensi|outdoor|pengumuman)\b/i.test(e.name) && !/susulan/i.test(e.name) ? 'pertama kesatu' : ''].join(' '), (()=>{const d=deps.find(x=>x.key===e.unit); const r=d && !['HARMONI','PADI'].includes(d.key) ? deptPhraseRest(mixed.rest, d.name) : null; return r===null ? (mixed.rest || e.name) : (r || e.name)})())) : mixed ? [] : null
  const pageRows = [
    ['page:beranda', 'Beranda', 'Pratinjau rencana · Agenda rencana terdekat dan contoh program', 'beranda home loka eksplora himakom fmipa ulm himpunan mahasiswa ilmu komputer fakultas matematika dan ilmu pengetahuan alam universitas lambung mangkurat'],
    ['page:agenda', 'Agenda bertanggal 2027', 'Pratinjau rencana · Kalender dan daftar agenda rencana', 'agenda jadwal kalender tanggal daftar semua seluruh kegiatan acara event himakom tahun 2027 status jumlah berapa'],
    ['page:program', 'Rencana program dan tanggung jawab', 'Pratinjau rencana · ' + progs.length + ' program dan tanggung jawab', 'program tanggung jawab penanggung jawab proker direktori statistik daftar semua seluruh kegiatan himakom tahun 2027 status jumlah berapa'],
    ['page:organisasi', 'Organisasi', 'Pratinjau rencana · Struktur dan departemen; visi misi belum ditampilkan', 'organisasi himakom departemen unit divisi bidang staf struktur kabinet ketua umum pengurus inti visi misi tentang daftar semua seluruh'],
    ['page:kabar', 'Kabar', 'Pratinjau rencana · ' + (posts().length ? posts().length + ' kabar pratinjau ditampilkan; status peninjauan belum dinyatakan' : 'Kabar tidak ditampilkan di halaman ini'), 'kabar berita pengumuman'],
    ['page:galeri', 'Galeri', 'Pratinjau rencana · Aset identitas, dokumentasi kegiatan belum tersedia', 'galeri foto dokumentasi'],
    ['page:arsip', 'Arsip', 'Pratinjau rencana · Arsip publik 2027 belum ditampilkan di halaman ini', 'arsip dokumen'],
    ['page:transparansi', 'Transparansi', 'Pratinjau rencana · Tidak ada laporan keuangan yang ditampilkan di halaman ini', 'transparansi keuangan laporan'],
    ['page:bantuan', 'Bantuan', 'Pratinjau rencana · Pertanyaan umum; OPREC dan aspirasi hanya simulasi, kanal resmi tidak diumumkan di pratinjau ini', 'bantuan pertanyaan faq'],
  ].filter(([, , , kw]) => !dateMatch && wordMatch(kw, q)).map(([a, t, d]) => [a, t, d])
  const agendaCache = new Map()
  const agendaFor = (q) => { if (!agendaCache.has(q)) { let rows = []; const jamDept110 = stripJamDept110(q); const deptFull = deps.find((d) => deptPhraseMatch(q, d.name)); if (jamDept110) rows = pub.filter((e) => jamDept110.keys.includes(e.unit)); else if (deptFull && !unitIntent(q)) rows = pub.filter((e) => e.unit === deptFull.key); else if (!sessionInvalidIntrinsic(q)) { const alts0 = expandSessionAlts(q); const sessionBound = (alt) => alt === 'daftar oprec' || /^(oprec|lkmm)$/.test(alt) || /\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan|hasil|seleksi|sesi)\b|\b(dalam|luar) ruangan\b/i.test(alt); const alts = alts0.every(sessionBound) ? alts0 : [q]; if (boundEntryMatch(q, pub) === false && !(alts.length > 1 && alts.every(sessionBound) && alts.some((alt) => boundEntryMatch(alt, pub) !== false))) rows = []; else rows = pub.filter((e) => alts.some((alt) => boundEntryMatch(alt, [e]) !== false && (wordMatch(agendaHay(e), alt) || (boundEntryMatch(alt, [e]) === true && /^sesi (0?[12]|pertama|kesatu) (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/.test(alt))))) } agendaCache.set(q, rows) } return agendaCache.get(q) }
  let agendaRows = dateHits || agendaFor(q); let agendaUnionParts = null
  if (!dateHits && !agendaRows.length && !sessionInvalidIntrinsic(q) && !relativeQuery(q) && !listIntent(q) && !jamQuery(q) && !jamInvalidAny(q) && /(?:\b(?:dan|atau)\b|,)/i.test(q)) {
    const masked = q.replace(/hubungan dan relasi/gi,'hubungan-relasi').replace(/komunikasi dan informasi/gi,'komunikasi-informasi').replace(/olahraga dan seni/gi,'olahraga-seni').replace(/rapat dan sidang/gi,'rapat-sidang').replace(/(\d),(\d)/g,'$1.$2')
    const parts = masked.split(/\s+(?:dan|atau)\s+|,/i).map((x) => x.trim().replace(/hubungan-relasi/gi,'hubungan dan relasi').replace(/komunikasi-informasi/gi,'komunikasi dan informasi').replace(/olahraga-seni/gi,'olahraga dan seni').replace(/rapat-sidang/gi,'rapat dan sidang')).filter((x) => x && !/^\d+$/.test(x))
    if (parts.length > 1 && parts.every((part) => boundEntryMatch(part, pub) !== false && (agendaFor(part).length || unitIntent(part) || deps.some((d) => deptPhraseMatch(part, d.name))))) { const rows = pub.filter((e) => parts.some((part) => agendaFor(part).includes(e))); if (rows.length) { agendaRows = rows; agendaUnionParts = parts } }
  }
  const deptMasked = q.replace(/hubungan dan relasi/gi,'hubungan-relasi').replace(/komunikasi dan informasi/gi,'komunikasi-informasi').replace(/olahraga dan seni/gi,'olahraga-seni'); const deptUnitParts = deptMasked.split(/\s+(?:dan|atau)\s+|,/i).map((x) => x.trim().replace(/hubungan-relasi/gi,'hubungan dan relasi').replace(/komunikasi-informasi/gi,'komunikasi dan informasi').replace(/olahraga-seni/gi,'olahraga dan seni')).filter(Boolean).map((x) => unitIntent(x) || deps.find((d) => deptPhraseMatch(x, d.name))?.key || null)
  const jamDeptLookup111 = stripJamDept110(q)
  const allGroups = [
    ...(pageRows.length ? [['Halaman', pageRows]] : []),
    [
      'Program',
      progs
        .filter((prog) => termShowsProgram(prog, q, true))
        .map((prog) => { const nameNorm = normText(prog.name), qNorm = normText(q); const rank = nameNorm === qNorm ? 0 : wordMatch(prog.name, q) ? 1 : normText(q).split(' ').some((t) => t.length >= 3 && nameNorm.split(' ').some((w) => w.startsWith(t))) ? 2 : 3; const dateEntry = dateUnion && dateValid ? pub.find((e) => e.pid === prog.id && dateUnion.atoms.some((atom) => atomEntryMatch(atom, e, restMatches(prog, atom.rest)))) : effDate?.iso ? pub.find((e) => e.pid === prog.id && e.start <= effDate.iso && e.end >= effDate.iso) : null; return { prog, rank, dateEntry } })
        .sort((a, b) => a.rank - b.rank || a.prog.id - b.prog.id)
        .map(({ prog, dateEntry }) => ['prog:' + prog.id, prog.name, 'Pratinjau rencana · ' + unitLabelOpt(prog.unit) + ' · '  + progStatus(prog) + (partialPostponed(prog) ? ' · Sebagian sesi ditunda' : '') + (partialPassed(prog) ? ' · Sebagian sesi sebelumnya lewat, belum ada konfirmasi pelaksanaan' : '') + (dateEntry?.status === 'Ditunda' ? ' · Entri tanggal ini ditunda' : '') + (dateEntry ? ' · ' + dateEntry.name + ' · ' + range(dateEntry) : '') + (prog.id === 1 ? ' · Kanal resmi tidak diumumkan di pratinjau ini; formulir hanya simulasi' + (!dateEntry || /gelombang/i.test(dateEntry.name) ? ' · Rentang gelombang bukan masa pendaftaran terus-menerus' : '') : prog.id === 4 ? ' · Bukan bukti layanan aktif sepanjang tahun' : prog.id === 7 ? ' · Data anggota tidak ditampilkan dan tidak dikumpulkan melalui pratinjau ini' : prog.id === 2 ? ' · Tiga opsi tanggal untuk satu kegiatan' : prog.id === 49 ? ' · Bukan kalender akademik resmi ULM; tanggal akademik resmi mengikuti pengumuman ULM' : prog.id === 37 ? ' · Tidak ada donasi melalui pratinjau ini; kanal donasi tidak diumumkan' : [9,18,19,21,22].includes(prog.id) ? ' · ' + progCaveatText(prog).charAt(0).toUpperCase() + progCaveatText(prog).slice(1) : [3,17,20,27,16].includes(prog.id) ? ' · ' + progCaveatText(prog).charAt(0).toUpperCase() + progCaveatText(prog).slice(1) : /(belum (dibuka|ditentukan|ditetapkan|ditampilkan|tersedia|terbit)|tidak diumumkan|menunggu keputusan)/i.test(prog.desc) ? ' · ' + prog.desc.split('. ').filter((x) => /(belum (dibuka|ditentukan|ditetapkan|ditampilkan|tersedia|terbit)|tidak diumumkan|menunggu keputusan|PADI \(kepanjangan nama menunggu pengesahan\))/i.test(x)).map((x) => x.replace(/\.$/, '')).join('; ') : '')]),
    ],
    [
      agendaUnionParts ? 'Agenda (gabungan salah satu kata)' : 'Agenda',
      agendaRows
        .map((e) => ['event:' + e.id, e.name, 'Pratinjau rencana · ' + range(e) + ' · ' + certaintyLabel(e) + (e.pid === 1 ? ' · Kanal resmi tidak diumumkan di pratinjau ini; formulir hanya simulasi' + (/gelombang/i.test(e.name) ? ' · Rentang tanggal rencana, bukan masa pendaftaran terus-menerus' : '') : e.pid === 2 ? ' · Satu dari tiga opsi untuk satu kegiatan' : '') + (e.status === 'Ditunda' ? ' · Tanggal rencana sebelumnya, belum ada acuan baru' : '') + ' · ' + trioText(e)]),
    ],
    [
      'Bantuan',
      [
        ...faq().map(([qq, aa], fi) => { const parts = aa.split('. ').map((x) => x.trim()).filter((x) => x.length > 12); const pick = parts.find((x) => /simulasi|tidak dikirim|tidak disimpan/i.test(x)) || parts.find((x) => /belum|tidak/i.test(x)) || parts[0] || aa.slice(0, 90); return ['faq:' + fi, qq, 'Pratinjau rencana · ' + (fi === 0 ? (wita() > '2027-02-05' ? 'Rangkaian OPREC direncanakan 5 Januari–5 Februari 2027 dan tanggal rencananya sudah lewat; kanal resmi tidak diumumkan di pratinjau ini dan formulir hanya simulasi.' : 'Rangkaian OPREC direncanakan 5 Januari–5 Februari 2027; kanal resmi tidak diumumkan di pratinjau ini dan formulir hanya simulasi.') : fi === 1 ? 'Terjadwal (rencana) dapat berubah; 3 opsi MUKER untuk satu kegiatan, belum ditetapkan; pada data 30 Desember 2026 belum ada entri Ditunda.' : fi === 5 ? 'Ringkasan rencana dari Kalender HIMAKOM, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026; bukan komitmen, dokumen forum yang berlaku.' : fi === 6 ? 'Tema dan program tersimpan bertahan bila penyimpanan lokal diizinkan; formulir simulasi tidak disimpan permanen dan tidak dikirim.' : fi === 3 ? 'Belum terkirim; formulir aspirasi hanya simulasi dan kanal resmi tidak diumumkan di pratinjau ini.' : pick.replace(/\.$/, '') + '.'), qq + ' ' + aa] }),
        ['try:aspirasi', 'Aspirasi', 'Pratinjau rencana · Simulasi, kanal resmi tidak diumumkan di pratinjau ini', 'aspirasi pesan saran simulasi formulir kanal resmi tidak diumumkan di pratinjau ini'],
      ].filter(([, , , kw]) => !dateMatch && wordMatch(kw, q)).map(([a, t, d]) => [a, t, d]),
    ],
    [
      'Penanggung jawab',
      deps
        .map((d, i) => [d, i])
        .filter(([d]) =>
          !dateMatch && (jamDeptLookup111 ? jamDeptLookup111.keys.includes(d.key) : deptUnitParts.length > 1 && deptUnitParts.every(Boolean)
            ? deptUnitParts.includes(d.key)
            : wordMatch(
                [d.key, ['HARMONI', 'PADI'].includes(d.key) ? 'kepanjangan nama menunggu pengesahan' : d.name, d.roles, 'penanggung jawab departemen unit divisi bidang'].join(' '),
                q,
              )),
        )
        .map(([d, i]) => ['dep:' + i, d.key, 'Pratinjau rencana bidang · ' + deptName(d) + (d.key === 'SOSMA' ? ' · Kanal donasi tidak diumumkan di pratinjau ini; tidak ada donasi melalui pratinjau ini' : d.key === 'KOMINFO' ? ' · Akun resmi belum ditentukan; nama, foto, dan logo departemen belum ditampilkan' : d.key === 'HR' ? ' · Harga, tarif, kanal pemesanan dan penyewaan, bentuk dan jadwal danusan, mitra dan bentuk kemitraan, serta kanal promosi Code Commerce belum ditentukan; tidak ada transaksi melalui pratinjau ini; pendataan bisnis tidak dikumpulkan di pratinjau ini' : d.key === 'PSDM' ? ' · Pemetaan kader tidak dikumpulkan di pratinjau ini' : d.key === 'ORSE' ? ' · Frekuensi Fun Run belum ditetapkan' : d.key === 'HARMONI' ? ' · Rincian Imagine Week of HIMAKOM belum ditentukan' : d.key === 'PADI' ? ' · Kalender Akademik bukan kalender akademik resmi ULM' : '')]),
    ],
  ].filter(([, rows]) => rows.length)
  if (listIntent(q)) { const nq=normText(q); const keep = /agenda|jadwal|kegiatan|acara|event/.test(nq) && !/program|proker/.test(nq) ? ['Halaman'] : /departemen|unit|divisi|bidang|staf/.test(nq) ? ['Halaman'] : ['Halaman']; for (let i=allGroups.length-1;i>=0;i--) if(!keep.includes(allGroups[i][0])) allGroups.splice(i,1); const want = /^status(?:nya)? (agenda|tanggal|jadwal)\b/.test(nq)?'page:agenda' :/^status(?:nya)?\b/.test(nq)?'page:program':/agenda|jadwal|kegiatan|acara|event/.test(nq)&&!/program|proker/.test(nq)?'page:agenda':/departemen|unit|divisi|bidang|staf/.test(nq)?'page:organisasi':/program|proker/.test(nq)?'page:program':null; if(want && allGroups[0]) allGroups[0][1]=allGroups[0][1].filter(r=>r[0]===want) }
  const totalHits = allGroups.reduce((n, [, rows]) => n + rows.length, 0)
  if (relativeQuery(q) && !totalHits) { announce(0); $('#hits').innerHTML = empty('Frasa waktu relatif belum didukung', 'Pratinjau ini tidak menafsirkan frasa waktu relatif seperti hari ini, besok, atau minggu depan. Gunakan tanggal atau bulan yang jelas, misalnya 21 Agustus 2027. Data diperiksa 30 Desember 2026.'); return }
  const jam = jamInvalidAny(q) ? 'invalid' : jamQuery(q)
  if (jam && (jam === 'invalid' || jamQuery(q) || !totalHits)) { announce(0); $('#hits').innerHTML = jam === 'invalid' ? empty('Jam itu tidak ada atau belum lengkap', 'Jam yang valid 00.00 sampai 23.59. Jam kegiatan sendiri belum ditentukan di pratinjau ini.') : empty('Jam belum ditentukan di pratinjau ini', 'Tambahkan nama kegiatan, misalnya OPREC atau MUKER, untuk melihat tanggal rencananya.'); return }
  if (dateMatch && !dateValid) { announce(0); const dm = extractDate(q)?.date; $('#hits').innerHTML = dm?.dayMismatch ? empty('Hari dan tanggal tidak cocok', dm.dayLabel + ' jatuh pada ' + dm.expectedDay + ', bukan ' + dm.givenDay + '.') : empty('Tanggal itu tidak ada pada kalender 2027', 'Periksa hari dan bulannya, misalnya 5 Januari 2027, 05/01/2027, atau 2027-01-05.'); return }
  if (!totalHits) { announce(0); const covered = dateUnion ? pub.filter((e) => dateUnion.atoms.some((a) => a.sessionOnly ? false : a.exact ? e.start === a.start && e.end === a.end : e.start <= a.start && a.start <= e.end)) : rangeQ ? pub.filter((e) => e.start === rangeQ.start && e.end === rangeQ.end) : effDate?.iso ? pub.filter((e) => e.start <= effDate.iso && e.end >= effDate.iso) : []; $('#hits').innerHTML = empty(dateMatch && dateValid ? (covered.length ? 'Tidak ada hasil yang cocok pada tanggal itu' : 'Tidak ada agenda pada tanggal itu') : 'Tidak ada hasil', dateMatch && dateValid ? (covered.length ? (covered.every((e) => e.option) ? 'Tanggal itu dicakup opsi MUKER, satu dari tiga opsi untuk satu kegiatan dan belum ditetapkan, tetapi kata tambahan tidak cocok.' : 'Tanggal itu dicakup entri agenda rencana, tetapi kata tambahan tidak cocok.') : 'Tanggal itu valid, tetapi belum ada entri bertanggal yang mencakupnya di pratinjau ini.') : 'Coba kata kunci lain.'); return }
  announce(totalHits, allGroups.reduce((n, [, rows]) => n + Math.min(8, rows.length), 0))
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
  if (!p) return
  modal(
    'Pratinjau: ' + p.name,
    '<div class="inside">' +
      esc(descText(p)) +
      '</div>' +
      note('Kabar pratinjau, belum pengumuman resmi. Status peninjauan belum dinyatakan. Data diperiksa 30 Desember 2026.') +
      '<div class="actions">' +
      (n ? '<button type="button" class="btn alt" data-act="news:' + (n - 1) + '" aria-label="' + esc('Sebelumnya, ' + list[n - 1].name) + '">Sebelumnya</button>' : '') +
      (n + 1 < list.length ? '<button type="button" class="btn alt" data-act="news:' + (n + 1) + '" aria-label="' + esc('Berikutnya, ' + list[n + 1].name) + '">Berikutnya</button>' : '') +
      btn('copy:kabar/' + p.id, 'Salin tautan', 'copy', 'txt') +
      '</div>',
  )
}
function gallery(i) {
  const wasOpen = dialog.open, prevAct = wasOpen ? (document.activeElement?.dataset?.act || lastClickedAct) : '', prevScroll = wasOpen ? dialog.scrollTop : 0
  modal(
    'Pratinjau: Identitas Loka Eksplora',
    '<img class="gal' + (i ? ' gal-clean' : '') + '" src="assets/' +
      (i ? 'logo' : 'latar') +
      '-640.svg" width="640" height="' +
      (i ? '602' : '656') +
      '" alt="' +
      (i ? 'Logo Loka Eksplora tanpa latar, aset identitas pratinjau, bukan dokumentasi kegiatan' : 'Logo Loka Eksplora dengan latar, aset identitas pratinjau, bukan dokumentasi kegiatan') +
      '" decoding="async"><div class="bar space"><b>' +
      (i ? 'Logo bersih' : 'Logo dengan latar') +
      '</b>' +
      '<button type="button" class="btn alt" data-act="gallery:' + (1 - i) + '" aria-label="' + (i ? 'Sebelumnya, logo dengan latar. Sekarang logo bersih' : 'Berikutnya, logo bersih. Sekarang logo dengan latar') + '">' + (i ? 'Sebelumnya' : 'Berikutnya') + '</button>' +
      '</div><p class="small">Aset identitas kabinet pada pratinjau 2027, bukan dokumentasi kegiatan. Tombol panah kiri dan kanan mengganti aset.</p>',
  )
  if (wasOpen) { dialog.scrollTop = prevScroll; const target = prevAct ? (document.querySelector('dialog [data-act="' + prevAct + '"]') || (prevAct.startsWith('gallery:') ? document.querySelector('dialog [data-act^="gallery:"]') : null)) : null; target?.focus({ preventScroll: true }); toast(i ? 'Logo bersih, aset identitas pratinjau, bukan dokumentasi kegiatan' : 'Logo dengan latar, aset identitas pratinjau, bukan dokumentasi kegiatan') }
}
document.addEventListener('keydown', (e) => {
  if (dialog.open && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.target.closest?.('input,select,textarea,[contenteditable]') && $('dialog [data-act^="gallery:"]') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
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
function openSearch() {
  if (dialog.open && !$('#quick')) { toast('Dialog masih terbuka. Tutup dialog dulu untuk membuka pencarian.'); return }
  modal('Cari di pratinjau Loka Eksplora', search('quick', 'Cari agenda, program, atau unit') + '<p class="small">Data diperiksa 30 Desember 2026. Status dapat berubah mengikuti keputusan forum.</p><p id="searchlive" class="sr-only" role="status"></p><div id="hits"></div>')
  lookup('', false)
  $('#quick').focus()
}
document.addEventListener('click', async (e) => {
  if (document.body.classList.contains('menu') && e.detail !== 0 && !e.target.closest('header')) closeMenu()
  const a = e.target.closest('a[href^="#"]')
  if (a) {
    if (a.dataset.act === 'allprog' && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); closeMenu(); term = category = status = ''; onlySaved = false; go('program'); return }
    if (a.hash === '#aspirasi' && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) noteLinkOpener('a[href="#aspirasi"]', '#bantuan'); else clearLinkOpener()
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
  const act = b.dataset.act; lastClickedAct = act; noteClickOpener(b); const cut = act.indexOf(':'), k = cut < 0 ? act : act.slice(0, cut), v = cut < 0 ? '' : act.slice(cut + 1),
    n = +v
  if (k !== 'menu') closeMenu()
  switch (k) {
    case 'menu':
      if (document.body.classList.toggle('menu')) {
        menuTabOnce = e.detail !== 0; if (e.detail !== 0) b.focus({ preventScroll: true })
        b.setAttribute('aria-expanded', 'true')
        b.setAttribute('aria-label', 'Tutup menu'); b.title = 'Tutup menu'
        b.innerHTML = icon('x')
        if (e.detail === 0) document.querySelector('#nav a')?.focus({ preventScroll: true })
      } else closeMenu()
      break
    case 'theme': {
      const mode = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'
      themeExplicit = true
      document.documentElement.dataset.mode = mode
      syncThemeColor()
      let themeSaved = true
      try { localStorage.setItem('kabinet-theme', mode) } catch { themeSaved = false }
      header()
      document.body.classList.remove('menu')
      $('[data-act=theme]').focus()
      if (!themeSaved) toast('Tema hanya berlaku selama halaman ini terbuka; browser tidak mengizinkan penyimpanan lokal.')
      break
    }
    case 'search':
      openSearch()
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
      prevMonth = month
      if (month) calMonth = month
      day = ''
      refreshCal()
      break
    case 'statusseg': {
      status = status === v ? '' : v
      document.querySelectorAll('.statusseg').forEach((b) => { const on = b.dataset.act === 'statusseg:' + status; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)) })
      const sel = $('#status'); if (sel) sel.value = status
      if ($('#results')) $('#results').innerHTML = progResults(true)
      break }
    case 'allmonth':
      month = 0
      prevMonth = 0
      day = ''
      filter = 'all'
      refreshCal()
      if ($('#bulan')) $('#bulan').focus({ preventScroll: true }); else { const h=document.querySelector('#schedule h2, .agenda-main h2'); h?.setAttribute('tabindex','-1'); h?.focus({preventScroll:true}) }
      break
    case 'month': {
      const nextMonth = Math.min(12, Math.max(1, calMonth + n))
      if (nextMonth === calMonth) { const m109 = calMonth; announceLive($('#live'), calMonth <= 1 ? 'Sudah Januari 2027, bulan sebelumnya tidak tersedia' : 'Sudah Desember 2027, bulan berikutnya tidak tersedia', null, () => page === 'agenda' && calMonth === m109); break }
      calMonth = nextMonth
      refreshCal()
      break }
    case 'day':
      calFocus = v
      if (day === v) { day = ''; month = prevMonth } else { if (!day) prevMonth = month; day = v; month = +day.slice(5, 7); calMonth = month }
      refreshCal()
      break
    case 'resetday': {
      const oldDay = day; day = ''; month = prevMonth
      if (page === 'beranda') month = 0
      refreshCal()
      const sel = oldDay ? document.querySelector('[data-act="day:' + oldDay + '"]') : null; if (sel) sel.focus({preventScroll:true}); else { const h=document.querySelector('#schedule h2, .agenda-main h2'); h?.setAttribute('tabindex','-1'); h?.focus({preventScroll:true}) }
      break }
      break
    case 'allprog':
      term = category = status = ''
      onlySaved = false
      go('program')
      break
    case 'clear': {
      const y = window.scrollY
      term = category = status = ''
      onlySaved = false
      announceNextResults = true
      draw()
      window.scrollTo(0, y)
      $('#find')?.focus({ preventScroll: true })
      break }
    case 'saved': {
      const y = window.scrollY
      onlySaved = !onlySaved
      announceNextResults = true
      draw()
      window.scrollTo(0, y)
      $('[data-act=saved]')?.focus({ preventScroll: true })
      break }
    case 'save': {
      const wasSaved = saved.includes(n)
      const rowIds = [...document.querySelectorAll('#results [data-act^="prog:"]')].map((el) => +el.dataset.act.split(':')[1])
      const rowIdx = rowIds.indexOf(n)
      const neighbor = rowIds[rowIdx + 1] ?? rowIds[rowIdx - 1]
      try { const fresh = parseSaved(localStorage.getItem('lokaFav')); if (fresh) { saved = mergeSaved(fresh); savedBaseline = fresh } } catch {}
      saved = saved.includes(n) ? saved.filter((i) => i !== n) : [...saved, n]
      let saveFailed = false
      try {
        localStorage.setItem('lokaFav', JSON.stringify(saved)); storageOk = true; savedDirty = false; savedBaseline = [...saved]
      } catch { storageOk = false; saveFailed = true; savedDirty = true }
      const dlgScroll = document.querySelector('dialog')?.scrollTop || 0; program(n); const dlgEl = document.querySelector('dialog'); if (dlgEl) dlgEl.scrollTop = dlgScroll
      if (saveFailed) toast('Browser menolak penyimpanan lokal. Pilihan hanya berlaku selama halaman ini terbuka.')
      document.querySelector('[data-act="save:' + n + '"]')?.focus({ preventScroll: true })
      syncSavedLabels()
      if ($('#results')) {
        $('#results').innerHTML = progResults()
        const sb=$('[data-act=saved]'); if(sb) sb.lastChild.textContent=(storageOk?'Tersimpan di browser ini':'Tersimpan sementara')+' ('+saved.length+')'
      }
      if (onlySaved && wasSaved && !saved.includes(n)) setModalOpenerKey(neighbor ? '[data-act="prog:' + neighbor + '"]' : '[data-act="saved"]')
      else if (saved.includes(n)) setModalOpenerKey('[data-act="prog:' + n + '"]')
      break }
    case 'dep': {
      const d = deps[n]
      const mine = progs.filter((prog) => prog.unit === d.key)
      const fields = [...new Set(mine.map((prog) => prog.field))]
      modal(
        'Pratinjau: ' + d.key + ' · ' + deptName(d),
        '<div class="stack">' + note('Pratinjau rencana pembagian bidang dan program 2027, belum pengumuman resmi. Data diperiksa 30 Desember 2026. Rincian bidang di bawah masih rencana. Jadwal dan pelaksanaannya belum dipastikan dan dapat berubah mengikuti keputusan forum.' + (['HARMONI', 'PADI'].includes(d.key) ? ' Kepanjangan nama ' + d.key + ' menunggu pengesahan.' : '')) +
          (d.key === 'PSDM' ? note('LKMM adalah Latihan Kepemimpinan Manajemen Mahasiswa. Pemetaan kader tidak dikumpulkan melalui pratinjau ini; mekanismenya belum ditentukan.') : d.key === 'HR' ? note('Harga merchandise, tarif dan kanal penyewaan inventaris, kanal pemesanan, bentuk dan jadwal danusan, mitra dan bentuk kemitraan, serta kanal promosi Code Commerce belum ditentukan. Tidak ada transaksi melalui pratinjau ini. Pendataan bisnis tidak dikumpulkan melalui pratinjau ini; mekanismenya belum ditentukan.') : d.key === 'KOMINFO' ? note('Akun dan kanal publikasi resmi untuk program KOMINFO belum ditentukan di pratinjau ini. Nama, foto, dan logo departemen belum ditampilkan.') : d.key === 'SOSMA' ? note('Kanal donasi tidak diumumkan di pratinjau ini. Tidak ada donasi melalui pratinjau ini.') : '') +
          (d.roles ? '<p class="roles">Rencana bidang/peran: ' + esc(d.roles) + '</p>' : '') +
          fields
            .map(
              (field) =>
                '<div><h3>' +
                esc(field === 'Umum' ? 'Program ' + d.key + (['HARMONI','PADI'].includes(d.key) ? ' (kepanjangan nama menunggu pengesahan)' : '') : field) +
                '</h3>' +
                mine
                  .filter((prog) => prog.field === field)
                  .map((prog) => '<button type="button" class="txt depprog" data-act="prog:' + esc(prog.id) + '"><b>' + esc(prog.name) + '</b> <small>' + esc(progStatus(prog) + (progCaveatText(prog) ? ' · ' + progCaveatText(prog).charAt(0).toUpperCase() + progCaveatText(prog).slice(1) : '')) + '</small></button>')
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
        download('Loka-Eksplora-2027-pratinjau-rencana-tanggal-terjadwal.ics', ics(list), 'text/calendar;charset=utf-8')
        toast('Berkas .ics pratinjau berisi ' + list.length + ' tanggal rencana disiapkan untuk diunduh. Periksa unduhan browser. Berkas statis dari data diperiksa 30 Desember 2026, tidak memperbarui diri bila tanggal berubah.')
      } catch { toast('Berkas kalender rencana belum bisa diunduh') }
      break
    case 'ics':
      try {
        download('Loka-Eksplora-2027-pratinjau-rencana-agenda-' + n + '.ics', ics(pub.find((e) => e.id === n)), 'text/calendar;charset=utf-8'); toast('Berkas .ics pratinjau tanggal rencana disiapkan untuk diunduh. Berkas statis dari data diperiksa 30 Desember 2026, tidak memperbarui diri; jam belum ditentukan.')
      } catch {
        toast('Berkas kalender rencana belum bisa diunduh')
      }
      break
    case 'copy': {
      let url = location.href.split('#')[0] + '#' + v
      try {
        await navigator.clipboard.writeText(url)
        toast('Tautan pratinjau tersalin. Ini belum pengumuman resmi.')
      } catch {
        const body = document.querySelector('.modalbody'); body?.querySelector('.copyfallback')?.remove(); body?.insertAdjacentHTML('beforeend', '<p class="copyfallback"><label>Salin tautan pratinjau ini manual, belum pengumuman resmi<input readonly value="' + esc(url) + '"></label></p>'); const inp=body?.querySelector('.copyfallback input'); if(inp){inp.focus();inp.scrollIntoView({block:'nearest'});inp.select();toast('Salin manual tautan pratinjau di kotak itu. Ini belum pengumuman resmi.')}else toast('Tautan pratinjau belum bisa disalin. Ini belum pengumuman resmi.')
      }
      break
    }
    case 'page':
      go(v)
      break
    case 'faq': {
      pendingFaq = n
      if (page === 'bantuan' && location.hash === '#bantuan') { closeForNavigation(); const det = document.querySelectorAll('#main details')[pendingFaq]; pendingFaq = -1; if (det) { det.open = true; det.querySelector('summary')?.focus({ preventScroll: true }); det.scrollIntoView({ block: 'start' }) } }
      else go('bantuan')
      break }

    case 'try':
      simulate(v)
      break
    case 'done':
      modal(
        v === 'aspirasi' ? 'Pratinjau: simulasi aspirasi selesai' : 'Pratinjau: simulasi OPREC selesai',
        '<div class="stack">' +
          note(
            v === 'aspirasi' ? 'Simulasi selesai. Ini bukan aspirasi yang terkirim. Kanal aspirasi resmi tidak diumumkan di pratinjau ini. Tidak ada data yang disimpan permanen atau dikirim ke pengurus.' : 'Simulasi selesai. Ini bukan pendaftaran resmi dan bukan bukti pendaftaran. Kanal resmi OPREC tidak diumumkan di pratinjau ini. Tidak ada data yang disimpan permanen atau dikirim, dan tidak ada nomor antrean atau prioritas seleksi.',
          ) +
          btn('close', 'Tutup') +
          '</div>',
      )
      break
    case 'gallery':
      gallery(n)
      break
    case 'news':
      { const post = posts()[n]; if (post) go('kabar/' + post.id) }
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
  if (!d.unit) invalid.push(['unit', (f.dataset.type === 'oprec' ? 'Contoh minat departemen' : 'Tujuan contoh') + ' wajib dipilih.'])
  if (d.msg.trim().length < 10) invalid.push(['msg', 'Pesan contoh minimal 10 karakter.'])
  if (d.msg.trim().length > 500) invalid.push(['msg', 'Pesan contoh maksimal 500 karakter isi, spasi awal dan akhir tidak dihitung.'])
  for (const field of f.querySelectorAll('[aria-invalid]')) { field.removeAttribute('aria-invalid'); const _d=(field.getAttribute('aria-describedby')||'').split(' ').filter(x=>x&&x!=='formError').join(' '); if(_d) field.setAttribute('aria-describedby',_d); else field.removeAttribute('aria-describedby') }
  const errorBox = $('#formError')
  if (invalid.length) {
    for (const [name] of invalid) { const el=f.elements[name]; el?.setAttribute('aria-invalid', 'true'); if(el) el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby')||'')+' formError').trim()) }
    if (errorBox) {
      const msg = invalid.map(([, message]) => message).join(' ')
      errorBox.textContent = ''
      errorBox.hidden = false
      const seq = (errorBox._errSeq = (errorBox._errSeq || 0) + 1)
      const first = f.elements[invalid[0][0]]
      requestAnimationFrame(() => { if (errorBox._errSeq === seq && errorBox.isConnected && !errorBox.hidden) { errorBox.textContent = msg; first?.focus() } })
    } else f.elements[invalid[0][0]]?.focus()
    return
  }
  if (errorBox) errorBox.hidden = true
  f.hidden = true
  f.insertAdjacentHTML(
    'afterend',
    '<div id="review" class="stack"><h3 id="reviewTitle" tabindex="-1">Tinjau sebelum menyelesaikan simulasi</h3><p class="small">Simulasi pratinjau. Isian ini tidak dikirim, tidak disimpan permanen, hanya tampil pada tahap tinjau di dialog dan hilang setelah simulasi diselesaikan atau dialog ditutup, dan bukan pendaftaran atau aspirasi resmi.</p>' +
      line('Nama contoh', d.nick || 'Kosong pada simulasi') +
      line(f.dataset.type === 'oprec' ? 'Minat departemen contoh' : 'Tujuan contoh', d.unit + (['HARMONI','PADI'].includes(d.unit) ? ' (kepanjangan nama menunggu pengesahan)' : '')) +
      '<p class="small"><b>Pesan contoh, tidak dikirim</b></p><p>' +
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
  $('#reviewTitle').focus()
})
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing || !['quick','find'].includes(e.target.id)) return
  e.preventDefault()
  const first = e.target.id === 'quick' ? document.querySelector('#hits .listitem') : document.querySelector('#results .cardlink')
  if (first) first.focus()
})
document.addEventListener('input', (e) => {
  let t = e.target
  if (['quick','find'].includes(t.id)) { if (t.value.length > 160) t.value = t.value.slice(0, 160); syncCap(t, true) }
  if (t.id === 'quick') lookup(t.value)
  if (t.id === 'find') {
    term = t.value
    $('#results').innerHTML = progResults(true)
  }
  if (t.name === 'msg' && $('#counter')) $('#counter').textContent = t.value.trim().length + ' / 500'
})
document.addEventListener('change', (e) => {
  let t = e.target
  if (['unit', 'status'].includes(t.id)) {
    if (t.id === 'unit') category = t.value
    else { status = t.value; document.querySelectorAll('.statusseg').forEach((b) => { const on = b.dataset.act === 'statusseg:' + status; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)) }) }
    $('#results').innerHTML = progResults(true)
  } else if (['bulan', 'certainty'].includes(t.id)) {
    if (t.id === 'bulan') { month = +t.value; prevMonth = month; if (month) calMonth = month; day = '' }
    else filter = t.value
    refreshCal()
    $('#' + t.id).focus({ preventScroll: true })
  } else workChange(t)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && menuTabOnce) { if (!document.body.classList.contains('menu')) menuTabOnce = false; else if (!e.shiftKey && e.target.closest?.('[data-act="menu"]')) { e.preventDefault(); menuTabOnce = false; document.querySelector('#nav a')?.focus({ preventScroll: true }); return } }
  if (e.key === 'Escape' && document.body.classList.contains('menu')) {
    closeMenu()
    $('[data-act=menu]').focus()
  }
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    if (e.target.closest?.('input,select,textarea,[contenteditable]') && !['quick','find'].includes(e.target.id)) return
    e.preventDefault()
    if (dialog.open && !$('#quick')) {
      toast('Dialog masih terbuka. Tutup dialog dulu untuk membuka pencarian.')
      return
    }
    if (dialog.open && $('#quick')) {
      $('#quick').focus()
      return
    }
    const ae=document.activeElement; noteClickOpener(ae && ae!==document.body && ae.isConnected && !ae.closest?.('#nav') ? ae : $('[data-act=search]')); closeMenu(); openSearch()
  }
})

document.addEventListener('keydown', (e) => {
  const btn = e.target.closest?.('.calgrid .day[data-date]')
  if (!btn || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key)) return
  e.preventDefault()
  const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
  const cur = new Date(btn.dataset.date + 'T00:00:00Z')
  let target
  if (e.key === 'Home') target = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), 1))
  else if (e.key === 'End') target = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth()+1, 0))
  else if (e.key === 'PageUp' || e.key === 'PageDown') { const m = cur.getUTCMonth() + (e.key === 'PageDown' ? 1 : -1); const last = new Date(Date.UTC(2027, m + 1, 0)).getUTCDate(); target = new Date(Date.UTC(2027, m, Math.min(cur.getUTCDate(), last))) }
  else { target = new Date(cur); target.setUTCDate(target.getUTCDate()+delta) }
  if (target.getUTCFullYear() !== 2027) { const m109 = calMonth; announceLive($('#live'), cur.getUTCMonth() === 0 ? 'Sudah Januari 2027, bulan pertama kalender rencana ini' : 'Sudah Desember 2027, bulan terakhir kalender rencana ini', null, () => page === 'agenda' && calMonth === m109); return }
  const iso = target.toISOString().slice(0,10)
  if (target.getUTCMonth()+1 !== calMonth) { calMonth = target.getUTCMonth()+1; refreshCal('calendar') }
  document.querySelectorAll('.calgrid .day').forEach(b=>{b.tabIndex=-1;b.removeAttribute('aria-describedby')})
  const next = document.querySelector('.calgrid .day[data-date="'+iso+'"]')
  if (next) { calFocus = iso; next.tabIndex=0; next.setAttribute('aria-describedby','calhint'); next.focus() }
})
let closingViaBack=false,restoreFocusSel='',modalDetailsIdx=null,modalDetailsPage=''
dialog.addEventListener('close', () => {
  const willBack = /^#(program|agenda|kabar)\/\d+$/.test(location.hash) && history.state?.modal; if (pendingDayRedraw && !dialog.open) { pendingDayRedraw = false; today = wita(); if (!willBack) setTimeout(() => { const y = scrollY, ae = document.activeElement, sel = ae?.dataset?.act ? '[data-act="' + ae.dataset.act + '"]' : ae?.id ? '#' + ae.id : ae?.getAttribute?.('href') ? 'a[href="' + ae.getAttribute('href') + '"]' : ''; restoreAfterModal = true; restoreFocusSel = sel; const openIdx = [...document.querySelectorAll('#main details')].map((d, i) => d.open ? i : -1).filter((i) => i >= 0); draw(); document.querySelectorAll('#main details').forEach((d, i) => { if (openIdx.includes(i)) d.open = true }); window.scrollTo(0, y); if (sel && !document.querySelector(sel)) document.querySelector('#main')?.focus({ preventScroll: true }) }, 0) }
  if (dialog.open || closingViaBack) return
  const match = location.hash.match(/^#(program|agenda|kabar)\/\d+$/)
  if (match && history.state?.modal) { if (modalDetailsIdx === null && !printing) { modalDetailsIdx = [...document.querySelectorAll('#main details')].map((d, i) => d.open ? i : -1).filter((i) => i >= 0); modalDetailsPage = page } closingViaBack=true; restoreAfterModal=true; const ae=document.activeElement; restoreFocusSel=modalOpenerKey()||(ae&&ae.dataset&&ae.dataset.act?'[data-act="'+ae.dataset.act+'"]':ae?.id?'#'+ae.id:ae?.getAttribute?.('href')?'a[href="'+ae.getAttribute('href')+'"]':''); history.back(); setTimeout(()=>closingViaBack=false,50) }
  else if (match) { const o=(history.state&&history.state.origin)||'#'+match[1]; history.replaceState(null,'',o); if(page!==o.slice(1)) draw(); const deepId=match[0].split('/')[1]; const deepSel=match[1]==='program'?'[data-act="prog:'+deepId+'"]':match[1]==='agenda'?'[data-act="event:'+deepId+'"]':null; const deepEl=deepSel&&document.querySelector(deepSel); if(deepEl){deepEl.focus(); deepEl.scrollIntoView({block:'center'})} }
})
$('#header').addEventListener('focusout', (e) => {
  if (document.body.classList.contains('menu') && e.relatedTarget && !$('#header').contains(e.relatedTarget)) closeMenu()
})
let lastDrawAt=0,lastDrawnHash='',drawTimer=0,restoreAfterModal=false,popRestore=null,popFocusSel='';const scrollByHash={},focusByHash={};addEventListener('scroll',()=>{scrollByHash[location.hash]=scrollY},{passive:true});document.addEventListener('focusin',(e)=>{const el=e.target;if(el?.closest?.('#nav'))menuTabOnce=false;if(!el||el===document.body||el.id==='main'||el.closest?.('dialog,.skip'))return;const scope=el.closest('#header')?'#header ':el.closest('#footer')?'#footer ':el.closest('#main')?'#main ':'';const sel=el.tagName==='SUMMARY'&&el.dataset?.sumidx!==undefined?'summary[data-sumidx="'+el.dataset.sumidx+'"]':el.dataset?.date?'.calgrid .day[data-date="'+el.dataset.date+'"]':el.dataset?.act?'[data-act="'+el.dataset.act+'"]':el.id?'#'+el.id:el.getAttribute?.('href')?'a[href="'+el.getAttribute('href')+'"]':'';if(sel){const scoped105=scope+sel;focusByHash[location.hash]=scoped105+'|'+[...document.querySelectorAll(scoped105)].indexOf(el)}})
function drawOnce(){const h=location.hash;if(h===lastDrawnHash&&Date.now()-lastDrawAt<80&&popRestore===null){draw._pop=false;draw._popModal=false;return}lastDrawAt=Date.now();clearTimeout(drawTimer);draw();lastDrawnHash=location.hash;drawTimer=setTimeout(()=>{if(location.hash!==lastDrawnHash){lastDrawAt=Date.now();draw();lastDrawnHash=location.hash}},90)}
window.addEventListener('hashchange', drawOnce)
window.addEventListener('popstate',()=>{if(modalDetailsIdx===null&&!printing){const openIdx=[...document.querySelectorAll('#main details')].map((d,i)=>d.open?i:-1).filter(i=>i>=0);if(openIdx.length){modalDetailsIdx=openIdx;modalDetailsPage=page}}const fromModal=/^#(program|agenda|kabar)\/\d+$/.test(location.hash)===false&&modalDetailsIdx!==null;if(!/^#(program|agenda|kabar)\/\d+$/.test(location.hash)){popRestore=scrollByHash[location.hash]||0;popFocusSel=focusByHash[location.hash]||'';draw._pop=true;if(dialog.open){restoreAfterModal=true;restoreFocusSel=modalOpenerKey()||''}}if(/^#(program|agenda|kabar)\/\d+$/.test(location.hash))draw._popModal=true;drawOnce();if(fromModal&&modalDetailsIdx){const idx=modalDetailsIdx;const samePage=page===modalDetailsPage;modalDetailsIdx=null;modalDetailsPage='';if(samePage){document.querySelectorAll('#main details').forEach((d,i)=>{if(idx.includes(i))d.open=true});const fel=restoreFocusSel&&document.querySelector(restoreFocusSel);if(fel&&fel.offsetParent!==null)fel.focus({preventScroll:true})}}})
const headerEl = $('#header'); let scrollQueued = false
const syncScrolled = () => { scrollQueued = false; headerEl.classList.toggle('scrolled', scrollY > 8) }
window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(syncScrolled) } }, { passive: true })
syncScrolled()
matchMedia('(max-width:60rem)').addEventListener('change', (e) => {
  const inNav = document.activeElement?.closest?.('#nav')
  closeMenu()
  if (e.matches && inNav) $('[data-act=menu]')?.focus()
  else if (!e.matches && document.activeElement?.dataset?.act === 'menu') document.querySelector('#nav a[aria-current="page"], #nav a')?.focus()
})
calMonth = +(upcoming(pub)[0]?.start.slice(5, 7) || 1)
let today = wita()
let pendingDayRedraw = false
const dayRollover = () => {
  if (document.hidden || today === wita()) return
  if ((typeof printing !== 'undefined' && printing) || dialog.open || document.activeElement?.closest?.('details,input,textarea,select')) { pendingDayRedraw = true; return }
  today = wita(); pendingDayRedraw = false
  const y = scrollY, ae = document.activeElement, sel = ae?.dataset?.date ? '.calgrid .day[data-date="' + ae.dataset.date + '"]' : ae?.dataset?.act ? '[data-act="' + ae.dataset.act + '"]' : ae?.id ? '#' + ae.id : ae?.getAttribute?.('href') ? 'a[href="' + ae.getAttribute('href') + '"]' : ''
  restoreAfterModal = true; const openIdx = [...document.querySelectorAll('#main details')].map((d, i) => d.open ? i : -1).filter((i) => i >= 0); draw(); document.querySelectorAll('#main details').forEach((d, i) => { if (openIdx.includes(i)) d.open = true }); window.scrollTo(0, y)
  const el = sel ? document.querySelector(sel) : null; (el || $('#main'))?.focus({ preventScroll: true })
}
setInterval(dayRollover, 30000)
document.addEventListener('focusout',()=>{if(pendingDayRedraw)setTimeout(()=>{if(pendingDayRedraw&&!dialog.open&&!document.activeElement?.closest?.('details,input,textarea,select'))dayRollover()},0)})
document.addEventListener('visibilitychange', dayRollover)
try { if (navigator.connection?.saveData) document.documentElement.dataset.saveData = '1'; else delete document.documentElement.dataset.saveData } catch {}
draw()

let printOpened=[], printNoteOrig='', printing=false
const printOpen=()=>{printing=true;printOpened=[...new Set([...printOpened,...document.querySelectorAll('details:not([open])')])];printOpened.forEach(d=>d.open=true);const note=document.querySelector('.print-note');if(note){if(!printNoteOrig)printNoteOrig=note.textContent;const f=[];if(page==='program'){if(term)f.push('kata kunci: '+term);if(category)f.push('penanggung jawab: '+unitLabelOpt(category));if(status)f.push('status: '+status);if(onlySaved)f.push('hanya tersimpan')}if(page==='agenda'){if(month)f.push('bulan: '+months[month-1]+' 2027');if(day)f.push('hari: '+Number(day.slice(8))+' '+months[+day.slice(5,7)-1]+' 2027');if(filter&&filter!=='all')f.push('kepastian: '+({terjadwal:'Terjadwal (rencana)',pilihan:'Opsi',ditunda:'Ditunda'}[filter]||filter))}const dlg=document.querySelector('dialog[open]');note.textContent=printNoteOrig+' Alamat pratinjau: '+location.href+'.'+(f.length?' Cetakan ini tersaring ('+f.join('; ')+'), bukan daftar penuh.':'')+(dlg?' Dialog yang sedang terbuka tidak ikut tercetak; cetakan ini berasal dari halaman di belakangnya.':'')}}
addEventListener('beforeprint',printOpen)
const printCleanup=()=>{if(!printing)return;printing=false;printOpened.forEach(d=>d.open=false);printOpened=[];const note=document.querySelector('.print-note');if(note&&printNoteOrig)note.textContent=printNoteOrig;printNoteOrig='';if(pendingDayRedraw)dayRollover()}
addEventListener('afterprint',printCleanup)
matchMedia('print').addEventListener?.('change',(e)=>{if(e.matches)printOpen();else printCleanup()})

function syncSavedLabels() {
  document.querySelectorAll('article.card,.progrow').forEach((card) => { const link = card.querySelector('[data-act^="prog:"]'); if (!link) return; const id = +link.dataset.act.split(':')[1]; const bottom = card.querySelector('.bottom,.progmeta'); if (!bottom) return; let label = bottom.querySelector('.savedlabel'); if (saved.includes(id)) { const text = storageOk ? 'Tersimpan di browser ini' : 'Tersimpan sementara'; if (!label) { const chev = bottom.querySelector('svg:last-child'); const html = '<span class="small savedlabel">' + icon('bookmark', card.classList.contains('progrow') ? 16 : 18) + ' ' + text + '</span>'; if (chev) chev.insertAdjacentHTML('beforebegin', html); else bottom.insertAdjacentHTML('beforeend', html) } else label.lastChild.textContent = ' ' + text } else if (label) label.remove() })
  const sb = $('[data-act=saved]'); if (sb) sb.lastChild.textContent = (storageOk ? 'Tersimpan di browser ini' : 'Tersimpan sementara') + ' (' + saved.length + ')'
}
const heroBgSync=()=>{const n=document.getElementById('heroBgNote'); if(n) n.textContent=document.documentElement.dataset.saveData||matchMedia('(prefers-reduced-data: reduce)').matches?'Latar ilustrasi dimatikan untuk hemat data.':matchMedia('(forced-colors: active)').matches?'Latar ilustrasi dimatikan pada mode kontras paksa.':'Latar adalah ilustrasi generik, bukan foto pengurus dan bukan dokumentasi kegiatan.'}; matchMedia('(forced-colors: active)').addEventListener?.('change',heroBgSync); matchMedia('(prefers-reduced-data: reduce)').addEventListener?.('change',heroBgSync); const syncSaveData=()=>{try{if(navigator.connection?.saveData)document.documentElement.dataset.saveData='1';else delete document.documentElement.dataset.saveData}catch{} heroBgSync()}; syncSaveData(); navigator.connection?.addEventListener?.('change', syncSaveData);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => { if (themeExplicit) return; const mode = e.matches ? 'dark' : 'light'; document.documentElement.dataset.mode = mode; syncThemeColor(); const tb=$('[data-act=theme]'); if(tb){const label=mode==='dark'?'Aktifkan tema terang':'Aktifkan tema gelap'; tb.innerHTML=icon(mode==='dark'?'sun':'moon'); tb.setAttribute('aria-label',label); tb.title=label} })
window.addEventListener('storage', (e) => {
  if (e.key === 'kabinet-theme' || e.key === null) { const mode = e.key === null || !['dark','light'].includes(e.newValue) ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : e.newValue; if (mode) { themeExplicit = e.key !== null && ['dark','light'].includes(e.newValue); document.documentElement.dataset.mode = mode; syncThemeColor(); const tb=$('[data-act=theme]'); if(tb){const label=mode==='dark'?'Aktifkan tema terang':'Aktifkan tema gelap'; tb.innerHTML=icon(mode==='dark'?'sun':'moon'); tb.setAttribute('aria-label',label); tb.title=label} } if (e.key === 'kabinet-theme') return }
  if (e.key !== null && e.key !== 'lokaFav') return
  if (e.key === null || e.newValue === null) { saved = []; savedBaseline = []; savedDirty = false; storageOk = true } else { const fresh = parseSaved(e.newValue); if (!fresh) return; saved = mergeSaved(fresh); savedBaseline = fresh; if (saved.length === fresh.length && saved.every((id) => fresh.includes(id))) { storageOk = true; savedDirty = false } else { try { localStorage.setItem('lokaFav', JSON.stringify(saved)); storageOk = true; savedDirty = false; savedBaseline = [...saved] } catch { storageOk = false; savedDirty = true } } }
  const ae2=document.activeElement, focusSel=ae2?.closest('#results') ? (ae2.dataset?.act ? '#results [data-act="'+ae2.dataset.act+'"]' : ae2.id ? '#'+ae2.id : '') : ''
  syncSavedLabels()
  if ($('#results')) $('#results').innerHTML = progResults(onlySaved)
  if (onlySaved && modalOpenerKey() && !document.querySelector(modalOpenerKey())) setModalOpenerKey('[data-act="saved"]')
  syncSavedLabels()
  if (focusSel) (document.querySelector(focusSel) || $('[data-act=saved]') || $('#find'))?.focus({ preventScroll: true })
  const saveBtn = document.querySelector('[data-act^="save:"]')
  if (saveBtn) { const id = +saveBtn.dataset.act.split(':')[1]; saveBtn.lastChild.textContent = saved.includes(id) ? (storageOk ? 'Hapus dari tersimpan di browser ini' : 'Hapus dari tersimpan sementara') : (storageOk ? 'Simpan program di browser ini' : 'Simpan sementara selama halaman terbuka') }
})
