export const months =
  'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')
export const pad = (n) => String(n).padStart(2, '0')
const witaFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar', year: 'numeric', month: '2-digit', day: '2-digit' })
let witaCache={bucket:-1,value:''}; export const wita = (now) => { if(now===undefined){const bucket=Math.floor(Date.now()/1000); if(witaCache.bucket===bucket)return witaCache.value; const value=wita(new Date()); witaCache={bucket,value}; return value} const p = Object.fromEntries(witaFmt.formatToParts(now).map((x) => [x.type, x.value])); return p.year + '-' + p.month + '-' + p.day }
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
  e.show === true &&
  e.status !== 'Batal' &&
  typeof e.name === 'string' &&
  e.name.trim() &&
  !e.name.trim().toLowerCase().startsWith('[contoh]') &&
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
const PLACEHOLDER_TEXT = new Set(['', 'belum ditentukan', 'belum dikonfirmasi', 'lokasi menyusul', 'menyusul', 'tba', 'tbd', 'n/a', '-', '—', '–', 'belum ada'])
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
          !PLACEHOLDER_TEXT.has(norm(e[k]).replace(/[.!?]+$/, '')) &&
          !['daring', 'online', 'pengurus inti loka eksplora'].includes(norm(e[k])) &&
          norm(e[k]) === norm(o[k])
        )
          tags.push(label + ' sama, cek jam')
      }
      return tags.length ? [{ o, tags }] : []
    })
}
const canonical = (v, seen = new Set()) => { if (typeof v === 'bigint') return 'bigint:' + v; if (!v || typeof v !== 'object') return typeof v==='number' && !Number.isFinite(v) ? String(v) : JSON.stringify(v); if (seen.has(v)) return '"[sirkular]"'; seen.add(v); const out = Array.isArray(v) ? '['+v.map(x=>canonical(x,seen)).join(',')+']' : '{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k],seen)).join(',')+'}'; seen.delete(v); return out }
export const knownText = (v) => { const t = String(v ?? '').trim(); return PLACEHOLDER_TEXT.has(t.toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '')) ? '' : t }
export const trioText = (entries) => { const list = Array.isArray(entries) ? entries : [entries]; const state = (k) => { const known = list.filter((e) => knownText(e?.[k])).length; return known === 0 ? 'none' : known === list.length ? 'all' : 'some' }; const room = state('room'), lead = state('lead'); if (room === 'none' && lead === 'none') return 'Jam, lokasi, dan petugas belum ditentukan'; const missing = ['jam', ...(room === 'none' ? ['lokasi'] : []), ...(lead === 'none' ? ['petugas'] : [])]; const partial = [...(room === 'some' ? ['lokasi sebagian belum ditentukan'] : []), ...(lead === 'some' ? ['petugas sebagian belum ditentukan'] : [])]; return missing.join(', ').replace(/^./, (c) => c.toUpperCase()) + ' belum ditentukan' + (partial.length ? '; ' + partial.join('; ') : '') }
export function ics(input, day = wita(), now = new Date()) {
  const raw = Array.isArray(input) ? input : [input]
  if (!raw.length || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day)) || new Date(day+'T00:00:00Z').toISOString().slice(0,10) !== day || !(now instanceof Date) || !Number.isFinite(now.getTime()) || raw.some((e)=>!e || typeof e!=='object' || Array.isArray(e) || !Number.isInteger(e.id) || e.id<1 || (e.pid!==undefined && (!Number.isInteger(e.pid)||e.pid<1)) || ['name','unit','cat','desc','lead','status'].some(k=>e[k]!==undefined&&e[k]!==null&&typeof e[k]!=='string') || (e.room!==undefined&&e.room!==null&&typeof e.room!=='string'&&!(typeof e.room==='number'&&Number.isFinite(e.room))))) throw Error('Jadwal belum terjadwal')
  const byId = new Map(); for (const e of raw) { const prev = byId.get(e.id); if (prev && canonical(prev) !== canonical(e)) throw Error('ID agenda duplikat dengan isi berbeda'); byId.set(e.id, e) }
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '')
  const list = [...byId.values()]
  if (!list.length || list.some((e) => !isPublic(e) || e.option || e.status === 'Ditunda' || e.end < day))
    throw Error('Jadwal belum terjadwal')
  const clean = (s) =>
    String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u0080-\u0084\u0086-\u009f\u200b-\u200f\u202a-\u202d\u202e\u2066-\u2069\ufeff]/g, '')
      .replace(/\\/g, '\\\\')
      .replace(/[\u0085\u2028\u2029]/g, '\\n')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/[,;]/g, (c) => '\\' + c)
  const eventRows = (e) => [
    'BEGIN:VEVENT',
    'UID:loka-2027-' + e.id + '@himakom.invalid',
    'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + e.start.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + plusOne(e.end).replaceAll('-', ''),
    'SUMMARY:' + clean((e.pid === 1 ? '[Pratinjau, kanal resmi tidak diumumkan] ' : '[Pratinjau, belum pengumuman resmi] ') + e.name + (/gelombang/i.test(e.name) ? ' (rentang rencana, bukan pendaftaran terus-menerus; kanal resmi tidak diumumkan; jam belum ditentukan)' : e.pid === 1 ? ' (kanal resmi tidak diumumkan; bukan undangan, keputusan, atau pengumuman resmi; jam belum ditentukan)' : ' (jam belum ditentukan)')),
    'SEQUENCE:0',
    'LOCATION:' + clean(knownText(e.room) || 'Belum ditentukan'),
    'DESCRIPTION:' + clean('Pratinjau rencana HIMAKOM 2027, belum situs resmi dan belum pengumuman resmi.' + (e.unit ? ' Unit penanggung jawab: ' + e.unit + (e.unit === 'PSDM' ? ' (Pengembangan Sumber Daya Mahasiswa)' : ['HARMONI','PADI'].includes(e.unit) ? ' (kepanjangan nama menunggu pengesahan)' : '') + '.' : '') + (e.cat && e.cat !== 'Lainnya' ? ' Kategori: ' + e.cat + '.' : '') + (e.desc ? ' ' + e.desc : '') + (e.pid === 1 ? ' Kanal OPREC (rekrutmen terbuka) tidak diumumkan di pratinjau ini.' + (/gelombang/i.test(e.name) ? ' Rentang tanggal rencana, bukan masa pendaftaran terus-menerus.' : '') : '') + ' ' + (() => { const knownRoom = knownText(e.room); const leadText = knownText(e.lead); if (!knownRoom && !leadText) return 'Jam, lokasi, dan petugas belum ditentukan.'; const missing = ['jam', ...(knownRoom ? [] : ['lokasi']), ...(leadText ? [] : ['petugas'])]; return missing.join(', ').replace(/^./, (c) => c.toUpperCase()) + ' belum ditentukan.' + (knownRoom ? ' Lokasi: ' + knownRoom + '.' : '') + (leadText ? ' Petugas: ' + leadText + '.' : '') })() + ' Tanggal dapat berubah. Data diperiksa 30 Desember 2026 dan berkas ini tidak memperbarui diri. Hapus entri lama sebelum impor ulang agar tidak dobel atau basi. Tautan di berkas ini membuka deployment pratinjau dan isinya dapat berbeda dari berkas ini, jadi periksa pengumuman resmi sebelum membuat komitmen.'),
    'STATUS:TENTATIVE',
    'URL:https://lokaeksplora-v3.vercel.app/#agenda/' + e.id,
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ]
  const rows = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HIMAKOM//Pratinjau Loka Eksplora//ID',
    'X-WR-CALNAME:' + clean('[Pratinjau rencana] Loka Eksplora 2027, belum pengumuman resmi'),
    'X-WR-CALDESC:' + clean('Pratinjau rencana, belum pengumuman resmi. Berkas ini hanya memuat tanggal terjadwal rencana yang belum berakhir; 3 opsi MUKER untuk satu kegiatan, entri Ditunda, dan tanggal lewat tidak termasuk. Kanal OPREC (rekrutmen terbuka) tidak diumumkan. Data diperiksa 30 Desember 2026 dan berkas tidak memperbarui diri. Hapus entri lama sebelum impor ulang agar tidak dobel atau basi.'),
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

const normCache = new Map()
export const normText = (value) => { const key = String(value ?? ''); const hit = normCache.get(key); if (hit !== undefined) return hit; const out = normTextRaw(key); if (normCache.size > 512) normCache.clear(); normCache.set(key, out); return out }
const normTextRaw = (value) =>
  String(value ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\bni+h+\b/g,'nih').replace(/\bdo+ng+\b/g,'dong').replace(/\b(ya+|sih+|deh+|lah+|aja+|kok+|kan+|tuh+|gitu+)\b/g,(m,w)=>w.startsWith('ya')?'ya':w.startsWith('sih')?'sih':w.startsWith('deh')?'deh':w.startsWith('lah')?'lah':w.startsWith('aja')?'aja':w.startsWith('kok')?'kok':w.startsWith('kan')?'kan':w.startsWith('tuh')?'tuh':'gitu')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const memo1 = (fn) => { const cache = new Map(); return (q) => { const key = String(q ?? ''); if (cache.has(key)) return cache.get(key); const out = fn(q); if (cache.size > 128) cache.clear(); cache.set(key, out); return out } }
export const PARTICLES = ['dong','ya','sih','nih','deh','lah','aja','kok','kan','tuh','gitu']
const SESSION_MONTHS = 'januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des'
const normalizeKindSession = (s) => String(s ?? '').toLowerCase().replace(/\b(audiensi|wawancara|outdoor|pengumuman|susulan)(\d+)\b/g,'$1 $2').replace(/\b(muker|opsi|gelombang|indoor|wawancara|audiensi|outdoor|pengumuman|susulan)\s+sesi(?:\s+|[-]?(?=\d))(?:ke[-\s]?)?(pertama|kesatu|kedua|ketiga|keempat|satu|dua|tiga|empat|\d+)\b/g,'$1 $2').replace(/\b(muker|opsi|gelombang|indoor)\s*(\d+)\s*[-–]\s*(\d+)(\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,k,a,b,mon)=>{const max=(k==='muker'||k==='opsi')?3:2;const na=+a,nb=+b;if(mon&&na>max)return m;if(na<1||nb>max||na>nb)return k+' sesiinvalid';const out=[];for(let i=na;i<=nb;i++)out.push(k==='muker'?'muker opsi '+i:k+' '+i);return out.join(' ')+(mon||'')}).replace(/\bmuker(\d+)\b/g,'muker opsi $1').replace(/\bmuker\s+0([123])(?!\d)(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/g,'muker opsi $1').replace(/\bmusyawarah kerja\s+(?:opsi\s+)?(?:ke[-\s]?)?(pertama|kesatu|satu|kedua|dua|ketiga|tiga|keempat|empat|\d+)\b(\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,w,mon)=>/^\d+$/.test(w)&&+w>3&&mon?'muker '+w+mon:'muker opsi '+({pertama:1,kesatu:1,satu:1,kedua:2,dua:2,ketiga:3,tiga:3,keempat:4,empat:4}[w]||w)+(mon||'')).replace(/\bmusyawarah kerja\b/g,'muker').replace(/\b(?:wawancara\s+)?susulan\s+(?:pertama|kesatu|ke[-\s]?1)\b/g,'wawancara susulan').replace(/\b(?:wawancara\s+)?susulan\s+1\b(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/g,'wawancara susulan').replace(/\bmuker\s+(?:ke[-\s]?)?(pertama|kesatu|satu|kedua|dua|ketiga|tiga|1|2|3)\b/g,(m,w)=>'muker opsi '+({pertama:1,kesatu:1,satu:1,kedua:2,dua:2,ketiga:3,tiga:3}[w]||w)).replace(/\b(wawancara|audiensi|outdoor|pengumuman)\s+(?:ke[-\s]?)?1\b/g,'$1 pertama').replace(/\b(gelombang|indoor|opsi|sesi)\s+(?:ke[-\s]?)?(satu|dua|tiga|empat|lima)\b/g,(m,k,w)=>k+' '+({satu:1,dua:2,tiga:3,empat:4,lima:5}[w])).replace(/\b(gelombang|indoor|opsi)(\d+)\b/g,'$1 $2')
  .replace(new RegExp('\\b(gelombang|indoor|opsi)\\s+(?:ke[-\\s]?)?(pertama|kesatu|kedua|ketiga|satu|dua|tiga|empat|lima|\\d+)(?:\\s*,\\s*(?:dan\\s*)?|\\s*(?:/|&|\\+|atau|dan)\\s*)(?:ke[-\\s]?)?(pertama|kesatu|kedua|ketiga|satu|dua|tiga|empat|lima|\\d+)(?:\\s*,\\s*(?:dan\\s*)?|\\s*(?:/|&|\\+|atau|dan)\\s*)(?:ke[-\\s]?)?(pertama|kesatu|kedua|ketiga|satu|dua|tiga|empat|lima|\\d+)\\b(?=\\s+(?:' + SESSION_MONTHS + '|muker)\\b|\\s*$)','g'), (m,k,a,b,c)=>{ const ord={pertama:1,kesatu:1,kedua:2,ketiga:3,satu:1,dua:2,tiga:3,empat:4,lima:5}; const ns=[a,b,c].map(x=>ord[x]||parseInt(x,10)), max=k==='opsi'?3:2; return ns.every(n=>n>=1&&n<=max) ? ns.map(n=>k+' '+n).join(' ') : (/\b(dan)\b|\//.test(m)||[a,b,c].some((x,i)=>ord[x]&&(ns[i]<1||ns[i]>max)) ? k+' sesiinvalid' : m) })
  .replace(new RegExp('\\b(gelombang|indoor|opsi)\\s+(?:ke[-\\s]?)?(pertama|kesatu|kedua|ketiga|satu|dua|tiga|empat|lima|\\d+)\\s*(dan|,|/|\\s)\\s*(?:ke[-\\s]?)?(pertama|kesatu|kedua|ketiga|satu|dua|tiga|empat|lima|\\d+)\\b(?=(\\s+(?:' + SESSION_MONTHS + ')\\b)|\\s*$)','g'), (m,k,a,sep,b,mon105)=>{ const ord0={satu:1,dua:2,tiga:3,empat:4,lima:5}; if(mon105&&sep===' '&&a.charCodeAt(0)>=48&&a.charCodeAt(0)<=57&&ord0[b]) return m; const ord={pertama:1,kesatu:1,kedua:2,ketiga:3,satu:1,dua:2,tiga:3,empat:4,lima:5}; const na=ord[a]||parseInt(a,10), nb=ord[b]||parseInt(b,10), max=k==='opsi'?3:2; return na>=1&&na<=max&&nb>=1&&nb<=max ? k+' '+na+' '+k+' '+nb : (sep.trim()==='dan'||sep.includes('/')||((na<1||na>max)&&ord[a])||((nb<1||nb>max)&&ord[b]) ? k+' sesiinvalid' : m) })
  .replace(/\b(gelombang|indoor|opsi)\s+(\d+)\s+dan\s+(\d+)\b/g, '$1 $2 $1 $3')
  .replace(/\b(gelombang|indoor|opsi)\s+(?:ke[-\s]?)?(pertama|kesatu|kedua|ketiga|keempat|kelima)\b/g, (m,k,w)=>k+' '+({pertama:1,kesatu:1,kedua:2,ketiga:3,keempat:4,kelima:5}[w]))
  .replace(/\b(gelombang|indoor|opsi)\s+ke[-\s]?(\d+)\b/g, (m,k,n)=>k+' '+parseInt(n,10))
  .replace(/\b(gelombang|indoor|opsi)\s+(0\d+)\b/g, (m,k,n)=>k+' '+parseInt(n,10))
  .replace(/\bsesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\s+dan\s+(?:sesi(?:\s+|[-]?))?(pertama|kesatu|kedua|0?[12])\s+lkmm\b/g,(m,a,b)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10))+' dan lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[b]||parseInt(b,10)))
  .replace(/\b(?:lkmm\s+)?pra dasar\s+sesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\b/g,(m,a)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10)))
  .replace(/\blkmm\s+sesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\b/g,(m,a)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10)))
  .replace(/\bsesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\s+lkmm\b/g,(m,a)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10)))

