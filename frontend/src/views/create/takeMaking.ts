import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTakes } from '../../composables/useTakes'
import { useNotesView } from '../../composables/useNotesView'
import { takeProgressText, takeStageText } from './takeStage'

/**
 * The take being made, in one quiet line for the sheet's bottom bar while the notes take the session's place (under
 * 3200 px the session is not in sight then): "Making · Take 2 · 42% · queued: 1". Nothing when the notes are closed,
 * when the whole session stands beside them (from 3200 px), or when nothing is made or waits.
 */
export function useTakeMaking() {
  const { t } = useI18n()
  const { songs, takes } = useTakes()
  const notes = useNotesView()
  const m = window.matchMedia?.('(min-width: 3200px)')
  const w3200 = ref(!!m?.matches)
  const on = (e: MediaQueryListEvent): void => { w3200.value = e.matches }
  m?.addEventListener('change', on)

  const running = computed(() => takes.value.find((x) => x.status === 'running') ?? null)
  const waiting = computed(() => takes.value.filter((x) => x.status === 'queued').reduce((sum, x) => sum + x.pending, 0)
    + (running.value ? running.value.pending - 1 : 0))
  const now = ref(Date.now())
  let ticker: ReturnType<typeof setInterval> | null = null
  watch(() => !!running.value, (r) => {
    if (r && !ticker) ticker = setInterval(() => { now.value = Date.now() }, 1000)
    if (!r && ticker) { clearInterval(ticker); ticker = null }
  }, { immediate: true })
  onBeforeUnmount(() => { if (ticker) clearInterval(ticker); m?.removeEventListener('change', on) })

  /** The take's number in its song (as the session counts: over all its takes, oldest first). */
  const nOf = (key: string): number => {
    for (const s of songs.value) { const i = s.takes.findIndex((x) => x.key === key); if (i >= 0) return i + 1 }
    return 1
  }
  const shown = computed(() => notes.isOpen.value && !w3200.value && (!!running.value || waiting.value > 0))
  const text = computed(() => {
    const x = running.value
    const queued = waiting.value > 0 ? t('create.takesRail.waiting', { n: waiting.value }) : ''
    if (!x) return `${t('create.queued')}: ${waiting.value}`
    return [takeStageText(x, t), t('create.takeN', { n: nOf(x.key) }), takeProgressText(x, now.value), queued].filter(Boolean).join(' · ')
  })
  return { shown, text }
}
