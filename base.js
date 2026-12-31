import { icons } from './icons.js'
export const $ = (s) => document.querySelector(s)
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const icon = (n, size = 20) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">' +
  (icons[n] || icons.compass) +
  '</svg>'
export const star =
  '<svg width="26" height="26" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M20 0Q21 18 40 20Q22 21 20 40Q18 21 0 20Q19 18 20 0Z"/></svg>'
export const btn = (a, t, i = '', cl = 'btn') =>
  '<button type="button" class="' +
  cl +
  '" data-act="' +
  esc(a) +
  '">' +
  (i ? icon(i, 18) : '') +
  esc(t) +
  '</button>'
export const ib = (a, t, i) =>
  '<button type="button" class="ib" aria-label="' +
  esc(t) +
  '" title="' +
  esc(t) +
  '" data-act="' +
  esc(a) +
  '">' +
  icon(i) +
  '</button>'
export const link = (url, t, i = '', cl = 'txt') =>
  '<a class="' + cl + '" href="#' + esc(url) + '">' + (i ? icon(i, 18) : '') + esc(t) + '</a>'
export const opt = (items, val) =>
  items
    .map((x) => {
      let [k, n] = Array.isArray(x) ? x : [x, x]
      return (
        '<option value="' +
        esc(k) +
        '" ' +
        (String(k) === String(val) ? 'selected' : '') +
        '>' +
        esc(n) +
        '</option>'
      )
    })
    .join('')
export const empty = (t, p = '') =>
  '<div class="empty">' +
  icon('info', 26) +
  '<strong>' +
  esc(t) +
  '</strong><span>' +
  esc(p) +
  '</span></div>'
export const note = (s) => '<div class="note">' + icon('info', 19) + '<span>' + esc(s) + '</span></div>'
export const title = (k, t, d = '') =>
  '<div class="heading"><div class="eyebrow">' +
  esc(k) +
  '</div><h1>' +
  esc(t) +
  '</h1>' +
  (d ? '<p>' + esc(d) + '</p>' : '') +
  '</div>'
export const dialog = $('dialog')
let opener, openerKey, openerHash, suppressRestore, pendingOpener, pendingOpenerKey, pendingOpenerHash, pendingOpenerAt, openerScroll
export const noteClickOpener = (el) => { pendingOpener = el; queueMicrotask(() => { if (pendingOpener === el) pendingOpener = null }) }
export const noteLinkOpener = (key, hash) => { pendingOpenerKey = key; pendingOpenerHash = hash; pendingOpenerAt = Date.now() }
export const clearLinkOpener = () => { pendingOpenerKey = ''; pendingOpenerHash = ''; pendingOpenerAt = 0 }
export const setModalOpenerKey = (key) => { openerKey = key }
const toastClocks = new WeakMap()
const toastSeq = new WeakMap()
const keyOf = (el) =>
  el?.tagName === 'SUMMARY' && el?.dataset?.sumidx !== undefined
    ? '#main summary[data-sumidx="' + el.dataset.sumidx + '"]'
    : el?.dataset?.act
    ? '[data-act="' + el.dataset.act + '"]'
    : el?.id
      ? '#' + el.id
      : el?.getAttribute?.('href')
        ? 'a[href="' + el.getAttribute('href') + '"]'
        : ''
