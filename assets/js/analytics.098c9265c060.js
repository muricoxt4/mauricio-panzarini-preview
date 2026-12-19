const localPreview = location.protocol === 'file:' || ['localhost','127.0.0.1'].includes(location.hostname)
function track(event, params = {}) {
window.dataLayer ??= []
window.dataLayer.push({ event, ...params })
const { GA4_ID, META_PIXEL_ID } = window.MP_CONFIG.ANALYTICS
if (GA4_ID && typeof window.gtag === 'function') window.gtag('event', event, { ...params, send_to: GA4_ID })
if (META_PIXEL_ID && typeof window.fbq === 'function') window.fbq('trackSingleCustom', META_PIXEL_ID, event, params)
if (localPreview) console.debug(event, params)
}
window.addEventListener('load', () => track('page_view'))