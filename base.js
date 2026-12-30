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
export const note = (s) => '<div class="note">' + icon('info', 19) + '<span>' + s + '</span></div>'
export const title = (k, t, d = '') =>
  '<div class="heading"><div class="eyebrow">' +
  esc(k) +
  '</div><h1>' +
  esc(t) +
  '</h1>' +
  (d ? '<p>' + esc(d) + '</p>' : '') +
  '</div>'
export const dialog = $('dialog')
let opener, openerKey, suppressRestore, clock
const keyOf = (el) =>
  el?.dataset?.act
    ? '[data-act="' + el.dataset.act + '"]'
    : el?.id
      ? '#' + el.id
      : el?.getAttribute?.('href')
        ? 'a[href="' + el.getAttribute('href') + '"]'
        : ''
export function closeForNavigation() {
  if (!dialog.open) return
  suppressRestore = true
  dialog.close()
}
export function toast(s) {
  const el = dialog.open ? $('#feedback') : $('#toast')
  el.textContent = s
  clearTimeout(clock)
  clock = setTimeout(() => (el.textContent = ''), 3700)
}
export function modal(t, content) {
  if (!dialog.open) {
    opener = document.activeElement
    openerKey = keyOf(opener)
  }
  dialog.innerHTML =
    '<div class="bar modalbar"><h2 id="modalTitle" tabindex="-1">' +
    esc(t) +
    '</h2>' +
    ib('close', 'Tutup', 'x') +
    '</div><div class="modalbody">' +
    content +
    '</div><div id="feedback" role="status"></div>'
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  ;($('#dialog [autofocus]') || $('#modalTitle')).focus({ preventScroll: true })
}
dialog.addEventListener('close', () => {
  if (dialog.open) return
  dialog.innerHTML = ''
  if (suppressRestore) {
    suppressRestore = false
    return
  }
  const target =
    (opener?.isConnected && opener !== document.body && opener.offsetParent !== null ? opener : null) ||
    (openerKey ? document.querySelector(openerKey) : null) ||
    $('#main')
  target?.focus?.({ preventScroll: true })
})
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    let b = dialog.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close()
  }
})
export function download(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export const fold = (heading, body, open = false) =>
  '<details ' +
  (open ? 'open' : '') +
  '><summary>' +
  esc(heading) +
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
  '<label class="search">' +
  icon('search') +
  '<input type="search" id="' +
  esc(id) +
  '" aria-label="' +
  esc(label || hint) +
  '" placeholder="' +
  esc(hint) +
  '"></label>'
