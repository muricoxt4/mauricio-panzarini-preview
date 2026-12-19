window.MP_REVELA = true
if (document.documentElement.classList.contains('mp-motion')) {
const io = new IntersectionObserver(entradas => {
for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target) }
}, { rootMargin: '0px 0px -12% 0px', threshold: 0 })
document.querySelectorAll('[data-revela]').forEach(g => io.observe(g))
}
const header = document.querySelector('header')
if (header) {
const sentinela = document.createElement('div')
sentinela.setAttribute('aria-hidden', 'true')
sentinela.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none'
document.body.prepend(sentinela)
if ('IntersectionObserver' in window) {
new IntersectionObserver(([e]) => header.toggleAttribute('data-rolou', !e.isIntersecting)).observe(sentinela)
} else {
addEventListener('scroll', () => header.toggleAttribute('data-rolou', scrollY > 8), { passive: true })
}
}
const config = window.MP_CONFIG || {}
const find = id => document.getElementById(id)
const track = (event, params) => { try { if (typeof window.track === 'function') window.track(event, params || {}) } catch (e) {} }
const confirmed = config.WHATSAPP_CONFIRMED === true && /^\d{12,13}$/.test(config.WHATSAPP_NUMBER || '')
const dmUrl = config.INSTAGRAM_DM_URL || 'https://ig.me/m/mauricio.panzarini'
const profileUrl = config.INSTAGRAM_URL || 'https://www.instagram.com/mauricio.panzarini/'
const whatsapp = message => 'https://wa.me/' + config.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|; wv\)/i.test(navigator.userAgent)
const touch = inApp || matchMedia('(pointer: coarse)').matches
function openExternal(url) {
if (touch) { location.href = url; return }
const w = window.open(url, '_blank')
if (w) { try { w.opener = null } catch (e) {} } else location.href = url
}
const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--cor-fundo').trim()
if (themeColor) document.querySelector('meta[name=theme-color]')?.setAttribute('content', themeColor)
const company = find('company')
if (company) company.textContent = config.COMPANY_NAME || ''
const emailLink = find('email')
if (config.EMAIL && emailLink) {
emailLink.textContent = config.EMAIL
emailLink.href = 'mailto:' + config.EMAIL
emailLink.hidden = false
}
for (const link of document.querySelectorAll('[data-wa],[data-ig]')) {
const place = link.dataset.wa
if (place && confirmed) {
if (place === 'privacidade') link.textContent = 'Solicitar exclusão via WhatsApp'
link.href = whatsapp(place === 'privacidade' ? 'Olá, Mauricio! Quero solicitar a exclusão dos meus dados enviados pelo site.' : 'Olá, Mauricio! Vim pelo seu site e quero conversar sobre liderança.')
link.hidden = false
} else if (place === 'footer') {
link.remove()
continue
} else if (link.dataset.ig === 'dm' || place) {
link.href = dmUrl
} else {
link.href = profileUrl
}
link.target = '_blank'
link.rel = 'noopener'
link.setAttribute('aria-label', link.textContent.trim() + ' (abre em nova aba)')
const where = place || (link.id === 'profile' ? 'contato' : 'footer')
link.addEventListener('click', () => track(place && confirmed ? 'whatsapp_click' : 'instagram_click', { location: where }))
}
for (const link of document.querySelectorAll('[data-cta]')) {
link.addEventListener('click', () => track('cta_click', { location: link.dataset.cta }))
}
const menu = find('menu')
if (menu) {
const closeMenu = () => menu.setAttribute('aria-expanded', 'false')
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('keydown', e => {
if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
closeMenu()
menu.focus()
}
})
document.addEventListener('click', e => { if (e.target !== menu) closeMenu() })
document.addEventListener('focusin', e => { if (!e.target.closest('header')) closeMenu() })
}
const form = find('form-contato')
if (form) {
const { nome, interesse, empresa, desafio } = form.elements
const submit = form.querySelector('[type=submit]')
submit.disabled = false
const fallback = find('fallback')
const messageField = find('message')
const copyButton = find('copy')
const copyLabel = copyButton && copyButton.querySelector('span')
const say = (id, text) => { const el = find(id); if (el) el.textContent = text }
let manual = false
if (confirmed) {
submit.querySelector('span').textContent = 'Continuar no WhatsApp'
submit.setAttribute('aria-label', 'Continuar no WhatsApp (abre em nova aba)')
say('channel', 'WhatsApp')
say('instructions', 'Preencha e a mensagem abre pronta no WhatsApp. Nada é enviado antes da sua confirmação no aplicativo.')
}
for (const link of document.querySelectorAll('[data-interest]')) {
link.addEventListener('click', () => {
clearMessage()
interesse.value = link.dataset.interest
validate(interesse)
track('offer_select', { interest: link.dataset.interest })
const target = nome.value.trim() ? desafio : nome
requestAnimationFrame(() => target.focus({ preventScroll: true }))
})
}
form.addEventListener('focusin', () => track('lead_form_start'), { once: true })
function validate(field) {
const value = field.value.trim()
let error = value ? '' : 'Preencha este campo.'
if (field === desafio && (value.length < 10 || value.length > 600)) error = 'Descreva o desafio em 10 a 600 caracteres.'
field.setAttribute('aria-invalid', Boolean(error))
say('err-' + field.id, error)
return !error
}
function clearMessage() {
if (fallback) fallback.hidden = true
if (messageField) messageField.value = ''
say('status', '')
say('feedback', '')
manual = false
if (copyLabel) copyLabel.textContent = 'Copiar e abrir o Instagram'
}
async function copyText(field) {
try {
if (navigator.clipboard && window.isSecureContext) {
await navigator.clipboard.writeText(field.value)
return true
}
} catch (e) {}
field.removeAttribute('readonly')
field.focus({ preventScroll: true })
field.setSelectionRange(0, field.value.length)
let ok = false
try { ok = document.execCommand('copy') } catch (e) {}
field.setAttribute('readonly', '')
return ok
}
if (copyButton) copyButton.onclick = async () => {
if (manual) {
track('instagram_click', { location: 'form' })
return openExternal(dmUrl)
}
const ok = await copyText(messageField)
if (ok) {
say('feedback', 'Mensagem copiada. Abrindo o Instagram…')
track('message_copied', { channel: 'instagram' })
track('instagram_click', { location: 'form' })
openExternal(dmUrl)
} else {
manual = true
messageField.focus({ preventScroll: true })
messageField.setSelectionRange(0, messageField.value.length)
say('feedback', 'Não deu para copiar sozinho. Copie o texto selecionado acima e toque de novo para abrir o Instagram.')
if (copyLabel) copyLabel.textContent = 'Abrir o Instagram'
}
}
form.oninput = ({ target }) => {
if (target === messageField) return
clearMessage()
const count = find('count')
if (count) {
count.textContent = desafio.value.length + '/600'
count.hidden = desafio.value.length < 400
}
if (target.getAttribute('aria-invalid') === 'true') validate(target)
}
form.noValidate = true
form.onsubmit = event => {
event.preventDefault()
const invalid = [nome, interesse, desafio].filter(field => !validate(field))
if (invalid.length) return invalid[0].focus()
const companyName = empresa.value.trim()
const text = desafio.value.trim()
const message = `Olá, Mauricio! Meu nome é ${nome.value.trim()}${companyName ? ', da ' + companyName : ''}. Tenho interesse em: ${interesse.selectedOptions[0].text}. Meu desafio: ${text}${/[.!?]$/.test(text) ? '' : '.'}`
if (confirmed) {
track('message_prepared', { interest: interesse.value, channel: 'whatsapp' })
track('whatsapp_click', { location: 'form' })
return openExternal(whatsapp(message))
}
messageField.value = message
fallback.hidden = false
say('status', 'Mensagem pronta. Toque em Copiar e abrir o Instagram e cole na conversa.')
track('message_prepared', { interest: interesse.value, channel: 'instagram' })
fallback.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
copyButton.focus({ preventScroll: true })
}
}