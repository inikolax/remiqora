// A LoRA file looked at before it is copied: whether it is one at all and what it is for, by its header alone. The
// backend checks it again (backend/app/ace_music_loras.py, whose rules these are).
import type { LoraKind } from '../api/aceMusicLoras'

const MAX_HEADER = 16 * 1024 * 1024
const PAIR = /^(?:.+\.lora_(?:[AB](?:\.default)?(?:\.weight)?|(?:down|up)\.weight)|(?:layers\/)?\d+\/.+\/[AB])$/

/** What the LoRA is for, where the file says it for certain; null when either is possible. */
export function loraKindOf(header: Record<string, unknown>): LoraKind | null {
  const meta = header.__metadata__ as Record<string, unknown> | undefined
  const target = String(meta?.target ?? '').toLowerCase()
  if (target === 'dit' || target === 'lm') return target
  for (const key of Object.keys(header)) {
    const name = key.replace(/^base_model\.model\./, '').replace(/^diffusion_model\./, '')
    if (/\.lora_(down|up)\.weight$/.test(key) || /^(model\.)?transformer\./.test(name)) return 'dit'
    if (/^(model\.language_model|language_model\.model)\./.test(name) || /^(?:layers\/)?\d+\/.+\/[AB]$/.test(key)) return 'lm'
  }
  return null
}

/** Reads a chosen file. `fits: false`: not a LoRA ACE Music can take, or too large. */
export async function readLoraFile(file: Blob & { name: string }, maxBytes: number): Promise<{ fits: false } | { fits: true; kind: LoraKind | null }> {
  if (!/\.safetensors$/i.test(file.name) || file.size > maxBytes || file.size < 10) return { fits: false }
  try {
    const length = Number(new DataView(await file.slice(0, 8).arrayBuffer()).getBigUint64(0, true))
    if (length < 2 || length > Math.min(MAX_HEADER, file.size - 8)) return { fits: false }
    const header: unknown = JSON.parse(await file.slice(8, 8 + length).text())
    if (!header || typeof header !== 'object' || Array.isArray(header) || !Object.keys(header).some((k) => PAIR.test(k))) return { fits: false }
    return { fits: true, kind: loraKindOf(header as Record<string, unknown>) }
  } catch {
    return { fits: false }
  }
}