const WORD_NUM={nol:0,satu:1,dua:2,tiga:3,empat:4,lima:5,enam:6,tujuh:7,delapan:8,sembilan:9,sepuluh:10,sebelas:11}
const parseWordNum=(toks,i)=>{const t=toks[i];if(t===undefined)return null;if(Object.hasOwn(WORD_NUM,t)){if(WORD_NUM[t]>=2&&WORD_NUM[t]<=9&&toks[i+1]==='belas')return[10+WORD_NUM[t],2];if(WORD_NUM[t]>=2&&toks[i+1]==='puluh'){const u=toks[i+2];if(Object.hasOwn(WORD_NUM,u)&&WORD_NUM[u]>=1&&WORD_NUM[u]<=9)return[WORD_NUM[t]*10+WORD_NUM[u],3];return[WORD_NUM[t]*10,2]}return[WORD_NUM[t],1]}return null}
export const normalizeJamWords=(s)=>String(s??'').replace(/\b(jam|pukul)\s+([a-z0-9]+(?:\s+[a-z0-9]+){0,5})/gi,(m,mark,rest)=>{const toks=rest.toLowerCase().split(/\s+/);const parseNum=(i)=>/^\d+$/.test(toks[i]||'')?[parseInt(toks[i],10),1]:parseWordNum(toks,i);const fmt=(h,mi,tail)=>mark.toLowerCase()+' '+h+':'+String(mi).padStart(2,'0')+(tail.length?' '+tail.join(' '):'');if(toks[0]==='setengah'){const h=parseNum(1);if(!h)return m;const tail=toks.slice(1+h[1]);if(h[0]<1||h[0]>24)return fmt(24,30,tail);return fmt(h[0]===1?12:h[0]-1,30,tail)}const h=parseNum(0);if(!h)return m;let i=h[1];if(toks[i]==='kurang'){const mi=toks[i+1]==='seperempat'?[15,1]:parseNum(i+1);if(!mi)return m;const tail=toks.slice(i+1+mi[1]);if(h[0]<1||h[0]>24||mi[0]<1||mi[0]>59)return fmt(h[0]<1?24:h[0],mi[0]===0?60:mi[0],tail);const total=h[0]*60-mi[0];return fmt(Math.floor(total/60)%24,total%60,tail)}const lewat=toks[i]==='lewat';if(lewat)i++;const mi=i<toks.length?parseNum(i):null;if(lewat&&!mi)return m;let used=i+(mi?mi[1]:0);const tail=toks.slice(mi?used:i);const jam=mark.toLowerCase()+' '+h[0]+(mi?':'+String(mi[0]).padStart(2,'0'):'');return jam+(tail.length?' '+tail.join(' '):'')})
const WORD_MONTHS=new Set(['jan','januari','feb','februari','mar','maret','apr','april','mei','jun','juni','jul','juli','agu','ags','agustus','sep','sept','september','okt','oktober','nov','november','des','desember'])
const normalizeWordDates=(s)=>{const toks=String(s??'').toLowerCase().replace(/\b(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh)\s*[-–]\s*(?=[a-z0-9])/g,'$1 - ').replace(/\b(\d+)\s*[-–]\s*(?=(?:nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas)\b)/g,'$1 - ').split(/\s+/).filter(Boolean);const out=[];for(let i=0;i<toks.length;){const t=toks[i];const num=parseWordNum(toks,i);const prev=out[out.length-1];
 if(num&&WORD_MONTHS.has(toks[i+num[1]]||'')&&!['sesi','tahap','babak'].includes(prev)){out.push(String(num[0]),toks[i+num[1]]);i+=num[1]+1;continue}
 if(num&&['sampai','hingga','-','–'].includes(toks[i+num[1]]||'')){const n2=parseWordNum(toks,i+num[1]+1);if(n2&&WORD_MONTHS.has(toks[i+num[1]+1+n2[1]]||'')){out.push(String(num[0]));i+=num[1];continue}if(/^\d{1,2}$/.test(toks[i+num[1]+1]||'')&&WORD_MONTHS.has(toks[i+num[1]+2]||'')){out.push(String(num[0]));i+=num[1];continue}}
 if(WORD_MONTHS.has(t)){const n2=parseWordNum(toks,i+1);if(n2&&!['ribu','ratus'].includes(toks[i+1+n2[1]]||'')){out.push(t,String(n2[0]));i+=1+n2[1];continue}}
 out.push(t);i++}return out.join(' ')}
