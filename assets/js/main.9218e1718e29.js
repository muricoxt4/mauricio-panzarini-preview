const config = window.MP_CONFIG
const find = id => document.getElementById(id)
const whatsapp = message => 'https://wa.me/' + config.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message)
const confirmed = config.WHATSAPP_CONFIRMED === true
const submit = document.querySelector('#form-contato [type=submit]')
if (confirmed) {
submit.textContent = 'Continuar no WhatsApp'
submit.setAttribute('aria-label', 'Continuar no WhatsApp (abre em nova aba)')
find('channel').textContent = 'WhatsApp'
find('instructions').textContent = 'Preencha e a mensagem abre pronta no WhatsApp. Nada é enviado antes da sua confirmação no aplicativo.'
} else {
find('profile').textContent = 'Abrir Instagram de @mauricio.panzarini'
}
find('company').textContent = config.COMPANY_NAME
if (config.EMAIL) {
const emailLink = find('email')
emailLink.textContent = config.EMAIL
emailLink.href = 'mailto:' + config.EMAIL
emailLink.hidden = false
}
for (const link of document.querySelectorAll('[data-wa],[data-ig]')) {
const place = link.dataset.wa
if (place && !confirmed) {
if (place === 'footer') {
link.remove()
continue
}
link.classList.add('instagram')
link.textContent = place === 'privacidade' ? 'Solicitar exclusão via Instagram' : 'Enviar mensagem no Instagram'
}
const message = place === 'privacidade' ? 'Solicitar exclusão via WhatsApp' : 'Olá, Mauricio! Vim pelo seu site e quero conversar sobre liderança.'
link.href = confirmed && place ? whatsapp(message) : config.INSTAGRAM_URL
link.target = '_blank'
link.rel = 'noopener'
link.setAttribute('aria-label', link.textContent + ' (abre em nova aba)')
link.onclick = () => track(confirmed && place ? 'whatsapp_click' : 'instagram_click', { location: place || (link.closest('form') ? 'form' : 'footer') })
}
const menu = find('menu')
const closeMenu = () => menu.setAttribute('aria-expanded','false')
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('keydown', e => {
if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
closeMenu()
menu.focus()
}
})
document.addEventListener('click', e => { if (e.target !== menu) closeMenu() })
document.addEventListener('focusin', e => { if (!e.target.closest('header')) closeMenu() })
const form = find('form-contato')
const { nome, telefone, interesse, empresa, desafio } = form.elements
for (const link of document.querySelectorAll('[data-interest]')) {
link.onclick = () => {
clearMessage()
interesse.value = link.dataset.interest
validate(interesse)
}
}
form.addEventListener('focusin', () => track('lead_form_start'), { once:true })
function validate(field) {
const value = field.value.trim()
let error = value ? '' : 'Preencha este campo.'
if (field === telefone && !/^(?:55)?[1-9]\d{9,10}$/.test(value.replace(/\D/g,''))) error = 'Informe um WhatsApp com DDD.'
if (field === desafio && (value.length < 10 || value.length > 600)) error = 'Descreva o desafio em 10 a 600 caracteres.'
field.setAttribute('aria-invalid', Boolean(error))
find('err-' + field.id).textContent = error
return !error
}
function clearMessage() {
find('fallback').hidden = true
find('message').value = ''
find('status').textContent = ''
find('feedback').textContent = ''
}
find('copy').onclick = async () => {
const field = find('message')
try {
await navigator.clipboard.writeText(field.value)
find('feedback').textContent = 'Mensagem copiada.'
} catch {
field.focus()
field.select()
find('feedback').textContent = 'Mensagem selecionada. Use a opção Copiar do seu dispositivo.'
}
}
form.oninput = ({target}) => {
clearMessage()
find('count').textContent = desafio.value.length + '/600'
if (target.getAttribute('aria-invalid') === 'true') validate(target)
}
form.noValidate = true
form.onsubmit = event => {
event.preventDefault()
const invalid = [nome,telefone,interesse,desafio].filter(field => !validate(field))
if (invalid.length) return invalid[0].focus()
const company = empresa.value.trim()
const message = `Olá, Mauricio! Meu nome é ${nome.value.trim()}${company ? ', da ' + company : ''}. Tenho interesse em: ${interesse.selectedOptions[0].text}. Meu desafio: ${desafio.value.trim()}. Meu WhatsApp: ${telefone.value.trim()}.`
if (!confirmed) {
find('message').value = message
find('fallback').hidden = false
find('status').textContent = 'O atendimento por WhatsApp está sendo configurado. Copie sua mensagem e envie pelo Instagram.'
track('lead_form_submit', { interest: interesse.value, channel: 'instagram_fallback' })
return
}
track('lead_form_submit', { interest: interesse.value })
track('whatsapp_click', { location:'form' })
window.open(whatsapp(message), '_blank', 'noopener')
}
submit.disabled = false
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
const observer = new IntersectionObserver(entries => {
for (const entry of entries) if (entry.isIntersecting) {
entry.target.classList.add('reveal')
observer.unobserve(entry.target)
}
})
document.querySelectorAll('main > section:not(#hero) > div').forEach(el => observer.observe(el))
}