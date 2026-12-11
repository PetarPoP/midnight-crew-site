// Server entry: TanStack Start's handler, plus security headers on every page
// the Worker renders. Static files get the same headers from public/_headers.
import { createServerEntry, createStartHandler, defaultStreamHandler } from '@tanstack/react-start/server'

const handler = createStartHandler(defaultStreamHandler)

const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  // Scripts only from the site itself (plus Cloudflare Web Analytics, if it is turned on); the app's
  // own inline startup scripts are allowed. Map tiles, images and styles stay unrestricted.
  'Content-Security-Policy':
    "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; worker-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

// workers.dev has no "Always Use HTTPS" switch, so plain-HTTP page visits are sent to HTTPS here.
// Static files are served before the Worker runs and are not covered (browsers force HTTPS on .dev anyway).
function httpsRedirect(request: Request) {
  const url = new URL(request.url)
  if (url.protocol !== 'http:' || LOCAL_HOSTS.has(url.hostname)) return undefined
  url.protocol = 'https:'
  return Response.redirect(url.href, request.method === 'GET' || request.method === 'HEAD' ? 301 : 308)
}

export default createServerEntry({
  async fetch(request, opts) {
    const redirect = httpsRedirect(request)
    if (redirect) return redirect
    const res = await handler(request, opts)
    const out = new Response(res.body, res)
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v)
    if (out.status === 404) out.headers.set('X-Robots-Tag', 'noindex')
    // Pages change with every CMS build: browsers may keep them, but must check for a new version first.
    if (out.headers.get('content-type')?.startsWith('text/html') && !out.headers.has('Cache-Control')) {
      out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
    }
    return out
  },
})
