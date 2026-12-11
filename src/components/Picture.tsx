import type { ImgHTMLAttributes } from 'react'
import optimized from '~/lib/images.json'

type Optimized = { width: number; height: number; widths: number[] }
const IMAGES = optimized as Record<string, Optimized>

/** The AVIF/WebP copies of a photo as a srcset, or undefined if there are none. */
export function imageSrcSet(src: string, format: 'avif' | 'webp') {
  const img = IMAGES[src]
  if (!img) return undefined
  const base = src.replace(/^\/images\//, '/images/_opt/').replace(/\.[^.]+$/, '')
  return img.widths.map((w) => `${base}-${w}.${format} ${w}w`).join(', ')
}

/**
 * <img> that serves the smaller AVIF/WebP copies made by
 * scripts/optimize-images.mjs when they exist, falling back to the original.
 * `sizes` tells the browser how wide the image is drawn, e.g. "100vw".
 * Width and height come from the photo, so the browser reserves its space.
 */
export function Picture({ src, sizes = '100vw', ...img }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const meta = IMAGES[src]
  if (!meta) return <img src={src} decoding="async" {...img} />
  // Fallback for browsers without <picture> support: a mid-size WebP rather than the full original.
  const fallback = src.replace(/^\/images\//, '/images/_opt/').replace(/\.[^.]+$/, '') + `-${meta.widths.filter((w) => w <= 1600).at(-1) ?? meta.widths[0]}.webp`
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={imageSrcSet(src, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={imageSrcSet(src, 'webp')} sizes={sizes} />
      <img src={fallback} width={meta.width} height={meta.height} decoding="async" {...img} />
    </picture>
  )
}
