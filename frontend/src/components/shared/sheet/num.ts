/**
 * Numbers as the inspector shows them: in the interface language's own way (a decimal comma in Russian), with as many
 * decimals as the parameter's step has (a step of 0.1 shows "1,0", not "1"), and read back from either separator.
 */
export function stepDecimals(step: number): number {
  return (String(step).split('.')[1] ?? '').length
}

export function formatNum(v: number, locale: string, decimals = 0): string {
  // a typed value may carry more decimals than the step: those are shown, never rounded away
  const own = (String(v).split('.')[1] ?? '').length
  return new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: Math.max(decimals, own), useGrouping: false }).format(v)
}

/** A typed number in either notation ("1,5" or "1.5"); null for an empty or unreadable field. */
export function parseNum(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, '').replace(',', '.').replace('\u2212', '-')
  if (s === '') return null
  const v = Number(s)
  return Number.isFinite(v) ? v : null
}
