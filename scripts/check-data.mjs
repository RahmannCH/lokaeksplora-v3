import { programs } from '../programs.js'
import { events } from '../events.js'
import { departments } from '../departments.js'
import { validDate, isPublic } from '../rules.js'
import { readFileSync } from 'node:fs'
const fail = []
const ids = new Set(programs.map(p => p.id))
if (programs.length !== 49 || ids.size !== 49) fail.push('program bukan 49 unik')
if (events.length !== 13) fail.push('agenda bukan 13: ' + events.length)
const opsi = events.filter(e => e.option)
if (opsi.length !== 3) fail.push('opsi bukan 3')
if (events.length - opsi.length !== 10) fail.push('terjadwal bukan 10')
for (const name of ['Imagine Week of HIMAKOM', 'HIMAKOM Tech Club'])
  if (programs.filter(p => p.name.includes(name)).length !== 1) fail.push(name + ' bukan tepat 1')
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
if ((appSrc.match(/stripmonth:/g)||[]).length < 1) fail.push('handler stripmonth hilang')
if (fail.length) { console.error(fail.join('\n')); process.exit(1) }
console.log('check-data OK: 49 program, 13 agenda, 10 terjadwal, 3 opsi MUKER, 7 departemen')
