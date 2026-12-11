// Everything search engines and link previews read: titles, descriptions,
// canonical links, Open Graph cards and schema.org JSON-LD.
import { EVENTS, INSTAGRAM_URL, PLACES, SETTINGS, SITE_URL, splitPlace, type CrewEvent, type Product } from './data'
import { localToIsoOffset, localToUtc } from './time'

export const SITE_NAME = 'Midnight Crew'
export const SITE_DESCRIPTION =
  'Midnight Crew je automobilski klub iz Livna. Organiziramo car meetove i noćne cruiseove i idemo na okupljanja po BiH i Hrvatskoj. Bez članarine, bez drame.'

const abs = (path: string) => (/^https?:/.test(path) ? path : SITE_URL + path)
const ORG_ID = `${SITE_URL}/#organizacija`
const SITE_ID = `${SITE_URL}/#stranica`

/**
 * Link-preview tags (WhatsApp, Instagram, Facebook, Viber, Telegram).
 * `card` is a picture made by scripts/og-images.mjs: "site", "shop", "garaza",
 * "event-<id>" or "product-<id>".
 */
export function ogMeta({ title, description, card, path = '/', type = 'website' }: { title: string; description: string; card: string; path?: string; type?: string }) {
  const image = `${SITE_URL}/og/${card}.jpg`
  return [
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:type', content: type },
    { property: 'og:locale', content: 'hr_HR' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: abs(path) },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: title },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ]
}

/** Cuts a description to at most 160 characters at a word boundary (what search results show). */
function clampText(text: string, max = 160) {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:–-]+$/, '') + '…'
}

type Ld = Record<string, unknown>

/** A JSON-LD <script>; "<" is escaped so text from the CMS can't close the tag. */
const ldScript = (data: Ld | Ld[]) => ({
  type: 'application/ld+json',
  children: JSON.stringify(Array.isArray(data) ? { '@context': 'https://schema.org', '@graph': data } : { '@context': 'https://schema.org', ...data }).replace(
    /</g,
    '\\u003c',
  ),
})

/**
 * Head for one page: title, description, canonical link, link-preview card and
 * structured data. The canonical link drops ?e= / ?p= so overlay links count as
 * the page itself.
 */
export function pageHead({
  title,
  description,
  path,
  card,
  ld = [],
  og = true,
}: {
  title: string
  description: string
  path: string
  card: string
  ld?: Ld[]
  /** False where the caller sets its own preview (the home page's root route, product pages). */
  og?: boolean
}) {
  return {
    meta: [{ title }, { name: 'description', content: clampText(description) }, ...(og ? ogMeta({ title, description: clampText(description), card, path }) : [])],
    links: [{ rel: 'canonical', href: abs(path) }],
    scripts: ld.length ? [ldScript(ld)] : [],
  }
}

// ---- schema.org ---------------------------------------------------------

export function organizationLd(): Ld {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'Midnight Crew Livno',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icons/icon-512.png`, width: 512, height: 512 },
    image: `${SITE_URL}/og/site.jpg`,
    description: SETTINGS.rules.split(/\n\s*\n/)[0] || SITE_DESCRIPTION,
    address: { '@type': 'PostalAddress', addressLocality: 'Livno', addressCountry: 'BA' },
    areaServed: ['Bosna i Hercegovina', 'Hrvatska'],
    sameAs: [INSTAGRAM_URL].filter(Boolean),
  }
}

export function websiteLd(): Ld {
  return { '@type': 'WebSite', '@id': SITE_ID, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: 'hr', publisher: { '@id': ORG_ID } }
}

export function breadcrumbLd(items: { name: string; path: string }[]): Ld {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  }
}

/** Where an event happens: the last stop of "Livno → Buško jezero", with coordinates when it is on the map. */
function eventLocation(place: string): Ld {
  const name = splitPlace(place).at(-1) || place
  const town = name.split(',')[0].trim()
  const known = PLACES.find((p) => p.town.toLowerCase() === town.toLowerCase())
  return {
    '@type': 'Place',
    name,
    address: { '@type': 'PostalAddress', addressLocality: known?.location ?? town },
    ...(known ? { geo: { '@type': 'GeoCoordinates', latitude: known.lat, longitude: known.lon } } : {}),
  }
}

export function eventLd(e: CrewEvent): Ld {
  const start = localToIsoOffset(e.iso)
  const end = new Date(localToUtc(e.iso) + 3 * 3600e3).toISOString().replace(/\.\d{3}Z$/, 'Z')
  const url = `${SITE_URL}/?e=${e.id}`
  return {
    '@type': 'Event',
    '@id': `${url}#dogadaj`,
    name: e.title,
    description: e.description || `${e.tag}: ${e.title}, ${e.place}.`,
    url,
    startDate: start,
    endDate: end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    inLanguage: 'hr',
    image: [`${SITE_URL}/og/event-${e.id}.jpg`],
    location: eventLocation(e.place),
    // "Idemo na" meets are someone else's; we only organise our own.
    ...(e.k === 'nas' ? { organizer: { '@id': ORG_ID } } : {}),
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'BAM', availability: 'https://schema.org/InStock', url },
  }
}

/** Events that haven't started yet, for structured data (past ones are left out). */
export const upcomingForLd = (now = Date.now()) => EVENTS.filter((e) => localToUtc(e.iso) > now)

export function productLd(p: Product): Ld {
  const url = `${SITE_URL}/shop/${p.id}`
  return {
    '@type': 'Product',
    '@id': `${url}#artikl`,
    name: p.name,
    description: [p.blurb, ...p.details].filter(Boolean).join(' '),
    sku: p.id,
    url,
    image: [p.image ? abs(p.image) : `${SITE_URL}/og/product-${p.id}.jpg`],
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: p.category === 'odjeca' ? 'Odjeća' : 'Dodaci',
    offers: {
      '@type': 'Offer',
      url,
      price: p.price,
      priceCurrency: 'BAM',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': ORG_ID },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BA' },
      },
    },
  }
}
