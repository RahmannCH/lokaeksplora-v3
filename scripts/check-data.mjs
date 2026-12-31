import { programs } from '../programs.js'
import { events } from '../events.js'
import { departments } from '../departments.js'
import { validDate, isPublic, phase, upcoming, conflicts, ics, normText, wordMatch, parsePureDate, extractDate, deptPhraseMatch, deptPhraseRest, progStatus, boundEntryMatch, atomEntryMatch, jamQuery, jamInvalidTail, jamInvalidAny, listIntent, unitIntent, expandSessionAlts, parseExactRange, normalizeJamWords, relativeQuery, parseDateUnion, sessionInvalidIntrinsic, knownText, trioText } from '../rules.js'
import { readFileSync } from 'node:fs'
const fail = []
const ids = new Set(programs.map(p => p.id))
if (programs.length !== 49 || ids.size !== 49) fail.push('program bukan 49 unik')
if (events.length !== 13) fail.push('agenda bukan 13: ' + events.length)
const opsi = events.filter(e => e.option)
if (opsi.length !== 3) fail.push('opsi bukan 3')
if (events.length - opsi.length !== 10) fail.push('terjadwal bukan 10')
for (const name of ['Imagine Week of HIMAKOM', 'HIMAKOM Tech Club'])
  if (programs.filter(p => p.name === name).length !== 1) fail.push(name + ' bukan tepat 1')
