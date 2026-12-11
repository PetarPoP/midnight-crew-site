/// <reference types="vite/client" />

// Build variables (Cloudflare: Settings → Build → Variables), all optional. See .env.example.
interface ImportMetaEnv {
  /** Public address of the site, e.g. https://midnightcrew.ba */
  readonly PUBLIC_SITE_URL?: string
  /** Address of the Payload CMS Worker (for /admin). */
  readonly PUBLIC_CMS_URL?: string
  /** Google Search Console "HTML tag" verification code (the content="…" value only). */
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION?: string
  /** Bing Webmaster Tools "Meta tag" verification code (the content="…" value only). */
  readonly PUBLIC_BING_SITE_VERIFICATION?: string
}

/** Day of the build, "2026-12-11" (sitemap lastmod). */
declare const __BUILD_DATE__: string
