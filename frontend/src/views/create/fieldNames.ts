// The assistant's fields inside a sentence ("filled in the style and the lyrics"), by the names the sheet shows.
import type { ModelId } from '../../types'
import type { AssistField } from './insertNotes'

type T = (key: string, named?: Record<string, unknown>) => string

export function fieldNoun(_engine: ModelId, f: AssistField): 'style' | 'description' | 'lyrics' | 'tempo' {
  // every sheet calls its style "Style" now (ACE Music and Stable Audio too): the sentence says so as well
  return f
}

/** "the description and the lyrics", "the style, the lyrics and the tempo and key". */
export function fieldList(t: T, engine: ModelId, fields: AssistField[]): string {
  const words = fields.map((f) => t(`create.assistant.noun.${fieldNoun(engine, f)}`))
  if (words.length <= 1) return words[0] ?? ''
  return `${words.slice(0, -1).join(', ')}${t('create.assistant.and')}${words[words.length - 1]}`
}
