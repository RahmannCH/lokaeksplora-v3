import { programs } from '../programs.js'
import { events } from '../events.js'
import { departments } from '../departments.js'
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
if (fail.length) { console.error(fail.join('\n')); process.exit(1) }
console.log('check-data OK: 49 program, 13 agenda, 10 terjadwal, 3 opsi MUKER, 7 departemen')
