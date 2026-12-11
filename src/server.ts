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

export default createServerEntry({
  async fetch(request, opts) {
    const res = await handler(request, opts)
    const out = new Response(res.body, res)
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v)
    return out
  },
})