const parseExactRangeRaw=(q)=>{
  const s=normalizeWordDates(String(q??'').trim().toLowerCase())
  if(!s)return null
  const M='('+Object.keys({jan:1,januari:1,feb:1,februari:1,mar:1,maret:1,apr:1,april:1,mei:1,jun:1,juni:1,jul:1,juli:1,agu:1,ags:1,agustus:1,sep:1,sept:1,september:1,okt:1,oktober:1,nov:1,november:1,des:1,desember:1}).sort((a,b)=>b.length-a.length).join('|')+')'
  const alias={jan:1,januari:1,feb:2,februari:2,mar:3,maret:3,apr:4,april:4,mei:5,jun:6,juni:6,jul:7,juli:7,agu:8,ags:8,agustus:8,sep:9,sept:9,september:9,okt:10,oktober:10,nov:11,november:11,des:12,desember:12}
  const dim=[31,28,31,30,31,30,31,31,30,31,30,31]
  const mk=(d,mon)=>{const m=alias[mon];if(d<1||d>dim[m-1])return null;return '2027-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
  const badYear=(y)=>y&&y!=='2027'&&y!=='27'
  if(new RegExp('\\d{1,2}\\s*[-–]\\s*\\d{1,2}\\s+'+M+'\\s+(?:tahun\\s+)?(\\d{4}|\\d{2})\\b').test(s)&&badYear(s.match(new RegExp('\\d{1,2}\\s*[-–]\\s*\\d{1,2}\\s+'+M+'\\s+(?:tahun\\s+)?(\\d{4}|\\d{2})\\b'))[2]))return{invalid:true,rest:''}
  if(new RegExp('\\d{1,2}\\s+'+M+'\\s+(?:tahun\\s+)?(\\d{4}|\\d{2})\\b').test(s)&&badYear(s.match(new RegExp('\\d{1,2}\\s+'+M+'\\s+(?:tahun\\s+)?(\\d{4}|\\d{2})\\b'))[2])&&/(?:[-–]|sampai|hingga|s\.d\.?|s\/d\.?)\s*\d{1,2}\s+/.test(s))return{invalid:true,rest:''}
  const cleanRest=(x)=>x.replace(/\b(?:besok|lusa|(?:hari|minggu|pekan|bulan)\s+(?:ini|depan|lalu))\b/g,' ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim().split(' ').filter(t=>t&&!['agenda','kegiatan','program','tanggal','jadwal','acara','event','tgl','pada','kapan','berapa','apa','ada','saja','sampai','hingga','dan','di','ke','dari','yang','untuk','semua','seluruh','tahun','2027'].includes(t)).join(' ')
  let hit=s.match(new RegExp('^(.*?\\s)?(\\d{1,2})\\s*[-–]\\s*(\\d{1,2})\\s+'+M+'(?:\\s+(?:2027|27))?(\\s+.*)?$'))
  let d1,d2,m1,m2,rest
  if(hit){if(((/\b(indoor|sesi)\s*$/.test(hit[1]||'')&&+hit[2]>=1&&+hit[2]<=2&&+hit[3]>=1&&+hit[3]<=2)||(/\bopsi\s*$/.test(hit[1]||'')&&+hit[2]>=1&&+hit[2]<=3&&+hit[3]>=1&&+hit[3]<=3)||(/\bgelombang\s*$/.test(hit[1]||'')&&+hit[2]<=2))||(/\bmuker\s*$/.test(hit[1]||'')&&+hit[2]>=1&&+hit[2]<=3&&+hit[3]>=1&&+hit[3]<=3))return null;d1=+hit[2];d2=+hit[3];m1=m2=hit[4];rest=cleanRest((hit[1]||'')+' '+(hit[5]||''))}
  else if((hit=s.match(new RegExp('^(.*?\\s)?(\\d{1,2})\\s+'+M+'(?:\\s+(?:2027|27))?\\s*(?:[-–]|sampai(?:\\s+dengan)?|hingga(?:\\s+dengan)?|s\\.d\\.?|s/d\\.?)\\s*(\\d{1,2})\\s+'+M+'(?:\\s+(?:2027|27))?(\\s+.*)?$')))){d1=+hit[2];m1=hit[3];d2=+hit[4];m2=hit[5];rest=cleanRest((hit[1]||'')+' '+(hit[6]||''))}
  else if((hit=s.match(new RegExp('^(.*?\\s)?(\\d{1,2})\\s+(?:sampai(?:\\s+dengan)?|hingga(?:\\s+dengan)?|s\\.d\\.?|s/d\\.?)\\s*(\\d{1,2})\\s+'+M+'(?:\\s+(?:2027|27))?(\\s+.*)?$')))){if(((/\b(indoor|sesi)\s*$/.test(hit[1]||'')&&+hit[2]>=1&&+hit[2]<=2&&+hit[3]>=1&&+hit[3]<=2)||(/\bopsi\s*$/.test(hit[1]||'')&&+hit[2]>=1&&+hit[2]<=3&&+hit[3]>=1&&+hit[3]<=3)||(/\bgelombang\s*$/.test(hit[1]||'')&&+hit[2]<=2))||(/\bmuker\s*$/.test(hit[1]||'')&&+hit[2]>=1&&+hit[2]<=3&&+hit[3]>=1&&+hit[3]<=3))return null;d1=+hit[2];d2=+hit[3];m1=m2=hit[4];rest=cleanRest((hit[1]||'')+' '+(hit[5]||''))}
  else return null
  const start=mk(d1,m1),end=mk(d2,m2)
  if(!start||!end||start>end)return{invalid:true,rest}
  return{start,end,rest}
}
export const parseExactRange = memo1(parseExactRangeRaw)
export const relativeQuery = (query) => { if(!/\b(besok|lusa)\b|\b(hari|minggu|bulan|pekan) (ini|depan|lalu)\b/.test(normText(query))) return false; return !(parsePureDate(query)?.iso || extractDate(query)?.date?.iso || parseExactRange(query)?.start) }

const normalizeJamChain=(input)=>{let s=String(input??'').replace(/\b(jam|pukul)\s*(\d{1,2},\d{1,2}(?:\s*,\s*\d{1,2},\d{1,2})+)(?!\s*,\s*\d)\b/gi,(m,mark,chain)=>{const toks104=chain.split(',').map(x=>x.trim()); const pairs=[]; for(let i104=0;i104<toks104.length;i104+=2)pairs.push(toks104[i104]+','+toks104[i104+1]); const ok=toks104.length%2===0&&pairs.every(x=>{const[h,mi]=x.split(',').map(Number);return h<=23&&mi<=59}); return ok?mark+' '+pairs.join(' dan '):mark+' 24'}).replace(/\b(jam|pukul)\s*(\d{1,2}[:.]\d{1,2}(?:\s*,\s*\d{1,2}[:.]\d{1,2}){1,2})\b/gi,(m,mark,chain)=>mark+' '+chain.split(',').map(x=>x.trim()).join(' dan ')).replace(/(?<![\d:])(\d{1,2}:\d{1,2}(?:\s*,\s*\d{1,2}:\d{1,2}){1,2})(?!\d)/g,(m,chain)=>chain.split(',').map(x=>x.trim()).join(' dan ')).replace(/\b(jam|pukul)\s*(\d{1,2}(?:\s*,\s*\d{1,2}){2,})(\s+(?:pagi|siang|sore|malam|wib|wita|wit)\b)?/gi,(m,mark,chain,per)=>{const ns=chain.split(',').map(x=>+x.trim());if(ns[1]>=24&&ns[1]<=59&&ns[0]<=23&&ns.slice(2).every(n=>n<=23))return mark+' '+ns[0];if(ns.some(n=>n>23))return mark+' 24';return mark+' '+ns[0]+(per||'')}).replace(/\b(jam|pukul)\s+([a-z]+(?:\s+[a-z]+)?)\s*,\s*/gi,(m,mark,w)=>mark+' '+w+' dan ');for(let i101=0;i101<4;i101++){const prev101=s;s=s.replace(/(\b(?:jam|pukul)\b[\w\s]*?)\s*,\s*(?=[a-z])/gi,'$1 dan ');if(s===prev101)break}const months=new Set(['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember','jan','feb','mar','apr','jun','jul','agu','ags','sep','sept','okt','nov','des']);const periods=new Set(['pagi','siang','sore','malam','wib','wita','wit']);return s.replace(/\b(jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?((?:\s*(?:dan|atau)\s+|,\s+)[\s\S]*?)?(?=\s+(?:oprec|muker|lkmm|gelombang|indoor|opsi|wawancara)\b|$)/gi,(whole,mark,h0,mi0,tail)=>{if(!tail)return whole;const toks=tail.trim().split(/\s+/);let i=0;const times=[[+h0,mi0===undefined?null:+mi0]];let consumed=0;while(i<toks.length){let j=i;if(toks[j]===','){j++}else if(toks[j].endsWith(',')){toks[j]=toks[j].slice(0,-1);if(!toks[j])j++}else if(['dan','atau'].includes(toks[j]))j++;else break;if(j>=toks.length)break;let h=null,mi=null,next=j;const dm=toks[j].match(/^(\d{1,2})(?:[:.,](\d{1,2}))?,?$/);if(dm){h=+dm[1];mi=dm[2]===undefined?null:+dm[2];next=j+1}else{const w=parseWordNum(toks,j);if(!w)break;h=w[0];next=j+w[1];if(next<toks.length&&!periods.has(toks[next])&&!months.has(toks[next])&&!['dan','atau'].includes(toks[next])){const wm=parseWordNum(toks,next);if(wm){mi=wm[0];next+=wm[1]}}}let k=next;if(k<toks.length&&periods.has(toks[k]))k++;if(k<toks.length&&months.has(toks[k]))break;times.push([h,mi]);consumed=k;i=k}if(times.length<2)return whole;const rest=toks.slice(consumed).join(' ');const bad=times.some(([h,mi])=>h>23||(mi!==null&&mi>59));return mark.toLowerCase()+' '+(bad?'24':h0)+(rest?' '+rest:'')})}
export const wordMatch = (haystack, query) => {
  if (relativeQuery(query)) return false
  if (['status ditunda','kategori lainnya'].includes(normText(query).replace(/\bstatusnya\b/g,'status').split(' ').filter(t=>t&&!PARTICLES.includes(t)&&!['tolong','apa','saja','aja','ada'].includes(t)).join(' '))) return false
  const exactRange=parseExactRange(query); if(exactRange){ if(exactRange.invalid)return false; const hay=normText(haystack); const mn=['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember']; const d1=+exactRange.start.slice(8),d2=+exactRange.end.slice(8),mm1=mn[+exactRange.start.slice(5,7)-1],mm2=mn[+exactRange.end.slice(5,7)-1]; const seq=mm1===mm2?d1+' '+d2+' '+mm1:d1+' '+mm1+' '+d2+' '+mm2; if(!hay.includes(seq))return false; if(!exactRange.rest)return true; query=exactRange.rest }
  if (String(query ?? '').trim() && !normText(query)) return false
  const words = normText(haystack).split(' ').filter(Boolean)
  const monthAbbr = { januari: 'jan', februari: 'feb', maret: 'mar', april: 'apr', mei: 'mei', juni: 'jun', juli: 'jul', agustus: 'agu', september: 'sep', oktober: 'okt', november: 'nov', desember: 'des' }
  const abbrs = new Set(Object.values(monthAbbr))
  const stop = new Set(['dan', 'di', 'ke', 'dari', 'yang', 'untuk', 'pada', 'kapan', 'berapa', 'apa', 'itu', 'dimana', 'mana', 'bagaimana', 'siapa', 'kenapa', 'ada', 'saja', 'juga', 'atau', 'dengan', 'ini', 'adalah', 'cara', 'cari', 'lihat', 'tampilkan', 'tolong', 'sampai', 'gimana', 'detail', 'tentang', 'seputar', ...PARTICLES])
  const jamCont=/\b(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:dan|atau|,\s+)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?\b(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/g; const rawQuery = normalizeJamChain(normalizeJamWords(String(query ?? '').toLowerCase())).replace(jamCont,(m,h1,mi1,h2,mi2)=>+h1<=23&&+h2<=23&&(mi1===undefined||+mi1<=59)&&(mi2===undefined||+mi2<=59)?' ':m).replace(jamCont,(m,h1,mi1,h2,mi2)=>+h1<=23&&+h2<=23&&(mi1===undefined||+mi1<=59)&&(mi2===undefined||+mi2<=59)?' ':m).replace(/^\s*(\d{1,2}),(\d)\s*$/,(m,h,mi)=>+h>12&&+h<=23?' ':m).replace(/\b(\d{1,2}),(\d)\s+(?:pagi|siang|sore|malam|wib|wita|wit)\b/g,(m,h,mi)=>+h<=23?' ':m).replace(/\b(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?\b(\s*(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,h,mi,mon)=>mon&&mi===undefined?m:(+h<=23&&(mi===undefined||+mi<=59)?' '+(mon?mon.trim():''):m)).replace(/\b(\d{1,2})[:.](\d{1,2})\s+(?:pagi|siang|sore|malam|wib|wita|wit)\b/g,(m,h,mi)=>+h<=23&&+mi<=59?' ':m).replace(/\b(\d{1,2})\s+(?:pagi|siang|sore|malam)\b/g,(m,h)=>+h<=23?' ':m).replace(/(?<![\d.,])(\d{1,2}),(\d{2})(?![\d.,])/g,(m,h,mi)=>+h<=23&&+mi<=59?' ':m).replace(/(?<![\d.])(\d{1,2}):(\d{1,2})(?![\d.])/g,(m,h,mi)=>+h<=23&&+mi<=59?' ':m).replace(/(?<![\d.])(\d{1,2})\.(\d{2})(?![\d.])/g,(m,h,mi)=>+h<=23&&(+mi===0||+mi>12)&&+mi<=59?' ':m).replace(/\bsesi[-]?(0?[12])\b/g,(m111,n111)=>'sesi '+parseInt(n111,10)).replace(/\bsesi(?:\s+(?:ke[-\s]?0?1|01|satu|kesatu|pertama|1)|[-]?0?1)\b/g,'sesi pertama')
  let tokens = normText(normalizeKindSession(rawQuery)).replace(/\brekrutmen terbuka\b/g,'oprec').replace(/\bopen recruitment\b/g,'oprec').replace(/\brecruitment\b/g,'oprec').replace(/\b(registrasi|register|formulir)\b/g,'pendaftaran').replace(/\bprogram kerja\b/g,'proker').split(' ').filter(Boolean).flatMap((t) => t === 'proker' ? ['program'] : t === 'ig' ? ['instagram'] : t === 'website' ? ['web'] : t === 'badminton' ? ['bulu','tangkis'] : (t === 'running' || t === 'jogging') ? ['lari'] : t === 'basketball' ? ['basket'] : t === 'muk' ? ['muker'] : t === 'op' ? ['oprec'] : t === 'lkm' ? ['lkmm'] : t === 'io' ? ['iot'] : t === 'ags' ? ['agustus'] : t === 'sept' ? ['september'] : [t]).map((t)=>t.endsWith('nya')&&t.length>=7&&!['hanya','punya','sebenarnya','akhirnya','misalnya'].includes(t)?t.slice(0,-3):t)
  if (!tokens.length) return false
  if (tokens.length > 1) { const generic = new Set(['jadwal','tanggal','bulan','hari','waktu','acara','kegiatan','event','tgl','mulai','dimulai','dibuka','buka','pembukaan','himakom','program','penanggung','tanggung','jawab','daftar','departemen','unit','divisi','bidang','semua','seluruh','agenda','kalender','tahun','2027','jam','pukul','pagi','siang','sore','malam','dinihari','status','kategori','lokasi','tempat']); const kept = tokens.filter((t) => !stop.has(t) && !generic.has(t)); tokens = kept.length ? kept : tokens.filter((t) => !stop.has(t)); if (!tokens.length) return false }
  else if (stop.has(tokens[0])) return false
  return tokens.every((token) => {
    if (monthAbbr[token]) return words.includes(token) || words.includes(monthAbbr[token])
    if (abbrs.has(token)) return words.includes(token) || words.includes(Object.keys(monthAbbr).find(k=>monthAbbr[k]===token))
    if (token === 'tari' || token === 'info' || token === 'visi' || token === 'dokumen') return words.includes(token)
    return words.some((word) => word === token || (token.length >= 3 && word.startsWith(token)))
  })
}
const DATE_ALIAS = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, ags: 8, agustus: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, nov: 11, november: 11, des: 12, desember: 12 }
const DATE_MONTH = Object.keys(DATE_ALIAS).sort((a,b)=>b.length-a.length).join('|')
const dateResult = (d, m, y) => {
  const dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (y !== 2027 || m < 1 || m > 12 || d < 1 || d > dim[m - 1]) return { invalid: true }
  return { iso: '2027-' + pad(m) + '-' + pad(d) }
}
const normalizeSession = (s) => normalizeKindSession(s).replace(/\bsesi[-]?(0?[12])\b/g,(m111,n111)=>'sesi '+parseInt(n111,10)).replace(/\bsesi[-]?(0?[0-9])\b/g,'sesi $1').replace(/\bsesi\s+(?:ke[-\s]?0?1|01|satu|kesatu|pertama|1)\b/g,'sesi pertama').replace(/\b(sesi|tahap|babak)\s+ke[-\s]?\d+\b/g, '$1')
const parsePureDateRaw = (q) => {
  const s = normalizeWordDates(String(q ?? '').trim().toLowerCase()).replace(/^[\s"'()\[\]{}!?.,;:]+|[\s"'()\[\]{}!?.,;:]+$/g,'')
  if (!s) return null
  let hit
  if ((hit = s.match(new RegExp('^(\\d{1,2})[\\s,./-]+(' + DATE_MONTH + '),?(?:[\\s,./-]+(\\d{4}|\\d{2}))?$')))) return dateResult(+hit[1], DATE_ALIAS[hit[2]], hit[3] ? (hit[3].length === 2 ? 2000 + +hit[3] : +hit[3]) : 2027)
  if ((hit = s.match(new RegExp('^(' + DATE_MONTH + ')[\\s,./-]+(\\d{1,2}),?(?:[\\s,./-]+(\\d{4}|\\d{2}))?$')))) return dateResult(+hit[2], DATE_ALIAS[hit[1]], hit[3] ? (hit[3].length === 2 ? 2000 + +hit[3] : +hit[3]) : 2027)
  if ((hit = s.match(new RegExp('^(\\d{1,2})(' + DATE_MONTH + ')(\\d{4}|\\d{2})?$')))) return dateResult(+hit[1], DATE_ALIAS[hit[2]], hit[3] ? (hit[3].length === 2 ? 2000 + +hit[3] : +hit[3]) : 2027)
  if ((hit = s.match(new RegExp('^(' + DATE_MONTH + ')(\\d{1,2})(\\d{4}|\\d{2})?$')))) return dateResult(+hit[2], DATE_ALIAS[hit[1]], hit[3] ? (hit[3].length === 2 ? 2000 + +hit[3] : +hit[3]) : 2027)
  if ((hit = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return dateResult(+hit[3], +hit[2], +hit[1])
  if ((hit = s.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}|\d{2}))?$/))) return dateResult(+hit[1], +hit[2], hit[3] ? (hit[3].length === 2 ? 2000 + +hit[3] : +hit[3]) : 2027)
  return null
}
export const parsePureDate = memo1(parsePureDateRaw)
const extractDateRaw = (q) => {
  if (jamInvalidAny(q) && /\b(?:jam|pukul)\b[^]*\b(?:dan|atau)\b/.test(String(q ?? '').toLowerCase())) return null; const jamChainSrc = jamInvalidAny(q) ? String(q ?? '') : normalizeJamChain(normalizeJamWords(String(q ?? '').trim().toLowerCase())); const hadRelative = /\b(?:besok|lusa|(?:hari|minggu|pekan|bulan)\s+(?:ini|depan|lalu))\b/.test(String(q ?? '').toLowerCase()); const orig = normalizeSession(normalizeWordDates(jamChainSrc).replace(/\bdan\s+lalu\b/g,'dan').replace(/\bminggu\s+(depan|ini|lalu)\b/g,'pekan').replace(/\b(?:besok|lusa|(?:hari|pekan|bulan)\s+(?:ini|depan|lalu))\b/g,' ').replace(/\b(?:hari\s+)?(senin|selasa|rabu|kamis|jumat|sabtu|minggu)\s*(?:hingga(?:\s+dengan)?|sampai\s+dengan|s\/d\.?|s\.d\.?|sd\.?|[-–—\/&])\s*(?:hari\s+)?(senin|selasa|rabu|kamis|jumat|sabtu|minggu)\b/g,'$1 sampai $2')).replace(/^[\s"'()\[\]{}!?.,;:]+|[\s"'()\[\]{}!?.,;:]+$/g,'')
  const hasMonth = new RegExp('\\b(?:'+DATE_MONTH+')\\b').test(orig)
  let s = orig.replace(/\b(?:jam|pukul)\s*(\d{1,2}),(\d{1,2})\s*(?:pagi|siang|sore|malam|wib|wita|wit)?\b(\s*(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,h,mi,mon)=>+h<=23&&+mi<=59?' '+(mon?mon.trim():''):m).replace(/\b(\d{1,2}),(\d{1,2})\s+(?:pagi|siang|sore|malam|wib|wita|wit)\b/g,(m,h,mi)=>+h<=23&&+mi<=59?' ':m).replace(/(\b\d{1,2}[\s,./-]+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)(?:[\s,./-]+(?:2027|27))?)\s+(\d{1,2}),(\d{1,2})\b/g,(m,d,h,mi)=>+h<=23&&+mi<=59?d:m).replace(/\b(\d{1,2})[:.](\d{1,2})\s+(?:pagi|siang|sore|malam|wib|wita|wit)\b/g,(m,h,mi)=>+h<=23&&+mi<=59?' ':m).replace(/\b(?:jam|pukul)\s*(\d{1,2})(?:[:.](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?\b(\s*(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,h,mi,mon)=>mon&&mi===undefined?m:(+h<=23&&(mi===undefined||+mi<=59)?' '+(mon?mon.trim():''):m)).replace(/(?<![\d.])(\d{1,2})[:.](\d{2})(?![\d.])/g,(m,h,mi)=>+h<=23&&+mi<=59&&(hasMonth||+mi===0||+mi>12)?' ':m).replace(/\s+/g,' ').trim()
  s = s.replace(new RegExp('(\\b\\d{1,2}[\\s,./-]+(?:'+DATE_MONTH+')(?:[\\s,./-]+(?:2027|27))?)\\s+(\\d{1,2})\\s+(?:pagi|siang|sore|malam)\\b','g'),(m,d,h)=>+h<=23?d:d+' 99')
  for (let i=0;i<3;i++) { const dm=s.match(new RegExp('^(.*?\\s)?(\\d{1,2})\\s*(?:,|dan)\\s*(?=\\d{1,2}[\\s,./-]+(?:'+DATE_MONTH+')\\b)')); if(!dm || +dm[2]<1 || +dm[2]>31 || /\b(gelombang|indoor|opsi|sesi|tahap|babak)\s*$/.test(dm[1]||'')) break; s=((dm[1]||'')+s.slice(dm[0].length)).replace(/\s+/g,' ').trim() }
  if (!s) return null
  if (/\b(?:gelombang|indoor|opsi|wawancara|audiensi|outdoor)\s+(?:pertama|kesatu|kedua|ketiga|\d+)\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\s*(?:,|\/|dan)\s*(?:(?:gelombang|indoor|opsi|wawancara|audiensi|outdoor)\s+)?(?:pertama|kesatu|kedua|ketiga|\d+)\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b/.test(s)) return null
  if (parsePureDate(s)) return s !== orig || hadRelative ? { date: parsePureDate(s), rest: '' } : null
  const patterns = [
    new RegExp('\\b\\d{1,2}[\\s,./-]+(?:' + DATE_MONTH + '),?(?:[\\s,./-]+(?:\\d{4}|\\d{2}))?\\b'),
    new RegExp('\\b(?:' + DATE_MONTH + ')[\\s,./-]+\\d{1,2},?(?:[\\s,./-]+(?:\\d{4}|\\d{2}))?\\b'),
    /\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/,
    /\b\d{1,2}[/.-]\d{1,2}(?:[/.-](?:\d{4}|\d{2}))?\b/,
    new RegExp('\\b\\d{1,2}(?:' + DATE_MONTH + ')(?:\\d{4}|\\d{2})?\\b'),
    new RegExp('\\b(?:' + DATE_MONTH + ')\\d{1,2}(?:\\d{4}|\\d{2})?\\b'),
  ]
  for (const re of patterns) {
    const hit = s.match(re)
    if (!hit) continue
    const before = s.slice(0, hit.index).trim().split(' ').pop()
    if (['gelombang','indoor','sesi','opsi','tahap','babak'].includes(before)) continue
    let rest = (s.slice(0, hit.index) + ' ' + s.slice(hit.index + hit[0].length)).replace(/[^a-z0-9]+/g,' ').replace(/\s+/g, ' ').trim()
    rest = rest.split(' ').filter((t) => !['agenda','kegiatan','program','tanggal','jadwal','acara','event','tgl','bulan','hari','waktu','pada','kapan','berapa','apa','ada','saja','juga','atau','dengan','ini','adalah','cara','cari','lihat','tampilkan','tolong','sampai','hingga','pekan','senin','selasa','rabu','kamis','jumat','sabtu','minggu','jam','pukul','pagi','siang','sore','malam','dinihari','semua','seluruh','dan','di','ke','dari','yang','untuk','itu','departemen','unit','penanggung','jawab',...PARTICLES].includes(t)).join(' ')
    if (!rest && !s.slice(0, hit.index).trim() && !s.slice(hit.index + hit[0].length).trim()) return null
    const date = parsePureDate(hit[0]); const dayNames=['minggu','senin','selasa','rabu','kamis','jumat','sabtu']; const dayRange=/\b(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu)\s+(?:sampai|hingga|s\/d|s\.d\.|sd\.?)\s+(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu)\b/.test(s); const dayTok=dayRange?null:s.split(' ').find(t=>dayNames.includes(t)); if(date?.iso && dayTok && dayNames[new Date(date.iso+'T00:00:00Z').getUTCDay()]!==dayTok) { const expectedDay=dayNames[new Date(date.iso+'T00:00:00Z').getUTCDay()]; const monthNames=['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember']; return { date:{invalid:true,dayMismatch:true,expectedDay,givenDay:dayTok,dayLabel:+date.iso.slice(8)+' '+monthNames[+date.iso.slice(5,7)-1]+' 2027'}, rest } }
    return { date, rest }
  }
  return null
}


export const extractDate = memo1(extractDateRaw)

// v106 shorthand sesi telanjang plus satu tanggal eksplisit
const shorthand106 = (rawInput) => {
  let raw = String(rawInput ?? '').trim().toLowerCase().replace(/,\s*(?=(?:dan|atau)\b)/g, ' ').replace(/\b(gelombang|indoor|opsi|muker(?:\s+opsi)?|musyawarah kerja(?:\s+opsi)?)\s+sesi(?:\s+|[-]?(?=\d))(?=(?:ke[-\s]?)?(?:\d|pertama|kesatu|kedua|ketiga|keempat|kelima|satu|dua|tiga|empat|lima)\b)/g, '$1 ')
  if (/\b(?:jam|pukul)\b/.test(raw) && !jamInvalidAny(raw)) raw = normalizeJamWords(raw).replace(/\s+(?:jam|pukul)\s*\d{1,2}(?:[:.,]\d{1,2})?(?:\s*(?:pagi|siang|sore|malam|wib|wita|wit))?(?=\s+(?:dan|atau)\b|\s*$)/g, '').replace(/^(?:jam|pukul)\s*\d{1,2}(?:[:.,]\d{1,2})?(?:\s*(?:pagi|siang|sore|malam|wib|wita|wit))?\s+(?=(?:dan|atau|gelombang|indoor|opsi|muker|musyawarah kerja|oprec|lkmm|sesi)\b)/, '').replace(/\s+/g, ' ').trim()
  const ord106 = { pertama:1, kesatu:1, kedua:2, ketiga:3, keempat:4, kelima:5, satu:1, dua:2, tiga:3, empat:4, lima:5 }
  const numTok = '(?:ke[-\\s]?)?(\\d{1,2}|pertama|kesatu|kedua|ketiga|keempat|kelima|satu|dua|tiga|empat|lima)'
  const kindTok = '(gelombang|indoor|opsi|muker(?:\\s+opsi)?|musyawarah kerja(?:\\s+opsi)?)'
  const maxOf = (k) => /^(opsi|muker|musyawarah)/.test(k) ? 3 : 2
  const canon = (k) => k.startsWith('musyawarah') || k.startsWith('muker') ? 'muker opsi' : k
  const restOf = (prefix, kind, n) => ((prefix ? prefix + ' ' : '') + canon(kind) + ' ' + n).trim()
  const parseTail = (tail) => {
    tail = tail.trim()
    if (/[-–]|\bsampai\b|\bhingga\b/.test(tail)) { const r = parseExactRange(tail); if (r && !r.rest) return r.invalid ? { invalid:true } : { start:r.start, end:r.end, exact:true }; if (r?.invalid) return { invalid:true } }
    const pure = parsePureDate(tail); if (pure) return pure.invalid ? { invalid:true } : { start:pure.iso, end:pure.iso, exact:false }
    const mixed = extractDate(tail); if (mixed?.date && !mixed.rest) return mixed.date.invalid ? { invalid:true } : { start:mixed.date.iso, end:mixed.date.iso, exact:false }
    return null
  }
  // hyphen sesi plus tanggal: gelombang 1-2 20 januari
  const hy = raw.match(new RegExp('^((?:oprec|lkmm)\\s+)?' + kindTok + '\\s+(\\d)\\s*[-–]\\s*(\\d)\\s+(.+)$'))
  if (hy) { const tail = parseTail(hy[5]); if (!tail) return null; if (tail.invalid || +hy[3] < 1 || +hy[4] < 1 || +hy[3] > maxOf(hy[2]) || +hy[4] > maxOf(hy[2])) return { invalid:true }; return { atoms:[{sessionOnly:true,start:null,end:null,rest:restOf(hy[1]?.trim(),hy[2],+hy[3]),exact:false},{start:tail.start,end:tail.end,rest:restOf(hy[1]?.trim(),hy[2],+hy[4]),exact:tail.exact}] } }
  const parts = raw.split(/\s+(?:dan|atau)\s+|,\s*(?=\d|(?:sesi|pertama|kesatu|kedua|ketiga|keempat|satu|dua|tiga|empat|gelombang|indoor|opsi|muker|musyawarah)\b)/).map(x=>x.trim()).filter(Boolean)
  if (parts.length < 2) return null
  const classify = (part) => {
    let m = part.match(new RegExp('^((?:oprec|lkmm)\\s+)?' + kindTok + '\\s+' + numTok + '$'))
    if (m) return { type:'session', prefix:m[1]?.trim()||'', kind:m[2], n:ord106[m[3]]||+m[3] }
    m = part.match(new RegExp('^((?:oprec|lkmm)\\s+)?' + kindTok + '\\s+' + numTok + '\\s+(.+)$'))
    if (m) { const tail = parseTail(m[4]); if (tail) return { type:'dated', prefix:m[1]?.trim()||'', kind:m[2], n:ord106[m[3]]||+m[3], tail } }
    m = part.match(new RegExp('^(?:sesi(?:\\s+|[-]?(?=\\d)))?' + numTok + '$'))
    if (m) return { type:'bare', n:ord106[m[1]]||+m[1] }
    m = part.match(new RegExp('^(?:sesi(?:\\s+|[-]?(?=\\d)))?' + numTok + '\\s+(.+)$'))
    if (m) { const tail = parseTail(m[2]); if (tail) return { type:'bareDated', n:ord106[m[1]]||+m[1], tail } }
    return null
  }
  const items107 = parts.map(classify)
  if (items107.some((x) => !x)) return null
  const kinds107 = items107.filter((x) => x.kind)
  if (!kinds107.length) return null
  const kind = kinds107[0].kind
  if (kinds107.some((x) => canon(x.kind) !== canon(kind))) return null
  if (!items107.some((x) => x.tail)) return null
  const build = (x, kind, prefix) => {
    const n = x.n; if (n >= 10) return null
    if (x.tail?.invalid || n < 1 || n > maxOf(kind)) return { invalid:true }
    if (x.type === 'session' || x.type === 'bare') return { atom:{sessionOnly:true,start:null,end:null,rest:restOf(x.prefix||prefix,kind,n),exact:false} }
    return { atom:{start:x.tail.start,end:x.tail.end,rest:restOf(x.prefix||prefix,kind,n),exact:x.tail.exact} }
  }
  const prefix = items107.find((x) => x.prefix)?.prefix || ''
  const built107 = items107.map((x) => build(x, kind, prefix))
  if (built107.some((x) => !x)) return null
  if (built107.some((x) => x.invalid)) return { invalid:true }
  return { atoms:built107.map((x) => x.atom) }
}

let dateUnionCache = { key: '', value: null }
export const parseDateUnion = (q) => {
  let raw = String(q ?? '').trim().toLowerCase().replace(/,\s*(?=(?:dan|atau)\b)/g, ' '); if (/\b(?:jam|pukul)\b/.test(raw) && !jamInvalidAny(raw)) raw = normalizeJamWords(raw).replace(/\s+(?:jam|pukul)\s*\d{1,2}(?:[:.,]\d{1,2})?(?:\s*(?:pagi|siang|sore|malam|wib|wita|wit))?(?=\s+(?:dan|atau)\b|\s*$)/g, '').replace(/\s+/g, ' ').trim()
  if (dateUnionCache.key === raw) return dateUnionCache.value
  const done = (value) => { dateUnionCache = { key: raw, value }; return value }
  const short106 = shorthand106(raw); if (short106) return done(short106)
  if (!/\b(?:dan|atau)\b|,/.test(raw)) return done(null)
  if (/\b(sesi|tahap|babak|jam|pukul)\b/.test(raw)) return done(null)
  const sessionKw = /\b(gelombang|indoor|opsi|wawancara|audiensi|outdoor|pengumuman|susulan)\b/.test(raw)
  const parts = raw.split(/\s+(?:dan|atau)\s+|,\s*(?=\d|(?:nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|gelombang|indoor|opsi|muker|wawancara|audiensi|outdoor|pengumuman|susulan)\b)/).map((x) => x.trim()).filter(Boolean)
  if (parts.length < 2) return done(null)
  if (parts.some((part) => sessionInvalidIntrinsic(part))) return done({ invalid: true })
  const sessMonth = (part) => { const m = part.match(/^(?:oprec |lkmm )?(gelombang|indoor|opsi) (\d+) (?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/); return !!m && +m[2] >= 1 && +m[2] <= (m[1] === 'opsi' ? 3 : 2) }
  if (parts.every(sessMonth)) return done(null)
  const explicitDate = (part) => { const p105 = normalizeWordDates(part); return new RegExp('\\b\\d{1,2}[\\s,./-]+(?:' + DATE_MONTH + ')\\b').test(p105) || new RegExp('\\b(?:' + DATE_MONTH + ')[\\s,./-]+\\d{1,2}\\b').test(p105) || /\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/.test(p105) || /\b\d{1,2}[/.-]\d{1,2}(?:[/.-](?:\d{4}|\d{2}))?\b/.test(p105) }
  if (sessionKw && !parts.every(explicitDate)) return done(null)
  const atoms = []
  const bareDays = []
  const sessOnly110=(part)=>{const m=part.match(/^(gelombang|indoor|opsi|muker(?:\s+opsi)?)\s+(\d)\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)(?:\s+(?:2027|27))?$/); if(!m)return null; const max=/^(opsi|muker)/.test(m[1])?3:2; if(+m[2]<1||+m[2]>max)return null; return {sessionOnly:true,start:null,end:null,rest:(m[1].startsWith('muker')?'muker opsi':m[1])+' '+m[2],exact:false}}
  const sessOnlyParts110=parts.map(sessOnly110)
  for (const [partIdx110,part] of parts.entries()) {
    if(sessOnlyParts110[partIdx110]&&parts.some((x,j)=>j!==partIdx110&&!sessOnlyParts110[j]&&((parseExactRange(x)&&/[-–]|sampai|hingga/.test(x))||parsePureDate(x)))){atoms.push(sessOnlyParts110[partIdx110]);continue}
    const toks=part.split(/\s+/); if (sessionKw && explicitDate(part)) { const range105 = parseExactRange(part); if (range105 && /(?:[-–]|sampai|hingga|s\.d|s\/d)/.test(part) && /\b(gelombang|indoor|opsi|muker|wawancara|audiensi|outdoor|pengumuman|susulan)\b/.test(range105.rest || part)) { if (range105.invalid) return done({ invalid: true }); atoms.push({ start: range105.start, end: range105.end, rest: range105.rest, exact: true }); continue } const lead105 = part.match(/^((?:oprec|lkmm)\s+)?(gelombang|indoor|opsi|muker(?:\s+opsi)?|wawancara|audiensi|outdoor|pengumuman|susulan)(\s+(?:opsi\s+)?(?:pertama|kesatu|kedua|ketiga|keempat|satu|dua|tiga|empat|lima|\d+))?\s+(.+)$/); const leadCands105 = lead105 ? [lead105] : []; if (lead105 && lead105[3]) { const alt105 = part.match(/^((?:oprec|lkmm)\s+)?(gelombang|indoor|opsi|muker(?:\s+opsi)?|wawancara|audiensi|outdoor|pengumuman|susulan)\s+(.+)$/); if (alt105) leadCands105.push([alt105[0], alt105[1], alt105[2], '', alt105[3]]) } for (const cand105 of leadCands105) { const tail105 = cand105[4].trim(); const num105 = (cand105[3] || '').trim().match(/\d+$/); const max105 = /^(opsi|muker)/.test(cand105[2]) ? 3 : /^(gelombang|indoor)/.test(cand105[2]) ? 2 : 1; const pure105 = parsePureDate(tail105) || (num105 && +num105[0] > max105 && +num105[0] < 10 && /^[a-z]+$/.test(tail105) ? parsePureDate(num105[0] + ' ' + tail105) : null); if (pure105) { if (pure105.invalid) return done({ invalid: true }); atoms.push({ start: pure105.iso, end: pure105.iso, rest: ((cand105[1] || '') + cand105[2] + (cand105[3] || '')).trim(), exact: false }); break } const mixed105 = extractDate(tail105); if (mixed105?.date) { if (mixed105.date.invalid) return done({ invalid: true }); atoms.push({ start: mixed105.date.iso, end: mixed105.date.iso, rest: (((cand105[1] || '') + cand105[2] + (cand105[3] || '')).trim() + ' ' + mixed105.rest).trim(), exact: false }); break } if (cand105 === leadCands105[leadCands105.length - 1]) { const mixed0 = extractDate(part); if (mixed0?.date) { if (mixed0.date.invalid) return done({ invalid: true }); atoms.push({ start: mixed0.date.iso, end: mixed0.date.iso, rest: mixed0.rest, exact: false }); break } return done(null) } } if (lead105) continue; const pure0 = parsePureDate(part); if (pure0) { if (pure0.invalid) return done({ invalid: true }); atoms.push({ start: pure0.iso, end: pure0.iso, rest: '', exact: false }); continue } const mixed0 = extractDate(part); if (mixed0?.date) { if (mixed0.date.invalid) return done({ invalid: true }); atoms.push({ start: mixed0.date.iso, end: mixed0.date.iso, rest: mixed0.rest, exact: false }); continue } return done(null) } const bareWord = /^\d{1,2}$/.test(part) ? [+part, 1] : parseWordNum(toks, 0); if (bareWord && bareWord[0] >= 1 && bareWord[0] <= 99 && bareWord[1] === toks.length) { bareDays.push({ day: bareWord[0], index: atoms.length, rest: '' }); atoms.push(null); continue }
    const restBare=(()=>{const dm=part.match(/^(.+?)\s+(\d{1,2})$/); if(dm)return{rest:dm[1].trim(),day:+dm[2]}; for(let i=1;i<toks.length;i++){const w=parseWordNum(toks,i); if(w&&i+w[1]===toks.length)return{rest:toks.slice(0,i).join(' '),day:w[0]}} return null})(); if(restBare && !/(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/.test(restBare.rest) && parts.some((x,j)=>j!==parts.indexOf(part)&&/(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b/.test(x))){ if(/(?:^|\s)(?:muker|opsi)$/.test(restBare.rest)&&restBare.day<=3)return done(null); bareDays.push({day:restBare.day,index:atoms.length,rest:restBare.rest}); atoms.push(null); continue }
    const rangeHit = parseExactRange(part)
    if (rangeHit && /(?:[-–]|sampai|hingga|s\.d|s\/d)/.test(part)) {
      if (rangeHit.invalid) return done({ invalid: true })
      atoms.push({ start: rangeHit.start, end: rangeHit.end, rest: rangeHit.rest, exact: true }); continue
    }
    const pure = parsePureDate(part)
    if (pure) { if (pure.invalid) return done({ invalid: true }); atoms.push({ start: pure.iso, end: pure.iso, rest: '', exact: false }); continue }
    const mixed = extractDate(part)
    if (mixed?.date) { if (mixed.date.invalid) return done({ invalid: true }); atoms.push({ start: mixed.date.iso, end: mixed.date.iso, rest: mixed.rest, exact: false }); continue }
    return done(null)
  }
  for (const bareDay of bareDays) {
    const ref = atoms.slice(bareDay.index + 1).find(Boolean) || atoms.slice(0, bareDay.index).reverse().find(Boolean)
    if (!ref) return done(null)
    const month = +ref.start.slice(5, 7)
    const resolved = dateResult(bareDay.day, month, 2027)
    if (resolved.invalid) return done({ invalid: true })
    atoms[bareDay.index] = { start: resolved.iso, end: resolved.iso, rest: bareDay.rest || ref.rest, exact: false }
  }
  const rests = [...new Set(atoms.map((a) => a.rest).filter(Boolean))]
  if (rests.length === 1 && !/\b(gelombang|indoor|opsi|wawancara|audiensi|outdoor|pengumuman|susulan|muker)\b/.test(rests[0])) for (const a of atoms) if (!a.rest) a.rest = rests[0]
  if (atoms.filter(Boolean).length < 2) return done(null)
  return done({ atoms })
}

export const deptPhraseMatch = (query, deptName) => { const drop = new Set(['daftar','semua','seluruh','departemen','unit','divisi','bidang','program','proker','kerja','penanggung','jawab','apa','saja','jadwal','agenda','kegiatan','itu','ada','cara','cari','lihat','tolong','bagaimana','siapa','kenapa','dimana','mana','kapan','berapa',...PARTICLES]); const q = normText(query).split(' ').filter((t) => t && t !== 'dan' && !drop.has(t)), d = normText(deptName); if (!q.length) return false; const core = d.split(' ').filter((t) => t !== 'dan'); if (q.length === core.length && core.every((t) => q.includes(t))) return true; const qs=q.join(' '); return (['hubungan','komunikasi','sumber daya mahasiswa','olahraga','sosial','pengembangan sumber daya','sumber daya'].includes(qs) && d.includes(qs)) }

export const deptPhraseRest = (query, deptName) => { const strip=(r)=>r===null?null:r.split(' ').filter(t=>{const b=t.endsWith('nya')?t.slice(0,-3):t;return t&&!['daftar','semua','seluruh','jadwal','agenda','kegiatan','program','proker','kerja','dan','apa','saja','departemen','unit','divisi','bidang','penanggung','jawab',...PARTICLES].includes(b)}).join(' '); const raw=(()=>{ const q = normText(query), d = normText(deptName); const alias={'hubungan dan relasi':['hubungan dan','hubungan'],'komunikasi dan informasi':['komunikasi dan','komunikasi'],'pengembangan sumber daya mahasiswa':['pengembangan sumber daya','sumber daya mahasiswa','sumber daya'],'olahraga dan seni':['olahraga dan','olahraga'],'sosial masyarakat':['sosial']}[d]||[]; for (const phrase of [d, d.replace(/ dan /g, ' '), ...alias]) { if (q === phrase) return ''; if (q.startsWith(phrase + ' ')) return q.slice(phrase.length + 1); if (q.endsWith(' ' + phrase) && !(phrase==='sosial'&&q.includes('masyarakat')) && !(phrase==='olahraga'&&q.includes('seni'))) return q.slice(0, -phrase.length - 1) } const core=d.split(' ').filter((t)=>t!=='dan'); const toks=q.split(' ').filter(Boolean); if (core.length>1 && core.every((t)=>toks.includes(t))) return toks.filter((t)=>!core.includes(t)&&t!=='dan').join(' '); return null })(); return strip(raw) }

export const progStatus = (p, events, day = wita()) => {
  const ev = events.filter((e) => e.pid === p.id)
  if (!ev.length) return day > '2027-12-31' ? (p.status === 'Direncanakan sepanjang 2027' ? 'Periode 2027 lewat' : 'Belum dijadwalkan pada periode 2027') : p.status
  if (ev.every((e) => e.status === 'Ditunda')) return 'Ditunda'
  const live = ev.filter((e) => e.status !== 'Ditunda')
  if (live.every((e) => e.end < day)) return live.some((e) => e.option) && live.every((e) => e.option) ? 'Semua opsi tanggal lewat · Belum ditetapkan' : 'Tanggal rencana lewat · Belum ada konfirmasi pelaksanaan'
  if (live.some((e) => e.start <= day && e.end >= day && !e.option)) return 'Dalam rentang tanggal rencana · Belum ada konfirmasi pelaksanaan'
  return p.status
}
export const atomEntryMatch = (atom, e, fallback = false) => atom.sessionOnly ? (boundEntryMatch(atom.rest, [e]) === true || (boundEntryMatch(atom.rest, [e]) !== false && fallback)) : (atom.exact ? e.start === atom.start && e.end === atom.end : e.start <= atom.start && atom.start <= e.end) && (!atom.rest || boundEntryMatch(atom.rest, [e]) === true || (boundEntryMatch(atom.rest, [e]) !== false && fallback))
export const boundEntryMatch = (query, entries) => {
  const dateUnion=parseDateUnion(query); if(dateUnion){ if(dateUnion.invalid)return false; return dateUnion.atoms.some((atom)=>entries.some((e)=>atomEntryMatch(atom,e,wordMatch([e.name,e.unit].join(' '),atom.rest)))) }
  const exactRange=parseExactRange(query); if(/\bsesiinvalid\b/.test(normalizeSession(query))&&!(exactRange&&!exactRange.invalid&&['muker','musyawarah kerja','gelombang'].includes(exactRange.rest)))return false; if(exactRange){ if(exactRange.invalid)return false; const exact=entries.filter(e=>e.start===exactRange.start&&e.end===exactRange.end); if(!exact.length)return false; if(!exactRange.rest)return true; return boundEntryMatch(exactRange.rest,exact)===true||exact.some(e=>wordMatch([e.name,e.unit].join(' '),exactRange.rest)) }
  const q = normText(normalizeSession(query))
  const bareSesi111 = q.match(/^sesi (0?[12]|pertama|kesatu|satu|kedua|dua) (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/)
  if (bareSesi111) { const n112 = {pertama:1,kesatu:1,satu:1,kedua:2,dua:2}[bareSesi111[1]] || parseInt(bareSesi111[1],10); const mon111 = DATE_ALIAS[bareSesi111[2]]; if ((bareSesi111[1]==='kedua'||bareSesi111[1]==='dua') && mon111!==9) return false; return entries.some((e) => new RegExp('\\b(gelombang|indoor)\\s*'+n112+'\\b').test(normText(e.name)) && +e.start.slice(5,7) <= mon111 && mon111 <= +e.end.slice(5,7)) }
  const daftarOprec109 = /\b(daftar|pendaftaran|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\b/.test(q) && /\boprec\b/.test(q) && !/\b(wawancara|susulan|pengumuman|hasil|seleksi|gelombang)\b/.test(q) && !/\bsesi pertama\b/.test(q)
  const ordNum = {pertama:1,kesatu:1,kedua:2,ketiga:3,keempat:4,kelima:5,satu:1,dua:2,tiga:3,empat:4,lima:5}
  const badSession = q.match(/\b(muker|audiensi|outdoor|pengumuman|wawancara|susulan)\s+(?:ke\s*)?(\d+|pertama|kesatu|kedua|ketiga|keempat|kelima|satu|dua|tiga|empat|lima)\b/) ; const badSessionDate = badSession && /^\d+$/.test(badSession[2]) && new RegExp('^\\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\\b').test(q.slice(badSession.index + badSession[0].length))
  if (badSession && !badSessionDate) { const n = ordNum[badSession[2]] || +badSession[2]; const kind = badSession[1] === 'muker' ? 'opsi' : badSession[1]; const uniqueFirst = n === 1 && ['wawancara','audiensi','outdoor','pengumuman'].includes(kind) && entries.some((e) => new RegExp('\\b' + kind + '\\b').test(normText(e.name)) && !/\bsusulan\b/.test(normText(e.name))); if (!uniqueFirst && !entries.some((e) => new RegExp('\\b' + kind + '\\s*' + n + '\\b').test(normText(e.name)))) return false }
  if (/\b(?:opsi|gelombang|indoor)\s+\d+\s+\d+\b(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/.test(q)) return false
  let sessions = []
  for (const m of q.matchAll(/\b(gelombang|indoor|opsi)\s*(\d+)?\b/g)) sessions.push({ kind: m[1], num: m[2] })
  if (/\bwawancara\s+susulan\b/.test(q) || /\bsusulan\b/.test(q)) sessions.push({ kind: 'wawancara susulan' })
  if (/\bsesi\s+pertama\b/.test(q) && /\blkmm\b/.test(q) && !/\bwawancara\b/.test(q)) sessions.push({ kind: 'indoor', num: '1' })
  else if (/\bwawancara\s+sesi\s+pertama\b/.test(q) || /\bsesi\s+pertama\b/.test(q)) sessions.push({ kind: 'wawancara pertama' })
  if (!sessions.some(s=>s.kind.startsWith('wawancara')) && /\bwawancara\b/.test(q)) sessions.push({ kind: 'wawancara' })
  for (const kind of ['outdoor','audiensi','pengumuman']) if (new RegExp('\\b'+kind+'\\b').test(q)) sessions.push({ kind })
  if (/\b(hasil|seleksi)\b/.test(q)) sessions.push({ kind: 'pengumuman' })
  if (/\bluar ruangan\b/.test(q)) sessions.push({ kind: 'outdoor' })
  if (/\bdalam ruangan\b/.test(q)) sessions.push({ kind: 'dalam ruangan' })
  if (/\b(pendaftaran|daftar|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\b/.test(q)) sessions.push({ kind: 'daftar' })
  sessions = [...new Map(sessions.map(s=>[s.kind+' '+(s.num||''),s])).values()]
  if (sessions.some(s=>s.kind==='gelombang'&&s.num)) sessions=sessions.filter(s=>s.kind!=='daftar')
  if (sessions.some(s=>s.kind==='indoor'&&s.num)) sessions=sessions.filter(s=>s.kind!=='dalam ruangan')
  if (!sessions.length) return null
  const matchOne = ({ kind, num }, name) => kind === 'daftar' ? /\bgelombang\b/.test(name) : kind === 'wawancara susulan' ? (/\bwawancara\b/.test(name) && /\bsusulan\b/.test(name)) : kind === 'wawancara pertama' ? (/\bwawancara\b/.test(name) && !/\bsusulan\b/.test(name)) : kind === 'wawancara' ? (/\bwawancara\b/.test(name) && !/\bsusulan\b/.test(name)) : kind === 'dalam ruangan' ? /\bindoor\b/.test(name) : num ? new RegExp('\\b' + kind + '\\s*' + num + '\\b').test(name) : name.includes(kind)
  const matchName = (name) => sessions.some((s) => matchOne(s, name))
  if (sessions.some((s) => (s.num || s.kind.startsWith('wawancara') || (daftarOprec109 && s.kind === 'daftar')) && !entries.some((e) => matchOne(s, normText(e.name))))) return false
  const iso = extractDate(query)?.date?.iso
  if (iso) return entries.some((e) => e.start <= iso && iso <= e.end && matchName(normText(e.name)))
  const months = [...new Set(q.split(' ').filter((t) => DATE_ALIAS[t]).map((t) => DATE_ALIAS[t]))]
  if (!months.length) return sessions.some((s) => (s.num || s.kind.startsWith('wawancara') || (daftarOprec109 && s.kind === 'daftar')) && !entries.some((e) => matchName(normText(e.name)))) ? false : null
  return entries.some((e) => months.some((month) => +e.start.slice(5,7) <= month && month <= +e.end.slice(5,7)) && matchName(normText(e.name)))
}

const listIntentRaw = (query) => { let q = normText(query).replace(/\b(program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit|divisi|bidang) \1\b/g,'$1').replace(/\s+yang (?:ada|tersedia)$/,'').replace(/^daftar lengkap /,'daftar ').replace(/^list /,'daftar ').replace(/^berapa banyak /,'berapa ').replace(/^(?:berapa )?(?:total|jumlah) /,'berapa ').replace(/^status (program|proker|agenda|jadwal|tanggal) apa saja$/,'status $1').replace(/\b(?:himakom|2027)\b/g,' ').replace(/\s+/g,' ').trim().replace(/\b(?:tanggung|penanggung) jawab\b/g,'penanggung jawab').replace(/\bapa aja\b/g,'apa saja').replace(/\bprogram kerjanya\b/g,'proker').replace(/\bprogram kerja\b/g,'proker').replace(/\bprokernya\b/g,'proker').replace(new RegExp('\\b(?:'+PARTICLES.join('|')+')\\b','g'),' ').replace(/\s+/g,' ').trim().replace(/^(?:tolong|coba|lihat|tampilkan|cari)\s+/,'').replace(/\b(program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit)nya\b/g,'$1').replace(/^ada berapa (program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit)$/,'$1 apa saja').replace(/^ada (program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit) apa saja$/,'$1 apa saja').replace(/^(?:berapa jumlah|jumlah) (program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit)$/,'$1 apa saja').replace(/^ada berapa (program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit)$/,'$1 apa saja').replace(/^ada (program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit) apa saja$/,'$1 apa saja').replace(/^(?:berapa jumlah|jumlah) (program|proker|agenda|kegiatan|jadwal|acara|event|departemen|unit)$/,'$1 apa saja').replace(/\b(?:himakom|2027)\b/g,' ').replace(/\s+/g,' ').trim().replace(/\bapa aja\b/g,'apa saja').replace(new RegExp('\\b(?:'+PARTICLES.join('|')+')\\b','g'),' ').replace(/\s+/g,' ').trim().replace(/\bseluruh\b/g,'semua').replace(/\bprogram kerja\b/g,'proker').replace(/^(?:(?:nih|dong|ya|sih|deh|lah|kok|kan|tuh|gitu|tolong|coba|lihat|tampilkan|cari)\s+)+/,'').replace(/(?:\s+(?:dong|ya|sih|nih|deh|lah|kok|kan|tuh|gitu|himakom|2027))+$/,'').replace(/^apa saja (.+)$/,'$1 apa saja').replace(/\b(program|proker|agenda|kegiatan|departemen|unit|jadwal|acara|event|divisi|bidang)nya\b/g,'$1').replace(/\bapa aja\b/g,'apa saja').replace(/^apa saja (program|proker|agenda|kegiatan|departemen|unit|jadwal|acara|event)$/,'$1 apa saja').replace(/^(?:tolong |coba |lihat |tampilkan |cari )+/,'').replace(/(?: (?:dong|ya|sih|2027))+$/,'').replace(/^(?:daftar semua|semua daftar|seluruh daftar) /,'semua ').replace(/^apa saja (program|proker|agenda|kegiatan|departemen|unit|jadwal|acara|event)(?:nya)?$/,'$1 apa saja').replace(/^(semua|seluruh) (program kerja|program|proker|agenda|kegiatan|departemen|unit|jadwal|acara|event) apa saja$/,'$1 $2').replace(/^daftar semua /,'semua ').replace(/ apa aja$/,' apa saja').replace(/^(semua|seluruh|daftar) (program|proker|agenda|kegiatan|departemen|unit|jadwal|acara|event)nya$/,'$1 $2').replace(/^semua daftar /,'daftar ').replace(/^(proker|unit)nya$/,'$1').replace(/\b(divisi|bidang)\b/g,'departemen').replace(/^(?:ada |daftar )?(program|proker|kegiatan|agenda|jadwal|acara|event|departemen|unit) apa$/,'$1 apa saja').replace(/^berapa (program|proker|kegiatan|agenda|jadwal|acara|event|departemen|unit)$/,'$1 apa saja'); return ['semua','seluruh','semua program','semua kegiatan','semua program kerja','seluruh program','seluruh agenda','seluruh kegiatan','program apa saja','proker apa saja','agenda apa saja','kegiatan apa saja','jadwal apa saja','departemen apa saja','unit apa saja','semua agenda','semua departemen','semua unit','daftar program','daftar program kerja','daftar proker','semua proker','program kerja apa saja','daftar agenda','daftar departemen','daftar kegiatan','daftar unit','daftar semuanya','semua daftar','program','proker','agenda','jadwal','kegiatan','departemen','unit','acara','event','acara apa saja','event apa saja','semua acara','semua event','daftar acara','daftar event','program himakom','proker himakom','program kerja himakom','kegiatan himakom','program tahun','kegiatan tahun','program kegiatan','jadwal kegiatan','staf','staf apa saja','daftar staf','semua staf','status','statusnya','status program','status proker','status apa saja','status agenda','status tanggal','status jadwal','daftar jadwal','semua jadwal','statusnya apa saja','penanggung jawab','daftar penanggung jawab','semua penanggung jawab','penanggung jawab apa saja'].includes(q) }
export const listIntent = memo1(listIntentRaw)
export const sessionInvalidIntrinsic = (query) => { const er109 = parseExactRange(query); if (er109 && !er109.invalid && !jamInvalidAny(query)) { const rest112 = er109.rest.replace(/\b(?:jam|pukul)\s+\d{1,2}(?:[:.]\d{1,2})?(?:\s+(?:pagi|siang|sore|malam|wib|wita|wit))?(?:\s+\d{1,2}(?:[:.]\d{1,2})?)?\b/g,' ').replace(/\s+/g,' ').trim(); if (['muker','musyawarah kerja','gelombang','pengumuman','wawancara','audiensi','outdoor','susulan','indoor','opsi','sesi','pengumuman hasil','hasil pengumuman','oprec pengumuman','pengumuman oprec','seleksi','hasil','oprec'].includes(rest112)) return false; } if(/\b(?:lkmm(?:\s+pra dasar)?|pra dasar)\s+sesi(?:\s+|[-]?)(?:ke[-\s]?)?(?:0|3|4|5|ketiga|keempat|kelima|nol|tiga|empat|lima)\b/.test(String(query??'').toLowerCase())||/\bsesi(?:\s+|[-]?)(?:ke[-\s]?)?(?:0|3|4|5|ketiga|keempat|kelima|nol|tiga|empat|lima)\s+lkmm\b/.test(String(query??'').toLowerCase())) return true; const q109 = String(query ?? '').toLowerCase(); const kind109 = q109.match(/\b(gelombang|indoor|muker|opsi)\b/); if (kind109 && /\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b/.test(q109)) { const max109 = ['muker','opsi'].includes(kind109[1]) ? 3 : 2; const ord109 = { pertama:1, kesatu:1, kedua:2, ketiga:3, keempat:4, kelima:5, satu:1, dua:2, tiga:3, empat:4, lima:5, nol:0 }; for (const m109 of q109.matchAll(/\bsesi\s+(?:ke[-\s]?)?(\d+|pertama|kesatu|kedua|ketiga|keempat|kelima|satu|dua|tiga|empat|lima|nol)\b/g)) { if (/(?:gelombang|indoor|opsi|muker|musyawarah kerja)\s+$/.test(q109.slice(0, m109.index))) continue; const n109 = ord109[m109[1]] ?? +m109[1]; if (n109 < 1 || n109 > max109) return true } } if (shorthand106(String(query ?? '').trim().toLowerCase())?.invalid) return true; const du101 = parseDateUnion(query); if (du101 && !du101.invalid) return du101.atoms.some((a) => a.rest && sessionInvalidIntrinsic(a.rest)); if (/\b(?:dan|atau)\b|,/.test(String(query ?? '').toLowerCase())) { const alts = expandSessionAlts(query); if (alts.length > 1 && alts.some((alt) => sessionInvalidIntrinsic(alt))) return true } const q = normalizeKindSession(String(query ?? '').toLowerCase()).replace(/\bmusyawarah kerja\s+(?:opsi\s+)?/g, 'muker ').replace(/\bmusyawarah kerja\b/g, 'muker'); if (/\bsesiinvalid\b/.test(normalizeSession(q))) return true; const ord = { nol:0, pertama:1, kesatu:1, kedua:2, ketiga:3, keempat:4, kelima:5, satu:1, dua:2, tiga:3, empat:4, lima:5 }; const mon = '(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)'; for (const m of q.matchAll(new RegExp('\\b(muker|opsi|gelombang|indoor|wawancara|audiensi|outdoor|pengumuman|susulan)\\s+(?:opsi\\s+)?(?:ke[-\\s]?)?(\\d+|nol|pertama|kesatu|kedua|ketiga|keempat|kelima|satu|dua|tiga|empat|lima)\\b', 'g'))) { if (/^\d+$/.test(m[2]) && new RegExp('^\\s+' + mon + '\\b').test(q.slice(m.index + m[0].length))) continue; const n = ord[m[2]] ?? +m[2]; const max = ['muker','opsi'].includes(m[1]) ? 3 : ['gelombang','indoor'].includes(m[1]) ? 2 : 1; if ((n < 1 || n > max) && n < 10) return true } const q108 = String(query ?? '').toLowerCase(); for (const m of q108.matchAll(/\bsesi(?:\s+(?:ke[-\s]?)?|[-]?)(00\d*|0[2-9]\d*|0(?!\d)|[2-9]|kedua|ketiga|keempat|kelima|dua|tiga|empat|lima|nol)\b/g)) { if (/(?:oprec|lkmm|pra dasar|gelombang|indoor|opsi|muker|musyawarah kerja|wawancara|audiensi|outdoor|pengumuman|susulan)\s+$/.test(q108.slice(0, m.index))) continue; const after108 = q108.slice(m.index + m[0].length); if (/^\s+(?:gelombang|indoor|opsi|muker|wawancara|audiensi|outdoor|pengumuman|susulan|lkmm)\b/.test(after108)) continue; if (/^\d+$/.test(m[1]) && new RegExp('^\\s+' + mon + '\\b').test(after108)) continue; if ((m[1]==='kedua'||m[1]==='dua') && /^\s+(?:september|sep|sept)\b/.test(after108)) continue; if (kind109 && /(?:dan|atau|,)\s+$/.test(q108.slice(0, m.index)) && new RegExp('\\b(?:' + mon + ')\\b').test(q109) && (ord[m[1]] ?? +m[1]) >= 1 && (ord[m[1]] ?? +m[1]) <= (['muker','opsi'].includes(kind109[1]) ? 3 : 2)) continue; return true } return false }
export const expandSessionAlts = (query) => { const raw112=String(query??'').trim().toLowerCase().replace(/\b(pendaftaran|daftar|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\s+(wawancara|susulan|pengumuman|hasil|seleksi|sesi pertama)\b/g,'daftar oprec $2'); const parts112=raw112.split(/\s+atau\s+|,\s*/).map(x=>x.trim()).filter(Boolean); const atomEarly112=(x)=>/^(muker|musyawarah kerja|oprec|lkmm|daftar oprec)$/.test(x)||/^(daftar oprec )?(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan|hasil|seleksi)( (pertama|kesatu|kedua|ketiga|keempat|\d+))?( (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des))?$/.test(x)||/^sesi (0?[12]|pertama|kesatu) (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/.test(x); if(parts112.length>1&&parts112.every(atomEarly112)&&parts112.some(x=>/^(muker|musyawarah kerja|oprec|lkmm|daftar oprec)$/.test(x))) return parts112; let q=String(query??'').trim().toLowerCase().replace(/\b(pendaftaran|daftar|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\s+(wawancara|susulan|pengumuman|hasil|seleksi|sesi pertama)\b/g,'daftar oprec $2').replace(/\b(wawancara|susulan|pengumuman|hasil|seleksi|sesi pertama)\s+(pendaftaran|daftar|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\b/g,'daftar oprec $1').replace(/\b(pendaftaran|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\s+oprec\b/g,'daftar oprec').replace(/\boprec\s+(pendaftaran|mendaftar|gabung|bergabung|join|registrasi|register|formulir)\b/g,'daftar oprec').replace(/(^|\s+dan\s+|\s+atau\s+|,\s*)(pendaftaran|mendaftar|gabung|bergabung|join|registrasi|register|formulir)(?=\s+dan\s+|\s+atau\s+|,|$)/g,'$1daftar oprec').replace(/\boprec\s+sesi(?:\s+|[-]?)(0?[12])\b/g,(m111,n111)=>'oprec sesi '+parseInt(n111,10)).replace(/\bsesi(?:\s+|[-]?)(0?2)\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b/g,'sesi 2 $2').replace(/\boprec\s+sesi(?:\s+|[-]?)(?:pertama|kesatu|0?1)\s+dan\s+(?:sesi(?:\s+|[-]?))?(?:kedua|0?2)\b/g,'oprec sesi pertama').replace(/\bsesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\s+dan\s+(?:sesi(?:\s+|[-]?))?(pertama|kesatu|kedua|0?[12])\s+lkmm\b/g,(m,a,b)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10))+' dan lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[b]||parseInt(b,10))).replace(/\b(?:lkmm\s+)?pra dasar\s+sesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\b/g,(m,a)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10))).replace(/\blkmm\s+sesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\b/g,(m,a)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10))).replace(/\bsesi(?:\s+|[-]?)(pertama|kesatu|kedua|0?[12])\s+lkmm\b/g,(m,a)=>'lkmm indoor '+({pertama:1,kesatu:1,kedua:2}[a]||parseInt(a,10))).replace(/\b(musyawarah kerja|muker|opsi|gelombang|indoor)\s+sesi(?:\s+|[-]?(?=\d))(?:ke[-\s]?)?(pertama|kesatu|kedua|ketiga|keempat|\d+)\b/g,'$1 $2').replace(/\bmusyawarah kerja\s+(?:opsi\s+)?/g,'muker ').replace(/\bmusyawarah kerja\b/g,'muker').replace(/\bmuker\s+0([123])(?!\d)(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/g,'muker $1').replace(/\bdan\s+lalu\b/g,'dan').replace(/\bmuker\s*([123])(?!\d)\s*,\s*(?:dan\s*)?([123])(?!\d)(?:\s*,\s*(?:dan\s*)?([123])(?!\d))?(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/g,(m,a,b,c)=>'muker '+a+' dan '+b+(c?' dan '+c:'')).replace(/\bmuker\s+(pertama|kesatu|kedua|ketiga|keempat)\s*(?:,|\/)\s*(?:dan\s*)?(pertama|kesatu|kedua|ketiga|keempat)(?:\s*(?:,|\/)\s*(?:dan\s*)?(pertama|kesatu|kedua|ketiga|keempat))?/g,(m,a,b,c)=>'muker '+a+' dan '+b+(c?' dan '+c:'')).replace(/\b(oprec|lkmm)?\s*(muker|opsi|gelombang|indoor)\s*(\d+)\s*(?:[-–]|sampai(?:\s+dengan)?|hingga(?:\s+dengan)?)\s*(\d+)(\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,pre,k,a,b,mon)=>{const max=(k==='muker'||k==='opsi')?3:2,na=+a,nb=+b;if(na<1||nb>max||na>nb)return m;const out=[];for(let i=na;i<=nb;i++)out.push(((pre?pre+' ':'')+(k==='muker'?'muker opsi '+i:k+' '+i)));return out.map(x=>x+(mon||'')).join(' dan ')}).replace(/\b(oprec|lkmm)?\s*(muker|opsi|gelombang|indoor)\s+(pertama|kesatu|kedua|ketiga)\s*(?:[-–]|sampai(?:\s+dengan)?|hingga(?:\s+dengan)?)\s*(pertama|kesatu|kedua|ketiga)(\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)?/g,(m,pre,k,a,b,mon)=>{const ord={pertama:1,kesatu:1,kedua:2,ketiga:3},max=(k==='muker'||k==='opsi')?3:2,na=ord[a],nb=ord[b];if(nb>max||na>nb)return m;const out=[];for(let i=na;i<=nb;i++)out.push(((pre?pre+' ':'')+(k==='muker'?'muker opsi '+i:k+' '+i)));return out.map(x=>x+(mon||'')).join(' dan ')}).replace(/(\bwawancara\s+(?:pertama|kesatu|1)(?:\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des))?)\s*(?:,|\/|atau)\s*(?=susulan\b)/g,'$1 dan ').replace(/\bmuker(\d+)(?![-\d])/g,'muker $1').replace(/\b(gelombang|indoor|opsi)(\d+)\b/g,'$1 $2').replace(/\b(gelombang|indoor|opsi|sesi|muker)\s+(satu|dua|tiga)\b/g,(m,k,w)=>k+' '+({satu:'pertama',dua:'kedua',tiga:'ketiga'}[w])).replace(/(?:,|&|\+|\/|atau|dan)\s*(satu|dua|tiga)\b/g,(m,w)=>' dan '+({satu:'pertama',dua:'kedua',tiga:'ketiga'}[w])).replace(/(\b(?:gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan)(?:\s+(?:pertama|kesatu|kedua|ketiga|susulan|\d+))?(?:\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)(?:\s+(?:2027|27))?)?)\s*(?:,|&|\+|\/|atau)\s*(?=(?:gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan|sesi(?:[-]?\d|\s+(?:pertama|kesatu|kedua|ketiga|\d+))|pertama|kesatu|kedua|ketiga|\d+)\b)/g,'$1 dan ').replace(/(\b(?:gelombang|indoor|opsi)\s+(?:pertama|kesatu|kedua|ketiga|\d+))\s*(?:,|&|\+|\/|atau)\s*(?=(?:(?:gelombang|indoor|opsi)\s+)?(?:pertama|kesatu|kedua|ketiga|\d+)\b)/g,'$1 dan ').replace(/(\bdan\s+(?:pertama|kesatu|kedua|ketiga|\d+)\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des))\s*(?:,|&|\+|\/|atau)\s*(?=(?:pertama|kesatu|kedua|ketiga|\d+)\b)/g,'$1 dan ').replace(/(\bdan\s+(?:pertama|kesatu|kedua|ketiga|\d+))\s*(?:,|&|\+|\/|atau)\s*(?=(?:pertama|kesatu|kedua|ketiga|\d+)\b)/g,'$1 dan ').replace(/(\bdan\s+(?:pertama|kesatu|kedua|ketiga|\d+))\s*,\s*dan\s+/g,'$1 dan '); const orParts111=q.split(/\s+atau\s+/).flatMap(x=>x.split(/,\s*/)).map(x=>x.trim()).filter(Boolean); const atom112=(x)=>/^(muker|musyawarah kerja|oprec|lkmm|daftar oprec)$/.test(x)||/^(daftar oprec )?(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan|hasil|seleksi)( (pertama|kesatu|kedua|ketiga|keempat|\d+))?( (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des))?$/.test(x)||/^sesi (0?[12]|pertama|kesatu) (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)$/.test(x)||/^sesi (kedua|dua) (september|sep|sept)$/.test(x); if(orParts111.length>1&&orParts111.every(atom112)&&orParts111.some(x=>/^(muker|musyawarah kerja|oprec|lkmm|daftar oprec)$/.test(x)||/^sesi /.test(x))) return orParts111; if(!q.includes(' dan ')) return [q]; const monthRe=new RegExp('[\\s,]+('+DATE_MONTH+')(\\s+(?:2027|27))?$'); let parts=q.split(' dan ').map(x=>x.trim()).filter(Boolean); let tail=''; const uniqMonths0=new Set([...q.matchAll(new RegExp('\\b('+DATE_MONTH+')\\b','g'))].map(x=>DATE_ALIAS[x[1]])); const m=parts[parts.length-1].match(monthRe); if(m&&uniqMonths0.size<=1){tail=' '+m[1]+(m[2]||''); parts[parts.length-1]=parts[parts.length-1].slice(0,m.index).trim()} const km=[...parts[0].matchAll(/\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan)\b/g)].at(-1); const kind=km?.[1]; const prefix=km?parts[0].slice(0,km.index+kind.length):''; const headMonth=parts[0].match(new RegExp('[\\s,]+('+DATE_MONTH+')(\\s+(?:2027|27))?$')); const headTail0=headMonth?' '+headMonth[1]+(headMonth[2]||''):''; const headTail=uniqMonths0.size>1?'':headTail0; return parts.map((part,i)=>{ let alt=part.replace(/^(\d+)\s*,\s*/,'$1 '); const origKind=(alt.match(/\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan)\b/)||[])[1]; const anyKind110=(parts.join(' ').match(/\b(gelombang|indoor|opsi)\s+(?:pertama|kesatu|kedua|ketiga|\d+)\b/)||parts.join(' ').match(/\b(muker)\s+(?:opsi\s+)?(?:pertama|kesatu|kedua|ketiga|\d+)\b/)||[])[1]; const bareSesi110=alt.match(/^sesi(?:\s+|[-]?)(pertama|kesatu|kedua|ketiga|0?\d+)(\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des))?$/); if(bareSesi110&&anyKind110&&parts.length>1) alt=anyKind110+' '+({pertama:1,kesatu:1,kedua:2,ketiga:3}[bareSesi110[1]]||parseInt(bareSesi110[1],10))+(bareSesi110[2]||''); if(i&&new RegExp('^(?:'+DATE_MONTH+')$').test(alt)) alt=(headMonth?parts[0].slice(0,headMonth.index):parts[0])+' '+alt; if(i&&kind&&parts[0].trim()!==kind&&/^(?:sesi(?:\s+|[-]?(?=\d)))?(?:ke[- ]?)?(?:pertama|kesatu|kedua|ketiga|\d+)(?:\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des))?$/.test(alt)&&!/^(?:gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor)\b/.test(alt)&&(!/^sesi(?:\s+|[-])/.test(alt)||tail||headTail||/\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b/.test(alt))) alt=prefix+' '+alt.replace(/^sesi(?:\s+|[-]?(?=\d))/,''); const hasMonth=new RegExp('\\b(?:'+DATE_MONTH+')\\b').test(alt); const lastKind=(parts[parts.length-1].match(/\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan)\b/)||[])[1]; const altKind=(alt.match(/\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan)\b/)||[])[1]; const inheritMonth=tail||((!altKind||!kind||altKind===kind)?headTail:''); const knownMonth103=(()=>{const mm=alt.match(/\b(gelombang|indoor|opsi|muker|wawancara|pengumuman|audiensi|outdoor|susulan)\s*(?:opsi\s*)?(pertama|kesatu|kedua|ketiga|\d+)?\b/); if(!mm)return null; const n={pertama:1,kesatu:1,kedua:2,ketiga:3}[mm[2]]||+mm[2]||1; return {gelombang:1,indoor:n===1?8:9,opsi:[2,3,4][n-1],muker:[2,3,4][n-1],wawancara:1,pengumuman:2,audiensi:8,outdoor:9,susulan:2}[mm[1]]})(); const pair103=(origKind==='wawancara'&&lastKind==='susulan')||(origKind==='susulan'&&lastKind==='wawancara')||(origKind==='audiensi'&&lastKind==='outdoor')||(origKind==='outdoor'&&lastKind==='audiensi'); const hasNum103=/\b(?:pertama|kesatu|kedua|ketiga|\d+)\b/.test(alt); const blockInherit103=!!origKind&&(pair103||/\bsesi\b/.test(parts[parts.length-1])||/^(?:gelombang|indoor|opsi|muker)\s+(?:opsi\s+)?(?:pertama|kesatu|kedua|ketiga|\d+)$/.test(parts[parts.length-1])&&tail)&&knownMonth103&&inheritMonth&&DATE_ALIAS[inheritMonth.trim().split(' ')[0]]!==knownMonth103&&(hasNum103||pair103); const inherit=!blockInherit103&&!/^(muker|oprec|lkmm)$/.test(alt)&&!hasMonth&&inheritMonth&&(!tail||!lastKind||!altKind||lastKind===altKind||!/\b(?:pertama|kesatu|kedua|ketiga|susulan|\d+)\b/.test(alt)||/^(?:pertama|kesatu|kedua|ketiga|\d+)\b/.test(alt)); return (alt+(inherit?inheritMonth:'')).trim().replace(/\bmuker 0([123])(?!\d)/g,'muker $1') }) }

const jamQueryOne = (query) => { const t = normalizeJamWords(String(query ?? '').trim().toLowerCase()); const m = t.match(/^(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/) || t.match(/^(\d{1,2}),(\d{1,2})(\s*(?:pagi|siang|sore|malam|wib|wita|wit))?$/) || t.match(/^(\d{1,2}):(\d{1,2})\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/) || t.match(/^(\d{1,2})\.(\d{1,2})\s+(?:pagi|siang|sore|malam|wib|wita|wit)$/) || t.match(/^(\d{1,2})\s+(?:pagi|siang|sore|malam)$/) || t.match(/^(\d{1,2})\.(\d{2})$/); if (!m) return null; if (/^\d{1,2},\d$/.test(t) && +m[1]<=12) return null; const dot = /^\d{1,2}\.\d{2}$/.test(t); if (dot && +m[2] !== 0 && +m[2] <= 12) return null; return +m[1] <= 23 && (m[2] === undefined || +m[2] <= 59) ? 'valid' : 'invalid' }

const jamQueryRaw = (query) => { const t = normalizeJamChain(normalizeJamWords(String(query ?? '').trim().toLowerCase())); const bareJam = (part) => { const toks = part.split(/\s+/).filter(Boolean); const period = ['pagi','siang','sore','malam','wib','wita','wit']; let i = 0; let h = null; let mi = null; const dm = toks[0]?.match(/^(\d{1,2})(?:[:.,](\d{1,2}))?$/); if (dm) { h = +dm[1]; mi = dm[2] === undefined ? null : +dm[2]; i = 1 } else { const w = parseWordNum(toks, 0); if (!w) return null; h = w[0]; i = w[1]; if (i < toks.length && !period.includes(toks[i])) { const wm = parseWordNum(toks, i); if (!wm) return null; mi = wm[0]; i += wm[1] } } if (i < toks.length && period.includes(toks[i])) i++; if (i !== toks.length) return null; return h <= 23 && (mi === null || mi <= 59) ? 'valid' : 'invalid' }; const parts = t.split(/\s+(?:dan|atau)\s+|,\s+(?=jam|pukul|\d)/).map(x=>x.trim()).filter(Boolean); if (parts.length > 1 && (/^(?:jam|pukul)\b/.test(parts[0]) || jamQueryOne(parts[0]))) { const rs = parts.map(part => jamQuery(part) ?? bareJam(part)); if (rs.some(r => !r)) return null; return rs.includes('invalid') ? 'invalid' : 'valid' } if (/^(?:jam|pukul)(?:\s+(?:setengah|kurang\b.*|[\w]+\s+kurang))?$/.test(t)) return 'invalid'; return jamQueryOne(t) }
export const jamQuery = memo1(jamQueryRaw)

export const jamInvalidTail = (query) => { const t=normalizeJamWords(String(query??'').trim().toLowerCase()); const m=t.match(/\b(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/); if(m) return +m[1]>23 || (m[2]!==undefined && +m[2]>59); const cm=t.match(/(?:^|\s)(\d{1,2}),(\d{1,2})(\s*(?:pagi|siang|sore|malam|wib|wita|wit))?$/); if(cm && (cm[2].length===2 || cm[3] || +cm[1]>12) && !/\b(?:jam|pukul)\b/.test(t.slice(0,t.length-cm[0].length))) return +cm[1]>23 || +cm[2]>59; const c=t.match(/(?:^|\s)(\d{1,2}):(\d{1,2})\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/); if(c) return +c[1]>23 || +c[2]>59; const d=t.match(/(?:^|\s)(\d{1,2})\.(\d{2})\s*(?:pagi|siang|sore|malam|wib|wita|wit)?$/); if(d) return +d[2]>59 || (+d[1]>23 && (+d[2]===0 || +d[2]>12)); const per=t.match(/(?:^|\s)(\d{1,2})\s+(?:pagi|siang|sore|malam)$/); return !!per && +per[1]>23 }

export const jamInvalidAny = (query) => { const t=normalizeJamChain(normalizeJamWords(String(query??'').toLowerCase())); for(const m of t.matchAll(/\b(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:dan|atau|,\s+)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?\b(?!\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b)/g)) if(+m[1]>23||+m[3]>23||(m[2]!==undefined&&+m[2]>59)||(m[4]!==undefined&&+m[4]>59)) return true; for(const m of t.matchAll(/\b(?:jam|pukul)\s*(\d{1,2})(?:[:.,](\d{1,2}))?\b/g)) if(+m[1]>23||(m[2]!==undefined&&+m[2]>59)) return true; for(const m of t.matchAll(/(?<![\d.])(\d{1,2}):(\d{1,2})(?![\d.,])/g)) if(+m[1]>23||+m[2]>59) return true; for(const m of t.matchAll(/(?<![\d.,])(\d{1,2})\.(\d{2})(?![\d.,])/g)) if(+m[2]>59||(+m[1]>23&&(+m[2]===0||+m[2]>12))) return true; for(const m of t.matchAll(/(?<![\d.,])(\d{1,2}),(\d{1,2})(?![\d.,])(\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des)\b|\s+(?:pagi|siang|sore|malam|wib|wita|wit)\b)?/g)) { if(m[3] && /januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|sept|okt|nov|des/.test(m[3]) && +m[1]<=31 && +m[2]<=31) continue; if(m[2].length===1 && !m[3] && +m[1]<=12) continue; if(+m[1]>23||+m[2]>59) return true } for(const m of t.matchAll(/(?:^|\s)(\d{1,2})\s+(?:pagi|siang|sore|malam)\b/g)) if(+m[1]>23) return true; return jamInvalidTail(t) }
const unitIntentRaw = (query) => { let q = normText(query).replace(/\bunit kerja\b/g,'unit').replace(/\btanggung jawab\b/g,'penanggung jawab').replace(/\bprogram kerjanya\b/g,'program kerja').replace(/\b(program|proker|agenda|kegiatan|departemen|unit|jadwal|acara|event|divisi|bidang)nya\b/g,'$1').replace(/\bapa aja\b/g,'apa saja').replace(/\b(hr|psdm|orse|sosma|kominfo|harmoni|padi)nya\b/g,'$1').replace(new RegExp('(?:^| )(?:'+PARTICLES.join('|')+'|2027|himakom)(?=$| )','g'),' ').replace(/\s+/g,' ').trim(); q=q.replace(/^apa saja /,'').replace(/ apa saja$/,'').trim(); const prefixes=['penanggung jawabnya','penanggung jawab','program kerjanya','ada berapa','berapa jumlah','program kerja','jumlah','berapa','daftar','semua','seluruh','program','proker','kegiatan','agenda','jadwal','acara','event','unit','departemen','divisi','bidang','tolong','coba','lihat','tampilkan','cari']; const suffixes=['penanggung jawabnya','penanggung jawab','program kerjanya','program kerja','unit','departemen','divisi','bidang','program','proker','kegiatan','agenda','jadwal','acara','event']; let changed=true; while(changed){changed=false; for(const pre of prefixes){ if(q.startsWith(pre+' ')){q=q.slice(pre.length+1).trim(); changed=true; break} } for(const suf of suffixes){ if(q.endsWith(' '+suf)){q=q.slice(0,-suf.length-1).trim(); changed=true; break} } q=q.replace(/^apa saja /,'').replace(/ apa saja$/,'').trim() } const key=q.toUpperCase(); return ['HR','PSDM','ORSE','SOSMA','KOMINFO','HARMONI','PADI'].includes(key) ? key : null }
export const unitIntent = memo1(unitIntentRaw)
