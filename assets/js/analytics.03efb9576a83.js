window.track = function (event, params) {
try {
params = params || {}
window.dataLayer = window.dataLayer || []
var data = { event: event }
for (var key in params) data[key] = params[key]
window.dataLayer.push(data)
var ids = (window.MP_CONFIG && window.MP_CONFIG.ANALYTICS) || {}
if (ids.GA4_ID && typeof window.gtag === 'function') window.gtag('event', event, Object.assign({ send_to: ids.GA4_ID }, params))
if (ids.META_PIXEL_ID && typeof window.fbq === 'function') window.fbq('trackSingleCustom', ids.META_PIXEL_ID, event, params)
if (location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') console.debug(event, params)
} catch (e) {}
}
window.addEventListener('load', function () { window.track('page_view') })