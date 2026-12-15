/**
 * "Remake with the same seed": a made sound asked again with the same seed and its words plus a few more, so it stays
 * the same instrument but brighter, softer, shorter or darker. The words go into Stable Audio's prompt, so they stay
 * English; the menu shows the key's own label. Pure: it runs in a plain Node test.
 */
export const VARIATIONS = {
  brighter: 'bright, crisp',
  softer: 'soft, gentle, mellow',
  shorter: 'short, staccato, quick decay',
  darker: 'dark, warm, muffled',
} as const

export type VariationKey = keyof typeof VARIATIONS
export const VARIATION_KEYS = Object.keys(VARIATIONS) as VariationKey[]

export const isVariation = (v: unknown): v is VariationKey => typeof v === 'string' && Object.prototype.hasOwnProperty.call(VARIATIONS, v)

/** The words a variation is made from: the sound's own words, then the variation's ("warm piano, bright, crisp"). */
export function variedCaption(caption: string, kind: string | undefined | null): string {
  const base = caption.trim().replace(/\s+/g, ' ').replace(/[\s,;.]+$/, '')
  if (!isVariation(kind)) return base
  return base ? `${base}, ${VARIATIONS[kind]}` : VARIATIONS[kind]
}