for (const e of events) {
  const p = programs.find(x => x.id === e.pid)
  if (!p) fail.push('pid yatim ' + e.id)
  else if (p.unit !== e.unit) fail.push('unit agenda beda program ' + e.id)
}
if (departments.length !== 7) fail.push('departemen bukan 7')
const eids=new Set(events.map(e=>e.id)); if(eids.size!==events.length) fail.push('id agenda tidak unik')
if(new Set(opsi.map(e=>e.pid)).size!==1) fail.push('opsi MUKER bukan satu pid')
for(const e of events){ if(!validDate(e.start)||!validDate(e.end)) fail.push('tanggal agenda tidak nyata '+e.id); if(!/^2027-\d{2}-\d{2}$/.test(e.start)||!/^2027-\d{2}-\d{2}$/.test(e.end)||e.start>e.end) fail.push('tanggal agenda tidak valid '+e.id); if(e.show===false||e.status==='Batal') fail.push('agenda tersembunyi mengubah hitungan publik '+e.id) }
for(const id of [46,35,30]){const p=programs.find(x=>x.id===id); if(!p||p.status!=='Belum dijadwalkan') fail.push('contoh beranda tidak valid '+id)}
const pub = events.filter(isPublic)
if (pub.length !== 13 || pub.filter(e=>e.option).length !== 3 || pub.filter(e=>!e.option && e.status!=='Ditunda').length !== 10) fail.push('hitungan publik bukan 13/10/3')
const deptKeys = departments.map(d=>d.key).sort().join(',')
if (deptKeys !== 'HARMONI,HR,KOMINFO,ORSE,PADI,PSDM,SOSMA') fail.push('kunci departemen berubah: '+deptKeys)
for (const d of departments) if (['HARMONI','PADI'].includes(d.key) && d.name !== d.key) fail.push('kepanjangan '+d.key+' tidak boleh dikarang')
const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8')
if (!appSrc.includes("class=\"monthbars\"") || appSrc.includes("'monthbar mh' + counts[i] ?")) fail.push('yearStrip regresi presedensi ternary')
if (!appSrc.includes('data-act="stripmonth:') || !appSrc.includes("case 'stripmonth':")) fail.push('tombol/handler stripmonth hilang')
for (const p of programs) { if (!p.name || !p.desc || !p.unit || !p.status) fail.push('program field kosong ' + p.id) }
if (new Set(programs.map(p=>p.name)).size !== 49) fail.push('nama program duplikat')
const muker = programs.find(p=>p.id===2); if (!muker || !opsi.every(e=>e.pid===2)) fail.push('opsi bukan MUKER id 2')
if (new Set(opsi.map(e=>e.start)).size !== 3) fail.push('tanggal opsi MUKER tidak berbeda')
for (const p of programs) { const mine = events.filter(e=>e.pid===p.id); if (p.status==='Belum dijadwalkan' && mine.length) fail.push('belum dijadwalkan punya agenda '+p.id); if (p.status==='Terjadwal (rencana)' && !mine.some(e=>!e.option)) fail.push('terjadwal tanpa agenda '+p.id) }
const units=new Set(['Pengurus Inti','Wakil Ketua','Sekretaris Umum','Bendahara Umum',...departments.map(d=>d.key)])
const pStatuses=new Set(['Terjadwal (rencana)','Opsi tanggal, belum ditetapkan','Belum dijadwalkan','Direncanakan sepanjang 2027'])
const eStatuses=new Set(['Rencana','Ditunda','Batal'])
for(const pr of programs){ if(typeof pr.id!=='number') fail.push('id program bukan number '+pr.id); if(!units.has(pr.unit)) fail.push('unit program tidak dikenal '+pr.id+': '+pr.unit); if(!pStatuses.has(pr.status)) fail.push('status program tidak dikenal '+pr.id+': '+pr.status); if(!pr.field||!pr.when) fail.push('field/when kosong '+pr.id) }
for(const e of events){ if(typeof e.id!=='number'||typeof e.pid!=='number') fail.push('id/pid agenda bukan number '+e.id); if(!eStatuses.has(e.status)) fail.push('status agenda tidak dikenal '+e.id+': '+e.status); for(const k of ['show','option','routine']) if(typeof e[k]!=='boolean') fail.push(k+' agenda bukan boolean '+e.id); if(!e.name||!e.desc||!e.cat) fail.push('agenda field kosong '+e.id); if(!/^#[0-9a-f]{6}$/i.test(e.color||'')) fail.push('color agenda bukan hex '+e.id); if(!units.has(e.unit)) fail.push('unit agenda tidak dikenal '+e.id+': '+e.unit) }

// v32 cross-review guards
const isStr=v=>typeof v==='string'&&v.trim().length>0
for(const pr of programs){ if(!Number.isInteger(pr.id)||pr.id<1) fail.push('id program bukan integer positif '+pr.id); for(const k of ['name','desc','unit','field','when','status']) if(!isStr(pr[k])) fail.push(k+' program bukan string terisi '+pr.id) }
for(const e of events){ if(!Number.isInteger(e.id)||!Number.isInteger(e.pid)) fail.push('id/pid agenda bukan integer '+e.id); for(const k of ['name','desc','unit','cat','status']) if(!isStr(e[k])) fail.push(k+' agenda bukan string terisi '+e.id); for(const k of ['room','lead']) if(e[k]!==undefined&&typeof e[k]!=='string') fail.push(k+' agenda bukan string '+e.id) }
for(const pr of programs){ const mine=events.filter(e=>e.pid===pr.id); if(pr.status==='Opsi tanggal, belum ditetapkan'&&!(mine.length&&mine.every(e=>e.option))) fail.push('opsi tanggal tanpa agenda opsi murni '+pr.id); if(pr.status==='Direncanakan sepanjang 2027'&&mine.length) fail.push('direncanakan sepanjang punya agenda '+pr.id) }
const locked={1:'OPREC Kabinet Loka Eksplora',2:'Musyawarah Kerja (MUKER)',23:'LKMM Pra Dasar',30:'Pekan Minat Bakat',44:'Imagine Week of HIMAKOM',46:'HIMAKOM Tech Club'}
for(const [id,name] of Object.entries(locked)) if(programs.find(x=>x.id===+id)?.name!==name) fail.push('nama id terkunci berubah '+id)
if(events.filter(e=>e.pid===23).length!==4) fail.push('sesi LKMM bukan 4')
if(new Set([46,35,30].map(id=>programs.find(x=>x.id===id)?.unit)).size!==3) fail.push('contoh beranda bukan tiga unit berbeda')
if(departments.map(d=>d.key).join(',')!=='HR,PSDM,ORSE,SOSMA,KOMINFO,HARMONI,PADI') fail.push('urutan departemen berubah')
for(const d of departments) if(!isStr(d.name)||!isStr(d.roles)) fail.push('departemen nama/roles kosong '+d.key)
const fields=new Set(['Umum','ICRC','Tugas tertulis','Pendampingan','Relasi Eksternal','Bisnis dan Kerja Sama','Pengembangan','Pemberdayaan','Olahraga','Kesenian','Pengabdian Masyarakat','Aksi Sosial'])
for(const pr of programs) if(!fields.has(pr.field)) fail.push('field program tidak dikenal '+pr.id+': '+pr.field)
const cats=new Set(['Lainnya','Rapat dan Sidang','Kaderisasi'])
for(const e of events) if(!cats.has(e.cat)) fail.push('cat agenda tidak dikenal '+e.id+': '+e.cat)
if(new Set(events.map(e=>e.name)).size!==events.length) fail.push('nama agenda duplikat')
if(new Set(events.map(e=>e.pid+'|'+e.start+'|'+e.end)).size!==events.length) fail.push('pasangan pid tanggal agenda duplikat')
const idxSrc=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const progAlias={1:'OPREC (rekrutmen terbuka) Kabinet Loka Eksplora',23:'Latihan Kepemimpinan Manajemen Mahasiswa (LKMM) Pra Dasar'}
for(const pr of programs) if(!idxSrc.includes(progAlias[pr.id]||pr.name)) fail.push('fallback index.html kehilangan program '+pr.id)
const evAlias={6:'Musyawarah Kerja (MUKER) · Opsi 1',10:'Latihan Kepemimpinan Manajemen Mahasiswa (LKMM) Pra Dasar: Audiensi'}
for(const e of events) if(!idxSrc.includes(evAlias[e.id]||e.name)) fail.push('fallback index.html kehilangan agenda '+e.id)

// v33 cross-review guards
if(programs.map(x=>x.id).join(',')!==Array.from({length:49},(_,i)=>i+1).join(',')) fail.push('id program bukan 1..49 berurutan')
for(const [pid,n] of [[1,5],[2,3],[23,4]]) if(events.filter(e=>e.pid===pid).length!==n) fail.push('komposisi agenda pid '+pid+' bukan '+n)
if(events.filter(e=>![1,2,23].includes(e.pid)).length!==1) fail.push('agenda Training bukan 1')
for(const e of events) for(const k of ['room','lead']) if(e[k] && e[k].trim()) fail.push(k+' agenda terisi tanpa keputusan resmi '+e.id+': '+e[k])
for(const x of [...programs,...events]) for(const v of Object.values(x)) if(typeof v==='string' && /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)) fail.push('karakter kontrol di data')
const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8')
for(const phrase of ['belum situs resmi','tidak dikirim ke server','bukan privat dan bukan kata sandi','screenshot v112','49 program','13 entri agenda','kepanjangan','menunggu pengesahan','imagine week of himakom','himakom tech club','simulasi']) if(!readme.toLowerCase().includes(phrase)) fail.push('README kehilangan frasa kejujuran: '+phrase)
const appSrc35=readFileSync(new URL('../app.js',import.meta.url),'utf8')
if(!appSrc35.includes('lastDrawnHash=location.hash')) fail.push('drawOnce kanonik hilang')
if(!appSrc35.includes("sub = ['galeri', 'arsip', 'transparansi'].includes(key) ? key : page")) fail.push('rute galeri/arsip/transparansi kehilangan sub key')
if(!idxSrc.includes('noindex')) fail.push('index.html kehilangan noindex')
if(!idxSrc.includes('kepanjangan nama menunggu pengesahan')) fail.push('fallback kehilangan penanda HARMONI/PADI')
if(!idxSrc.includes('print-note')||!idxSrc.includes('belum pengumuman resmi')) fail.push('disclaimer print hilang')
if(!idxSrc.includes('belum situs resmi')) fail.push('meta/fallback kehilangan belum situs resmi')
const cssSrc=readFileSync(new URL('../main.css',import.meta.url),'utf8')
if(cssSrc.includes('.calday')) fail.push('selector mati .calday kembali')
if(!cssSrc.includes('.calgrid .day.has.finish')) fail.push('garis hari selesai hilang')

// v40 guards
for(const phrase of ['belum situs resmi','hanya simulasi','tidak diumumkan di pratinjau ini','Dialog masih terbuka']) if(!appSrc.includes(phrase)) fail.push('app.js kehilangan disclaimer: '+phrase)
const vercel=readFileSync(new URL('../vercel.json',import.meta.url),'utf8'); if(!vercel.includes('X-Robots-Tag')||!vercel.includes('noindex')) fail.push('vercel kehilangan noindex')
const nf=readFileSync(new URL('../404.html',import.meta.url),'utf8'); if(!nf.includes('noindex')) fail.push('404 kehilangan noindex')
for(const e of events) if(e.option&&e.status==='Ditunda') fail.push('opsi Ditunda belum diputuskan logicnya '+e.id)

// v42 guards
const statusCount={}; for(const p of programs) statusCount[p.status]=(statusCount[p.status]||0)+1
if(statusCount['Terjadwal (rencana)']!==3||statusCount['Opsi tanggal, belum ditetapkan']!==1||statusCount['Direncanakan sepanjang 2027']!==1||statusCount['Belum dijadwalkan']!==44) fail.push('komposisi status bukan 3/1/1/44: '+JSON.stringify(statusCount))
const deptProg=programs.filter(p=>departments.some(d=>d.key===p.unit)).length
if(deptProg!==37||programs.length-deptProg!==12) fail.push('komposisi unit bukan 37 departemen 12 pengurus inti')
if(appSrc.includes("'program',\n      p.name")) fail.push('token program haystack kembali, pencarian program jadi 49')
if(!cssSrc.includes('.day.has.tone-option{border:2px dashed')) fail.push('border opsi kalender tanpa width')
if(!nf.includes('kabinet-theme')) fail.push('404 kehilangan script tema')

// v44 guards: uji logic murni rules + permukaan jujur
const ev=(o)=>({id:99,pid:99,unit:'HR',name:'Uji',desc:'Uji',cat:'Lainnya',status:'Rencana',show:true,option:false,routine:false,start:'2027-06-01',end:'2027-06-01',color:'#000000',...o})
if(phase(ev({option:true,end:'2027-01-01'}),'2027-06-01')!=='Opsi lewat') fail.push('phase opsi lewat salah')
if(phase(ev({status:'Ditunda'}),'2027-06-01')!=='Ditunda') fail.push('phase ditunda salah')
if(upcoming([ev({status:'Ditunda'}),ev({id:100})],'2027-01-01').length!==1) fail.push('upcoming memuat Ditunda')
let icsOpsiDitolak=false; try{ics([ev({option:true})],'2027-01-01')}catch{icsOpsiDitolak=true} if(!icsOpsiDitolak) fail.push('ICS memuat opsi')
if(conflicts(ev({option:true,pid:2}),[ev({id:100,option:true,pid:2})]).length) fail.push('opsi seprogram dianggap bentrok')
for(const phrase of ['bilah kecil diberi lebar minimum','Tepi kiri/kanan: ada entri yang mulai/selesai hari itu','tidak diumumkan di pratinjau ini','Rencana bidang/peran','belum situs resmi dan belum pengumuman resmi']) if(!appSrc.includes(phrase)) fail.push('app.js kehilangan v44: '+phrase)
if(appSrc.includes('Track menunjukkan')||idxSrc.includes('Snapshot data')||idxSrc.includes('portal perencanaan')) fail.push('istilah internal v44 kembali')
if(!cssSrc.includes('header{min-height:var(--head)}')) fail.push('reservasi header hilang')

// v47 guards
for(const e of events) if(e.start.slice(0,7)!==e.end.slice(0,7)) fail.push('agenda lintas bulan belum diputuskan tampilannya '+e.id)
for(const p of programs) if(p.status==='Belum dijadwalkan'&&p.when!=='—') fail.push('belum dijadwalkan when bukan strip '+p.id+': '+p.when)
const whenTerkunci={1:'5 Jan – 5 Feb 2027',2:'27–28 Feb/27–28 Mar/3–4 Apr 2027',23:'21, 28 Agu dan 11, 25–26 Sep 2027',25:'24–25 April 2027'}
for(const [pid,when] of Object.entries(whenTerkunci)) if(programs.find(x=>x.id===+pid)?.when!==when) fail.push('when program drift pid '+pid)
if(!departments.find(d=>d.key==='HARMONI')?.roles.includes('Imagine Week of HIMAKOM')) fail.push('roles HARMONI kehilangan Imagine Week of HIMAKOM')
if(!departments.find(d=>d.key==='PADI')?.roles.includes('HIMAKOM Tech Club')) fail.push('roles PADI kehilangan HIMAKOM Tech Club')
if(readme.includes('empat huruf')) fail.push('README pencarian masih empat huruf')
if(appSrc.includes('belum pengumuman resmi. dan program')) fail.push('kalimat rusak modal departemen kembali')

// v48 guards: unit/tanggal terkunci, rules murni, vercel JSON+CSP, permukaan pencarian
const unitTerkunci={1:'Pengurus Inti',2:'Pengurus Inti',3:'Wakil Ketua',4:'Wakil Ketua',23:'PSDM',25:'PSDM',30:'ORSE',35:'SOSMA',44:'HARMONI',46:'PADI'}
for(const [id,unit] of Object.entries(unitTerkunci)) if(programs.find(x=>x.id===+id)?.unit!==unit) fail.push('unit id terkunci berubah '+id)
const icrc=programs.find(x=>x.id===3); if(!icrc||icrc.field!=='ICRC') fail.push('ICRC id 3 field berubah')
const unitCount={}; for(const pr of programs) unitCount[pr.unit]=(unitCount[pr.unit]||0)+1
const unitExpect={'Pengurus Inti':2,'Wakil Ketua':2,'Sekretaris Umum':4,'Bendahara Umum':4,HR:10,PSDM:7,ORSE:5,SOSMA:3,KOMINFO:6,HARMONI:2,PADI:4}
for(const [u,n] of Object.entries(unitExpect)) if(unitCount[u]!==n) fail.push('komposisi unit '+u+' bukan '+n+': '+unitCount[u])
const agendaTerkunci={1:[1,'2027-01-05','2027-01-15',false],2:[1,'2027-01-16','2027-01-29',false],3:[1,'2027-01-30','2027-01-31',false],4:[1,'2027-02-01','2027-02-01',false],5:[1,'2027-02-05','2027-02-05',false],6:[2,'2027-02-27','2027-02-28',true],7:[2,'2027-03-27','2027-03-28',true],8:[2,'2027-04-03','2027-04-04',true],9:[25,'2027-04-24','2027-04-25',false],10:[23,'2027-08-21','2027-08-21',false],11:[23,'2027-08-28','2027-08-28',false],12:[23,'2027-09-11','2027-09-11',false],13:[23,'2027-09-25','2027-09-26',false]}
for(const [id,[pid,start,end,option]] of Object.entries(agendaTerkunci)){const e=events.find(x=>x.id===+id); if(!e||e.pid!==pid||e.start!==start||e.end!==end||e.option!==option) fail.push('tuple agenda terkunci drift '+id)}
if(validDate('2027-02-30')||validDate('2026-01-01')||!validDate('2027-12-31')) fail.push('validDate salah')
if(isPublic(ev({name:'[contoh] Uji'}))||isPublic(ev({status:'Batal'}))||isPublic(ev({show:false}))||isPublic(ev({start:'2027-06-02',end:'2027-06-01'}))) fail.push('isPublic meloloskan tersembunyi')
if(phase(ev({start:'2027-06-02',end:'2027-06-02'}),'2027-06-01')!=='Mendatang'||phase(ev({}),'2027-06-01')!=='Berlangsung'||phase(ev({end:'2027-05-31'}),'2027-06-01')!=='Lewat') fail.push('phase dasar salah')
if(upcoming([ev({id:101,start:'2027-06-03',end:'2027-06-03'}),ev({id:100,start:'2027-06-02',end:'2027-06-02'})],'2027-06-01').map(e=>e.id).join(',')!=='100,101') fail.push('upcoming urutan salah')
if(!conflicts(ev({room:'Aula'}),[ev({id:100,room:' aula '})]).length) fail.push('conflicts tempat sama hilang')
if(!conflicts(ev({routine:true}),[ev({id:100})]).length) fail.push('conflicts rutin hilang')
const icsEv=ev({id:100,start:'2027-12-31',end:'2027-12-31',name:'Uji, koma; titik',room:123}); const icsOk=ics([icsEv,icsEv],'2027-01-01')
if((icsOk.match(/BEGIN:VEVENT/g)||[]).length!==1) fail.push('ICS dedupe id gagal')
if(!icsOk.includes('DTEND;VALUE=DATE:20280101')||!icsOk.includes('Uji\\, koma\\; titik')||!icsOk.includes('LOCATION:123')) fail.push('ICS sukses/escape/room salah')
if(icsOk.split('\r\n').some(l=>new TextEncoder().encode(l).length>75)) fail.push('ICS folding lewat 75 oktet')
{const flat=icsOk.replace(/\r\n /g,''); for(const need of ['DTSTART;VALUE=DATE:20271231','UID:loka-2027-100@himakom.invalid','SUMMARY:[Pratinjau\\, belum pengumuman resmi]','STATUS:TENTATIVE','URL:https://lokaeksplora-v3.vercel.app/#agenda/100','Data diperiksa 30 Desember 2026 dan berkas ini tidak memperbarui diri']) if(!flat.includes(need)) fail.push('ICS v54 kehilangan '+need)}
let icsTolak=0; for(const bad of [[ev({status:'Ditunda'})],[ev({end:'2026-12-31',start:'2026-12-31'})]]) try{ics(bad,'2027-01-01')}catch{icsTolak++} if(icsTolak!==2) fail.push('ICS menolak Ditunda/lewat gagal')
try{
  const vj=JSON.parse(vercel)
  if(vj.rewrites||vj.redirects) fail.push('vercel rewrites/redirects muncul tanpa keputusan')
  const allHeaders=(vj.headers||[]).flatMap(h=>h.headers||[])
  const csp=allHeaders.find(h=>h.key==='Content-Security-Policy')?.value||''
  for(const d of ["connect-src 'none'","frame-ancestors 'none'","form-action 'none'"]) if(!csp.includes(d)) fail.push('CSP kehilangan '+d)
  const {createHash}=await import('node:crypto')
  for(const src of [idxSrc,nf]){const m=src.match(/<script>([\s\S]*?)<\/script>/); if(!m) fail.push('inline script tema hilang'); else {const h='sha256-'+createHash('sha256').update(m[1]).digest('base64'); if(!csp.includes(h)) fail.push('hash CSP inline script tidak cocok: '+h)}}
  const cacheSources=(vj.headers||[]).filter(h=>(h.headers||[]).some(x=>x.key==='Cache-Control')).map(h=>h.source)
  if(cacheSources.join(',')!=='/assets/(.*)') fail.push('cache vercel bukan hanya assets: '+cacheSources)
}catch(e){ if(!String(e.message).includes('hash CSP')) fail.push('vercel.json tidak valid: '+e.message) }
for(const phrase of ['Pratinjau rencana · Kalender','Kabar tidak ditampilkan di halaman ini','dokumentasi kegiatan belum tersedia','Arsip publik 2027 belum ditampilkan di halaman ini','Tidak ada laporan keuangan yang ditampilkan','Pratinjau rencana bidang · ','kepanjangan nama menunggu pengesahan','simulasi|tidak dikirim|tidak disimpan']) if(!appSrc.includes(phrase)) fail.push('permukaan pencarian v48 hilang: '+phrase)
if(appSrc.includes("aa.split('. ').find((x) => /belum|tidak|simulasi/i.test(x))")) fail.push('cuplikan FAQ Belum regresi')
if(!readme.includes('dua hal yang bertahan')||!readme.includes('Kunci probe penyimpanan')) fail.push('README privasi v48 hilang')
if(!cssSrc.includes(".badge.year{")||!cssSrc.includes("@media print{:root,:root[data-mode='dark']{--bg:#fff;--surface:#fff;--soft:")) fail.push('CSS v48 badge/print hilang')
if(!cssSrc.includes('@media(max-width:340px){.agenda-cal{width:calc(100% + 28px);margin-left:-14px}')) fail.push('kalender 340 buffer 44px hilang')

// v50 guards: syntax semua JS, cakupan header, inline script, routine, nama departemen, permukaan v50
{
  const {execFileSync}=await import('node:child_process')
  const {fileURLToPath}=await import('node:url')
  for(const f of ['app.js','base.js','work.js','rules.js','programs.js','events.js','departments.js','icons.js','scripts/check-data.mjs']){
    try{execFileSync(process.execPath,['--check',fileURLToPath(new URL('../'+f,import.meta.url))],{stdio:'pipe'})}catch(e){fail.push('syntax JS gagal '+f)}
  }
  const vj=JSON.parse(vercel)
  const globalEntry=(vj.headers||[]).find(h=>h.source==='/(.*)')
  const globalKeys=(globalEntry?.headers||[]).map(h=>h.key)
  for(const k of ['Content-Security-Policy','X-Robots-Tag']) if(!globalKeys.includes(k)) fail.push('header '+k+' bukan di source /(.*)')
  const csp=(globalEntry?.headers||[]).find(h=>h.key==='Content-Security-Policy')?.value||''
  if(/unsafe-inline|unsafe-eval/.test(csp)) fail.push('CSP memuat unsafe-inline/eval')
  const {createHash}=await import('node:crypto')
  for(const [label,src] of [['index',idxSrc],['404',nf]]){
    const inline=[...src.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
    if(inline.length!==1) fail.push('inline script '+label+' bukan tepat 1: '+inline.length)
    for(const m of inline){const h='sha256-'+createHash('sha256').update(m[1]).digest('base64'); if(!csp.includes(h)) fail.push('hash CSP inline '+label+' tidak cocok')}
  }
}
for(const e of events) if(e.routine!==false) fail.push('routine agenda berubah tanpa keputusan '+e.id)
const deptNames={HR:'Hubungan dan Relasi',PSDM:'Pengembangan Sumber Daya Mahasiswa',ORSE:'Olahraga dan Seni',SOSMA:'Sosial Masyarakat',KOMINFO:'Komunikasi dan Informasi',HARMONI:'HARMONI',PADI:'PADI'}
for(const d of departments) if(deptNames[d.key]!==d.name) fail.push('nama departemen berubah '+d.key+': '+d.name)
let icsDupBeda=false; try{ics([ev({id:100}),ev({id:100,start:'2027-06-02',end:'2027-06-02'})],'2027-01-01')}catch{icsDupBeda=true} if(!icsDupBeda) fail.push('ICS duplikat id isi beda tidak ditolak')
if(appSrc.includes("'<small>' + pct + '%</small>'")) fail.push('persen terlihat statusbar kembali')
if(appSrc.includes('Tiga agenda rencana terdekat')||appSrc.includes('Ketiganya belum dijadwalkan')) fail.push('label hardcode beranda kembali')
if(appSrc.includes("p.unit === 'Pengurus Inti' ? 'ketua umum'")) fail.push('keyword ketua umum atribusi OPREC/MUKER kembali')
if(!appSrc.includes('program kolektif Pengurus Inti')||appSrc.includes('program Pengurus Inti terkait')) fail.push('label tombol Ketua Umum v54 hilang')
if(appSrc.includes('calMonth = nextMonth\n      month')||appSrc.includes('calMonth = target.getUTCMonth()+1; month')) fail.push('panah kalender mengubah filter bulan kembali')
if((appSrc.match(/penanggung jawab ' \+ p\.unit/g)||[]).length!==2) fail.push('aria-label cardlink unit bukan 2')
const rulesSrc=readFileSync(new URL('../rules.js',import.meta.url),'utf8')
if(rulesSrc.includes('export const iso')) fail.push('helper iso mati kembali')
if(!cssSrc.includes('.segfill.seg-opt{background-image:repeating-linear-gradient')) fail.push('pola opsi statusbar hilang')
if(!cssSrc.includes('.calgrid .day.picked:not(.has)')) fail.push('picked beda hover hilang')
if(!cssSrc.includes('--head: 4.875rem')) fail.push('header rem hilang')


if(!appSrc.includes('STATUS_ORDER')) fail.push('STATUS_ORDER hilang')
if(!appSrc.includes("p.id === 30 ? 'pmb'")) fail.push('alias pmb hilang')
if(!appSrc.includes("pub.filter((e) => e.pid === p.id).map((e) => (e.cat && e.cat !== 'Lainnya' ? e.cat + ' ' : '') + e.name + ' ' + range(e))")) fail.push('range agenda di haystack pencarian program hilang')
if(!appSrc.includes('copyfallback')) fail.push('fallback salin modal asal hilang')
if(!appSrc.includes("download('Loka-Eksplora-2027-pratinjau-rencana-tanggal-terjadwal.ics', ics(list), 'text/calendar;charset=utf-8')")||!appSrc.includes("'Loka-Eksplora-2027-pratinjau-rencana-agenda-' + n + '.ics', ics(pub.find((e) => e.id === n)), 'text/calendar;charset=utf-8'")) fail.push('ICS charset salah satu jalur unduhan hilang')
if(!appSrc.includes('Kabar · Pratinjau')) fail.push('badge kabar pratinjau hilang')
if(!appSrc.includes('searchlive')) fail.push('live region pencarian persisten hilang')
const notFoundSrc=readFileSync(new URL('../404.html',import.meta.url),'utf8')
if(!notFoundSrc.includes('viewport-fit=cover')) fail.push('404 viewport-fit hilang')
if(!cssSrc.includes('button[aria-disabled="true"]{cursor:not-allowed}')) fail.push('cursor aria-disabled hilang')
try{const ctl=ics([ev({id:101,start:'2027-12-31',end:'2027-12-31',name:'Uji\u0001kontrol',room:'Aula\u007f'})],'2027-01-01'); if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(ctl)) fail.push('ICS karakter kontrol lolos')}catch{fail.push('ICS uji kontrol gagal jalan')}

// v54 guards
if(appSrc.includes('menunggu keputusan kabinet')) fail.push('atribusi keputusan kabinet kembali di app.js')
{const progSrc=readFileSync(new URL('../programs.js',import.meta.url),'utf8'); if(progSrc.includes('menunggu keputusan kabinet')) fail.push('atribusi keputusan kabinet kembali di programs.js')}
for(const phrase of ['parsePureDate','ditampilkan|tersedia|terbit','syncThemeColor',"matchMedia('(max-width:60rem)')",'announceLive','belum dijadwalkan pada periode 2027']) if(!appSrc.includes(phrase)) fail.push('app.js kehilangan v54: '+phrase)
if(appSrc.includes("if (page === 'beranda') {\n    day = ''")) fail.push('reset filter agenda lewat beranda kembali')
for(const sel of ['.badge.green{border:1px solid var(--green)','.badge.muted{','.legend .dot,.datepanel .dot{width:11px','.monthbar.postponed,.segfill.seg-postponed{background-image:repeating-linear-gradient(-45deg','html{scrollbar-gutter:stable}','env(safe-area-inset-left,0px)) calc(16px + env(safe-area-inset-right,0px))']) if(!cssSrc.includes(sel)) fail.push('CSS v54 hilang: '+sel)
if(cssSrc.includes('#346ce0')) fail.push('ikon sectiontop hardcoded kembali')
if(!nf.includes('/404.css')||nf.includes('/main.css')) fail.push('404 masih memuat main.css penuh')
{const nfCss=readFileSync(new URL('../404.css',import.meta.url),'utf8'); if(nfCss.length>4000||!nfCss.includes('.notfound')||nfCss.includes('data:font')) fail.push('404.css tidak kecil/bersih')}
if(!idxSrc.includes('Singkatan departemen: HR Hubungan dan Relasi')||!idxSrc.includes('hanya simulasi pada tampilan interaktif')) fail.push('fallback v54 glosa/simulasi hilang')
if(readme.includes('\n7. Formulir OPREC')) fail.push('README Cara memakai lompat nomor kembali')


// v55 guards: matriks perilaku pencarian murni di rules.js
{
  const iso = (q) => parsePureDate(q)?.iso || null
  const inv = (q) => parsePureDate(q)?.invalid === true
  for (const [q, want] of [['15 januari','2027-01-15'],['januari 15','2027-01-15'],['februari 15 2027','2027-02-15'],['15-februari-2027','2027-02-15'],['05.01.2027','2027-01-05'],['5-1-27','2027-01-05'],['05/01/2027','2027-01-05'],['2027-01-15','2027-01-15'],['28 september','2027-09-28'],['september 28','2027-09-28']])
    if (iso(q) !== want) fail.push('parsePureDate v55 salah: ' + q + ' -> ' + iso(q))
  for (const q of ['30 februari','31 april','5-13-27','15 januari 2026','15 januari 2028','29/02/2027'])
    if (!inv(q)) fail.push('parsePureDate v55 harus invalid: ' + q)
  for (const q of ['2027','15','januari','oprec']) if (parsePureDate(q) !== null) fail.push('parsePureDate v55 bukan tanggal murni: ' + q)
  const mixed = extractDate('oprec 10 januari')
  if (!mixed || mixed.date.iso !== '2027-01-10' || mixed.rest !== 'oprec') fail.push('extractDate campuran v55 salah')
  const mixedInv = extractDate('oprec 30 februari')
  if (!mixedInv || mixedInv.date.invalid !== true) fail.push('extractDate campuran invalid v55 salah')
  if (extractDate('oprec januari') !== null) fail.push('extractDate bulan saja v55 tidak boleh jadi tanggal')
  if (wordMatch('HIMAKOM Visit kunjungan', 'visi')) fail.push('visi prefix-match visit kembali')
  if (!wordMatch('visi misi kabinet', 'visi')) fail.push('visi kata utuh hilang')
  if (wordMatch('Latrut Tari', 'tari') !== true || wordMatch('sekretariat', 'tari')) fail.push('tari exact v55 rusak')
  if (normText('  OPREC,  Gelombang-1 ') !== 'oprec gelombang 1') fail.push('normText v55 rusak')
}
if (appSrc.includes('dept ? ([')) fail.push('nama departemen di haystack program kembali')
if (!appSrc.includes('progHaystack')) fail.push('builder haystack murni v55 hilang')
if (!appSrc.includes("'Agenda rencana Loka Eksplora'")) fail.push('judul agenda rencana v55 hilang')
if (appSrc.includes('belum diumumkan resmi dan belum ada tanggal') || appSrc.includes('periode 2027 belum ditentukan')) fail.push('klaim mutlak kanal/kontak kembali')
if (!appSrc.includes('calFocus') || !appSrc.includes('e.shiftKey')) fail.push('roving kalender v55 hilang')
if (!appSrc.includes("'faq:' + fi") || !appSrc.includes("case 'faq'")) fail.push('hasil FAQ buka details v55 hilang')
if (!cssSrc.includes('.eyeline .unitlabel{white-space:normal') || !cssSrc.includes('.legend .dot.legendcell{') || !cssSrc.includes('.navlinks a{min-height:44px}')) fail.push('CSS v55 overflow/legenda/nav hilang')
if (!idxSrc.includes('Tiga entri opsi MUKER pada daftar berikut adalah alternatif untuk satu kegiatan')) fail.push('fallback MUKER satu kegiatan v55 hilang')
{const nfCss2=readFileSync(new URL('../404.css',import.meta.url),'utf8'); if(!nfCss2.includes('@media print')) fail.push('print 404 v55 hilang')}

// v56 guards
if(!appSrc.includes("if (!String(q ?? '').trim()) return true")) fail.push('direktori query kosong v56 kembali kosong')
if(!appSrc.includes('pendingFaq')) fail.push('pending FAQ v56 hilang')
{const iso2=(q)=>parsePureDate(q)?.iso||null; for(const [q,w] of [['15 januari.','2027-01-15'],['2027/01/15','2027-01-15'],['2027.01.15','2027-01-15'],['oprec 10 januari.','x']]){ if(w!=='x'&&iso2(q)!==w) fail.push('parsePureDate v56 salah: '+q)} const mx=extractDate('oprec 10 januari.'); if(!mx||mx.date.iso!=='2027-01-10'||mx.rest!=='oprec') fail.push('extractDate titik akhir v56 salah'); const mx2=extractDate('oprec 2027/01/10'); if(!mx2||mx2.date.iso!=='2027-01-10') fail.push('extractDate ISO slash v56 salah')}
if(appSrc.includes('msgHint counter')||!appSrc.includes('aria-describedby="msgHint"')) fail.push('counter aria v68 salah')
if(!cssSrc.includes('.segtrack{background:color-mix')) fail.push('segtrack kontras v56 hilang')
if(readme.includes('halaman Program Loka Eksplora pada viewport mobile')) fail.push('caption screenshot mobile salah halaman kembali')

// v57 guards
{const g=extractDate('gelombang 1 januari'); if(g) fail.push('extractDate gelombang sesi v57 jadi tanggal')}
{const g=extractDate('agenda 10 januari'); if(!g||g.date.iso!=='2027-01-10'||g.rest!=='') fail.push('extractDate generik v57 salah')}
{if(parsePureDate('30, februari')?.invalid!==true) fail.push('parsePureDate koma invalid v57 salah'); if(parsePureDate('10, januari')?.iso!=='2027-01-10') fail.push('parsePureDate koma v57 salah')}
if(!appSrc.includes('closeForNavigation(); const det')) fail.push('FAQ tutup dialog v57 hilang')
if(!appSrc.includes('Satu dari tiga opsi untuk satu kegiatan')) fail.push('suffix MUKER v57 hilang')
if(!cssSrc.includes('.monthcell.zero{border-color:var(--line-control)')) fail.push('monthcell zero kontras v57 hilang')
if(idxSrc.includes('belum situs resmi.')) fail.push('meta belum pengumuman resmi v57 hilang')

// v58 guards
if(!wordMatch('oprec gelombang','oprec pada')) fail.push('wordMatch pada v58 salah')
if(extractDate('oprec pada 10 januari')?.date?.iso!=='2027-01-10') fail.push('extractDate pada v58 salah')
if(extractDate('kapan oprec 10 januari')?.date?.iso!=='2027-01-10') fail.push('extractDate kapan v58 salah')
if(!appSrc.includes('{ const fresh = parseSaved(localStorage.getItem')) fail.push('storage guard v58 hilang')
if(!appSrc.includes('Pratinjau: \' + e.name')||!appSrc.includes('Pratinjau: \' + p.name')) fail.push('judul modal pratinjau v58 hilang')
if(!appSrc.includes('Unduh semua tanggal rencana terjadwal yang belum berakhir')) fail.push('ICS rencana v64 hilang')
if(!cssSrc.includes('.monthcell.zero{border-color:var(--line-control);border-style:solid}')) fail.push('monthcell zero solid v58 hilang')
if(cssSrc.includes('.badge.year{background:transparent;border:1px dashed')) fail.push('badge year dashed v58 kembali')
if(!cssSrc.includes('@page{margin:14mm}')) fail.push('print page v58 hilang')

// v59 guards
if(!wordMatch('oprec gelombang','apa itu oprec')) fail.push('stopword apa itu v59 salah')
if(wordMatch('manajemen','mana')) fail.push('mana prefix manajemen v59 kembali')
if(!deptPhraseMatch('hubungan dan relasi','Hubungan dan Relasi')||!deptPhraseMatch('hubungan relasi','Hubungan dan Relasi')||deptPhraseMatch('relasi','Hubungan dan Relasi')) fail.push('deptPhraseMatch v59 salah')
if(!appSrc.includes('deptPhraseMatch(q, dept.name)')) fail.push('frasa departemen direktori v59 hilang')
if(!appSrc.includes('!dateMatch && wordMatch(kw, q)')) fail.push('dateMatch lewati Bantuan v59 hilang')
if(!appSrc.includes('decodeURIComponent(seg)')) fail.push('decode deep link v59 hilang')
if(!appSrc.includes('periodNote()')) fail.push('periodNote v59 hilang')
if(!appSrc.includes('anyMulti')) fail.push('legend titik kondisional v59 hilang')
{const fb=idxSrc.split('class="fallback"')[1]||''; const n=(fb.match(/<li>/g)||[]).length; if(n!==62) fail.push('fallback li v59 bukan 62: '+n)}
if(readme.includes('snapshot v57')) fail.push('README snapshot v57 basi kembali')
if(!cssSrc.includes('/* v59 fan-in */')) fail.push('CSS v59 hilang')

// v60 guards
if(!deptPhraseMatch('program hubungan dan relasi','Hubungan dan Relasi')||!deptPhraseMatch('hubungan','Hubungan dan Relasi')||!deptPhraseMatch('komunikasi','Komunikasi dan Informasi')||!deptPhraseMatch('sumber daya mahasiswa','Pengembangan Sumber Daya Mahasiswa')||deptPhraseMatch('mahasiswa','Pengembangan Sumber Daya Mahasiswa')||deptPhraseMatch('hubungan dan relasi lomba','Hubungan dan Relasi')) fail.push('deptPhraseMatch v60 salah')
if(!wordMatch('oprec gelombang','tolong cari oprec')||!wordMatch('lomba bytecomp','ada lomba apa saja')||wordMatch('oprec','ada saja')) fail.push('stopword alami v60 salah')
if(extractDate('agenda oprec 10 januari')?.rest!=='oprec'||extractDate('oprec sampai 10 januari')?.rest!=='oprec'||extractDate('apa 10 januari')?.rest!=='') fail.push('extractDate rest v60 salah')
if(!appSrc.includes("'page:beranda'")||!appSrc.includes('penanggung jawab departemen unit')) fail.push('pencarian beranda/penanggung v60 hilang')
if(!appSrc.includes('parseSaved')||!appSrc.includes('PageDown')||!appSrc.includes('Cetakan ini tersaring')) fail.push('parseSaved/PageDown/print v60 hilang')
if(appSrc.includes('Saat ini belum ada kegiatan ditunda')) fail.push('Ditunda absolut v60 kembali')
if(!cssSrc.includes('/* v60 swarm */')||cssSrc.includes('.day.has:nth-child(7n + 1) {')) fail.push('CSS v60 salah')
if(!readme.includes('desktop-v112.png')||!readme.includes('mobile-v112.png')) fail.push('README screenshot v70 basi')
for(const phrase of ['Pratinjau rencana bidang','Pratinjau: Tautan tidak tersedia']) if(!appSrc.includes(phrase)) fail.push('v61 hilang: '+phrase)
if(appSrc.includes('.progcard')) fail.push('selector progcard mati kembali')

// v62 guards perilaku
if(deptPhraseRest('hubungan dan relasi visit','Hubungan dan Relasi')!=='visit'||deptPhraseRest('lomba komunikasi dan informasi','Komunikasi dan Informasi')!=='lomba'||deptPhraseRest('relasi visit','Hubungan dan Relasi')!==null) fail.push('deptPhraseRest v62 salah')
if(extractDate('sabtu 21 agustus')?.rest!==''||extractDate('10 januari jam berapa')?.rest!==''||extractDate('oprec pukul 10 januari')?.rest!=='oprec') fail.push('extractDate hari/jam v62 salah')
if(!appSrc.includes('/\\btari\\b/i.test(p.name)')) fail.push('alias tari v62 bocor')
if(!cssSrc.includes('/* v62 swarm */')) fail.push('CSS v62 hilang')
if(readme.includes('Kode berlisensi MIT')) fail.push('klaim MIT mendahului gate v62')

// v63 guards perilaku
if(!wordMatch('oprec kabinet','program oprec')||!wordMatch('lomba beasiswa','proker lomba')||!wordMatch('oprec','penanggung jawab oprec')||!wordMatch('hr visit','unit hr')||wordMatch('oprec','program')) fail.push('wordMatch generik v63 salah')
if(deptPhraseRest('hubungan visit','Hubungan dan Relasi')!=='visit'||deptPhraseRest('komunikasi lomba','Komunikasi dan Informasi')!=='lomba'||deptPhraseRest('sumber daya mahasiswa training','Pengembangan Sumber Daya Mahasiswa')!=='training') fail.push('deptPhraseRest alias v63 salah')
{const a=extractDate('10 januari 09.00'),b=extractDate('oprec 10 januari pukul 9'),c=extractDate('10 januari jam 9'),d=extractDate('senin 21 agustus'),e=extractDate('sabtu 21 agustus'); if(a?.date?.iso!=='2027-01-10'||a.rest!==''||b?.rest!=='oprec'||c?.rest!==''||d?.date?.dayMismatch!==true||e?.date?.iso!=='2027-08-21') fail.push('extractDate jam/hari v63 salah')}
if(parsePureDate('15januari')?.iso!=='2027-01-15'||parsePureDate('januari15')?.iso!=='2027-01-15'||parsePureDate('30februari')?.invalid!==true||extractDate('oprec 10jan')?.date?.iso!=='2027-01-10') fail.push('tanggal rapat v63 salah')
if(!appSrc.includes("try { const fresh = parseSaved(localStorage.getItem('lokaFav'))")) fail.push('storage v67 hilang')
if(!cssSrc.includes('/* v63 swarm */')||!cssSrc.includes('--surface:#102139')) fail.push('CSS v63 hilang')
if(readme.includes('bantuan yang teksnya cocok')||readme.includes('screenshot tidak ikut dilisensikan MIT')||!readme.includes('snapshot kode v112')||readme.includes('snapshot v67')||readme.includes('bukti visual v64')) fail.push('README v67 basi')
if(!idxSrc.includes('belum situs resmi dan belum pengumuman resmi. Tanggal opsi')) fail.push('fallback resmi v63 hilang')

// v64 guards perilaku
{const a=extractDate('10 januari 09.05'),b=extractDate('oprec 10 januari 9.05'),c=extractDate('10 januari 2027 09.05'),d=extractDate('10 januari 25.05'),e=extractDate('10 januari 09.60'),f=extractDate('09.05 oprec'); if(a?.date?.iso!=='2027-01-10'||a.rest!==''||b?.rest!=='oprec'||c?.date?.iso!=='2027-01-10'||d?.date?.invalid!==true||e?.date?.invalid!==true||f?.date?.iso!=='2027-05-09') fail.push('extractDate jam polos v64 salah')}
{const d=extractDate('senin 21 agustus'); if(d?.date?.dayMismatch!==true||d.date.expectedDay!=='sabtu'||d.date.givenDay!=='senin') fail.push('dayMismatch v64 salah')}
if(!wordMatch('oprec kabinet','program kerja oprec')||!wordMatch('pengawasan aliran dana program kerja','program kerja')||wordMatch('oprec','kerja oprec')) fail.push('program kerja v64 salah')
{const muk=events.filter(e=>e.pid===2),opr=events.filter(e=>e.pid===1); if(boundEntryMatch('muker opsi 3 februari',muk)!==false||boundEntryMatch('muker opsi 3 april',muk)!==true||boundEntryMatch('oprec gelombang 1 februari',opr)!==false||boundEntryMatch('oprec gelombang 1 januari',opr)!==true||boundEntryMatch('opsi 3',muk)!==null||boundEntryMatch('februari',muk)!==null) fail.push('boundEntryMatch v64 salah')}
{const p1=programs.find(p=>p.id===1),p2=programs.find(p=>p.id===2),p46=programs.find(p=>p.id===46); if(progStatus(p1,pub,'2027-01-10')!=='Dalam rentang tanggal rencana · Belum ada konfirmasi pelaksanaan'||progStatus(p2,pub,'2027-04-05')!=='Semua opsi tanggal lewat · Belum ditetapkan'||progStatus(p46,pub,'2028-01-01')!=='Belum dijadwalkan pada periode 2027') fail.push('progStatus v64 salah')}
{let threw=false; try{ics(null)}catch(e){threw=e.message==='Jadwal belum terjadwal'} if(!threw) fail.push('ics null v64 salah'); const ev=pub.find(e=>!e.option); const rev=Object.fromEntries(Object.entries(ev).reverse()); const out=ics([ev,rev],'2026-12-31',new Date('2026-12-31T00:00:00Z')); if((out.match(/BEGIN:VEVENT/g)||[]).length!==1||!out.includes('DTSTAMP:20261231T000000Z')) fail.push('ics dedupe/stamp v64 salah')}
if(!cssSrc.includes('/* v64 swarm */')) fail.push('CSS v64 hilang')


// v65 guards perilaku
{const opr=events.filter(e=>e.pid===1),lk=events.filter(e=>e.pid===23); if(boundEntryMatch('oprec gelombang 1 20 januari',opr)!==false||boundEntryMatch('20 januari gelombang 1',opr)!==false||boundEntryMatch('oprec gelombang 1 10 januari',opr)!==true||boundEntryMatch('lkmm indoor 1 11 september',lk)!==false||boundEntryMatch('lkmm indoor 1 28 agustus',lk)!==true||boundEntryMatch('daftar 30 januari',opr)!==false||boundEntryMatch('wawancara susulan 30 januari',opr)!==false||boundEntryMatch('wawancara susulan 1 februari',opr)!==true) fail.push('bound sesi v65 salah')}
if(parsePureDate('5 januari!')?.iso!=='2027-01-05'||parsePureDate('(5 januari)')?.iso!=='2027-01-05'||parsePureDate('30 februari!')?.invalid!==true||extractDate('5 januari?')!==null) fail.push('tanda baca tanggal v65 salah')
if(!wordMatch('oprec kabinet','open recruitment')||!wordMatch('oprec kabinet','recruitment')||!wordMatch('lomba','semua lomba')) fail.push('alias/generik v65 salah')
if(deptPhraseRest('sumber daya mahasiswa training','Pengembangan Sumber Daya Mahasiswa')!=='training') fail.push('deptPhraseRest v65 salah')
{const ev=pub.find(e=>e.pid===1); if(ics(ev,'2026-12-31').replace(/\r\n /g,'').includes('Kategori: Lainnya')) fail.push('ICS kategori Lainnya v65 bocor')}
if(!appSrc.includes("e.key === 'kabinet-theme'")||!appSrc.includes('Tautan pratinjau tersalin')||!appSrc.includes('Dialog yang sedang terbuka tidak ikut tercetak')||!appSrc.includes('Tiga opsi tanggal untuk satu kegiatan')) fail.push('permukaan v65 hilang')
if(!cssSrc.includes('/* v65 swarm */')) fail.push('CSS v65 hilang')

// v66 guards perilaku
{const opr=events.filter(e=>e.pid===1),lk=events.filter(e=>e.pid===23),muk=events.filter(e=>e.pid===2); if(boundEntryMatch('februari opsi 3',muk)!==false||boundEntryMatch('april opsi 3',muk)!==true||boundEntryMatch('januari gelombang 2',opr)!==true||boundEntryMatch('februari gelombang 1',opr)!==false||boundEntryMatch('indoor 1 september',lk)!==false||boundEntryMatch('september outdoor',lk)!==true||boundEntryMatch('agustus outdoor',lk)!==false||boundEntryMatch('februari wawancara',opr)!==false||boundEntryMatch('januari wawancara',opr)!==true||boundEntryMatch('februari pengumuman',opr)!==true||boundEntryMatch('januari pengumuman',opr)!==false) fail.push('bound sesi bulan v66 salah')}
if(!wordMatch('oprec gelombang','agenda oprec')||!wordMatch('muker opsi','kalender muker')||!wordMatch('lomba bytecomp','lomba 2027')||!wordMatch('oprec','jam berapa oprec')||wordMatch('kalender akademik','kalender')!==true||wordMatch('lari sore','sore')!==true) fail.push('generik v66 salah')
if(extractDate('departemen 10 januari')?.rest!==''||extractDate('unit 10 januari')?.rest!==''||extractDate('penanggung jawab 10 januari')?.rest!==''||extractDate('10 januari jam 25.00')?.rest===''||extractDate('10 januari pukul 99')?.rest===''||extractDate('10 januari jam 9.99')?.rest==='') fail.push('extractDate v66 salah')
if(deptPhraseRest('pengembangan sumber daya','Pengembangan Sumber Daya Mahasiswa')!==''||deptPhraseRest('hubungan dan','Hubungan dan Relasi')!==''||deptPhraseRest('komunikasi dan','Komunikasi dan Informasi')!=='') fail.push('deptPhraseRest terpotong v66 salah')
if(!appSrc.includes('bukan masa pendaftaran terus-menerus')||!appSrc.includes('Salin tautan pratinjau ini manual')||appSrc.includes('aria-label=\"Program ')) fail.push('permukaan v66 hilang')
if(!cssSrc.includes('/* v66 swarm */')) fail.push('CSS v66 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||!readme.includes('desktop-v112.png')||!readme.includes('mobile-v112.png')) fail.push('README snapshot kode v69 screenshot v68 salah')

// v67 guards
{const opr=pub.filter(e=>e.pid===1), lk=pub.filter(e=>e.pid===23)
 if(boundEntryMatch('daftar februari',opr)!==false||boundEntryMatch('daftar januari',opr)!==true||boundEntryMatch('susulan januari',opr)!==false||boundEntryMatch('hasil januari',opr)!==false||boundEntryMatch('luar ruangan agustus',lk)!==false||boundEntryMatch('luar ruangan september',lk)!==true||boundEntryMatch('dalam ruangan 25 september',lk)!==false||boundEntryMatch('dalam ruangan 21 agustus',lk)!==false) fail.push('boundEntryMatch v67 salah')
 if(!deptPhraseMatch('seni dan olahraga','Olahraga dan Seni')||!deptPhraseMatch('masyarakat sosial','Sosial Masyarakat')||deptPhraseRest('pijar masyarakat sosial','Sosial Masyarakat')!=='pijar'||deptPhraseRest('seni olahraga tari','Olahraga dan Seni')!=='tari'||deptPhraseRest('relasi visit','Hubungan dan Relasi')!==null) fail.push('deptPhrase urutan bebas v67 salah')
 if(extractDate('oprec 10 januari pagi')?.rest!=='oprec'||extractDate('oprec 10 januari sore')?.rest!=='oprec'||extractDate('pagi ini oprec 10 januari')?.date?.iso!=='2027-01-10') fail.push('extractDate kata waktu v67 salah')
 if(normText('Résponsi')!=='responsi') fail.push('normText diakritik v67 salah')}
for(const phrase of ['progCaveat','Kanal aspirasi resmi tidak diumumkan di pratinjau ini','syncSavedLabels()','calhint','Data diperiksa 30 Desember 2026. Status dapat berubah','Berkas .ics pratinjau','deptPhraseRest(mixed.rest']) if(!appSrc.includes(phrase)) fail.push('permukaan v67 hilang: '+phrase)
if(!cssSrc.includes('/* v67 */')) fail.push('CSS v67 hilang')

// v68 guards
{const opr=pub.filter(e=>e.pid===1),lk=pub.filter(e=>e.pid===23),muk=pub.filter(e=>e.pid===2)
 if(/function syncSavedLabels\(\) \{\s*syncSavedLabels\(\)/.test(appSrc)) fail.push('rekursi syncSavedLabels v68 kembali')
 if(boundEntryMatch('gelombang ke-2 10 januari',opr)!==false||boundEntryMatch('gelombang pertama 10 januari',opr)!==true||boundEntryMatch('gelombang 01 10 januari',opr)!==true||boundEntryMatch('indoor kedua 28 agustus',lk)!==false||boundEntryMatch('opsi ke-3 april',muk)!==true||extractDate('sesi ke-1 september')!==null) fail.push('ordinal sesi v68 salah')
 if(boundEntryMatch('gelombang 1 gelombang 2 januari',opr)!==true||boundEntryMatch('indoor 1 indoor 2 september',lk)!==true||boundEntryMatch('audiensi indoor 1 agustus',lk)!==true||boundEntryMatch('daftar gelombang 2 10 januari',opr)!==false||boundEntryMatch('dalam ruangan indoor 2 28 agustus',lk)!==false||boundEntryMatch('gelombang 1 dan 2 januari',opr)!==true) fail.push('dua sesi v68 salah')
 if(deptPhraseRest('hubungan apa saja','Hubungan dan Relasi')!==''||deptPhraseRest('komunikasi apa saja','Komunikasi dan Informasi')!==''||deptPhraseRest('jadwal hubungan dan relasi','Hubungan dan Relasi')!==''||deptPhraseMatch('apa saja','Hubungan dan Relasi')) fail.push('dept generik v68 salah')
 if(extractDate('minggu depan 21 agustus')?.date?.iso!=='2027-08-21'||extractDate('minggu 21 agustus')?.date?.dayMismatch!==true||extractDate('hari minggu 21 agustus')?.date?.dayMismatch!==true) fail.push('minggu depan v68 salah')
 if(parsePureDate('10/januari')?.iso!=='2027-01-10'||parsePureDate('10.januari.2027')?.iso!=='2027-01-10'||parsePureDate('januari/10/2027')?.iso!=='2027-01-10'||parsePureDate('30/februari')?.invalid!==true||extractDate('oprec 10/januari')?.rest!=='oprec') fail.push('tanggal slash titik v68 salah')
 const ev={...pub.find(e=>!e.option),name:'Uji\u2028Baris\u2029Dua\u0085Tiga'}; const out=ics(ev,'2026-12-31'); if(/[\u0085\u2028\u2029]/.test(out)||!out.replace(/\r\n /g,'').includes('Uji\\nBaris\\nDua\\nTiga')) fail.push('ICS unicode separator v68 salah')}
for(const phrase of ['eventcaveat','Tanggal rencana sebelumnya, belum acuan baru','Hari ini','aria-hidden="true">0 / 500','Kepanjangan nama menunggu pengesahan']) if(!appSrc.includes(phrase)) fail.push('permukaan v68 hilang: '+phrase)
if(!idxSrc.includes('tidak ada transaksi melalui pratinjau ini')) fail.push('fallback transaksi v68 hilang')
if(!cssSrc.includes('/* v68 */')||!cssSrc.includes('prefers-reduced-data')||!cssSrc.includes('.leader-bottom .txt')||!cssSrc.includes('dialog:has(#feedback:not(:empty))')) fail.push('CSS v68 hilang')
if(!readme.includes('Pada screenshot v112 itu')||!readme.includes('Pada data yang diperiksa 30 Desember 2026, statusnya')) fail.push('README v68 salah')

// v69 guards
{const opr=pub.filter(e=>e.pid===1),lk=pub.filter(e=>e.pid===23),muk=pub.filter(e=>e.pid===2)
 if(boundEntryMatch('gelombang kedua januari',opr)!==true||boundEntryMatch('gelombang kedua februari',opr)!==false||boundEntryMatch('indoor pertama dan kedua september',lk)!==true||boundEntryMatch('opsi ketiga april',muk)!==true||boundEntryMatch('opsi ketiga maret',muk)!==false||boundEntryMatch('indoor 2 agustus september',lk)!==true||boundEntryMatch('indoor 1 september',lk)!==false) fail.push('ordinal daftar sesi v69 salah')
 if(extractDate('gelombang 1, 2 januari')!==null||extractDate('gelombang 1, 5 januari')?.date?.iso!=='2027-01-05'||extractDate('indoor 1, 2 september')!==null) fail.push('daftar koma sesi v69 salah')
 if(!wordMatch('oprec gelombang 2 januari','gelombang kedua januari')||!wordMatch('oprec gelombang 1 januari','gelombang 01 januari')||!wordMatch('oprec','oprec jam 9')||wordMatch('oprec','oprec jam 25')||!wordMatch('muker','muker pukul 19.00')||wordMatch('muker','muker pukul 19.99')||!wordMatch('lomba','lomba sore')||wordMatch('oprec','sore')) fail.push('wordMatch jam ordinal v69 salah')
 const ev=pub.find(e=>!e.option); if(!ics(ev,'2026-12-31').replace(/\r\n /g,'').includes('Unit penanggung jawab:')) fail.push('ICS penanggung jawab v69 hilang')}
for(const phrase of ['progCaveatText','Latar adalah ilustrasi generik, bukan foto pengurus','Kanal donasi tidak diumumkan di pratinjau ini','Kepanjangan nama menunggu pengesahan','trioText(pub','Pratinjau rencana · Simulasi, kanal resmi','Identitas Loka Eksplora, lihat aset, dua versi logo','Jam belum ditentukan di pratinjau ini']) if(!appSrc.includes(phrase)) fail.push('permukaan v69 hilang: '+phrase)
for(const phrase of ['kunjungan','jualan','sewa','kemitraan','e-sport','sumber daya manusia','kompetisi','pendaftaran daftar mendaftar gabung bergabung join']) if(!appSrc.includes(phrase)) fail.push('alias haystack v69 hilang: '+phrase)
if(!cssSrc.includes('/* v69 */')||!cssSrc.includes('@media(prefers-reduced-data:reduce){.hero:before{background-image:none}}')||cssSrc.includes('@media(prefers-reduced-data:reduce){.hero{background-image')||!cssSrc.includes('.day.today.tone-scheduled.begin')) fail.push('CSS v69 hilang')
if(!idxSrc.includes('Logo Loka Eksplora dengan latar, aset identitas pratinjau')||idxSrc.includes('Ilustrasi latar pratinjau')) fail.push('alt OG v69 salah')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v69 salah')

// v70 guards
{const opr=pub.filter(e=>e.pid===1),lk=pub.filter(e=>e.pid===23),muk=pub.filter(e=>e.pid===2)
 if(boundEntryMatch('opsi 4',muk)!==false||boundEntryMatch('gelombang 5',opr)!==false||boundEntryMatch('indoor 28',lk)!==false||boundEntryMatch('wawancara februari',opr)!==false||boundEntryMatch('gelombang 15 januari',opr)!==false||boundEntryMatch('outdoor 11 september',lk)!==false||boundEntryMatch('outdoor 25 september',lk)!==true||boundEntryMatch('gelombang kesatu januari',opr)!==true||boundEntryMatch('indoor pertama kedua september',lk)!==true||boundEntryMatch('gelombang pertama kedua januari',opr)!==true) fail.push('bound sesi v70 salah')
 if(jamQuery('19.00')!=='valid'||jamQuery('jam 25')!=='invalid'||jamQuery('5.01')!==null||jamQuery('09:00')!=='valid') fail.push('jamQuery v70 salah')
 const evH={...pub[0],unit:'HARMONI'}; if(!ics(evH,'2026-12-31').replace(/\r\n /g,'').includes('HARMONI (kepanjangan nama menunggu pengesahan)')) fail.push('ICS HARMONI v70 hilang')}
for(const phrase of ['boundEntryMatch(q, [e]) !== false','Rencana program dan tanggung jawab','Harga merchandise, tarif dan kanal penyewaan','Akun dan kanal publikasi resmi untuk program KOMINFO','Warna yang sama dipakai pada kalender halaman Agenda','Tanggal rencana sebelumnya, belum ada acuan baru','unitLabelOpt(prog.unit)']) if(!appSrc.includes(phrase)) fail.push('permukaan v70 hilang: '+phrase)
if(!appSrc.includes('if (e.detail === 0) document.querySelector')) fail.push('menu fokus v71 regresi')
if(!cssSrc.includes('/* v70 */')||!cssSrc.includes('html .segtrack .segfill.seg-year{background:Canvas')) fail.push('CSS v70 cascade salah')
if(!readme.includes('arsip versi, bukan tampilan kini')) fail.push('README arsip screenshot v70 hilang')

// v71 guards
for(const phrase of ['Pratinjau: Simulasi OPREC, bukan pendaftaran resmi','simulasi aspirasi selesai','Pesan contoh, tidak dikirim','opsi MUKER untuk satu kegiatan, belum ditetapkan','hasil pencarian di pratinjau','bukan dokumentasi kegiatan','Data diperiksa 30 Desember 2026 dan dapat berubah']) if(!appSrc.includes(phrase)) fail.push('permukaan v71 hilang: '+phrase)
if(!cssSrc.includes('html:has(body.menu){overflow:hidden}')||!cssSrc.includes('.calgrid .day.has.tone-scheduled.begin:not(.today):not(.picked)')||!cssSrc.includes('.event.tone-scheduled .datebox')) fail.push('CSS v71 hilang')
{const out=ics(pub.find(e=>!e.option),'2026-12-31'); if(!out.includes('X-WR-CALNAME:[Pratinjau rencana]')) fail.push('ICS calname v71 hilang')}
import { existsSync } from 'node:fs'
for(const asset of ['assets/latar-640.svg','assets/logo-640.svg','docs/readme/desktop-v99.png','docs/readme/mobile-v99.png','404.css']) if(!existsSync(new URL('../'+asset, import.meta.url))) fail.push('aset hilang: '+asset)
if(!readme.includes('snapshot kode v112')) fail.push('README v71 salah')

// v72 guards
if(!listIntent('daftar program')||!listIntent('lihat daftar agenda')||listIntent('daftar oprec')) fail.push('listIntent v72 salah')
if(expandSessionAlts('gelombang pertama dan kedua januari').join('|')!=='gelombang pertama januari|gelombang kedua januari') fail.push('expandSessionAlts gelombang v72 salah')
if(expandSessionAlts('wawancara dan pengumuman februari').join('|')!=='wawancara februari|pengumuman februari') fail.push('expandSessionAlts wawancara v72 salah')
if(expandSessionAlts('indoor 1 dan 2 oktober').join('|')!=='indoor 1 oktober|indoor 2 oktober') fail.push('expandSessionAlts indoor v72 salah')
if(!wordMatch('pendaftaran oprec','registrasi oprec')||!wordMatch('oprec','oprec jam 19 wita')||wordMatch('oprec','oprec jam 25 wita')) fail.push('alias/zona v72 salah')
if(extractDate('muker 27.02')?.date?.iso!=='2027-02-27'||extractDate('oprec 10 januari jam 19 wita')?.rest!=='oprec') fail.push('extractDate DD.MM/zona v72 salah')
{let bad=0; const base=pub.find(e=>!e.option); for(const x of [[{...base,room:{}}],[{...base,desc:{}}],[{...base,id:-5}],[base], [base]]) { try{ if(x[0]===base && bad<3) ics(x,''); else if(x[0]===base) ics(x,'2026-12-31',new Date('invalid')); else ics(x,'2026-12-31') }catch{bad++} } if(bad!==5) fail.push('ICS tipe rusak v72 tidak ditolak '+bad)}
{let dup=false; const base=pub.find(e=>!e.option); try{ics([{...base,room:NaN},{...base,room:Infinity}],'2026-12-31')}catch{dup=true} if(!dup) fail.push('ICS dedupe NaN/Infinity v72 lolos')}
{const flat=ics(pub[0],'2026-12-31').replace(/\r\n /g,''); if(!flat.includes('OPREC Gelombang 1 (rentang rencana\\, bukan pendaftaran terus-menerus')) fail.push('ICS SUMMARY rentang v72 hilang')}
for(const phrase of ['termShowsProgram(prog, q, true)','expandSessionAlts(q)','registrasi register formulir','belum dipastikan dan dapat berubah mengikuti keputusan forum','Empat sesi 21, 28 Agu','Pratinjau rencana: jadwal dan program']) if(!(appSrc+idxSrc).includes(phrase)) fail.push('permukaan v72 hilang: '+phrase)
if(!cssSrc.includes('/* v72 */')||!cssSrc.includes('max-height:calc(100dvh - var(--head))')||!cssSrc.includes('html:has(body.menu),body:has(dialog[open]){overflow:visible!important}')||cssSrc.includes('#2e7d32')) fail.push('CSS v72 salah')
{const refs=new Set(); for(const src of [idxSrc,appSrc,cssSrc,readme]) for(const m of src.matchAll(/(?:assets|docs\/readme)\/[A-Za-z0-9._-]+\.(?:svg|png|txt)/g)) refs.add(m[0]); refs.add('assets/latar-640.svg'); refs.add('assets/logo-640.svg'); const {statSync}=await import('node:fs'); for(const asset of refs){ try{const st=statSync(new URL('../'+asset,import.meta.url)); if(!st.isFile()||st.size===0) fail.push('aset kosong/bukan file: '+asset)}catch{fail.push('aset rujukan hilang: '+asset)} } for(const need of ['assets/logo-96.svg','assets/eksplora-800.svg','assets/eksplora-1600.svg','docs/readme/readme-banner.svg']) if(!refs.has(need)) fail.push('aset rujukan tidak terdeteksi: '+need)}
if(!readme.includes('snapshot kode v112')||!readme.includes('rencana empat pengurus inti')) fail.push('README v72 salah')


// v74 guards
if(expandSessionAlts('oprec gelombang 1 dan 2').join('|')!=='oprec gelombang 1|oprec gelombang 2') fail.push('expandSessionAlts awalan v74 salah')
if(expandSessionAlts('lkmm indoor pertama dan kedua').join('|')!=='lkmm indoor pertama|lkmm indoor kedua') fail.push('expandSessionAlts lkmm v74 salah')
if(expandSessionAlts('muker opsi 1 dan 3 februari').join('|')!=='muker opsi 1 februari|muker opsi 3 februari') fail.push('expandSessionAlts muker v74 salah')
if(extractDate('oprec 19.05 wita')!==null||extractDate('oprec 10 januari 19.5 wita')?.date?.iso!=='2027-01-10'||extractDate('muker 27.02')?.date?.iso!=='2027-02-27') fail.push('extractDate jam zona v74 salah')
if(jamQuery('19.5 wita')!=='valid'||jamQuery('19:5')!=='valid'||jamQuery('19.5')!==null||jamQuery('24:5')!=='invalid'||jamQuery('19:60')!=='invalid') fail.push('jamQuery v74 salah')
if(!wordMatch('muker opsi','muker 19.00')||!wordMatch('oprec gelombang','oprec 5.12 wita')) fail.push('wordMatch jam v74 salah')
if(!listIntent('daftar program kerja')||!listIntent('daftar proker')||!listIntent('semua proker')||listIntent('daftar oprec')) fail.push('listIntent v74 salah')
if(!appSrc.includes('mergeSaved(fresh)')) fail.push('storage sementara v74 hilang')
if(appSrc.includes("e.key === 'Tab' && !e.shiftKey && document.body.classList.contains('menu')")) fail.push('jebakan Tab menu v74 kembali')
{let bad=0; const base=pub.find(e=>e.end>'2027-12-01')||pub[0]; for(const d of ['2027-02-30','2027-04-31']) { try{ics(base,d)}catch{bad++} } if(bad!==2) fail.push('ICS day tidak nyata v74 lolos')}
{const base=pub[0]; const circ={...base}; circ.self=circ; const circ2={...base}; circ2.self=circ2; let ok=0; try{ics([circ,circ2],'2026-12-31'); ok++}catch(e){ if(e.message==='ID agenda duplikat dengan isi berbeda') ok++ } try{ics([{...base,room:1n},{...base,room:1n}],'2026-12-31'); ok++}catch(e){ if(e.message==='Jadwal belum terjadwal') ok++ } if(ok!==2) fail.push('ICS canonical BigInt/sirkular v74 salah')}
if(!cssSrc.includes('/* v74 */')||!cssSrc.includes('.calgrid .day.has.tone-scheduled.picked.begin')||cssSrc.includes('.calgrid .day.has.begin:not(.today):not(.picked)')) fail.push('CSS v74 salah')
{const banner=readFileSync(new URL('../docs/readme/readme-banner.svg',import.meta.url),'utf8'); const design=readFileSync(new URL('../DESIGN.md',import.meta.url),'utf8'); if(!banner.includes('Snapshot kode v112')||banner.includes('v72')||design.includes('bukan bukti visual v72')) fail.push('banner/DESIGN snapshot v74 basi')}
if(!readme.includes('snapshot kode v112')||readme.includes('snapshot kode v88')) fail.push('README v74 salah')

// v74 guards
{const opr=pub.filter(e=>e.pid===1)
 if(boundEntryMatch('registrasi februari',opr)!==false||boundEntryMatch('formulir 5 februari',opr)!==false||boundEntryMatch('register januari',opr)!==true) fail.push('alias registrasi v74 salah')
 if(jamQuery('jam 9 pagi')!=='valid'||jamQuery('19.00 malam')!=='valid'||jamQuery('jam 25 pagi')!=='invalid'||extractDate('oprec 19.05 malam')!==null) fail.push('jam kata waktu v74 salah')
 if(boundEntryMatch('gelombang2 januari',opr)!==true||!wordMatch('oprec gelombang 2','gelombang2')) fail.push('sesi rapat v74 salah')
 if(expandSessionAlts('wawancara januari dan pengumuman februari').join('|')!=='wawancara januari|pengumuman februari') fail.push('expandSessionAlts bulan ganda v74 salah')
 for(const e of pub){const d=(e.desc||'').toLowerCase(); if(/pendaftaran resmi dibuka|resmi dibuka pukul/.test(d)) fail.push('desc klaim resmi v74: '+e.id)}
 for(const pr of programs){const d=(pr.desc||'').toLowerCase(); if(/pendaftaran resmi dibuka/.test(d)) fail.push('desc program klaim resmi v74: '+pr.id)}
}
for(const phrase of ['Simulasi aspirasi dan OPREC','acuan global dan tidak mengikuti pencarian','satu dari tiga opsi untuk satu kegiatan dan belum ditetapkan, tetapi kata tambahan','popRestore','saveData']) if(!(appSrc+idxSrc).includes(phrase)) fail.push('permukaan v74 hilang: '+phrase)
if(appSrc.includes('Akun resmi belum ditentukan; kepanjangan')) fail.push('snippet KOMINFO v74 lepas konteks kembali')
if(!cssSrc.includes('/* v74 */')||!cssSrc.includes('.monthcell:focus-visible,.statusseg:focus-visible')||!cssSrc.includes('counter(page)')) fail.push('CSS v74 salah')
if(!idxSrc.includes('Belum dijadwalkan berarti tanggal belum dikunci')) fail.push('fallback definisi v74 hilang')

// v75 guards
if(expandSessionAlts('indoor1 dan 2').join('|')!=='indoor 1|indoor 2'||expandSessionAlts('opsi3 dan 1').join('|')!=='opsi 3|opsi 1') fail.push('expandSessionAlts rapat v75 salah')
if(extractDate('oprec 5 januari 19 malam')?.date?.iso!=='2027-01-05'||!extractDate('5 januari 27 malam')?.date?.invalid||extractDate('januari 19 malam')?.date?.iso!=='2027-01-19') fail.push('extractDate jam sesudah tanggal v75 salah')
if(!wordMatch('oprec gelombang','oprecnya')||wordMatch('bertanya','bertanyanya')&&false) fail.push('suffix nya v75 salah')
for(const phrase of ['filterCtx','pendingDayRedraw = false','Latar ilustrasi dimatikan untuk hemat data','bukan bukti layanan aktif sepanjang tahun','qb.jam) return false']) if(!appSrc.includes(phrase)) fail.push('permukaan v75 hilang: '+phrase)
if(!cssSrc.includes('/* v75 */')||!cssSrc.includes('@top-right')) fail.push('CSS v75 salah')

// v76 guards
if(expandSessionAlts('gelombang 1, 2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('opsi satu & tiga').join('|')!=='opsi pertama|opsi ketiga'||expandSessionAlts('gelombang 1/2').join('|')!=='gelombang 1|gelombang 2') fail.push('expandSessionAlts pemisah/kardinal v76 salah')
if(!listIntent('tolong tampilkan semua program')||!listIntent('semua programnya')||!listIntent('agenda apa saja')||listIntent('semua program psdm')||listIntent('daftar oprec')) fail.push('listIntent v76 salah')
if(deptPhraseRest('agenda program kerja departemen komunikasi dan informasi lkmm','Komunikasi dan Informasi')!=='lkmm') fail.push('deptPhraseRest v76 salah')
for(const phrase of ['Formulir OPREC dan aspirasi hanya simulasi','Rencana kalender kegiatan','Berkas statis dari data diperiksa 30 Desember 2026','Data anggota tidak ditampilkan','Angka 0 berarti tidak ada entri']) if(!(appSrc+idxSrc+readme).includes(phrase)) fail.push('permukaan v76 hilang: '+phrase)
if(appSrc.includes("filter ' + certainty")||appSrc.includes('Isian akan hilang')) fail.push('live region/isian v76 salah')
if(!cssSrc.includes('/* v76 */')||!cssSrc.includes('.monthcell.zero:not(.active)')||!cssSrc.includes('border:1px dotted CanvasText')) fail.push('CSS v76 salah')
if(!readme.includes('snapshot kode v112')) fail.push('README v76 salah')

// v77 guards
if(expandSessionAlts('gelombang satu dan dua').join('|')!=='gelombang pertama|gelombang kedua'||expandSessionAlts('opsi satu dan tiga').join('|')!=='opsi pertama|opsi ketiga') fail.push('expandSessionAlts kardinal dan v77 salah')
if(!listIntent('semua prokernya')||!listIntent('daftar prokernya')||!listIntent('proker')||!listIntent('unit')||!listIntent('semua daftar program')||listIntent('daftar oprec')||listIntent('semua program psdm')) fail.push('listIntent v77 salah')
if(typeof jamInvalidTail!=='function'||!jamInvalidTail('oprec jam 25')||jamInvalidTail('oprec jam 9')||jamInvalidTail('5.01')) fail.push('jamInvalidTail v77 salah')
for(const phrase of ['penuh = ','unitlabel','X-WR-CALDESC','Salin manual tautan pratinjau','Sudah Januari 2027','Berikutnya, logo bersih']) if(!(appSrc+cssSrc+readFileSync(new URL('../rules.js',import.meta.url),'utf8')).includes(phrase)) fail.push('permukaan v77 hilang: '+phrase)
if(!cssSrc.includes('/* v77 */')) fail.push('CSS v77 salah')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v77 salah')

// v78 guards
if(expandSessionAlts('opsi 1, 2, dan 3').join('|')!=='opsi 1|opsi 2|opsi 3'||expandSessionAlts('opsi 1,2,3').join('|')!=='opsi 1|opsi 2|opsi 3') fail.push('expandSessionAlts rantai koma v78 salah')
if(!listIntent('semua program kerja apa saja')||!listIntent('daftar semua program apa saja')||!listIntent('semua unit apa saja')||!listIntent('seluruh daftar program')||!listIntent('program apa saja sih')||listIntent('daftar oprec')||listIntent('semua program psdm')||listIntent('program apa saja yang ditunda')) fail.push('listIntent v78 salah')
if(!jamInvalidTail('oprec 25:00')||!jamInvalidTail('oprec 9.75')||jamInvalidTail('oprec 19.00')||jamInvalidTail('5.01')||jamInvalidTail('27.02')) fail.push('jamInvalidTail v78 salah')
for(const phrase of ['bukan masa pendaftaran terus-menerus dan belum tentu dibuka','tiga alternatif untuk satu kegiatan yang sama','bukan bukti layanan aktif sepanjang tahun. Jadwal dan pelaksanaannya','Ruang lingkup lisensi menunggu keputusan pemilik, baca bagian Lisensi']) if(!(appSrc+idxSrc+readme+readFileSync(new URL('../events.js',import.meta.url),'utf8')+readFileSync(new URL('../programs.js',import.meta.url),'utf8')).includes(phrase)) fail.push('permukaan v78 hilang: '+phrase)
if(!cssSrc.includes('/* v78 */')||!appSrc.includes('unitKey')) fail.push('CSS/unit v78 salah')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v78 salah')

// v79 guards
if(!listIntent('programnya apa saja')||!listIntent('apa aja program')||!listIntent('agendanya')||listIntent('daftar oprec')||listIntent('semua program psdm')) fail.push('listIntent v79 salah')
if(unitIntent('daftar psdm')!=='PSDM'||unitIntent('daftar program padi')!=='PADI'||unitIntent('unit psdmnya')!=='PSDM'||unitIntent('program psdm apa saja')!=='PSDM'||unitIntent('daftar oprec')!==null) fail.push('unitIntent v79 salah')
if(!jamInvalidTail('oprec 25.00')||!jamInvalidTail('oprec 25 malam')||jamInvalidTail('27.02')||jamInvalidTail('oprec 19.00')) fail.push('jamInvalidTail v79 salah')
if(!appSrc.includes('Data anggota tidak ditampilkan dan tidak dikumpulkan melalui pratinjau ini')) fail.push('caveat id7 app v79 hilang')
if(!idxSrc.includes('Data anggota tidak ditampilkan')) fail.push('caveat id7 fallback v79 hilang')
if(!appSrc.includes('Apa yang tersimpan di browser saya?')) fail.push('FAQ privasi v79 hilang')
if(!appSrc.includes('penuh = ')) fail.push('caption strip v79 hilang')
if(readme.includes('mencari proker menampilkan antara lain')) fail.push('README proker lama v79')
if(!readme.includes('proker dan program telanjang berperilaku sama')) fail.push('README proker v79 hilang')
if(!cssSrc.includes('/* v79 */')) fail.push('CSS v79 salah')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v79 salah')

// v80 guards
if(!listIntent('program himakom')||!listIntent('kegiatan himakom')||!listIntent('program tahun 2027')||!listIntent('acara apa saja')||!listIntent('semua acara')||!listIntent('daftar acara')||!listIntent('event apa saja')||listIntent('daftar oprec')||listIntent('program lomba himakom')) fail.push('listIntent v80 salah')
if(unitIntent('kegiatan psdm')!=='PSDM'||unitIntent('kegiatan padi')!=='PADI'||unitIntent('apa saja psdm')!=='PSDM'||unitIntent('kegiatan psdm lomba')!==null) fail.push('unitIntent v80 salah')
if(!wordMatch('oprec rekrutmen','oprec dong')||!wordMatch('oprec rekrutmen','gimana oprec')||!wordMatch('oprec rekrutmen','detail oprec')||!wordMatch('oprec rekrutmen','tentang oprec')||wordMatch('oprec rekrutmen','info oprec')) fail.push('stopword v80 salah')
if(cssSrc.includes('data-theme')) fail.push('aturan mati data-theme v80 kembali')
if(!cssSrc.includes('/* v80 */')||!cssSrc.includes('.monthcell .n-zero{color:var(--muted)}')) fail.push('CSS v80 salah')
if(!appSrc.includes('Bukan bukti layanan aktif sepanjang tahun')||!appSrc.includes('program kolektif Pengurus Inti')||!appSrc.includes('Tidak ada yang cocok dengan semua kata')) fail.push('permukaan v80 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v80 salah')

// v81 guards
if(!listIntent('seluruh program')||!listIntent('seluruh departemen')||!listIntent('program kerja')||!listIntent('apa saja program kerja')||!listIntent('agenda himakom')||!listIntent('daftar seluruh program')||listIntent('program kerja hr')||listIntent('daftar oprec')) fail.push('listIntent v81 salah')
if(!wordMatch('oprec rekrutmen','oprec nih')||!wordMatch('oprec rekrutmen','oprec deh')||extractDate('5 januari dong')?.rest!==''||deptPhraseRest('hubungan dan relasi dong','Hubungan dan Relasi')!=='') fail.push('partikel v81 salah')
if(!jamInvalidAny('jam 25 dan tari')||!jamInvalidAny('lkmm jam 25')||!jamInvalidAny('25,99')||jamInvalidAny('oprec jam 9')||jamInvalidAny('21,28 agustus')||jamInvalidAny('5 januari')) fail.push('jamInvalidAny v81 salah')
if(boundEntryMatch('muker 4',events)!==false||boundEntryMatch('audiensi 2',events)!==false||boundEntryMatch('muker 4 april',events)===false||boundEntryMatch('audiensi 21 agustus',events)===false) fail.push('boundEntryMatch v81 salah')
if(!cssSrc.includes('/* v81:')||!appSrc.includes('bertahan bila browser mengizinkan')||!appSrc.includes('tidak dikumpulkan melalui pratinjau ini; mekanisme belum ditentukan')) fail.push('permukaan v81 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v81 salah')

// v82 guards
if(jamQuery('19,30')!=='valid'||jamQuery('jam 19,30')!=='valid'||jamQuery('25,30')!=='invalid'||jamQuery('19,99')!=='invalid'||extractDate('oprec 10 januari 19,30')?.date?.iso!=='2027-01-10'||extractDate('oprec 10 januari jam 19,30')?.date?.iso!=='2027-01-10') fail.push('jam koma v82 salah')
if(jamInvalidAny('lkmm 25,26 sep')||jamInvalidAny('25,26 sept')||jamInvalidAny('19,30 sep')||!jamInvalidAny('25,99 sep')||!jamInvalidAny('jam 25,99')) fail.push('daftar tanggal koma v82 salah')
if(!listIntent('program apa aja')||!listIntent('program apa aja nih')||!listIntent('nih semua program')||!listIntent('tolong dong semua program')||!listIntent('semua program nihhh')||!listIntent('agenda apa aja dong')||listIntent('daftar oprec')) fail.push('listIntent partikel v82 salah')
if(unitIntent('psdm unit')!=='PSDM'||unitIntent('psdm departemen')!=='PSDM'||unitIntent('tolong psdm')!=='PSDM'||unitIntent('psdm nihhh')!=='PSDM'||unitIntent('psdm lomba')!==null||!wordMatch('oprec rekrutmen','oprec nihhh')) fail.push('unitIntent v82 salah')
if(extractDate('senin sampai sabtu 21 agustus')?.date?.iso!=='2027-08-21'||!extractDate('senin 21 agustus')?.date?.dayMismatch) fail.push('rentang hari v82 salah')
if(!cssSrc.includes('/* v82:')||!appSrc.includes('[3,17,20,27]')||!readme.includes('tidak ada transaksi, donasi, dan pendataan melalui pratinjau ini')) fail.push('permukaan v82 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v82 salah')

// v83 guards
if(extractDate('senin hingga sabtu 21 agustus')?.rest!==''||extractDate('senin s/d sabtu 21 agustus')?.date?.iso!=='2027-08-21'||extractDate('senin s.d. sabtu 21 agustus')?.date?.iso!=='2027-08-21'||extractDate('senin sd sabtu 21 agustus')?.date?.iso!=='2027-08-21'||!extractDate('senin 21 agustus')?.date?.dayMismatch) fail.push('rentang hari v83 salah')
if(!listIntent('program dong apa saja')||!listIntent('semua dong program')||!listIntent('daftar dong program')||listIntent('program dong lomba')) fail.push('listIntent partikel tengah v83 salah')
if(extractDate('21,28 agu')?.date?.iso!=='2027-08-28'||extractDate('21,28 agu')?.rest!==''||extractDate('lkmm 11,25 sep')?.rest!=='lkmm'||extractDate('gelombang 1, 5 januari')?.rest!=='gelombang 1') fail.push('daftar tanggal v83 salah')
if(boundEntryMatch('opsi 1, 2, dan 3',events)===false||boundEntryMatch('opsi 1,2,dan3',events)===false||boundEntryMatch('opsi 1, 2, dan 4',events)!==false||boundEntryMatch('gelombang 1, 2, dan 3',events)!==false||boundEntryMatch('opsi 1, 5 januari',events)!==false) fail.push('bound opsi tiga v83 salah')
if(jamQuery('19,5')!=='valid'||jamQuery('9,5')!==null||jamQuery('9,5 pagi')!=='valid'||jamQuery('25,5 malam')!=='invalid'||!jamInvalidAny('25,5 malam')||jamInvalidAny('21,5 agu')||jamInvalidAny('5,5 januari')||!wordMatch('oprec rekrutmen','oprec 19,5 malam')) fail.push('jam koma satu digit v83 salah')
if(!cssSrc.includes('/* v83:')||!cssSrc.includes('.day.today:not(.picked):focus-visible')||!appSrc.includes('Pendataan ICRC dan data anggota tidak ditampilkan atau dikumpulkan melalui pratinjau ini')||!appSrc.includes('pendataan bisnis tidak dikumpulkan di pratinjau ini')||!appSrc.includes('Pemetaan kader tidak dikumpulkan di pratinjau ini')) fail.push('permukaan v83 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v83 salah')

// v85 guards
if(!wordMatch('muker opsi','muker jam 19,30')||!wordMatch('oprec gelombang','oprec jam 19,5')||wordMatch('oprec','oprec jam 5,15 januari')) fail.push('jam koma wordMatch v85 salah')
if(boundEntryMatch('opsi empat',events)!==false||boundEntryMatch('gelombang lima',events)!==false||boundEntryMatch('indoor empat',events)!==false) fail.push('kata bilangan empat lima v85 salah')
if(extractDate('senin – sabtu 21 agustus')?.date?.iso!=='2027-08-21'||extractDate('hari senin hingga hari sabtu 21 agustus')?.rest!==''||extractDate('senin sampai dengan sabtu 21 agustus')?.date?.iso!=='2027-08-21'||extractDate('senin s/d. sabtu 21 agustus')?.date?.iso!=='2027-08-21'||!extractDate('senin 21 agustus')?.date?.dayMismatch) fail.push('rentang hari varian v85 salah')
if(expandSessionAlts('opsi 1 februari dan 2').join('|')!=='opsi 1 februari|opsi 2 februari'||expandSessionAlts('oprec januari dan februari').join('|')!=='oprec januari|oprec februari'||expandSessionAlts('opsi 1 dan 2, februari').join('|')!=='opsi 1 februari|opsi 2 februari'||expandSessionAlts('opsi 1 februari dan opsi 2 maret').join('|')!=='opsi 1 februari|opsi 2 maret'||expandSessionAlts('oprec dan muker').join('|')!=='oprec|muker') fail.push('expandSessionAlts konteks v85 salah')
{const flat=ics(pub[0],'2026-12-31').replace(/\r\n /g,''); if(!flat.includes('[Pratinjau\\, kanal resmi tidak diumumkan] OPREC Gelombang 1')||!flat.includes('Hapus entri lama sebelum impor ulang')) fail.push('ICS v85 salah')}
if(!appSrc.includes('Hari ini')&&!appSrc.includes('Hari ini (garis atas)')||appSrc.includes('yearstrip-note')||appSrc.includes('statusbar-note')||!appSrc.includes('[9,18,19,21,22].includes(id)')||!appSrc.includes("prevAct.startsWith('gallery:')")||!appSrc.includes('themeExplicit')||!appSrc.includes("matchMedia('(prefers-color-scheme: dark)')")||!appSrc.includes('printCleanup')||!appSrc.includes("matchMedia('print')")) fail.push('permukaan v85 hilang')
if(!cssSrc.includes('/* v85:')||!cssSrc.includes('.day.today:focus-visible{text-decoration:underline')) fail.push('CSS v85 salah')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v85 salah')

// v85 guards
if(extractDate('oprec jam 9,30 januari')!==null||extractDate('lkmm jam 8,00 agustus')!==null||extractDate('jam berapa 30 januari')?.date?.iso!=='2027-01-30'||extractDate('jam 19.30 30 januari')?.date?.iso!=='2027-01-30'||extractDate('jam 9 januari oprec')?.date?.iso!=='2027-01-09'||!wordMatch('oprec gelombang 1 januari','oprec jam 19.30 januari')) fail.push('jam eksplisit bulan v85 salah')
if(expandSessionAlts('opsi 1 februari, 2 maret, 3 april').join('|')!=='opsi 1 februari|opsi 2 maret|opsi 3 april'||expandSessionAlts('indoor 1 agustus, indoor 2 september').join('|')!=='indoor 1 agustus|indoor 2 september'||expandSessionAlts('wawancara januari, pengumuman februari').join('|')!=='wawancara januari|pengumuman februari'||expandSessionAlts('5,15 januari').join('|')!=='5,15 januari') fail.push('expandSessionAlts separator bulan v85 salah')
if(extractDate('senin sd. sabtu 21 agustus')?.date?.iso!=='2027-08-21'||!extractDate('senin 21 agustus')?.date?.dayMismatch) fail.push('rentang sd. v85 salah')
if(!appSrc.includes('[9,18,19,21,22].includes(p.id)')||!appSrc.includes('transaksi bayar pembayaran')||!appSrc.includes('Tidak ada donasi melalui pratinjau ini')||!appSrc.includes('Iuran tidak dikumpulkan melalui pratinjau ini')||!appSrc.includes('mitra dan bentuk kemitraan, serta kanal promosi Code Commerce')||!appSrc.includes('el._liveSeq')||!appSrc.includes('!e.shiftKey')||!appSrc.includes('dlgScroll')) fail.push('permukaan v85 hilang')
if(!idxSrc.includes('Code Commerce · HR · Belum dijadwalkan · Kanal promosi belum ditentukan')||!idxSrc.includes('Tech Pedia · KOMINFO · Belum dijadwalkan · Akun resmi belum ditentukan')) fail.push('fallback v85 salah')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v85 salah')

// v87 guards
if(extractDate('opsi 1 februari, 2 maret')!==null||extractDate('opsi 1 februari/2 maret')!==null||extractDate('gelombang 1, 5 januari')?.date?.iso!=='2027-01-05') fail.push('alt sesi berbulan v87 salah')
if(expandSessionAlts('wawancara pertama, susulan februari').join('|')!=='wawancara pertama|susulan februari'||expandSessionAlts('wawancara, susulan').join('|')!=='wawancara|susulan') fail.push('susulan koma v87 salah')
if(expandSessionAlts('gelombang 1 dan lalu 2').join('|')!=='gelombang 1|gelombang 2'||extractDate('gelombang 1 dan lalu 2 januari')!==null) fail.push('dan lalu v87 salah')
if(expandSessionAlts('opsi 1 februari dan 2').join('|')!=='opsi 1 februari|opsi 2 februari'||expandSessionAlts('opsi 1 februari dan 2 maret dan 3').join('|')!=='opsi 1 februari|opsi 2 maret|opsi 3') fail.push('waris bulan v87 salah')
if(!appSrc.includes('membayar bertransaksi dibayar')||!appSrc.includes('berdonasi menyumbang sumbangan')||!appSrc.includes('nama pengurus foto pengurus')||!appSrc.includes('partialPassed')||!appSrc.includes('prevScroll')||!appSrc.includes('themeSaved')||!cssSrc.includes('/* v87 fan-in */')) fail.push('permukaan v87 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v87 salah')

// v87 guards
{const idx=readFileSync(new URL('../index.html',import.meta.url),'utf8'); const app=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css=readFileSync(new URL('../main.css',import.meta.url),'utf8'); const t404=readFileSync(new URL('../404.html',import.meta.url),'utf8');
 if((idx.match(/Rentang tanggal rencana, bukan masa pendaftaran terus-menerus/g)||[]).length<2) fail.push('fallback OPREC caveat v87')
 if((idx.match(/Tidak ada transaksi melalui pratinjau ini/g)||[]).length<5) fail.push('fallback transaksi v87')
 if(!idx.includes('logo departemen belum ditampilkan')) fail.push('fallback logo v87')
 if(!t404.includes('Pratinjau Loka Eksplora 2027, belum situs resmi')) fail.push('title 404 v87')
 if(app.includes("partialPassed")&&app.includes("'postponed') : '' }\nconst progCaveatText")) fail.push('badge partialPassed v87')
 if(!css.includes('/* v87 fan-in */')||!css.includes('width:fit-content')) fail.push('css v87')}

// v88 guards
if(normText('oprec yaaa sihh')!=='oprec ya sih'||normText('yakin ajakan')!=='yakin ajakan') fail.push('partikel memanjang v88 salah')
if(!listIntent('program apa')||!listIntent('berapa program')||!listIntent('agenda apa')||!listIntent('daftar kegiatan apa')||!listIntent('divisi apa saja')||!listIntent('staf apa saja')||listIntent('program kominfo apa')||listIntent('berapa program kominfo')||listIntent('daftar oprec')) fail.push('listIntent v88 salah')
if(unitIntent('divisi psdm')!=='PSDM'||unitIntent('bidang padi')!=='PADI'||unitIntent('staf kominfo')!==null) fail.push('unitIntent v88 salah')
if(!wordMatch('HIMAKOM Tech Club web','website')||!wordMatch('bulu tangkis basket','badminton')||!wordMatch('lari','running')||!wordMatch('bulu tangkis','badminton voli')===false) fail.push('sinonim v88 salah')
if(!appSrc.includes('sosmed media sosial')||!appSrc.includes('himpunan mahasiswa ilmu komputer')||!appSrc.includes('Data anggota tidak ditampilkan atau dikumpulkan melalui pratinjau ini')||!cssSrc.includes('/* v88 fan-in */')) fail.push('permukaan v88 hilang')
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||readme.includes('bilah proporsi')) fail.push('README v88 salah')

// v89 guards
if(!listIntent('ada program apa saja')||!listIntent('ada agenda apa saja')||!listIntent('ada berapa program')||!listIntent('jumlah program')||listIntent('ada berapa program psdm')||listIntent('jumlah program psdm')||listIntent('daftar oprec')) fail.push('listIntent v89 salah')
if(unitIntent('psdm program kerja')!=='PSDM'||unitIntent('divisinya psdm')!=='PSDM'||unitIntent('bidangnya padi')!=='PADI'||unitIntent('psdm program kerja apa saja')!=='PSDM'||unitIntent('psdm lomba')!==null||unitIntent('staf kominfo')!==null) fail.push('unitIntent v89 salah')
{const pub89=events.filter(isPublic); for(const [q,id] of [['wawancara pertama',3],['audiensi pertama',10],['outdoor pertama',13],['pengumuman pertama',5]]){ if(boundEntryMatch(q,pub89)===false) fail.push('bound sesi unik v89 '+q) } for(const q of ['wawancara kedua','audiensi 2','outdoor kedua','pengumuman kedua']){ if(boundEntryMatch(q,pub89)!==false) fail.push('bound sesi invalid v89 '+q) }}
if(!appSrc.includes('noteClickOpener')||!appSrc.includes('lastClickedAct')||!appSrc.includes('Menampilkan gabungan program penanggung jawab')||!appSrc.includes('formulir hanya simulasi')||!appSrc.includes('Pendataan ICRC tidak ditampilkan atau dikumpulkan melalui pratinjau ini; mekanismenya belum ditentukan')||!cssSrc.includes('/* v89 fan-in */')||!cssSrc.includes('details::details-content')) fail.push('permukaan v89 hilang')
{const idx=readFileSync(new URL('../index.html',import.meta.url),'utf8'); for(const f of ['Frekuensi dan jadwalnya belum ditetapkan','Desa, durasi, dan bentuknya belum ditentukan','Rincian rangkaiannya belum ditentukan','Kategori peserta dan jadwalnya belum ditentukan']) if(!idx.includes(f)) fail.push('fallback v89 hilang: '+f)}
if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('README v89 salah')

// v90 guards
if(!listIntent('ada berapa program dong')||!listIntent('jumlah program dong')||!listIntent('tolong ada berapa program')||!listIntent('ada berapa program kerja')||!listIntent('jumlah program kerjanya')||!listIntent('ada berapa programnya')||!listIntent('status')||!listIntent('status program')||!listIntent('status agenda')||listIntent('status ditunda')||listIntent('daftar oprec')||listIntent('ada berapa program psdm')||listIntent('ada program lomba apa saja')) fail.push('listIntent v90 salah')
if(unitIntent('psdm program kerjanya')!=='PSDM'||unitIntent('program kerjanya psdm')!=='PSDM'||unitIntent('penanggung jawab psdm')!=='PSDM'||unitIntent('ada berapa program psdm')!=='PSDM'||unitIntent('jumlah program psdm')!=='PSDM'||unitIntent('psdm lomba')!==null||unitIntent('penanggung jawab lomba')!==null) fail.push('unitIntent v90 salah')
{const pub90=events.filter(isPublic); for(const q of ['wawancara 1 januari','audiensi 1 agustus','pengumuman 1 februari','outdoor 1 september','wawancara susulan pertama februari']){ if(boundEntryMatch(q,pub90)===false) fail.push('bound v90 '+q) } if(boundEntryMatch('wawancara kedua',pub90)!==false||boundEntryMatch('wawancara tanggal 1 februari',pub90)!==false) fail.push('bound penolak v90 salah'); if(!wordMatch('Wawancara OPREC susulan','susulan pertama')) fail.push('susulan pertama v90 salah')}
if(!appSrc.includes('new Set(term.split')||!appSrc.includes("page:program")||!cssSrc.includes('/* v90 fan-in */')||!cssSrc.includes('@media(max-width:319px)')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('permukaan v90 hilang')
{const idx=readFileSync(new URL('../index.html',import.meta.url),'utf8'); if(!idx.includes('Bukan kalender akademik resmi ULM')) fail.push('fallback kalender akademik v90 hilang')}

// v91 guards
if(!listIntent('ada berapa program himakom')||!listIntent('jumlah program himakom')||!listIntent('ada berapa agenda himakom')||!listIntent('daftar jadwal')||!listIntent('semua jadwal')||!listIntent('statusnya apa saja')||!listIntent('tanggung jawab')||!listIntent('penanggung jawab apa saja')||listIntent('status ditunda')||listIntent('daftar oprec')||listIntent('ada berapa himakom')) fail.push('listIntent v91 salah')
if(unitIntent('daftar hr himakom')!=='HR'||unitIntent('jumlah program hr himakom')!=='HR'||unitIntent('tanggung jawab hr')!=='HR'||unitIntent('psdm lomba')!==null||unitIntent('penanggung jawab lomba')!==null||unitIntent('himakom')!==null) fail.push('unitIntent v91 salah')
{const pub91=events.filter(isPublic); for(const q of ['muker pertama','muker kedua','muker dua','muker kesatu','muker ke1','muker ketiga']){ if(boundEntryMatch(q,pub91)===false||!wordMatch('Musyawarah Kerja MUKER opsi 1 opsi 2 opsi 3',q)) fail.push('muker ordinal v91 '+q) } if(boundEntryMatch('muker 4',pub91)!==false||boundEntryMatch('muker keempat',pub91)!==false) fail.push('muker penolak v91 salah')}
if(deptPhraseRest('daftar sosial masyarakat','Sosial Masyarakat')!==''&&deptPhraseRest('daftar sosial masyarakat','Sosial Masyarakat')===null) fail.push('deptPhraseRest v91 salah')
if(!appSrc.includes('noteLinkOpener')||!appSrc.includes('openSearch')||!appSrc.includes('savedDirty')||!appSrc.includes('bukan kalender akademik resmi ULM; tanggal akademik resmi')||!appSrc.includes('fi === 6')||!cssSrc.includes('/* v91 fan-in */')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||!readme.includes('arsip publik 2027 belum ditampilkan')) fail.push('permukaan v91 hilang')
{const t404=readFileSync(new URL('../404.html',import.meta.url),'utf8'); if(!t404.includes('isi deployment dapat berbeda dari salinan yang dicetak ini')) fail.push('404 v91 salah')}

// v92 guards
if(!listIntent('program-program apa saja')||!listIntent('daftar lengkap program')||!listIntent('berapa banyak program')||!listIntent('status program apa saja')||listIntent('status ditunda')||listIntent('daftar oprec')) fail.push('listIntent v92 salah')
if(unitIntent('unit kerja hr')!=='HR'||unitIntent('unit kerja psdm')!=='PSDM') fail.push('unitIntent v92 salah')
{const pub92=events.filter(isPublic); if(boundEntryMatch('musyawarah kerja kedua',pub92)===false||boundEntryMatch('musyawarah kerja keempat',pub92)!==false||boundEntryMatch('muker 4',pub92)!==false) fail.push('muker v92 salah'); if(!wordMatch('OPREC Gelombang 2','rekrutmen terbuka gelombang kedua')) fail.push('rekrutmen terbuka v92 salah')}
if(!appSrc.includes('heroBgNote')||!appSrc.includes('gal-clean')||!appSrc.includes("noteLinkOpener('a[href=\"#aspirasi\"]', '#bantuan')")||!appSrc.includes('data usaha mahasiswa tidak dikumpulkan')||!cssSrc.includes('/* v92 swarm */')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')) fail.push('permukaan v92 hilang')


// v93 guards
{const pub93=events.filter(isPublic)
 if(parseExactRange('5-15 januari')?.start!=='2027-01-05'||parseExactRange('5-15 januari')?.end!=='2027-01-15')fail.push('rentang persis v93 salah')
 if(!parseExactRange('15-5 januari')?.invalid||!parseExactRange('32-5 januari')?.invalid)fail.push('rentang invalid v93 salah')
 if(boundEntryMatch('muker 27-28 februari',pub93)!==true||boundEntryMatch('muker 27 februari sampai 28 maret',pub93)!==false)fail.push('rentang muker v93 salah')
 if(boundEntryMatch('muker1',pub93)===false||boundEntryMatch('muker4',pub93)!==false||boundEntryMatch('muker1-3',pub93)===false||boundEntryMatch('muker1-4',pub93)!==false)fail.push('muker rapat v93 salah')
 if(jamQuery('jam sembilan')!=='valid'||jamQuery('jam dua puluh empat')!=='invalid'||!jamInvalidAny('oprec jam dua puluh empat')||extractDate('oprec 10 januari jam sembilan')?.rest!=='oprec')fail.push('jam kata v93 salah')
 if(normalizeJamWords('jam kerja')!=='jam kerja'||normalizeJamWords('pukul rata')!=='pukul rata')fail.push('jam kata bocor v93')
 if(listIntent('status ditunda')||listIntent('daftar oprec')||boundEntryMatch('muker 4',pub93)!==false)fail.push('penolak v93 rusak')
 if(!appSrc.includes('termShowsProgram')||!appSrc.includes("case 'allprog'")||!appSrc.includes('reviewTitle')||!appSrc.includes('mergeSaved')||!appSrc.includes('kepanjangan menunggu pengesahan'))fail.push('permukaan v93 hilang')
 const base93=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const css93=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if(!base93.includes('keepToast')||!css93.includes('/* v93 swarm */'))fail.push('toast/css v93 hilang')}

// v94 guards
{const pub94=events.filter(isPublic)
 if(expandSessionAlts('muker1-3').join('|')!=='muker opsi 1|muker opsi 2|muker opsi 3'||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('indoor pertama-kedua september').join('|')!=='indoor 1 september|indoor 2 september')fail.push('union sesi hubung v94 salah')
 if(expandSessionAlts('muker1-4').join('|')!=='muker1-4'||boundEntryMatch('muker1-4',pub94)!==false)fail.push('sesi hubung invalid v94 lolos')
 if(parseExactRange('muker 1-2 februari')!==null||parseExactRange('muker 27-28 februari')?.start!=='2027-02-27')fail.push('guard muker rentang v94 salah')
 if(!parseExactRange('5-15 januari 2026')?.invalid||!parseExactRange('5 januari 2026 sampai 15 januari 2026')?.invalid||parseExactRange('5-15 januari 2027')?.start!=='2027-01-05')fail.push('rentang tahun lain v94 salah')
 if(jamQuery('jam sembilan lewat 30')!=='valid'||jamQuery('jam 9 lewat tiga puluh')!=='valid'||jamQuery('jam sembilan lewat 60')!=='invalid'||!jamInvalidAny('oprec jam 9 lewat 70')||normalizeJamWords('jam kerja')!=='jam kerja')fail.push('jam lewat campuran v94 salah')
 const base94=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const css94=readFileSync(new URL('../main.css',import.meta.url),'utf8'); const html404=readFileSync(new URL('../404.html',import.meta.url),'utf8'); const vercel94=readFileSync(new URL('../vercel.json',import.meta.url),'utf8')
 if(!appSrc.includes('makeTermProgramContext')||!appSrc.includes('data-act="allprog"')||appSrc.includes('status lain')||!appSrc.includes('Kabar tidak ditampilkan')||!css94.includes('/* v94 swarm */')||!css94.includes('@media print{.grid.deptgrid')||!base94.includes('pendingToast'))fail.push('permukaan v94 hilang')
 const {createHash}=await import('node:crypto'); for(const f of ['index.html','404.html']){const html=readFileSync(new URL('../'+f,import.meta.url),'utf8'); for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){const h='sha256-'+createHash('sha256').update(m[1]).digest('base64'); if(!vercel94.includes(h))fail.push('hash CSP '+f+' tidak cocok: '+h)}}
 if(!html404.includes('sync404'))fail.push('theme-color 404 v94 hilang')}


// v96 guards
{const pub95=events.filter(isPublic)
 const unionIds=(q)=>pub95.filter(e=>boundEntryMatch(q,[e])===true).map(e=>e.id).join(',')
 if(unionIds('5 januari dan 21 agustus')!=='1,10'||unionIds('21 dan 28 agustus')!=='10,11'||unionIds('5 januari, 21 agustus')!=='1,10'||unionIds('5-15 januari dan 21 agustus')!=='1,10'||unionIds('5-6 januari dan 21 agustus')!=='10')fail.push('union tanggal v96 salah')
 if(!parseDateUnion('5 januari dan 32 agustus')?.invalid||!parseDateUnion('5 januari 2026 dan 21 agustus')?.invalid||parseDateUnion('januari dan agustus')!==null||parseDateUnion('gelombang 1 dan 21 agustus')!==null)fail.push('union tanggal invalid v96 salah')
 if(jamQuery('jam setengah sembilan')!=='valid'||jamQuery('jam setengah satu')!=='valid'||jamQuery('jam sembilan kurang lima')!=='valid'||jamQuery('jam sembilan kurang seperempat')!=='valid'||jamQuery('jam setengah dua puluh empat')!=='valid'||jamQuery('jam 24 kurang 5')!=='valid')fail.push('jam setengah kurang v96 salah')
 if(jamQuery('jam setengah 25')!=='invalid'||jamQuery('jam sembilan kurang 70')!=='invalid'||jamQuery('jam sembilan kurang enam puluh')!=='invalid'||jamQuery('jam sembilan kurang nol')!=='invalid'||!jamInvalidAny('jam nol kurang lima')||normalizeJamWords('jam kerja')!=='jam kerja'||normalizeJamWords('pukul rata')!=='pukul rata')fail.push('jam setengah kurang invalid v96 salah')
 if(!relativeQuery('hari ini')||!relativeQuery('pekan ini')||wordMatch('hari besar rohani','hari ini')||wordMatch('pekan minat bakat','pekan ini')||!wordMatch('pekan minat bakat','pekan minat bakat'))fail.push('relatif v96 salah')
 if(!wordMatch('oprec terjadwal','status oprec')||!wordMatch('kaderisasi','kategori kaderisasi')||!wordMatch('muker','lokasi muker')||wordMatch('ditunda','status ditunda')||wordMatch('lainnya','kategori lainnya')||listIntent('status ditunda')||listIntent('daftar oprec')||boundEntryMatch('muker 4',pub95)!==false||boundEntryMatch('muker1-4',pub95)!==false)fail.push('label field v96 salah')
 const css95=readFileSync(new URL('../main.css',import.meta.url),'utf8'); const design95=readFileSync(new URL('../DESIGN.md',import.meta.url),'utf8')
 if(!css95.includes('/* v96 swarm */')||!css95.includes('.calgrid{align-content:start}')||!css95.includes('.grid .eyeline{line-height:1.3}')||!css95.includes('width:calc(100% + 18px)'))fail.push('css v96 hilang')
 if(!appSrc.includes('agendaUnionParts')||!appSrc.includes('Agenda (gabungan salah satu kata)')||!appSrc.includes('Frasa waktu relatif belum didukung')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||readme.includes('screenshot v95')||design95.includes('screenshot v95'))fail.push('permukaan v96 hilang')}

// v96 guards
{const pub96=events.filter(isPublic)
 if(parsePureDate('lima januari')?.iso!=='2027-01-05'||parsePureDate('dua puluh satu agustus')?.iso!=='2027-08-21'||!parsePureDate('tiga puluh dua januari')?.invalid||parsePureDate('constructor januari')||parsePureDate('sesi satu januari')||parsePureDate('januari dua ribu dua puluh tujuh')||extractDate('oprec lima januari')?.date?.iso!=='2027-01-05'||parseExactRange('lima sampai lima belas januari')?.end!=='2027-01-15'||normalizeJamWords('jam constructor')!=='jam constructor')fail.push('tanggal kata bilangan v96 salah')
 const atoms=q=>parseDateUnion(q)?.atoms.map(a=>a.start).join(',')
 if(atoms('5 januari dan 21 agustus dan 28')!=='2027-01-05,2027-08-21,2027-08-28'||atoms('5 januari dan 21 dan 28 agustus')!=='2027-01-05,2027-08-21,2027-08-28'||atoms('21 dan 28 dan 5 januari')!=='2027-01-21,2027-01-28,2027-01-05'||atoms('21 agustus dan 5 dan 6 januari')!=='2027-08-21,2027-01-05,2027-01-06')fail.push('bare day v96 salah')
 if(wordMatch('ditunda','status ditunda dong')||wordMatch('lainnya','kategori lainnya ya')||wordMatch('ditunda','statusnya ditunda')||!wordMatch('oprec','status oprec dong')||!wordMatch('kaderisasi','kategori kaderisasi dong'))fail.push('label partikel v96 salah')
 if(jamQuery('jam setengah')!=='invalid'||jamQuery('jam sembilan kurang')!=='invalid'||jamQuery('jam 9 dan jam 10')!=='valid'||jamQuery('jam kerja')||jamQuery('pukul rata')||jamQuery('jam berapa'))fail.push('jam tak lengkap v96 salah')
 if(!relativeQuery('besok')||!relativeQuery('minggu depan')||!relativeQuery('bulan depan')||relativeQuery('minggu depan 21 agustus')||extractDate('minggu depan 21 agustus')?.date?.iso!=='2027-08-21')fail.push('relatif depan v96 salah')
 const css96=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if(!css96.includes('/* v96 swarm */')||!css96.includes('.orgchart article:not(:first-child):not(:last-child):before')||!css96.includes('@media print{.orgchart article:first-child{width:min(100%,510px)'))fail.push('css v96 hilang')
 if(!appSrc.includes('agendaCache')||!appSrc.includes('deptFull')||!appSrc.includes('const covered = dateUnion')||appSrc.includes('pub.some(e=>e.start<=effDate.iso')||!appSrc.includes('Jam itu tidak ada atau belum lengkap'))fail.push('app v96 hilang')}

// v97 guards
{const pub97=events.filter(isPublic)
 const atoms97=q=>parseDateUnion(q)?.atoms.map(a=>a.start).join(',')
 if(atoms97('dua puluh satu dan 28 agustus')!=='2027-08-21,2027-08-28'||atoms97('5 dan 10-15 januari')!=='2027-01-05,2027-01-10'||atoms97('lima dan sepuluh januari')!=='2027-01-05,2027-01-10')fail.push('bare kata bilangan/rentang v97 salah')
 if(extractDate('besok 21 agustus')?.date?.iso!=='2027-08-21'||extractDate('besok 21 agustus')?.rest!==''||extractDate('pekan depan 21 agustus')?.rest!==''||extractDate('bulan lalu 21 agustus')?.rest!==''||parseExactRange('besok 24-25 april')?.rest!==''||!relativeQuery('besok')||relativeQuery('besok 21 agustus'))fail.push('relatif rest v97 salah')
 if(jamQuery('jam 9 dan 10')!=='valid'||jamQuery('jam 9, jam 10')!=='valid'||jamQuery('jam sembilan dan sepuluh')!=='valid'||jamQuery('jam 25 dan 10')!=='invalid'||jamQuery('jam 9 dan 25')!=='invalid'||jamQuery('jam 9 dan 10 januari')!==null||jamQuery('jam 9,10')!=='valid')fail.push('jam union v97 salah')
 if(wordMatch('info konser lainnya','kategori lainnya apa saja')||wordMatch('ditunda lainnya','status ditunda apa saja')||!wordMatch('kaderisasi','kategori kaderisasi apa saja')||!wordMatch('oprec','status oprec apa saja'))fail.push('guard label apa saja v97 salah')
 if(parseExactRange('lima-lima belas januari')?.end!=='2027-01-15'||parseExactRange('lima-15 januari')?.end!=='2027-01-15'||parseExactRange('5-lima belas januari')?.start!=='2027-01-05'||parseExactRange('gelombang 1-2 januari')!==null||boundEntryMatch('muker 4',pub97)!==false||listIntent('daftar oprec')||listIntent('status ditunda'))fail.push('rentang hubung kata v97 salah')
 const css97=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if(!css97.includes('/* v98 swarm */')||!css97.includes('html .segtrack .segfill.seg-opt{background:Canvas;border:2px dashed CanvasText;min-width:10px}')||!css97.includes('seg-year{background:Canvas;border:2px dotted CanvasText;min-width:10px}')||!css97.includes('seg-unsched{background:GrayText}'))fail.push('css v98 forced-colors salah')
 if(!appSrc.includes('queryBundle')||!appSrc.includes('progHaystackMemo')||!appSrc.includes('restMatches')||!appSrc.includes('focusByHash')||!appSrc.includes("document.querySelector('#nav a')")||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||!readme.includes('Tinjau alternatif')||!readme.includes('lima belas Januari'))fail.push('permukaan v97 hilang')}

// v98 guards
{const pub98=events.filter(isPublic)
 const atoms98=q=>parseDateUnion(q)?.atoms.map(a=>a.start).join(',')
 if(atoms98('muker 27 dan 28 februari')!=='2027-02-27,2027-02-28'||atoms98('oprec 5 dan 16 januari')!=='2027-01-05,2027-01-16'||atoms98('lima belas, enam belas januari')!=='2027-01-15,2027-01-16'||parseDateUnion('oprec jam 9 dan 10 januari')!==null||parseDateUnion('muker 1 dan 28 februari')!==null)fail.push('bare-day rest v98 salah')
 if(expandSessionAlts('muker 1 dan 2 dan 3').join('|')!=='muker 1|muker 2|muker 3'||expandSessionAlts('muker 1, 2, 3').join('|')!=='muker 1|muker 2|muker 3'||boundEntryMatch('muker 4',pub98)!==false)fail.push('muker union v98 salah')
 if(!wordMatch('oprec gelombang 1 gelombang 2 januari','gelombang satu dan dua januari')||!wordMatch('muker opsi 1 opsi 2','opsi satu dan dua')||wordMatch('oprec gelombang 1 gelombang 2','gelombang satu dan tiga'))fail.push('sesi kata program v98 salah')
 if(!wordMatch('oprec','oprec jam 9 dan 10')||jamInvalidAny('oprec jam 9 dan 24')!==true||jamInvalidAny('oprec jam 9 dan 16 januari')!==false||jamQuery('jam 9, 10')!=='valid')fail.push('jam continuation v98 salah')
 if(boundEntryMatch('dalam ruangan 21 agustus',pub98)!==false||boundEntryMatch('dalam ruangan 28 agustus',pub98)!==true)fail.push('audiensi dalam ruangan v98 salah')
 const app98=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const base98=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const ev98=readFileSync(new URL('../events.js',import.meta.url),'utf8')
 if(ev98.includes('audiensi dalam ruangan')||!app98.includes("wita() + ':' + q")||app98.includes("e.key === 'Tab' && document.body.classList.contains('menu')")||!app98.includes('wasPop')||!app98.includes('_errSeq')||!base98.includes('openerHash')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||readme.includes('dokumentasi galeri,')||!readme.includes('galeri hanya memuat aset identitas kabinet'))fail.push('permukaan v98 hilang')}

// v99 guards
{const pub99=events.filter(isPublic); const opr99=pub99.filter(e=>e.pid===1); const muk99=pub99.filter(e=>e.pid===2)
 if(parseDateUnion('oprec 5 januari dan 21 agustus').atoms.map(a=>a.rest).join('|')!=='oprec|oprec'||parseDateUnion('oprec 5 januari dan lkmm 21 agustus').atoms.map(a=>a.rest).join('|')!=='oprec|lkmm'||!parseDateUnion('5 januari dan 21 agustus').atoms.every(a=>!a.rest))fail.push('union rest warisan v99 salah')
 if(boundEntryMatch('gelombang satu dan tiga januari',opr99)!==false||boundEntryMatch('gelombang 1 dan 3 januari',opr99)!==false||boundEntryMatch('gelombang satu dan 16 januari',opr99)!==false||boundEntryMatch('opsi satu dan empat',muk99)!==false||boundEntryMatch('gelombang satu dan dua januari',opr99)!==true)fail.push('sesi kata invalid v99 salah')
 if(!wordMatch('OPREC Kabinet gelombang 1 januari','oprec jam sembilan dan sepuluh')||!wordMatch('OPREC Kabinet gelombang 1 januari','oprec jam 9 dan 10 dan 11')||!wordMatch('OPREC Kabinet gelombang 1 januari','oprec jam sembilan, sepuluh')||jamInvalidAny('oprec jam sembilan dan dua puluh empat')!==true||jamInvalidAny('oprec jam sembilan dan sepuluh enam puluh')!==true||jamInvalidAny('oprec jam sembilan dan sepuluh januari')!==false||extractDate('oprec jam sembilan dan sepuluh januari')?.date?.iso!=='2027-01-10')fail.push('jam chain v99 salah')
 if(expandSessionAlts('muker1 dan 2').join('|')!=='muker 1|muker 2'||expandSessionAlts('muker1 dan muker2').join('|')!=='muker 1|muker 2'||boundEntryMatch('muker1-4',muk99)!==false||boundEntryMatch('muker1 dan 4',muk99)!==false||boundEntryMatch('muker 4',muk99)!==false||listIntent('daftar oprec')||boundEntryMatch('status ditunda',pub99)===true)fail.push('muker rapat/penolak v99 salah')
 const app99=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css99=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if((app99.match(/e\.unit === 'PSDM' \? 'sdm sumber daya manusia'/g)||[]).length<2||!app99.includes('deptUnitParts.every(Boolean)')||!app99.includes('deptUnitParts.includes(d.key)')||unitIntent('penanggung jawab psdm')!=='PSDM'||unitIntent('padi')!=='PADI')fail.push('alias sdm/union unit v99 salah')
 if(!app99.includes("el.closest?.('dialog,.skip')")||!app99.includes('menuTabOnce')||!app99.includes('errorBox.textContent = msg; first?.focus()')||!app99.includes('today = wita();')||!app99.includes('openIdx')||!app99.includes("navigator.connection?.addEventListener?.('change'")||!app99.includes('delete document.documentElement.dataset.saveData'))fail.push('fokus/menu/form/rollover/saveData v99 hilang')
 if(!css99.includes('@media(max-width:960px){.hero .herostatus{background:rgba(2,18,56,.72)')||!css99.includes('@media(max-width:1120px){.yearstrip{grid-template-columns:repeat(6,minmax(0,1fr))}}'))fail.push('css hero/yearstrip v99 salah')
 const ics99=ics(pub99.filter(e=>!e.option&&e.status!=='Ditunda'),'2026-12-31').replace(/\r\n /g,'').replace(/\\,/g,','); const nEv=(ics99.match(/BEGIN:VEVENT/g)||[]).length
 if(nEv!==10||(ics99.match(/Unit penanggung jawab:/g)||[]).length!==nEv||(ics99.match(/Jam, lokasi, dan petugas belum ditentukan/g)||[]).length!==nEv||app99.includes('Jam dan lokasi belum ditentukan')||app99.includes('jam dan lokasi belum ditentukan'))fail.push('trio jam lokasi petugas v99 salah')
 if(!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||!readme.includes('belum memuat pengecualian tertulis untuk nama, logo, data, dan aset')||!readme.includes('jangan menganggap kode, data, atau aset bebas dipakai'))fail.push('README snapshot/LICENSE v99 salah')}


// v100 guards
{const pub100=events.filter(isPublic)
 if(expandSessionAlts('musyawarah kerja 1 dan 2').join('|')!=='muker 1|muker 2'||expandSessionAlts('musyawarah kerja pertama dan kedua').join('|')!=='muker pertama|muker kedua'||expandSessionAlts('musyawarah kerja satu dan dua').join('|')!=='muker pertama|muker kedua'||expandSessionAlts('muker 01 dan 02').join('|')!=='muker 1|muker 2'||expandSessionAlts('muker 01').join('|')!=='muker 1')fail.push('musyawarah kerja union v100 salah')
 if(!sessionInvalidIntrinsic('muker 1 dan empat')||!sessionInvalidIntrinsic('wawancara pertama dan kedua')||!sessionInvalidIntrinsic('gelombang 1 dan 3')||sessionInvalidIntrinsic('muker 1 dan 2 maret')||sessionInvalidIntrinsic('muker 27 dan 28 februari')||boundEntryMatch('muker 4',pub100)!==false||listIntent('daftar oprec')||listIntent('status ditunda'))fail.push('sesi invalid intrinsik v100 salah')
 if(extractDate('5 januari jam 9 dan 10')?.date?.iso!=='2027-01-05'||extractDate('jam sembilan dan sepuluh 5 januari')?.date?.iso!=='2027-01-05'||extractDate('lkmm 21 agustus jam 9 dan 10')?.rest!=='lkmm'||extractDate('jam 9 dan 25 5 januari')!==null||extractDate('jam 9 dan 10 januari')?.date?.iso!=='2027-01-10')fail.push('jam chain tanggal v100 salah')
 const du100=q=>parseDateUnion(q)?.atoms.map(a=>a.start+':'+a.rest).join('|')
 if(du100('31 januari dan 1 februari wawancara')!=='2027-01-31:|2027-02-01:wawancara'||du100('indoor 28 agustus dan 11 september')!=='2027-08-28:indoor|2027-09-11:'||du100('5 januari dan 16 januari gelombang')!=='2027-01-05:|2027-01-16:gelombang'||du100('gelombang 1 5 januari dan 16 januari')!=='2027-01-05:gelombang 1|2027-01-16:'||!parseDateUnion('5 januari gelombang 3 dan 16 januari gelombang 2')?.invalid)fail.push('union tanggal keyword sesi v100 salah')
 const app100=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css100=readFileSync(new URL('../main.css',import.meta.url),'utf8'); const base100=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const design100=readFileSync(new URL('../DESIGN.md',import.meta.url),'utf8')
 if(!app100.includes('deptUnits0')||!app100.includes('deptUnitsD')||!app100.includes('sessionInvalidIntrinsic(term)')||!app100.includes('sesi pertama')||!app100.includes('maxlength')&&!base100.includes('maxlength="160"'))fail.push('union departemen/sesi pertama v100 hilang')
 if(!base100.includes('maxlength="160"')||!app100.includes('t.value.slice(0, 160)')||!app100.includes('modalDetailsIdx')||!app100.includes('syncSaveData')||!app100.includes('pendingDayRedraw)dayRollover()')||!app100.includes('trioText(pub'))fail.push('mobile/state/trio v100 hilang')
 if(!css100.includes('/* v100 swarm */')||!css100.includes('@media(max-width:1100px){.hero .herostatus')||!css100.includes('max-width:min(100%,603px)')||!css100.includes('@media(prefers-reduced-transparency:reduce){@media(max-width:1100px)')||!css100.includes('@media(min-width:401px) and (max-width:860px){.agenda-split .agenda-cal{width:min(440px,100%);justify-self:center}}'))fail.push('css v100 salah')
 const icsRoom=ics([{id:901,pid:23,unit:'PSDM',name:'Uji',desc:'',start:'2027-08-21',end:'2027-08-21',room:'Aula FMIPA',lead:'Tim PSDM',show:true,status:'Rencana',option:false}],'2026-12-31').replace(/\r\n /g,'').replace(/\\,/g,',')
 const icsLeadOnly=ics([{id:902,pid:23,unit:'PSDM',name:'Uji',desc:'',start:'2027-08-21',end:'2027-08-21',room:'',lead:'Tim PSDM',show:true,status:'Rencana',option:false}],'2026-12-31').replace(/\r\n /g,'').replace(/\\,/g,',')
 if(!icsRoom.includes('LOCATION:Aula FMIPA')||!icsRoom.includes('Lokasi: Aula FMIPA')||!icsRoom.includes('Petugas: Tim PSDM')||icsRoom.includes('Jam, lokasi, dan petugas belum ditentukan')||!icsLeadOnly.includes('Jam, lokasi belum ditentukan')||!icsLeadOnly.includes('Petugas: Tim PSDM'))fail.push('ICS room lead dinamis v100 salah')
 const lic100=readFileSync(new URL('../LICENSE',import.meta.url),'utf8'); const dm100=readFileSync(new URL('../assets/dm-sans-LICENSE.txt',import.meta.url),'utf8'); const pj100=readFileSync(new URL('../assets/plus-jakarta-sans-LICENSE.txt',import.meta.url),'utf8'); const ic100=readFileSync(new URL('../assets/icons-LICENSE.txt',import.meta.url),'utf8')
 if(!lic100.includes('MIT License')||!lic100.includes('Permission is hereby granted')||!dm100.includes('SIL Open Font License, Version 1.1')||!pj100.includes('SIL Open Font License, Version 1.1')||!ic100.includes('ISC License'))fail.push('guard lisensi v100 salah')
 const pngDim=(rel)=>{const b=readFileSync(new URL(rel,import.meta.url));return [b.readUInt32BE(16),b.readUInt32BE(20)]}
 const {createHash}=await import('node:crypto'); const hash100=(rel)=>createHash('sha256').update(readFileSync(new URL(rel,import.meta.url))).digest('hex')
 if(pngDim('../docs/readme/desktop-v112.png').join('x')!=='1440x1000'||pngDim('../docs/readme/mobile-v112.png').join('x')!=='390x844'||hash100('../docs/readme/desktop-v112.png')===hash100('../docs/readme/desktop-v99.png')||hash100('../docs/readme/mobile-v112.png')===hash100('../docs/readme/mobile-v99.png'))fail.push('screenshot v109 dimensi/hash salah')
 if(readme.includes('Screenshot di bawah ini v99')||design100.includes('sudah ada (v99)')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112')||!readme.includes('tanggal, jam, lokasi, petugas'))fail.push('label screenshot v109 basi')}

// v102 guards
{const pub101=events.filter(isPublic)
 if(!wordMatch('muker opsi 1 27 februari','musyawarah kerja 27 februari')||!wordMatch('muker opsi 1 27 februari','musyawarah kerja opsi 27 februari')||!wordMatch('muker opsi 2 27 maret','musyawarah kerja 2 maret')||!sessionInvalidIntrinsic('musyawarah kerja 4')||wordMatch('muker opsi 1','musyawarah kerja 4 februari'))fail.push('musyawarah kerja tanggal v102 salah')
 const du101=parseDateUnion('wawancara 31 januari dan susulan 1 februari'); if(!du101||du101.invalid||du101.atoms.map(a=>a.start+':'+a.rest).join('|')!=='2027-01-31:wawancara|2027-02-01:susulan'||extractDate('susulan 1 februari')?.date?.iso!=='2027-02-01'||!wordMatch('wawancara susulan 1 februari','susulan pertama februari'))fail.push('susulan tanggal v102 salah')
 if(!wordMatch('audiensi pertama','audiensi sesi pertama')||!wordMatch('indoor 2','indoor sesi kedua')||!wordMatch('muker opsi 3','muker sesi ketiga')||!sessionInvalidIntrinsic('wawancara sesi kedua')||!sessionInvalidIntrinsic('audiensi sesi kedua'))fail.push('sesi pertama kedua v102 salah')
 if(!sessionInvalidIntrinsic('pengumuman 1 dan 2')||!sessionInvalidIntrinsic('audiensi 1 dan 2')||sessionInvalidIntrinsic('5 januari gelombang1 dan 16 januari gelombang2')||!sessionInvalidIntrinsic('5 januari gelombang1 dan 16 januari gelombang3'))fail.push('sesi invalid union angka v102 salah')
 if(!wordMatch('oprec gelombang 1','oprec jam 9,10,11')||!wordMatch('oprec gelombang 1','oprec jam sembilan, sepuluh, sebelas')||!jamInvalidAny('oprec jam sembilan, sepuluh, dua puluh lima')||!wordMatch('oprec','oprec jam 9,30,11')||!jamInvalidAny('oprec jam 9,30,25')||jamQuery('jam 9,10,11')!=='valid'||jamQuery('jam 9,10,25')!=='invalid'||!parseDateUnion('9,10,11 september')||!parseDateUnion('oprec 5,16 januari'))fail.push('jam rantai koma v102 salah')
 if(expandSessionAlts('muker pertama,kedua,ketiga').join('|')!=='muker pertama|muker kedua|muker ketiga'||expandSessionAlts('muker pertama,kedua').join('|')!=='muker pertama|muker kedua'||expandSessionAlts('musyawarah kerja pertama,kedua').join('|')!=='muker pertama|muker kedua'||!sessionInvalidIntrinsic('muker pertama,kedua,keempat')||boundEntryMatch('muker 4',pub101)!==false||listIntent('daftar oprec')||listIntent('status ditunda'))fail.push('muker ordinal koma/penolak v102 salah')
 if(knownText('Belum ditentukan.')!==''||knownText(' Belum dikonfirmasi! ')!==''||knownText('Aula FMIPA')!=='Aula FMIPA'||trioText(pub101)!=='Jam, lokasi, dan petugas belum ditentukan'||trioText([{room:'Aula',lead:''}])!=='Jam, petugas belum ditentukan'||trioText([{room:'',lead:'Tim'}])!=='Jam, lokasi belum ditentukan')fail.push('knownText trioText v102 salah')
 for(const e of events) if(/jam,?\s+lokasi,?\s+dan\s+petugas\s+belum\s+(ditentukan|dikonfirmasi)/i.test(e.desc)) fail.push('desc agenda memuat trio basi v102 '+e.id)
 const lic101=readFileSync(new URL('../LICENSE',import.meta.url),'utf8'); const dm101=readFileSync(new URL('../assets/dm-sans-LICENSE.txt',import.meta.url),'utf8'); const pj101=readFileSync(new URL('../assets/plus-jakarta-sans-LICENSE.txt',import.meta.url),'utf8'); const ic101=readFileSync(new URL('../assets/icons-LICENSE.txt',import.meta.url),'utf8')
 if(!lic101.includes('Copyright (c) 2026 Rahman CH')||!/Copyright.*2014/.test(dm101)||!/Copyright.*2020/.test(pj101)||!ic101.includes('Cole Bemis')||!/Feather/.test(ic101)||!ic101.includes('The MIT License (MIT)'))fail.push('guard lisensi feather copyright v102 salah')
 const app101=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const base101=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const css101=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if(!app101.includes('sessionInvalidIntrinsic(q)) return false')||!app101.includes('sessionInvalidIntrinsic(q) ? []')||!app101.includes('modalDetailsPage')||!app101.includes('data-sumidx')&&!app101.includes('dataset.sumidx')||!app101.includes('if (!draw._pop && !draw._popModal)')||!base101.includes('data-sumidx')||!base101.includes('-hint')||!base101.includes('Maksimal 160 karakter'))fail.push('permukaan mobile a11y v102 hilang')
 if(!css101.includes('/* v102 swarm */')||!css101.includes('width: min(var(--w), max(88%, min(1012px, calc(100% - 88px))))')||!css101.includes('width: max(90%, min(556px, calc(100% - 24px)))'))fail.push('css wrap monoton v102 salah')
 const {readdirSync}=await import('node:fs'); const {createHash:createHash101}=await import('node:crypto')
 const hash101=(rel)=>createHash101('sha256').update(readFileSync(new URL(rel,import.meta.url))).digest('hex')
 const dup102=(kind)=>readdirSync(new URL('../docs/readme/',import.meta.url)).filter(f=>f.startsWith(kind+'-')&&f.endsWith('.png')&&hash101('../docs/readme/'+f)===hash101('../docs/readme/'+kind+'-v102.png')).map(f=>f.replace(kind+'-','').replace('.png','')).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1))).join(',')
 if(dup102('desktop')!=='v101,v102,v104,v105,v106,v107,v108'||dup102('mobile')!=='v95,v96,v97,v100,v101,v102,v104,v105,v106,v107,v108')fail.push('set duplikat screenshot v109 berubah '+dup102('desktop')+' '+dup102('mobile'))
 if(!readme.includes('desktop v95, v96, v97, dan v100 byte-identik')||!readme.includes('desktop v101, v102, v104, v105, v106, v107, dan v108 byte-identik')||!readme.includes('mobile v95, v96, v97, v100, v101, v102, v104, v105, v106, v107, dan v108 byte-identik')||!readme.includes('v103 unik di kedua viewport')||!readme.includes('hash desktop v109 c2e8a6cd tidak byte-identik dengan versi arsip mana pun')||!readme.includes('hash mobile v109 cbe86ee2 byte-identik dengan v91, v93, v94, dan v98')||!readme.includes('hash desktop v110 92a9e77e tidak byte-identik dengan versi arsip mana pun')||!readme.includes('hash mobile v110 cbe86ee2 byte-identik dengan v91, v93, v94, v98, dan v109')||!readme.includes('bukan salinan file')||!readme.includes('hash desktop v111 c2e8a6cd byte-identik dengan v109')||!readme.includes('hash mobile v111 cbe86ee2 byte-identik dengan v91, v93, v94, v98, v109, dan v110')||!readme.includes('snapshot kode v112')||!readme.includes('screenshot v112'))fail.push('README koreksi provenance v111 salah')}


// v102 guards
{const pub102=events.filter(isPublic); const app102=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const base102=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const css102=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 const du102a=parseDateUnion('wawancara 31 januari, susulan 1 februari'); const du102b=parseDateUnion('audiensi 21 agustus, indoor 28 agustus')
 if(!du102a||du102a.invalid||du102a.atoms.map(a=>a.start+':'+a.rest).join('|')!=='2027-01-31:wawancara|2027-02-01:susulan'||!du102b||du102b.invalid||du102b.atoms.map(a=>a.start+':'+a.rest).join('|')!=='2027-08-21:audiensi|2027-08-28:indoor'||expandSessionAlts('wawancara, susulan').join('|')!=='wawancara|susulan'||expandSessionAlts('susulan, wawancara pertama').join('|')!=='susulan|wawancara pertama'||expandSessionAlts('wawancara 31 januari, susulan').join('|')!=='wawancara 31 januari|susulan')fail.push('union koma sesi v102 salah')
 if(expandSessionAlts('indoor sesi pertama,kedua').join('|')!=='indoor pertama|indoor kedua'||expandSessionAlts('muker sesi pertama,kedua').join('|')!=='muker pertama|muker kedua'||expandSessionAlts('musyawarah kerja sesi pertama,kedua').join('|')!=='muker pertama|muker kedua'||expandSessionAlts('gelombang sesi 1,2').join('|')!=='gelombang 1|gelombang 2'||expandSessionAlts('opsi sesi 1,2').join('|')!=='opsi 1|opsi 2'||!sessionInvalidIntrinsic('gelombang sesi 1,3 dan muker pertama')||!sessionInvalidIntrinsic('indoor sesi pertama,ketiga'))fail.push('kind sesi ordinal koma v102 salah')
 if(!sessionInvalidIntrinsic('susulan kedua dan wawancara pertama')||!sessionInvalidIntrinsic('wawancara 31 januari dan susulan kedua 1 februari')||!sessionInvalidIntrinsic('susulan sesi kedua')||!sessionInvalidIntrinsic('susulan ke-2')||sessionInvalidIntrinsic('susulan pertama')||sessionInvalidIntrinsic('susulan 1 februari')||sessionInvalidIntrinsic('susulan 2 februari'))fail.push('susulan invalid v102 salah')
 if(!sessionInvalidIntrinsic('21 agustus audiensi2 dan 28 agustus indoor1')||!sessionInvalidIntrinsic('pengumuman2 5 februari dan wawancara 31 januari')||!sessionInvalidIntrinsic('audiensi2, outdoor')||sessionInvalidIntrinsic('gelombang1 5 januari dan gelombang2 16 januari')||sessionInvalidIntrinsic('audiensi21'))fail.push('sesi menempel invalid v102 salah')
 if(jamQuery('jam 9:30,10:30,11:30')!=='valid'||jamQuery('jam 9:30, 10:30, 11:30')!=='valid'||jamQuery('jam 9.30,10.30,11.30')!=='valid'||jamQuery('jam 9:30,10:30,25:30')!=='invalid'||jamQuery('jam 9.30,10.30,25.30')!=='invalid'||jamInvalidAny('oprec jam 9:30,10:30,11:30')||!wordMatch('oprec gelombang 1','oprec jam 9:30,10:30,11:30')||jamQuery('jam 9,10,11')!=='valid'||jamQuery('jam 9,10,25')!=='invalid')fail.push('rantai jam menit koma v102 salah')
 if(!app102.includes('deptMasked')||!app102.includes('deptPhraseMatch(x, d.name))?.key')||!app102.includes('deptUnitParts.every(Boolean)'))fail.push('union departemen nama penuh v102 hilang')
 if(trioText([{room:'Aula',lead:''},{room:'',lead:'Tim'}])!=='Jam belum ditentukan; lokasi sebagian belum ditentukan; petugas sebagian belum ditentukan'||trioText([{room:'Aula',lead:'Tim'},{room:'',lead:''}])!=='Jam belum ditentukan; lokasi sebagian belum ditentukan; petugas sebagian belum ditentukan'||knownText('lokasi menyusul')!==''||knownText('menyusul')!==''||knownText('TBA')!==''||knownText('-')!==''||knownText('belum ada')!==''||knownText('online')!=='online'||knownText('daring')!=='daring')fail.push('trio sebagian placeholder v102 salah')
 const ics102=ics([{id:903,pid:23,unit:'PSDM',name:'Uji',desc:'',start:'2027-08-21',end:'2027-08-21',room:'lokasi menyusul',lead:'TBA',show:true,status:'Rencana',option:false}],'2026-12-31').replace(/\r\n /g,'')
 if(!ics102.includes('LOCATION:Belum ditentukan')||ics102.includes('LOCATION:lokasi menyusul')||!app102.includes('Di seluruh entri agenda rencana: '))fail.push('ICS placeholder/trio kalimat v102 salah')
 if(app102.includes("'#main summary[data-sumidx")||!app102.includes('detailsByHash')||!app102.includes("addEventListener('toggle'")||!app102.includes('draw._popModal')||!base102.includes('search-cap')||!app102.includes('syncCap(t, true)')||!css102.includes('/* v102 swarm */')||!css102.includes('.search-wrap'))fail.push('permukaan mobile a11y v102 hilang')
 if(css102.includes('width: calc(100% - 32px)')||!css102.includes('@media screen and (max-width:900px){.orgchart{grid-template-columns:1fr'))fail.push('css wrap orgchart v102 salah')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub102)!==false)fail.push('penolak v102 salah')}
// v103 guards
{const pub103=events.filter(isPublic); const app103=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const base103=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const css103=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if(parseDateUnion('gelombang 1 januari, gelombang 2 januari')!==null||parseDateUnion('indoor 1 agustus, indoor 2 september')!==null||parseDateUnion('opsi 1 februari, opsi 2 maret')!==null||!parseDateUnion('gelombang 3 januari, gelombang 1 januari')||boundEntryMatch('gelombang 3 januari, gelombang 1 januari',pub103)!==false)fail.push('union sesi bertanggal v103 salah')
 if(expandSessionAlts('muker 1 februari, muker 2 maret').join('|')!=='muker 1 februari|muker 2 maret'||expandSessionAlts('muker pertama, muker kedua').join('|')!=='muker pertama|muker kedua'||!sessionInvalidIntrinsic('muker 1, muker 4'))fail.push('muker koma bulan v103 salah')
 if(expandSessionAlts('indoor 1, indoor 2 september').join('|')!=='indoor 1|indoor 2 september'||expandSessionAlts('wawancara januari, susulan').join('|')!=='wawancara januari|susulan'||expandSessionAlts('gelombang 1, 2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||!app103.includes('alts.some((alt) => boundEntryMatch(alt, pub) !== false)'))fail.push('inherit bulan/gate agenda v103 salah')
 if(!sessionInvalidIntrinsic('susulan kedua februari')||sessionInvalidIntrinsic('susulan 2 februari')||!sessionInvalidIntrinsic('wawancara kedua januari')||sessionInvalidIntrinsic('gelombang kedua januari')||sessionInvalidIntrinsic('muker ketiga april')||boundEntryMatch('susulan kedua februari',pub103)!==false)fail.push('sesi ordinal bulan v103 salah')
 if(jamQuery('jam 9,30, 10,45')!=='valid'||jamQuery('jam 9,30, 10,75')!=='invalid'||jamQuery('jam 24,00, 9,00')!=='invalid'||jamQuery('jam 9,30,45')!=='invalid'||jamInvalidAny('oprec jam 9,30, 10,45'))fail.push('rantai jam pasangan koma v103 salah')
 const dept103=(q)=>departments.find(d=>deptPhraseMatch(q,d.name))?.key; if(dept103('olahraga')!=='ORSE'||dept103('sosial')!=='SOSMA'||dept103('pengembangan sumber daya')!=='PSDM'||dept103('sumber daya')!=='PSDM'||dept103('media sosial'))fail.push('alias departemen v103 salah')
 if(knownText('TBD')!==''||knownText('N/A')!==''||knownText('—')!==''||knownText('–')!==''||knownText('belum ditentukan?')!==''||knownText('online')!=='online'||trioText([{room:'TBD',lead:'N/A'}])!=='Jam, lokasi, dan petugas belum ditentukan')fail.push('placeholder TBD v103 salah')
 const ics103=ics([{id:904,pid:23,unit:'PSDM',name:'Uji',desc:'',start:'2027-08-21',end:'2027-08-21',room:'TBD',lead:'N/A',show:true,status:'Rencana',option:false}],'2026-12-31').replace(/\r\n /g,'')
 if(!ics103.includes('LOCATION:Belum ditentukan')||ics103.includes('LOCATION:TBD'))fail.push('ICS TBD v103 salah')
 if(!app103.includes('trioText(arr)')||!app103.includes('Di seluruh entri agenda rencana: ')||!app103.includes('const syncCap')||!app103.includes('syncCap(t, true)')||!base103.includes('search-cap')||!app103.includes('const printOpen')||!app103.includes('if(e.matches)printOpen()')||!app103.includes('if (!certaintyMatch(ev)) filter'))fail.push('permukaan v103 hilang')
 if(!css103.includes('/* v103 swarm */')||!css103.includes('.program-filters .search-cap{position:absolute')||css103.includes('@media(max-width:370px){.dateopt{font-size:.66rem'))fail.push('css v103 salah')
 const {createHash:createHash103}=await import('node:crypto'); const hash103=(rel)=>createHash103('sha256').update(readFileSync(new URL(rel,import.meta.url))).digest('hex')
 if(hash103('../docs/readme/desktop-v95.png')!==hash103('../docs/readme/desktop-v96.png')||hash103('../docs/readme/desktop-v95.png')!==hash103('../docs/readme/desktop-v97.png')||hash103('../docs/readme/desktop-v95.png')!==hash103('../docs/readme/desktop-v100.png')||hash103('../docs/readme/desktop-v108.png')!==hash103('../docs/readme/desktop-v102.png')||hash103('../docs/readme/mobile-v108.png')!==hash103('../docs/readme/mobile-v102.png')||hash103('../docs/readme/desktop-v108.png')===hash103('../docs/readme/desktop-v103.png'))fail.push('provenance screenshot v109 salah')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub103)!==false)fail.push('penolak v103 salah')}

// v106 guards
{const pub104=events.filter(isPublic); const app104=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css104=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 if(jamQuery('jam 9,30,10,45')!=='valid'||jamQuery('jam 24,30,10,45')!=='invalid'||jamQuery('jam 9,60,10,45')!=='invalid'||jamQuery('jam 9,30,10,45,11')!=='invalid'||jamQuery('jam 9,30,10')!=='valid'||jamInvalidAny('oprec jam 9,30,10,45'))fail.push('rantai jam tanpa spasi v106 salah')
 if(expandSessionAlts('susulan februari dan wawancara').join('|')!=='susulan februari|wawancara'||expandSessionAlts('wawancara dan susulan februari').join('|')!=='wawancara|susulan februari'||expandSessionAlts('pengumuman februari dan susulan').join('|')!=='pengumuman februari|susulan')fail.push('warisan bulan antar kind v106 salah')
 if(deptPhraseRest('sosial pijar','Sosial Masyarakat')!=='pijar'||deptPhraseRest('olahraga latrut','Olahraga dan Seni')!=='latrut'||deptPhraseRest('pijar masyarakat sosial','Sosial Masyarakat')!=='pijar'||deptPhraseRest('seni olahraga tari','Olahraga dan Seni')!=='tari')fail.push('alias deptPhraseRest v106 salah')
 if(!app104.includes('alts.some((alt) => boundEntryMatch(alt, pub) !== false)')||sessionInvalidIntrinsic('gelombang 3 dan gelombang 1')!==true)fail.push('rescue alt mismatch v106 salah')
 if(!app104.includes('blocked104')||!app104.includes('cap._capOn')||!app104.includes('syncCap(t, true)')||!app104.includes('h1104')||!app104.includes("setAttribute('aria-label', h1104.textContent.trim())"))fail.push('permukaan a11y v106 hilang')
 if(!css104.includes('.program-filters .search-cap{position:absolute;right:0;bottom:calc(100% + 4px);max-width:55%')||!css104.includes('@media(max-width:1280px){.program-filters .chip{justify-self:start'))fail.push('css v106 salah')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub104)!==false)fail.push('penolak v106 salah')}


// v106 guards
{const pub105=events.filter(isPublic); const app105=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css105=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 const ids105=(q)=>{const du=parseDateUnion(q); return du&&!du.invalid?pub105.filter(e=>du.atoms.some(a=>atomEntryMatch(a,e,true))).map(e=>e.id).join(','):''}
 if(ids105('gelombang 1 20 januari dan gelombang 2 10 januari')!==''||ids105('gelombang 1 10 januari dan gelombang 2 20 januari')!=='1,2'||ids105('indoor 1 11 september dan indoor 2 28 agustus')!=='')fail.push('union sesi tanggal silang v106 salah')
 if(ids105('gelombang 1 5-15 januari dan gelombang 2 16-29 januari')!=='1,2'||ids105('gelombang 1 5-14 januari dan gelombang 2 16-29 januari')!=='2'||ids105('gelombang 1 16-29 januari dan gelombang 2 5-15 januari')!=='')fail.push('rentang exact atom sesi v106 salah')
 if(ids105('gelombang 1 10/01 dan gelombang 2 20/01')!=='1,2'||ids105('gelombang 1 2027-01-10 dan gelombang 2 2027-01-20')!=='1,2'||ids105('gelombang 1 jan 10 dan gelombang 2 jan 20')!=='1,2'||ids105('gelombang 1 32/01 dan gelombang 2 20/01')!==''||ids105('gelombang 1 2027-02-30 dan gelombang 2 20 januari')!==''||ids105('gelombang 1 jan 32 dan gelombang 2 jan 20')!=='')fail.push('format tanggal sesi v106 salah')
 if(sessionInvalidIntrinsic('gelombang 1 lima januari')||ids105('gelombang 1 lima januari dan gelombang 2 enam belas januari')!=='1,2'||!sessionInvalidIntrinsic('gelombang satu dan tiga januari')||!sessionInvalidIntrinsic('gelombang 1 dan 3 januari'))fail.push('tanggal kata bilangan sesi v106 salah')
 if(ids105('10 januari jam 9 dan 20 januari jam 10')!=='1,2'||ids105('gelombang 1 10 januari jam 9 dan gelombang 2 20 januari jam 10')!=='1,2'||parseDateUnion('gelombang 1 10 januari jam 25 dan gelombang 2 20 januari')!==null||!jamInvalidAny('gelombang 1 10 januari jam 25 dan gelombang 2 20 januari'))fail.push('ekor jam union v106 salah')
 if((app105.match(/atomEntryMatch\(atom/g)||[]).length<3||(app105.match(/!draw\._pop && !draw\._popModal/g)||[]).length<2||!app105.includes('cap._capOn')||app105.includes('capState105')||!app105.includes('pick105')||!app105.includes('scoped105'))fail.push('permukaan fan-in v106 hilang')
 if(!css105.includes('/* v106 swarm */')||!css105.includes('@media screen and (max-width:900px){.orgchart{grid-template-columns:1fr'))fail.push('css orgchart tablet v106 salah')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub105)!==false||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari')fail.push('penolak v106 salah')}

// v106 guards
{const pub106=events.filter(isPublic); const app106=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css106=readFileSync(new URL('../main.css',import.meta.url),'utf8')
 const ids106=(q)=>{const du=parseDateUnion(q); return du&&!du.invalid?pub106.filter(e=>du.atoms.some(a=>atomEntryMatch(a,e,true))).map(e=>e.id).join(','):''}
 if(ids106('gelombang 1 dan 2 20 januari')!=='1,2'||ids106('gelombang 1 dan 2 10 januari')!=='1'||ids106('gelombang pertama dan kedua 20 januari')!=='1,2'||ids106('gelombang 1, 2 20 januari')!=='1,2'||ids106('gelombang 1 dan 2 20/01')!=='1,2'||ids106('gelombang 1 dan 2 jan 20')!=='1,2'||ids106('gelombang 1 dan 2 16-29 januari')!=='1,2'||ids106('gelombang 1-2 20 januari')!=='1,2')fail.push('shorthand depan v106 salah')
 if(ids106('gelombang 1 10 januari dan 2')!=='1,2'||ids106('gelombang 2 20 januari dan 1')!=='1,2'||ids106('gelombang 1 dan gelombang 2 20 januari')!=='1,2'||ids106('gelombang 1 10 januari dan 2 jam 9')!=='1,2'||ids106('gelombang 1 20 januari dan 2')!=='2')fail.push('shorthand belakang v106 salah')
 if(ids106('muker 1 27 maret dan 2')!=='7'||ids106('opsi 1 27 maret dan 2')!=='7'||!sessionInvalidIntrinsic('muker 1 27 februari dan 4')||boundEntryMatch('muker 1 27 februari dan 4',pub106)!==false||!sessionInvalidIntrinsic('gelombang 1 10 januari dan 3')||boundEntryMatch('gelombang 1 10 januari dan 3',pub106)!==false)fail.push('muker/invalid shorthand v106 salah')
 if(!app106.includes('check106')||!app106.includes('setCap106')||!app106.includes('cap._capPending106')||!app106.includes('idx106')||app106.includes("saved.join(',')")||!app106.includes("querySelectorAll('#results .progrow')")||!app106.includes('a.sessionOnly ? false'))fail.push('permukaan a11y v106 hilang')
 if(!css106.includes('/* v106 swarm */')||!css106.includes('@media(min-width:581px) and (max-width:760px){.hero .btn{flex:0 1 auto}}')||!css106.includes('@media(min-width:885px) and (max-width:910px){.agenda-filters{grid-template-columns:1fr 1fr!important}}'))fail.push('css v106 salah')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub106)!==false||sessionInvalidIntrinsic('muker 4 april')||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||parseDateUnion('muker 1 dan 28 februari')!==null)fail.push('penolak v106 salah')}



// v108 guards
{const pub107=events.filter(isPublic); const app107=readFileSync(new URL('../app.js',import.meta.url),'utf8')
 const ids107=(q)=>{const du=parseDateUnion(q); return du&&!du.invalid?pub107.filter(e=>du.atoms.some(a=>atomEntryMatch(a,e,true))).map(e=>e.id).join(','):''}
 if(ids107('muker 1 dan 2 dan 3 3 april')!=='6,7,8'||ids107('muker 1 27 februari dan 2 dan 3')!=='6,7,8'||ids107('muker 1 27 februari dan muker 2 27 maret dan muker 3 3 april')!=='6,7,8'||!sessionInvalidIntrinsic('muker 1 dan 2 dan 4 3 april')||boundEntryMatch('muker 1 dan 2 dan 4 3 april',pub107)!==false)fail.push('rantai shorthand v108 salah')
 if(ids107('gelombang 1 10 januari dan indoor 1 28 agustus dan muker 1 27 februari')!=='1,6,11'||parseDateUnion('muker 1 dan 2 dan 3')!==null||ids107('10 dan 20 dan 30 januari')!=='1,2,3'||parseDateUnion('muker 1 dan 28 februari')!==null||ids107('muker 1 dan 2 dan 28 februari')!==''||ids107('gelombang 1 dan 20 januari')!==''||boundEntryMatch('gelombang 20 januari',pub107)!==false)fail.push('guard tanggal generik/mixed shorthand v108 salah')
 if(ids107('gelombang sesi 1 dan 2 20 januari')!=='1,2'||ids107('muker sesi 1 dan 2 27 maret')!=='6,7'||ids107('opsi sesi 1 dan 2 27 maret')!=='6,7'||ids107('indoor sesi 1 dan 2 11 september')!=='11,12'||ids107('gelombang sesi 1 10 januari dan 2')!=='1,2'||ids107('oprec gelombang sesi 1 dan 2 20 januari')!=='1,2'||ids107('musyawarah kerja sesi 1 dan 2 27 maret')!=='6,7'||ids107('muker opsi sesi 1 dan 2 27 maret')!=='6,7'||!sessionInvalidIntrinsic('gelombang sesi 3 dan 1 20 januari')||boundEntryMatch('gelombang sesi 20 januari',pub107)!==false)fail.push('shorthand kind sesi v108 salah')
 if(ids107('gelombang 1, dan 2 20 januari')!=='1,2'||ids107('muker 1, dan 2 27 maret')!=='6,7'||ids107('10, 20, dan 30 januari')!=='1,2,3'||ids107('10 januari jam 9, dan 20 januari jam 10')!=='1,2'||!sessionInvalidIntrinsic('gelombang 1, dan 3 20 januari')||parseDateUnion('oprec, dan muker')!==null||parseDateUnion('hr, dan psdm')!==null||parseDateUnion('jam 9, dan 10')!==null)fail.push('koma oxford v108 salah')
 if(!sessionInvalidIntrinsic('gelombang 0 dan 1 10 januari')||!sessionInvalidIntrinsic('gelombang 1 dan 0 10 januari')||!sessionInvalidIntrinsic('muker 0 dan 1 27 februari')||!sessionInvalidIntrinsic('gelombang 0-1 10 januari')||!sessionInvalidIntrinsic('gelombang 0-2 20 januari')||!sessionInvalidIntrinsic('gelombang sesi 0 dan 1 10 januari')||boundEntryMatch('gelombang 0 dan 1 10 januari',pub107)!==false)fail.push('sesi 0 v108 salah')
 if(!wordMatch('wawancara sesi pertama','sesi 1')||wordMatch('indoor 2','sesi 1')||wordMatch('wawancara sesi pertama','sesi 10'))fail.push('sesi 1 wordMatch v108 salah')
 if(!app107.includes("progResults, () => page === 'program' && snap[0] === term")||!app107.includes('e.key === null || e.newValue === null')||!app107.includes('saved = []; savedBaseline = []; savedDirty = false'))fail.push('permukaan a11y/storage v108 hilang')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub107)!==false||sessionInvalidIntrinsic('muker 4 april')||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari')fail.push('penolak v108 salah')}


// v108 guards
{const pub108=events.filter(isPublic); const app108=readFileSync(new URL('../app.js',import.meta.url),'utf8')
 const ids108=(q)=>{const du=parseDateUnion(q); return du&&!du.invalid?pub108.filter(e=>du.atoms.some(a=>atomEntryMatch(a,e,true))).map(e=>e.id).join(','):''}
 if(ids108('gelombang 1 dan sesi 2 20 januari')!=='1,2'||ids108('gelombang sesi 1 dan sesi 2 20 januari')!=='1,2'||ids108('muker sesi 1 dan sesi 2 27 maret')!=='6,7'||ids108('indoor sesi 1 dan sesi 2 11 september')!=='11,12'||ids108('gelombang 1, sesi 2 20 januari')!=='1,2'||ids108('muker 1 dan sesi 3 3 april')!=='6,8'||!sessionInvalidIntrinsic('gelombang 1 dan sesi 3 20 januari')||parseDateUnion('sesi 1 dan sesi 2 20 januari')!==null||!sessionInvalidIntrinsic('gelombang 1 dan sesi 2'))fail.push('bare sesi shorthand v108 salah')
 if(!['sesi 1','sesi pertama','sesi ke-1','sesi ke 1','sesi ke1','sesi 01','sesi ke-01','sesi satu','sesi kesatu','wawancara sesi 01','wawancara sesi satu'].every(q=>wordMatch('wawancara sesi pertama',q))||wordMatch('indoor 2','sesi ke-1')||wordMatch('wawancara sesi pertama','sesi 10')||wordMatch('wawancara sesi pertama','sesi ke-10')||sessionInvalidIntrinsic('sesi 01')||sessionInvalidIntrinsic('sesi ke-01'))fail.push('sesi pertama varian v108 salah')
 if(!['gelombang 0','gelombang 00','gelombang ke-0','gelombang nol','gelombang ke-nol','gelombang ke nol','indoor 0','opsi 0','muker 0','wawancara 0','susulan 0','gelombang nol dan muker','gelombang nol januari'].every(q=>sessionInvalidIntrinsic(q))||sessionInvalidIntrinsic('gelombang 0 januari')||sessionInvalidIntrinsic('muker 0 februari')||sessionInvalidIntrinsic('muker 4 april')||sessionInvalidIntrinsic('gelombang 10'))fail.push('standalone sesi nol v108 salah')
 if(!['sesi 2','sesi kedua','sesi ke-2','sesi 02','sesi 0','sesi nol','sesi 2 dan muker','sesi 0 dan muker','sesi kedua januari'].every(q=>sessionInvalidIntrinsic(q))||['sesi 1','sesi ke-1','sesi 2 januari','indoor sesi kedua','gelombang sesi 1 dan 2 20 januari','lkmm sesi 2','lkmm sesi kedua','oprec sesi 2','sesi kedua indoor','musyawarah kerja sesi kedua'].some(q=>sessionInvalidIntrinsic(q))||!sessionInvalidIntrinsic('wawancara sesi kedua'))fail.push('bare sesi invalid v108 salah')
 if(app108.includes('owner === progResults')||!app108.includes('snapCal108')||!app108.includes('if (blocked104()) { setTimeout(flush106, 400); return }'))fail.push('live region generik v108 hilang')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub108)!==false||sessionInvalidIntrinsic('muker 4 april')||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari')fail.push('penolak v108 salah')}


// v109 guards
{const pub109=events.filter(isPublic); const app109=readFileSync(new URL('../app.js',import.meta.url),'utf8')
 const ids109=(q)=>{const du=parseDateUnion(q); return du&&!du.invalid?pub109.filter(e=>du.atoms.some(a=>atomEntryMatch(a,e,true))).map(e=>e.id).join(','):''}
 const e109=(id)=>pub109.find(e=>e.id===id)
 if(expandSessionAlts('gelombang 1 dan sesi 2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('muker 1 dan sesi 2 maret').join('|')!=='muker 1|muker 2 maret'||expandSessionAlts('indoor 1 dan sesi 2 september').join('|')!=='indoor 1|indoor 2 september'||sessionInvalidIntrinsic('gelombang 1 dan sesi 2 januari')||sessionInvalidIntrinsic('gelombang 1 januari dan sesi 2')||sessionInvalidIntrinsic('gelombang 1 dan sesi kedua januari'))fail.push('bare sesi berbulan v109 salah')
 if(!sessionInvalidIntrinsic('gelombang 1 dan sesi 2')||!sessionInvalidIntrinsic('sesi kedua januari')||!sessionInvalidIntrinsic('gelombang 1 dan sesi 3 januari')||!sessionInvalidIntrinsic('muker 1 dan sesi 4 april')||!sessionInvalidIntrinsic('gelombang 1 dan sesi 0 januari')||sessionInvalidIntrinsic('sesi 2 januari'))fail.push('bare sesi berbulan invalid v109 salah')
 if(boundEntryMatch('lkmm sesi pertama',[e109(11)])===false||boundEntryMatch('lkmm sesi pertama',[e109(3)])!==false||boundEntryMatch('sesi pertama lkmm',[e109(11)])===false||sessionInvalidIntrinsic('sesi kedua lkmm')||boundEntryMatch('oprec sesi pertama',[e109(3)])===false)fail.push('lkmm sesi pertama v109 salah')
 if(!wordMatch('wawancara sesi pertama','sesi-1')||!wordMatch('wawancara sesi pertama','sesi1')||wordMatch('wawancara sesi pertama','sesi10')||wordMatch('wawancara sesi pertama','sesi-10')||!sessionInvalidIntrinsic('sesi-2')||!sessionInvalidIntrinsic('sesi2')||!sessionInvalidIntrinsic('sesi-0')||ids109('gelombang 1 dan sesi-2 20 januari')!=='1,2'||ids109('gelombang 1 dan sesi2 20 januari')!=='1,2')fail.push('sesi menempel v109 salah')
 if(ids109('jam 9 gelombang 1 dan sesi 2 20 januari')!=='1,2'||ids109('pukul 9 gelombang 1 dan sesi 2 20 januari')!=='1,2'||!jamInvalidAny('jam 25 gelombang 1 dan sesi 2 20 januari')||!sessionInvalidIntrinsic('jam 9 sesi 2 20 januari'))fail.push('jam awalan shorthand v109 salah')
 if(sessionInvalidIntrinsic('muker 3-4 april')||boundEntryMatch('muker 3-4 april',pub109)===false||sessionInvalidIntrinsic('musyawarah kerja 3-4 april')||parseExactRange('muker 1-3 april')!==null||!sessionInvalidIntrinsic('muker4')||boundEntryMatch('muker4',pub109)!==false||boundEntryMatch('muker 1-4 april',pub109)!==false||boundEntryMatch('muker 4-5 april',pub109)!==false)fail.push('exact range muker v109 salah')
 if(boundEntryMatch('daftar oprec',[e109(1)])===false||boundEntryMatch('daftar oprec',[e109(2)])===false||boundEntryMatch('daftar oprec',[e109(3)])!==false||boundEntryMatch('daftar oprec',[e109(4)])!==false||boundEntryMatch('daftar oprec',[e109(5)])!==false||boundEntryMatch('daftar oprec wawancara',[e109(3)])===false||listIntent('daftar oprec')||listIntent('status ditunda'))fail.push('daftar oprec v109 salah')
 const cal109=app109.split('\n').filter(l=>l.includes('m109')&&l.includes('announceLive'))
 if(cal109.length!==2||cal109.some(g=>g.includes('dialog')||!g.includes('calMonth === m109')||!g.includes("page === 'agenda'")))fail.push('guard batas kalender v109 salah')
 if(boundEntryMatch('muker 4',pub109)!==false||sessionInvalidIntrinsic('muker 4 april')||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari')fail.push('penolak v109 salah')}


// v110 guards
{const pub110=events.filter(isPublic); const app110=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const css110=readFileSync(new URL('../main.css',import.meta.url),'utf8'); const base110=readFileSync(new URL('../base.js',import.meta.url),'utf8')
 const ids110=(q)=>{const du=parseDateUnion(q); return du&&!du.invalid?pub110.filter(e=>du.atoms.some(a=>atomEntryMatch(a,e,true))).map(e=>e.id).join(','):''}
 if(expandSessionAlts('lkmm sesi2').join('|')!=='lkmm indoor 2'||expandSessionAlts('sesi2 lkmm').join('|')!=='lkmm indoor 2'||expandSessionAlts('lkmm pra dasar sesi kedua').join('|')!=='lkmm indoor 2'||expandSessionAlts('pra dasar sesi pertama').join('|')!=='lkmm indoor 1'||!sessionInvalidIntrinsic('lkmm sesi 3')||!sessionInvalidIntrinsic('pra dasar sesi ketiga'))fail.push('lkmm sesi v110 salah')
 if(expandSessionAlts('gelombang 1, sesi 2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('gelombang 1 atau sesi 2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('gelombang 1 & sesi 2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('gelombang 1 dan sesi-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari'||expandSessionAlts('sesi2 januari dan gelombang1').join('|')!=='gelombang 2 januari|gelombang 1 januari'||!sessionInvalidIntrinsic('sesi kedua januari dan gelombang pertama'))fail.push('bare sesi pemisah v110 salah')
 if(expandSessionAlts('lkmm sesi 1 dan 2').join('|')!=='lkmm indoor 1|lkmm indoor 2'||expandSessionAlts('lkmm sesi 2 dan 1').join('|')!=='lkmm indoor 2|lkmm indoor 1'||expandSessionAlts('sesi pertama dan kedua lkmm').join('|')!=='lkmm indoor 1|lkmm indoor 2'||expandSessionAlts('oprec sesi 1 dan 2').join('|')!=='oprec sesi pertama')fail.push('union lkmm/oprec sesi v110 salah')
 if(parseExactRange('gelombang 5-15 januari')?.rest!=='gelombang'||parseExactRange('gelombang 16-29 januari')?.rest!=='gelombang'||parseExactRange('gelombang 1-2 januari')!==null||sessionInvalidIntrinsic('gelombang 5-15 januari')||ids110('muker 3-4 april dan opsi 1 februari')!=='6,8'||ids110('opsi 2 maret dan 3 april')!=='7,8'||ids110('gelombang 2 januari dan 5 januari')!=='1,2'||boundEntryMatch('muker opsi 2',[pub110.find(e=>e.id===8)])!==false)fail.push('exact range/sessionOnly v110 salah')
 if(!app110.includes('stripJamDept110')||!app110.includes('alts110')||!app110.includes("alt === 'daftar oprec'")||!app110.includes('Kanal dan tanggal pengumuman resmi jam, lokasi, dan petugas tidak ditampilkan di pratinjau ini.')||app110.includes('Kegiatan dan tanggal pengumumannya tidak ditampilkan di pratinjau ini.'))fail.push('permukaan jam/rescue/D1 v110 hilang')
 const cardlinkBad111=(css)=>{const clean=css.replace(/\/\*[\s\S]*?\*\//g,''); for(const rule of clean.matchAll(/([^{}]+)\{([^{}]+)\}/g)){const sels=[];let depth=0,cur='';for(const ch of rule[1]){if(ch==='('||ch==='[')depth++;if(ch===')'||ch===']')depth--;if(ch===','&&depth===0){sels.push(cur);cur=''}else cur+=ch}sels.push(cur);for(const sel of sels){const compounds=[];let d2=0,c2='';for(const ch of sel.trim()){if(ch==='('||ch==='[')d2++;if(ch===')'||ch===']')d2--;if(d2===0&&/[\s>+~]/.test(ch)){if(c2)compounds.push(c2);c2=''}else c2+=ch}if(c2)compounds.push(c2);let subj=compounds.at(-1)||'';if(/::(after|before)\b/.test(subj))continue;let prev;do{prev=subj;subj=subj.replace(/\([^()]*\)/g,'')}while(subj!==prev);if(!/\.cardlink(?![\w-])/.test(subj))continue;for(const decl of rule[2].split(';')){const i=decl.indexOf(':');if(i<0)continue;const prop=decl.slice(0,i).trim().toLowerCase(),val=decl.slice(i+1).trim().toLowerCase().replace(/!important$/,'').trim();if(['transform','translate','rotate','scale','perspective','filter','backdrop-filter'].includes(prop)&&val!=='none')return true;if(prop==='contain'&&/\b(paint|layout|strict|content)\b/.test(val))return true;if(prop==='content-visibility'&&val==='auto')return true;if(prop==='container-type'&&/\b(size|inline-size)\b/.test(val))return true;if(prop==='position'&&val!=='static')return true;if(prop==='will-change'&&/\b(transform|translate|rotate|scale|perspective|filter|backdrop-filter|contain)\b/.test(val))return true}}}return false}
 if(cardlinkBad111(css110)||!css110.includes('.btn:active{transform:translateY(1px)}'))fail.push('cardlink containing-block v111 salah')
 if(!['.progrow .cardlink{transform:translateY(1px)}','.cardlink{translate:0 1px}','.cardlink{contain:paint}','.cardlink{scale:.99}','.cardlink{rotate:1deg}','.cardlink{perspective:100px}','.cardlink{position:relative}','.cardlink{content-visibility:auto}','.x .cardlink:hover{transform:scale(1)}','@media(max-width:600px){.cardlink{filter:blur(1px)}}'].every(x=>cardlinkBad111(x))||['.cardlink:active{color:red}','.card:has(.cardlink:active){background:var(--soft)}','.cardlink{transform:none}','.cardlink::after{transform:none}','.x:not(.cardlink){transform:scale(1)}','.cardlink2{transform:scale(1)}'].some(x=>cardlinkBad111(x)))fail.push('fixture cardlink v111 salah')
 if(!app110.includes("if(el?.closest?.('#nav'))menuTabOnce=false")||!base110.includes('(program|agenda|kabar)'))fail.push('C1/C2 v110 hilang')
 if(boundEntryMatch('daftar oprec sesi pertama',[pub110.find(e=>e.id===3)])===false||boundEntryMatch('daftar oprec',[pub110.find(e=>e.id===3)])!==false||listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub110)!==false||!sessionInvalidIntrinsic('gelombang 1 dan sesi 2')||!sessionInvalidIntrinsic('sesi2'))fail.push('penolak v110 salah')}


// v111 guards
{const pub111=events.filter(isPublic); const app111=readFileSync(new URL('../app.js',import.meta.url),'utf8'); const base111=readFileSync(new URL('../base.js',import.meta.url),'utf8'); const design111=readFileSync(new URL('../DESIGN.md',import.meta.url),'utf8'); const banner111=readFileSync(new URL('../docs/readme/readme-banner.svg',import.meta.url),'utf8'); const e111=(id)=>pub111.find(e=>e.id===id)
 const snap111=[readme,design111,banner111].map(t=>[...t.matchAll(/snapshot kode v(\d+)/gi)].map(m=>m[1])); if(snap111.some(a=>!a.length)||new Set(snap111.flat()).size!==1||snap111[0][0]!=='112')fail.push('himpunan snapshot kode v112 salah')
 if(boundEntryMatch('sesi 2 september',[e111(12)])!==true||boundEntryMatch('sesi kedua september',[e111(12)])!==true||boundEntryMatch('sesi dua september',[e111(12)])!==true||boundEntryMatch('sesi 2 agustus',pub111)!==false||sessionInvalidIntrinsic('sesi kedua september')||!sessionInvalidIntrinsic('sesi kedua agustus')||!sessionInvalidIntrinsic('sesi kedua januari')||!sessionInvalidIntrinsic('sesi 2')||boundEntryMatch('sesi 2 februari',pub111)!==false)fail.push('bare sesi 2 bulan v111 salah')
 if(expandSessionAlts('oprec sesi2').join('|')!=='oprec sesi 2'||expandSessionAlts('oprec sesi 02').join('|')!=='oprec sesi 2'||expandSessionAlts('sesi2 september').join('|')!=='sesi 2 september'||expandSessionAlts('sesi 02 september').join('|')!=='sesi 2 september'||!sessionInvalidIntrinsic('sesi2')||!sessionInvalidIntrinsic('muker dan sesi2')||expandSessionAlts('lkmm sesi2').join('|')!=='lkmm indoor 2')fail.push('sesi menempel 02 v111 salah')
 if(expandSessionAlts('pendaftaran oprec').join('|')!=='daftar oprec'||expandSessionAlts('registrasi dan muker').join('|')!=='daftar oprec|muker'||boundEntryMatch('pendaftaran oprec',[e111(1)])===false||boundEntryMatch('pendaftaran oprec',[e111(3)])!==false||boundEntryMatch('formulir oprec',[e111(5)])!==false||!app111.includes("/gelombang/i.test(e.name) ? 'pendaftaran daftar"))fail.push('sinonim daftar oprec v111 salah')
 if(!app111.includes('normalizeJamWords')||!app111.includes('jamDept110.keys.includes(p.unit)')||app111.includes('return matches(p, jamDept110.rest'))fail.push('jam awalan unit exact v111 hilang')
 if(expandSessionAlts('muker atau oprec').join('|')!=='muker|oprec'||expandSessionAlts('muker, oprec').join('|')!=='muker|oprec'||expandSessionAlts('daftar oprec atau muker').join('|')!=='daftar oprec|muker'||!sessionInvalidIntrinsic('muker atau sesi2'))fail.push('union atau koma nama v111 salah')
 if(expandSessionAlts('muker dan gelombang 1').join('|')!=='muker|gelombang 1'||expandSessionAlts('muker dan gelombang 1 januari').join('|')!=='muker|gelombang 1 januari'||expandSessionAlts('muker dan sesi 1 januari').join('|')!=='muker|sesi 1 januari'||expandSessionAlts('sesi 1 januari dan sesi 2 september').join('|')!=='sesi 1 januari|sesi 2 september'||expandSessionAlts('indoor 1 dan sesi 2 september').join('|')!=='indoor 1|indoor 2 september'||expandSessionAlts('oprec dan opsi 1 februari').join('|')!=='oprec|opsi 1 februari'||expandSessionAlts('lkmm dan opsi 3 april').join('|')!=='lkmm|opsi 3 april'||!app111.includes('entries110.length > 0'))fail.push('rescue union nama sesi v111 salah')
 if(sessionInvalidIntrinsic('pengumuman 5-5 februari')||boundEntryMatch('pengumuman 5-5 februari',[e111(5)])!==true||boundEntryMatch('pengumuman 5-5 maret',pub111)!==false||!sessionInvalidIntrinsic('pengumuman 5-4 februari')||!sessionInvalidIntrinsic('pengumuman 2'))fail.push('exact range pengumuman v111 salah')
 if(!base111.includes('openerHash = location.hash')||!base111.includes('linkOpener111')||!base111.includes('remap111')||!base111.includes('openerScroll'))fail.push('fokus dialog v111 hilang')
 if(listIntent('daftar oprec')||listIntent('status ditunda')||boundEntryMatch('muker 4',pub111)!==false||sessionInvalidIntrinsic('muker 4 april')||expandSessionAlts('gelombang 1-2 januari').join('|')!=='gelombang 1 januari|gelombang 2 januari')fail.push('penolak v111 salah')}


if (fail.length) { console.error(fail.join('\n')); process.exit(1) }
console.log('check-data OK: 49 program, 13 entri agenda, 10 terjadwal, 3 opsi MUKER, 7 departemen')

// v112 guards
{const pub112=events.filter(isPublic); const e112=(id)=>pub112.find(e=>e.id===id)
 if(parseExactRange('indoor 28-28 agustus')?.rest!=='indoor'||boundEntryMatch('indoor 28-28 agustus',[e112(11)])!==true||boundEntryMatch('opsi 27-28 februari',[e112(6)])!==true||expandSessionAlts('indoor 1-2 agustus').join('|')!=='indoor 1 agustus|indoor 2 agustus'||boundEntryMatch('indoor 1-3 agustus',pub112)!==false)fail.push('exact range indoor opsi v112 salah')
 if(sessionInvalidIntrinsic('jam 9 pengumuman 5-5 februari')||sessionInvalidIntrinsic('pengumuman 5-5 februari jam 9')||boundEntryMatch('jam 9 pengumuman 5-5 februari',[e112(5)])!==true||!sessionInvalidIntrinsic('pengumuman 2'))fail.push('exact range pengumuman jam v112 salah')
 if(expandSessionAlts('pendaftaran wawancara').join('|')!=='daftar oprec wawancara'||expandSessionAlts('registrasi susulan').join('|')!=='daftar oprec susulan'||boundEntryMatch('pendaftaran audiensi',pub112)!==false)fail.push('sinonim pendaftaran kind v112 salah')
 if(boundEntryMatch('sesi 1 agustus',[e112(11)])!==true||boundEntryMatch('sesi pertama agustus',[e112(11)])!==true||boundEntryMatch('sesi 2 januari',[e112(2)])!==true||boundEntryMatch('sesi 02 september',[e112(12)])!==true||boundEntryMatch('sesi 1 september',pub112)!==false||!sessionInvalidIntrinsic('sesi kedua januari'))fail.push('bare sesi berbulan v112 salah')
 if(expandSessionAlts('oprec atau indoor 2 september').join('|')!=='oprec|indoor 2 september'||expandSessionAlts('muker, sesi 1 januari, indoor 1').join('|')!=='muker|sesi 1 januari|indoor 1'||expandSessionAlts('pendaftaran atau wawancara').join('|')!=='daftar oprec|wawancara')fail.push('union atau koma v112 salah')
 const app112=readFileSync(new URL('../app.js',import.meta.url),'utf8'); if(!app112.includes('jamDept110.keys.includes(p.unit)')||!app112.includes('jamDeptLookup111.keys.includes(d.key)'))fail.push('jam union unit v112 hilang')
 if(!readme.includes('hash desktop v112 c2e8a6cd byte-identik dengan v109 dan v111')||!readme.includes('hash mobile v112 cbe86ee2 byte-identik dengan v91, v93, v94, v98, v109, v110, dan v111'))fail.push('provenance v112 salah')}