export const modalOpenerKey = () => openerKey
export function closeForNavigation() {
  if (!dialog.open) return
  suppressRestore = true
  dialog.close()
}
export function toast(s) {
  const el = dialog.open ? $('#feedback') : $('#toast')
  if (!el) return
  const seq = (toastSeq.get(el) || 0) + 1
  toastSeq.set(el, seq)
  clearTimeout(toastClocks.get(el))
  el.textContent = ''
  el.dataset.pendingToast = s
  requestAnimationFrame(() => {
    if (toastSeq.get(el) !== seq || !el.isConnected) return
    delete el.dataset.pendingToast
    el.textContent = s
    toastClocks.set(el, setTimeout(() => { if (toastSeq.get(el) === seq) el.textContent = '' }, Math.max(3700, Math.min(12000, s.length * 45))))
  })
}
export function modal(t, content) {
  if (!dialog.open) {
    const ae = document.activeElement
    const keepOld = !pendingOpener && !pendingOpenerKey && (openerHash === location.hash || (/^#(program|agenda|kabar)\/\d+$/.test(openerHash) && /^#(program|agenda|kabar)\/\d+$/.test(location.hash))) && openerKey && (!ae || ae === document.body || ae.id === 'main')
    const linkOpener111 = pendingOpenerKey && pendingOpenerHash === location.hash && Date.now() - (pendingOpenerAt || 0) < 5000 ? document.querySelector(pendingOpenerKey) : null
    opener = keepOld ? opener : (linkOpener111 || (pendingOpener?.isConnected ? pendingOpener : (ae && ae !== document.body && ae.isConnected ? ae : ae)))
    openerKey = keepOld ? openerKey : ((linkOpener111 ? pendingOpenerKey : '') || keyOf(opener))
    openerScroll = !keepOld && !!linkOpener111
    openerHash = location.hash
    pendingOpener = null; pendingOpenerKey = ''; pendingOpenerHash = ''; pendingOpenerAt = 0
  }
  else if (openerKey && /^#(program|agenda|kabar)\/\d+$/.test(location.hash)) openerHash = location.hash
  const keepToast = (() => { const nodes = [...document.querySelectorAll('#feedback, #toast')]; const keep = nodes.find((n) => n.textContent || n.dataset.pendingToast) || nodes[0] || null; nodes.forEach((n) => { if (n !== keep) n.remove() }); return keep })()
  dialog.innerHTML =
    '<div class="bar modalbar"><h2 id="modalTitle" tabindex="-1">' +
    esc(t) +
    '</h2>' +
    ib('close', 'Tutup', 'x') +
    '</div><div class="modalbody">' +
    content +
    '</div><div id="feedback" role="status"></div>'
  if (keepToast) { keepToast.id = 'feedback'; dialog.querySelector('#feedback').replaceWith(keepToast) }
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  ;($('#dialog [autofocus]') || $('#modalTitle')).focus({ preventScroll: true })
}
dialog.addEventListener('close', () => {
  if (dialog.open) { suppressRestore = false; return }
  const fb = dialog.querySelector('#feedback')
  if (fb) { document.querySelectorAll('#toast').forEach((n) => { if (n !== fb) n.remove() }); fb.id = 'toast'; document.body.append(fb) }
  dialog.innerHTML = ''
  if (suppressRestore) {
    suppressRestore = false
    return
  }
  const remap111 = (()=>{const m=/^#(program|agenda)\/(\d+)$/.exec(openerHash||''); if(!m)return null; const c=document.querySelector('[data-act="'+(m[1]==='program'?'prog':'event')+':'+m[2]+'"]'); return c&&c.offsetParent!==null?c:null})()
  const target =
    (opener?.isConnected && opener !== document.body && opener.offsetParent !== null ? opener : null) ||
    (()=>{const c=openerKey?document.querySelector(openerKey):null;return c&&c.offsetParent!==null?c:null})() ||
    remap111 ||
    $('#main')
  target?.focus?.(openerScroll && target !== $('#main') ? {} : { preventScroll: true })
  openerScroll = false
})
let downOutside=false
dialog.addEventListener('pointerdown',(e)=>{const b=dialog.getBoundingClientRect();downOutside=e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)})
dialog.addEventListener('pointercancel',()=>{downOutside=false})
dialog.addEventListener('click', (e) => {
  if (e.target === dialog && downOutside) {
    let b = dialog.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close()
  }
})
export function download(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export const fold = (heading, body, open = false) =>
  '<details ' +
  (open ? 'open' : '') +
  '><summary><h2>' +
  esc(heading) +
  '</h2>' +
  icon('chevron-down', 18) +
  '</summary><div class="inside">' +
  body +
  '</div></details>'
export const line = (k, v) =>
  '<div class="line"><span>' +
  esc(k) +
  '</span><strong>' +
  esc(v || 'Belum ditentukan') +
  '</strong></div>'
export const search = (id, hint, label) =>
  '<span class="search-wrap"><label class="search">' +
  icon('search') +
  '<input type="search" maxlength="160" enterkeyhint="search" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="none" id="' +
  esc(id) +
  '" aria-label="' +
  esc(label || hint) +
  '" placeholder="' +
  esc(hint) +
  '" aria-describedby="' + esc(id) + '-hint ' + esc(id) + '-cap"><span class="sr-only" id="' + esc(id) + '-hint">Maksimal 160 karakter</span></label><span class="search-cap" id="' + esc(id) + '-cap" role="status" aria-live="polite" hidden></span></span>'
