<script setup lang="ts">
import { computed, h, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Component, FunctionalComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import type { LocationQueryRaw } from 'vue-router'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useFeaturesStore } from '../../stores/features'
import { useMarksStore } from '../../stores/marks'
import { useGenQueueStore } from '../../stores/genQueue'
import { usePlayerStore } from '../../stores/player'
import { MODEL_FEATURE } from '../../composables/useModelSwitch'
import { ENGINE_SHORT, useTakes } from '../../composables/useTakes'
import type { Take } from '../../composables/useTakes'
import { useAceMusicLive } from '../../composables/useAceMusicLive'
import type { JobStatus, ModelId, ModelRuntimeStatus } from '../../types'
import { songName } from '../../utils/trackTitle'
import Yue2Page from '../yue2/Yue2Page.vue'
import AceStepPage from '../ace-step/AceStepPage.vue'
import StableAudioPage from '../stable-audio/StableAudioPage.vue'
import AceMusicPage from '../ace-music/AceMusicPage.vue'
import SessionPanel from './SessionPanel.vue'
import { takePercent } from './takeStage'
import MicIcon from '../../components/shared/icons/MicIcon.vue'
import WaveIcon from '../../components/shared/icons/WaveIcon.vue'
import PulseIcon from '../../components/shared/icons/PulseIcon.vue'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import TargetIcon from '../../components/shared/icons/TargetIcon.vue'
import GearIcon from '../../components/shared/icons/GearIcon.vue'
import LibraryIcon from '../../components/shared/icons/LibraryIcon.vue'
import LoraTrainingPage from '../ace-step/LoraTrainingPage.vue'
import SpeechPage from '../speech/SpeechPage.vue'
import OnlineMusicPage from '../online-music/OnlineMusicPage.vue'
import SpeechIcon from '../../components/shared/icons/SpeechIcon.vue'
import GlobeIcon from '../../components/shared/icons/GlobeIcon.vue'
import { ONLINE_SERVICE } from '../../utils/onlineMusic'
import { formMode } from '../../composables/useFormMode'
import RecipeDrop from './RecipeDrop.vue'
import NotesWorkspace from './NotesWorkspace.vue'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import { createEngineOf, engineChosen, hasNotes, useNotesView } from '../../composables/useNotesView'
import { useScoreWorkspace } from '../../stores/scoreWorkspace'

/**
 * Create: one page for the four engines. The engines are a rail on the left (a row of tabs on a phone), the
 * chosen engine's form is next to it, and what was made, by whichever engine, is the session on the right.
 * ACE-Step has a second mode, LoRA training, which takes the form's and the session's room. YuE2 has "Notes": its
 * score editor in the session's place (`view=notes`), on the whole width; under 1100 px the form steps aside for it
 * (a drawer brings it back) and on a phone it is a screen of its own. Under 3200 px the notes take the session's whole
 * place (the sheet's bottom bar says the take being made); from 3200 px the session stays whole beside them.
 * On a phone (under 768 px) the song and the session are two tabs and the engine a list.
 * Beside the engines stand two things that are none: a text read aloud, and songs made online with the user's own key
 * (only once that is switched on). They have their own page in the form's and the session's place.
 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
/** The player bar takes the bottom of the window while a track is loaded: the form's column ends above it. */
const player = usePlayerStore()
const orchestrator = useOrchestratorStore()
const features = useFeaturesStore()
const { loadAll, takes } = useTakes()
const marks = useMarksStore()
/** The backend's queue of takes: polled while this page is open, so the session follows it. */
const genQueue = useGenQueueStore()
/** The idea line stands above a form that asks for the song's lyrics (YuE2, ACE-Step's own lyrics); where the form
 *  itself asks for a description (ACE-Step's "From a description", Stable Audio) its ✦ is in that field instead. */

const ENGINES: { id: ModelId; icon: Component; pane: Component }[] = [
  { id: 'yue2', icon: MicIcon, pane: Yue2Page },
  { id: 'ace_step', icon: WaveIcon, pane: AceStepPage },
  { id: 'stable_audio', icon: PulseIcon, pane: StableAudioPage },
  { id: 'ace_music', icon: SparklesIcon, pane: AceMusicPage },
]
/** The tabs' rows in the lg rail: row 2 is kept for YuE2's "Notes", row 4 for ACE-Step's modes and row 7 for ACE
 *  Music's "Notes", each right under its tab (see the template). */
const TAB_ROW: Record<ModelId, string> = { yue2: 'lg:row-start-1', ace_step: 'lg:row-start-3', stable_audio: 'lg:row-start-5', ace_music: 'lg:row-start-6' }
const ENGINE_KEY = 'remiqora_create_engine'

// The engine in the address wins (links and the old addresses carry it); else the one on the GPU, else the last used.
// (the cover maker on the GPU is no engine of this page: it falls through to the last used)
const engine = computed<ModelId>(() => createEngineOf(route.query.engine, orchestrator.activeModel))
function pick(id: ModelId): Promise<unknown> {
  try { localStorage.setItem(ENGINE_KEY, id) } catch { /* private window */ }
  // an engine picked in the rail opens on its main mode: ACE-Step on Generate, not LoRA
  const query: LocationQueryRaw = { ...route.query, engine: id }
  delete query.ace
  // an engine without notes: the session comes back (the score stays in the workspace for YuE2 and ACE Music)
  if (!hasNotes(id)) delete query.view
  return router.replace({ name: 'create', query })
}

/** The pages beside the engines, in the address like one (`engine=speech`). They are never remembered as the engine to open
 *  next time, so neither, the paid one above all, is ever chosen by itself. */
type SideId = 'speech' | 'online'
const side = computed<SideId | null>(() => (route.query.engine === 'speech' || route.query.engine === 'online' ? route.query.engine : null))
const sides = computed<{ id: SideId; icon: Component; name: string; short: string; about: string; title: string }[]>(() => [
  // (an older backend has no speech; one that lacks a part of it says so on its page)
  ...(features.features.speech !== undefined || side.value === 'speech' ? [{ id: 'speech' as const, icon: SpeechIcon, name: t('speech.title'), short: t('create.rail.speech'), about: t('create.engines.speech'), title: `${t('speech.title')}\n${t('speech.lead')}` }] : []),
  ...(features.features.online_music || side.value === 'online' ? [{ id: 'online' as const, icon: GlobeIcon, name: t('onlineMusic.title', { service: ONLINE_SERVICE }), short: t('onlineMusic.rail'), about: t('onlineMusic.purpose'), title: `${t('onlineMusic.title', { service: ONLINE_SERVICE })}\n${t('onlineMusic.leaves', { service: ONLINE_SERVICE })}` }] : []),
])
function pickSide(id: SideId): Promise<unknown> {
  const query: LocationQueryRaw = { ...route.query, engine: id }
  delete query.ace
  delete query.view
  return router.replace({ name: 'create', query })
}

/** ACE-Step's modes, in the address (`ace=lora`; the old /ace-step/lora redirects there). */
type AceMode = 'generate' | 'lora'
const ACE_MODES: { id: AceMode; icon: Component; label: string; hint: string }[] = [
  { id: 'generate', icon: SparklesIcon, label: 'acePage.tabs.generate', hint: 'header.desc.ace' },
  { id: 'lora', icon: TargetIcon, label: 'acePage.tabs.lora', hint: 'acePage.tabs.loraHint' },
]
const aceMode = computed<AceMode>(() => (route.query.ace === 'lora' ? 'lora' : 'generate'))
const loraMode = computed(() => !side.value && engine.value === 'ace_step' && aceMode.value === 'lora')
/** A page in the form's and the session's place: LoRA training, or one beside the engines. */
const fullPage = computed(() => loraMode.value || side.value != null)
function pickAce(mode: AceMode): void {
  if (mode === aceMode.value && engine.value === 'ace_step' && !side.value) return
  try { localStorage.setItem(ENGINE_KEY, 'ace_step') } catch { /* private window */ }
  const query: LocationQueryRaw = { ...route.query, engine: 'ace_step' }
  delete query.view
  if (mode === 'lora') query.ace = 'lora'
  else delete query.ace
  // a page of its own before, so Back still returns from training to generating
  void router.push({ name: 'create', query })
}

// ---- YuE2's notes workspace (in the address: view=notes) ----
const notes = useNotesView()
const ws = useScoreWorkspace()
const notesOpen = computed(() => !side.value && hasNotes(engine.value) && notes.isOpen.value)
/** The form has a score the closed workspace would show: a dot on the rail's "Notes", green while the next take sings
 *  them, grey while they are set aside (the same state as the forms' Melody and Notes' switch). */
const notesDot = computed(() => !notesOpen.value && !!ws.formAbc.trim())
const notesDotClass = computed(() => (ws.sung ? 'bg-status-done' : 'bg-text-dim/70'))
const notesDotText = computed(() => t(ws.sung ? 'notesHead.dotSung' : 'notesHead.dotAside'))
function media(query: string) {
  const m = window.matchMedia?.(query)
  const r = ref(!!m?.matches)
  const on = (e: MediaQueryListEvent): void => { r.value = e.matches }
  m?.addEventListener('change', on)
  onBeforeUnmount(() => m?.removeEventListener('change', on))
  return r
}
/** Wide enough for the rail, the form and the notes side by side. */
const wide = media('(min-width: 1100px)')
/** The rail layout (lg); under it the notes are a screen of their own. */
const desktop = media('(min-width: 1024px)')
/** The rail with names, and the inspector as a column of its own beside the sheet: from 1800 px. */
const w1800 = media('(min-width: 1800px)')
/** With the notes open: the inspector's column beside the sheet from 2400 px, the whole session beside the notes from
 *  3200 px. Under 3200 px the notes take the session's whole place (the take being made is said in the sheet's
 *  bottom bar, useTakeMaking). */
const huge = media('(min-width: 2400px)')
const w3200 = media('(min-width: 3200px)')
/** A phone: the song and the session as tabs, the engine as a list, the inspector as a sheet from the bottom. */
const phone = media('(max-width: 767px)')
// the old fold state of the slim takes rail (gone): dropped, never read
try { localStorage.removeItem('remiqora.takesRailFolded') } catch { /* private window */ }
const sessionBeside = computed(() => notesOpen.value && w3200.value)
/** The rail with names and purposes: 200 px from 1800 (the page grid sets the widths). Under 1800, and with the notes
 *  open between 2400 and 3199 px (the sheet, the inspector, the notes and the takes share the row), the narrow strip
 *  of icons. */
const railWide = computed(() => w1800.value && !(notesOpen.value && huge.value && !w3200.value))

// ---- the song sheet's inspector (the sheet's "Settings" toggle pressed): a column of its own from 1800 px beside the
// sheet (with the notes open from 2400 px); narrower a drawer from the end side over the session (or over the notes),
// dimmed and inert under it; on a phone a sheet over the whole screen. "Settings" pressed always shows it somewhere:
// never pressed with nothing in sight. The forms teleport their sections into #sheet-insp-<engine> (useInspector),
// which stays in the page while it is hidden too ----
/** The notes take the form's room too: the form is a drawer the workspace's "Form" opens. */
const formAside = computed(() => notesOpen.value && !wide.value)
const detailed = computed(() => formMode.value === 'detailed')
const inspColumn = computed(() => detailed.value && !fullPage.value && (notesOpen.value ? huge.value : w1800.value))
const inspDrawer = computed(() => detailed.value && !inspColumn.value && !fullPage.value)
/** On a phone the drawer is a sheet over the whole screen, with "Done". */
const inspSheet = computed(() => inspDrawer.value && phone.value)
// The notes opened while "Settings" is pressed and there is no column for it beside them: the settings close (the
// toggle un-presses), so the notes just opened are not covered by the drawer; pressing it again shows the drawer.
watch(notesOpen, (open, was) => { if (open && !was && detailed.value && !huge.value) formMode.value = 'simple' })
const inspEl = ref<HTMLElement | null>(null)
/** The drawer's box: the sheet's own top and bottom edges (so the two read as one level), measured while it is open. */
const drawerBox = ref<{ top: number; height: number } | null>(null)
function placeDrawer(): void {
  if (phone.value) { drawerBox.value = null; return }
  const r = document.querySelector(`#create-panel-${engine.value} .ef-panel`)?.getBoundingClientRect()
  drawerBox.value = r && r.height > 200 ? { top: Math.max(0, r.top), height: Math.min(r.bottom, window.innerHeight - 12) - Math.max(0, r.top) } : null
}
watch(inspDrawer, (open) => {
  if (open) {
    void nextTick(placeDrawer)
    window.addEventListener('scroll', placeDrawer, { passive: true })
    window.addEventListener('resize', placeDrawer)
  } else {
    window.removeEventListener('scroll', placeDrawer)
    window.removeEventListener('resize', placeDrawer)
  }
}, { immediate: true })
onBeforeUnmount(() => { window.removeEventListener('scroll', placeDrawer); window.removeEventListener('resize', placeDrawer) })
// the drawer takes the focus when it opens (the open section's header; a summary value then puts it on its own
// section's, useInspector)
watch(inspDrawer, (open, was) => {
  // (in the shown engine's own box: ACE Music keeps YuE2's form, and its hidden box, in the page too)
  if (open && !was) void nextTick(() => {
    const box = document.getElementById(`sheet-insp-${engine.value}`)
    ;(box?.querySelector<HTMLElement>('[aria-expanded="true"]') ?? box?.querySelector<HTMLElement>('[aria-expanded]'))?.focus()
  })
})
// the inspector put away (its column or its drawer: "Hide", "Done", Escape, the backdrop) with the focus in it: the
// focus goes to the sheet's "Settings" toggle, the one lever that brings it back
watch(() => inspColumn.value || inspDrawer.value, (open, was) => {
  if (open || !was || !(inspEl.value?.contains(document.activeElement) || document.activeElement === document.body)) return
  void nextTick(() => {
    const toggle = document.querySelector<HTMLElement>(`#create-panel-${engine.value} [data-form-mode]`)
    if (toggle?.offsetParent) toggle.focus()
  })
})
const hideInsp = (): void => { formMode.value = 'simple' }
/** The rail's classes for its two looks; only one set applies, so the narrow and the wide ones never compete. Each
 *  class carries `lg:` (and `2xl:` for the wider rail), so under lg the phone's row of tabs is left as it is. */
const rail = (narrow: string, wide: string): string => (railWide.value ? wide : narrow)
/** A tab's tooltip: the name and the light's state, the purpose on a line of its own (the narrow rail shows neither). */
const tabTitle = (id: ModelId): string =>
  `${t('create.engineTitle', { name: ENGINE_SHORT[id], status: t(`modelStatus.${statusOf(id)}`) })}\n${t(`create.engines.${id}`)}`
watch(formAside, (aside) => { if (!aside) ws.formDrawer = false })
function onKeydown(e: KeyboardEvent): void {
  // an Escape a dialog or a menu inside already took is not the drawer's
  if (e.defaultPrevented || e.key !== 'Escape') return
  // the inspector's drawer first (it may stand over the form's own drawer): Escape from inside it un-presses "Settings"
  if (inspDrawer.value && inspEl.value?.contains(e.target as Node)) { hideInsp(); e.preventDefault() }
  else if (formAside.value && ws.formDrawer) { ws.formDrawer = false; e.preventDefault() }
}
// a form's "N takes waiting" link points at the session: on a phone that is the other tab
function onSessionLink(e: MouseEvent): void {
  if (phone.value && (e.target as Element | null)?.closest?.('a[href="#create-session"]')) phoneTab.value = 'session'
}
onMounted(() => { window.addEventListener('keydown', onKeydown); document.addEventListener('click', onSessionLink, true) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKeydown); document.removeEventListener('click', onSessionLink, true) })

// A form stays mounted once opened, so what was typed survives a look at another engine (or at LoRA training).
const opened = reactive(new Set<ModelId>())
// A first visit with nothing chosen opens the first installed engine, which needs the features: until they are
// known no form is opened (so a wrong one does not flash up); a failed answer settles it too (all count as installed).
const featuresChecked = ref(features.loaded)
const engineSettled = computed(() => featuresChecked.value || features.loaded || engineChosen(route.query.engine, orchestrator.activeModel))
if (!engineSettled.value) void features.refresh().finally(() => { featuresChecked.value = true })
// ACE Music shares YuE2's score: YuE2's form keeps it (its draft, "From a song...", the score's checks), so it is set
// up too, out of sight
watch([engine, engineSettled, side], ([id, ready, beside]) => {
  if (!ready || beside) return
  if (id === 'ace_music') opened.add('yue2')
  opened.add(id)
}, { immediate: true })
const paneShown = (id: ModelId): boolean => !side.value && engine.value === id && !(id === 'ace_step' && loraMode.value)

const statusOf = (id: ModelId): ModelRuntimeStatus => orchestrator.statuses[id]?.status ?? 'stopped'
const installed = (id: ModelId): boolean => { const f = MODEL_FEATURE[id]; return !f || features.has(f) }
const LED: Record<ModelRuntimeStatus, string> = {
  stopped: 'border border-text-dim/70',
  starting: 'bg-status-queued animate-pulse',
  running: 'bg-status-done shadow-[0_0_6px_var(--color-status-done)]',
  stopping: 'bg-status-queued animate-pulse',
  error: 'bg-status-failed',
}
/** The engine's light. An error is a red triangle with a "!", not only a red dot: colour alone does not tell it. */
const StatusLed: FunctionalComponent<{ status: ModelRuntimeStatus }> = (p) => (p.status === 'error'
  ? h('svg', { viewBox: '0 0 12 12', class: 'h-2.5 w-2.5 shrink-0 text-status-failed', 'aria-hidden': 'true' }, [
    h('path', { d: 'M6 .8 11.4 10.8H.6z', fill: 'currentColor' }),
    h('path', { d: 'M6 4.4v2.9M6 9.1v.01', stroke: 'var(--color-bg)', 'stroke-width': '1.5', 'stroke-linecap': 'round' }),
  ])
  : h('span', { class: ['h-2 w-2 shrink-0 rounded-full motion-reduce:animate-none', LED[p.status]], 'aria-hidden': 'true' }))
StatusLed.props = ['status']

const loaded = ref(false)
onBeforeUnmount(() => genQueue.release())
// listening to an ACE Music take while it is made ends with the page: its stop button is not there any more
onBeforeUnmount(() => useAceMusicLive().stop())
onMounted(async () => {
  genQueue.acquire()
  // the stars of the takes come with the tracks' list
  await Promise.all([loadAll(), marks.load().catch(() => [])])
  loaded.value = true
})

const reduceMotion = (): boolean => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** A take's settings go back into its engine's form: show that form and move the focus there, so a keyboard or
 *  a screen reader lands where the settings went. On lg the form is a sticky column beside the session, already in
 *  sight: the focus is enough. On a phone the form is above the session: scroll to it, gently unless motion is reduced. */
async function onReuse(take: Take): Promise<void> {
  phoneTab.value = 'song'
  if (take.engine !== engine.value || fullPage.value) await pick(take.engine)
  await nextTick()
  const panel = document.getElementById(`create-panel-${take.engine}`)
  if (!panel) return
  if (window.matchMedia?.('(min-width: 1024px)').matches) { panel.focus({ preventScroll: false }); return }
  panel.focus({ preventScroll: true })
  panel.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })
}

/** On a tablet the session is below the form: the button by the engine tabs takes you there. */
const sessionCount = ref(0)
function toSession(): void {
  document.getElementById('create-session')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })
}
/** A phone's two tabs: the song (the sheet) or the session; the session's tab shows how far the take being made is. */
const phoneTab = ref<'song' | 'session'>('song')
const runningPercent = computed(() => {
  const x = takes.value.find((k) => k.status === 'running')
  const p = x ? takePercent(x) : null
  return p != null ? `${Math.round(p)}%` : ''
})
function onEngineSelect(e: Event): void {
  const id = (e.target as HTMLSelectElement).value
  void (id === 'speech' || id === 'online' ? pickSide(id) : pick(id as ModelId))
}

/**
 * One polite live region for the takes: a screen reader hears that takes went into the queue, that one is ready or
 * that one failed and why. Only transitions of a job's status are told, never a progress tick, and nothing about
 * the takes that were already there when the page loaded.
 */
const announcement = ref('')
let seen: Map<string, JobStatus> | null = null
const isActive = (s: JobStatus | undefined): boolean => s === 'queued' || s === 'running'
watch([takes, loaded], ([list, ready]) => {
  // a job of ACE-Step turns into several takes when done: the job is the unit that changes status
  const jobs = new Map<string, Take[]>()
  for (const x of list) {
    const k = `${x.engine}:${x.job.id}`
    const same = jobs.get(k)
    if (same) same.push(x)
    else jobs.set(k, [x])
  }
  const prev = seen
  seen = new Map([...jobs].map(([k, xs]) => [k, xs[0].status]))
  if (!ready || !prev) return
  const said: string[] = []
  let queued = false
  for (const [k, xs] of jobs) {
    const was = prev.get(k)
    const now = xs[0].status
    if (was === now) continue
    const name = songName(xs[0].title, xs[0].style, xs[0].lyrics).name || t('create.untitled')
    if (isActive(now) && !isActive(was)) queued = true
    else if (isActive(was) && now === 'done') said.push(xs.length > 1 ? t('create.live.readyMany', { name, n: xs.length }) : t('create.live.ready', { name }))
    else if (isActive(was) && now === 'failed') said.push(t('create.live.failed', { name, reason: xs[0].failure ? t(xs[0].failure.title, xs[0].failure.params) : t('create.failed') }))
  }
  if (queued) {
    const n = list.filter((x) => isActive(x.status)).reduce((sum, x) => sum + x.pending, 0)
    said.unshift(t('create.live.queue', { n }))
  }
  if (!said.length) return
  // emptied first, so the same words said twice in a row are announced again
  announcement.value = ''
  void nextTick(() => { announcement.value = said.join(' ') })
})
</script>

<template>
  <!-- The song sheet. Under lg: one column, the engines a row of tabs on top, the session below the sheet.
       lg: a rail of icons, the sheet 440-500 px, the session the rest; xl: the sheet 520-640 px. From 1800 px the rail
       with names and purposes (200 px), the sheet 680-820 px in "Simple" (600-820 in "Detailed", with the inspector
       column of 360-400 px beside it) and the session one column of at most 1440 px (longer rows are hard to scan),
       the rest of the row left empty at the end. Under 1800 "Detailed" opens the inspector as a drawer over the
       session. In LoRA mode the training page takes the sheet's and the session's room. With the notes open the form stays narrow up to 2400 px; from there the
       notes stand between the form and the session, the rail back to icons: 2400-3199 a 440-520 px form and a 640 px
       session, from 3200 a 560-640 px form and a 700 px session.
       The side columns stick under the header (its real height, --header-h) and end above the player; dvh, not vh,
       so a phone's or a tablet's browser bars are not counted in. They never get shorter than 30rem: on a low
       window the page scrolls rather than the form shrinking to a sliver. -->
  <div
    class="grid grid-cols-1 items-start gap-3 lg:-mb-5 lg:gap-6"
    :class="fullPage || formAside
      ? 'lg:grid-cols-[3.5rem_minmax(0,1fr)] min-[112.5rem]:grid-cols-[12.5rem_minmax(0,1fr)]'
      : notesOpen
        ? ['lg:grid-cols-[3.5rem_clamp(400px,30vw,440px)_minmax(0,1fr)] xl:grid-cols-[3.5rem_clamp(380px,30vw,440px)_minmax(0,1fr)] min-[112.5rem]:grid-cols-[12.5rem_clamp(560px,31vw,680px)_minmax(0,1fr)]',
           inspColumn
             ? 'min-[150rem]:grid-cols-[3.5rem_clamp(520px,24vw,640px)_clamp(340px,15vw,400px)_minmax(0,1fr)] min-[200rem]:grid-cols-[12.5rem_clamp(680px,21vw,820px)_clamp(360px,10.5vw,400px)_minmax(0,1fr)_clamp(640px,28vw,1100px)]'
             : 'min-[150rem]:grid-cols-[3.5rem_clamp(520px,24vw,640px)_minmax(0,1fr)] min-[200rem]:grid-cols-[12.5rem_clamp(680px,21vw,820px)_minmax(0,1fr)_clamp(640px,28vw,1100px)]']
        : inspColumn
          ? 'lg:grid-cols-[3.5rem_clamp(440px,40vw,500px)_minmax(0,1fr)] xl:grid-cols-[3.5rem_clamp(520px,44vw,640px)_minmax(0,1fr)] min-[112.5rem]:grid-cols-[12.5rem_clamp(600px,35vw,820px)_clamp(360px,20vw,400px)_minmax(0,1440px)] min-[112.5rem]:justify-start'
          : 'lg:grid-cols-[3.5rem_clamp(440px,40vw,500px)_minmax(0,1fr)] xl:grid-cols-[3.5rem_clamp(520px,44vw,640px)_minmax(0,1fr)] min-[112.5rem]:grid-cols-[12.5rem_clamp(680px,40vw,820px)_minmax(0,1440px)] min-[112.5rem]:justify-start'"
    :style="{ '--side-max': player.track
      ? 'max(30rem, calc(100dvh - var(--header-h, 4rem) - 1px - 1.75rem - var(--footer-h) - var(--player-h, 4.25rem)))'
      : 'max(30rem, calc(100dvh - var(--header-h, 4rem) - 1px - 1.75rem - var(--footer-h)))',
      /* a phone's sheet footer (takes and Create) sticks above the player bar when one is shown */
      '--ef-foot-bottom': player.track ? 'var(--player-h, 4.25rem)' : '0px' }"
  >
    <!-- the takes' news for a screen reader: queued, ready, failed (see the watcher) -->
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ announcement }}</p>

    <!-- a phone: the song and the session as two tabs (the session's says how far the take being made is), the engine
         as a list, the notes a button (they open as a screen of their own) -->
    <div v-if="!notesOpen && !loraMode" class="flex min-w-0 flex-wrap items-center gap-2 md:hidden">
      <div v-if="!side" v-roving class="order-last flex w-full min-w-0 rounded-lg border border-border bg-panel p-0.5" role="tablist" :aria-label="t('create.phone.tabs')">
        <button
          type="button" role="tab" :aria-selected="phoneTab === 'song'" :aria-controls="`create-panel-${engine}`"
          class="h-9 min-w-0 flex-1 truncate rounded-md px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
          :class="phoneTab === 'song' ? 'bg-panel-2 font-semibold text-text' : 'text-text-dim'" @click="phoneTab = 'song'"
        >{{ t('create.phone.song') }}</button>
        <button
          type="button" role="tab" :aria-selected="phoneTab === 'session'" aria-controls="create-session"
          class="flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
          :class="phoneTab === 'session' ? 'bg-panel-2 font-semibold text-text' : 'text-text-dim'" @click="phoneTab = 'session'"
        >
          <span class="truncate">{{ t('create.phone.session', { n: sessionCount }) }}</span>
          <template v-if="runningPercent"><span class="h-1.5 w-1.5 shrink-0 rounded-full bg-status-running" aria-hidden="true"></span><span class="shrink-0 tabular-nums text-xs">{{ runningPercent }}</span></template>
        </button>
      </div>
      <label for="create-engine-select" class="sr-only">{{ t('create.phone.engine') }}</label>
      <select
        id="create-engine-select" :value="side ?? engine"
        class="h-10 min-w-0 flex-1 rounded-lg border border-border bg-panel px-2 text-sm font-medium text-text focus-visible:outline-2 focus-visible:outline-accent1"
        @change="onEngineSelect"
      >
        <option v-for="e in ENGINES" :key="e.id" :value="e.id">{{ ENGINE_SHORT[e.id] }}</option>
        <option v-for="s in sides" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
      <button
        v-if="!side && hasNotes(engine)" type="button" :title="t('create.notes.railTip')" :aria-label="t('create.notes.rail')"
        class="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-text-dim hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
        @click="notes.open()"
      >
        <ScoreIcon name="notes" class="h-4 w-4" />
        <span v-if="notesDot" class="absolute end-1 top-1 h-1.5 w-1.5 rounded-full" :class="notesDotClass" aria-hidden="true"></span>
        <span v-if="notesDot" class="sr-only">{{ notesDotText }}</span>
      </button>
    </div>

    <!-- The engine rack: fits the window under the header and above the player, like the form's column. On lg it is
         a grid whose rows the tablist shares (subgrid), so ACE-Step's modes sit right under its tab while staying
         outside the tablist: rows 1, 3, 5 and 6 are the tabs (YuE2, ACE-Step, Stable Audio, ACE Music), row 2 YuE2's
         notes, row 4 ACE-Step's modes, row 7 ACE Music's notes, row 8 what is no engine (reading aloud, songs made
         online), row 9 the models link. -->
    <div v-show="!(notesOpen && !desktop)" class="flex min-w-0 items-center max-md:hidden gap-1.5 sm:gap-2 lg:sticky lg:top-[calc(var(--header-h,4rem)+0.25rem)] lg:grid lg:max-h-[var(--side-max)] lg:self-start lg:grid-cols-1 lg:grid-rows-[auto_auto_auto_auto_auto_auto_auto_auto_auto] lg:items-stretch lg:gap-0 lg:overflow-y-auto lg:rounded-xl lg:border lg:border-border lg:bg-panel lg:p-1.5 2xl:p-2" :data-rail="railWide ? 'wide' : 'narrow'">
      <!-- arrows move between the engines (v-roving): left/right on a phone's row, up/down on the rail -->
      <div
        v-roving
        class="flex min-w-0 flex-1 gap-1.5 sm:gap-2 lg:col-start-1 lg:row-span-6 lg:row-start-1 lg:grid lg:grid-rows-subgrid lg:gap-0"
        role="tablist" :aria-label="t('create.engine')"
      >
        <button
          v-for="e in ENGINES" :id="`create-tab-${e.id}`" :key="e.id"
          type="button" role="tab" :aria-selected="!side && engine === e.id"
          :aria-controls="e.id === 'ace_step' && loraMode ? 'create-panel-lora' : opened.has(e.id) ? `create-panel-${e.id}` : undefined"
          class="relative flex h-10 min-w-0 flex-auto items-center justify-center gap-1.5 rounded-lg border px-1.5 text-[13px] transition-colors sm:px-2.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 lg:mb-1 lg:h-auto lg:min-h-12 lg:w-full lg:flex-none lg:border-transparent"
          :class="[TAB_ROW[e.id], rail('lg:flex-col lg:gap-1 lg:px-0 lg:py-1.5', 'lg:flex-row lg:items-start lg:justify-start lg:gap-2 lg:px-2 lg:py-2 lg:text-start 2xl:gap-2.5 2xl:px-2.5'), !side && engine === e.id ? 'border-accent1/70 bg-accent1/10' : 'border-border bg-panel hover:border-text-dim/60 lg:bg-transparent lg:hover:border-transparent lg:hover:bg-panel-2']"
          :title="tabTitle(e.id)"
          @click="pick(e.id)"
        >
          <!-- the chosen unit's marker on the rail's edge -->
          <span v-if="!side && engine === e.id" class="absolute inset-y-2 start-0 hidden w-[3px] rounded-e-full bg-accent1 lg:block" aria-hidden="true"></span>
          <component :is="e.icon" class="hidden h-5 w-5 shrink-0 lg:block" :class="[rail('', 'lg:mt-0.5 lg:h-4 lg:w-4'), !side && engine === e.id ? 'text-accent1' : 'text-text-dim']" />
          <!-- the narrow rail: a short name under the icon (the full one is read from the sr-only text below) -->
          <span class="hidden text-[10.5px] leading-none" :class="[rail('lg:block', ''), !side && engine === e.id ? 'font-medium text-text' : 'text-text-dim']" aria-hidden="true">{{ t(`create.rail.${e.id}`) }}</span>
          <!-- the narrow rail: the LED sits on the icon's corner -->
          <StatusLed v-if="installed(e.id)" :status="statusOf(e.id)" class="absolute end-1.5 top-1.5 hidden" :class="rail('lg:block', '')" />
          <span class="min-w-0" :class="rail('lg:sr-only', 'lg:flex-1')">
            <span class="flex min-w-0 items-center gap-1.5" :class="rail('', 'lg:gap-2')">
              <span class="min-w-0 truncate font-semibold text-text">{{ ENGINE_SHORT[e.id] }}</span>
              <StatusLed v-if="installed(e.id)" :status="statusOf(e.id)" :class="rail('', 'lg:ms-auto')" />
            </span>
            <!-- seen on the wide rail; on the narrow one and on a phone it is still read: "ACE-Step, fast, covers, running" -->
            <span class="mt-0.5 truncate text-xs text-text-dim" :class="rail('sr-only', 'block')" :title="t(`create.engines.${e.id}`)"><span class="sr-only">, </span>{{ t(`create.engines.${e.id}`) }}</span>
            <!-- the light is colour (and shape): its words are for a screen reader -->
            <span v-if="installed(e.id)" class="sr-only">, {{ t(`modelStatus.${statusOf(e.id)}`) }}</span>
          </span>
        </button>
      </div>

      <!-- YuE2's notes under its unit while it is chosen (row 2): the score editor in the session's place. A dot: the
           form has a score and the workspace is closed. -->
      <div v-if="!side && hasNotes(engine)" class="hidden lg:col-start-1 lg:flex lg:flex-col lg:pb-2" :class="[engine === 'ace_music' ? 'lg:row-start-7' : 'lg:row-start-2', rail('lg:items-center', 'lg:items-stretch lg:ps-6 2xl:ps-7')]">
        <button
          id="create-notes-toggle" type="button" :aria-pressed="notesOpen" :title="t('create.notes.railTip')"
          class="relative flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-md px-1.5 py-1 text-[10.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
          :class="[rail('', 'lg:w-full lg:flex-row lg:justify-start lg:gap-2 lg:px-2 lg:py-1.5 lg:text-sm'), notesOpen ? 'bg-accent1/15 font-medium text-text ring-1 ring-accent1/40' : 'text-text-dim hover:bg-panel-2/60 hover:text-text']"
          @click="notesOpen ? notes.close() : notes.open()"
        >
          <ScoreIcon name="notes" class="h-4 w-4 shrink-0" :class="notesOpen && 'text-accent1'" />
          <span class="min-w-0 truncate">{{ t('create.notes.rail') }}</span>
          <span v-if="notesDot" class="absolute end-0.5 top-0.5 h-1.5 w-1.5 rounded-full" :class="[notesDotClass, rail('', 'lg:static lg:ms-auto')]" :title="notesDotText" aria-hidden="true"></span>
          <span v-if="notesDot" class="sr-only">{{ notesDotText }}</span>
        </button>
      </div>

      <!-- ACE-Step's modes under its unit while it is chosen (row 4 of the rail); a navigation of its own, since a
           tablist may hold only tabs. On a phone the switch stays above the form. -->
      <nav
        v-if="!side && engine === 'ace_step'"
        class="hidden lg:col-start-1 lg:row-start-4 lg:flex lg:flex-col lg:gap-0.5 lg:pb-2"
        :class="rail('lg:items-center', 'lg:items-stretch lg:ps-6 2xl:ps-7')"
        :aria-label="t('acePage.tabs.label')"
      >
        <button
          v-for="m in ACE_MODES" :key="m.id" type="button" :aria-current="aceMode === m.id ? 'page' : undefined"
          class="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-md px-1.5 py-1 text-[10.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
          :class="[rail('', 'lg:h-8 lg:w-full lg:flex-row lg:justify-start lg:gap-2 lg:px-2 lg:py-0 lg:text-sm'), aceMode === m.id ? 'bg-panel-2 font-medium text-text' : 'text-text-dim hover:bg-panel-2/60 hover:text-text']"
          :title="t(m.hint)"
          @click="pickAce(m.id)"
        >
          <component :is="m.icon" class="h-4 w-4 shrink-0" :class="aceMode === m.id && 'text-accent1'" />
          <!-- the full name from 1536 px; the short one on the narrow rail and on the 164 px one («Обучение LoRA» does
               not fit there), where the full name is still read -->
          <span class="min-w-0 truncate" :class="rail('lg:sr-only', 'lg:max-2xl:sr-only')">{{ t(m.label) }}</span>
          <span class="hidden leading-none" :class="rail('lg:block', 'lg:max-2xl:block')" aria-hidden="true">{{ t(`create.rail.${m.id}`) }}</span>
        </button>
      </nav>

      <!-- a phone: the notes as a screen of their own -->
      <button
        v-if="!side && hasNotes(engine)" type="button" :title="t('create.notes.railTip')"
        class="relative flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs text-text-dim transition-colors hover:border-text-dim/60 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 lg:hidden"
        @click="notes.open()"
      >
        <ScoreIcon name="notes" class="h-3.5 w-3.5" /><span class="hidden sm:inline">{{ t('create.notes.rail') }}</span>
        <span v-if="notesDot" class="absolute end-1 top-1 h-1.5 w-1.5 rounded-full" :class="notesDotClass" aria-hidden="true"></span>
        <span v-if="notesDot" class="sr-only">{{ notesDotText }}</span>
      </button>

      <!-- a phone: the session is below the form, this takes you there -->
      <button
        v-if="!fullPage" type="button"
        class="flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs text-text-dim transition-colors hover:border-text-dim/60 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 lg:hidden"
        :aria-label="t('create.toSession', { n: sessionCount })"
        @click="toSession"
      >
        <span class="hidden sm:inline">{{ t('create.session') }}</span>
        <LibraryIcon class="h-3.5 w-3.5 sm:hidden" />
        <span class="tabular-nums">{{ sessionCount }}</span>
      </button>

      <!-- what is no engine: reading a text aloud and, once switched on, songs made online. A navigation of its own, as
           a tablist may hold only tabs that share the engines' forms -->
      <nav v-if="sides.length" class="flex shrink-0 gap-1.5 lg:col-start-1 lg:row-start-8 lg:mt-1.5 lg:flex-col lg:gap-1 lg:border-t lg:border-border lg:pt-1.5" :aria-label="t('create.beside')">
        <button
          v-for="s in sides" :id="`create-side-${s.id}`" :key="s.id" type="button" :aria-current="side === s.id ? 'page' : undefined" :title="s.title" :aria-label="s.name"
          class="relative flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 lg:h-auto lg:min-h-12 lg:w-full lg:border-transparent"
          :class="[rail('lg:flex-col lg:gap-1 lg:px-0 lg:py-1.5', 'lg:flex-row lg:items-start lg:justify-start lg:gap-2 lg:px-2 lg:py-2 lg:text-start lg:text-sm 2xl:gap-2.5 2xl:px-2.5'), side === s.id ? 'border-accent1/70 bg-accent1/10' : 'border-border hover:border-text-dim/60 lg:hover:border-transparent lg:hover:bg-panel-2']"
          @click="pickSide(s.id)"
        >
          <span v-if="side === s.id" class="absolute inset-y-2 start-0 hidden w-[3px] rounded-e-full bg-accent1 lg:block" aria-hidden="true"></span>
          <component :is="s.icon" class="h-4 w-4 shrink-0" :class="[rail('lg:h-5 lg:w-5', 'lg:mt-0.5'), side === s.id ? 'text-accent1' : 'text-text-dim']" />
          <span class="hidden leading-none" :class="[rail('sm:inline lg:text-[10px] lg:tracking-tight', 'sm:inline lg:hidden'), side === s.id ? 'font-medium text-text' : 'text-text-dim']">{{ s.short }}</span>
          <span class="hidden min-w-0" :class="rail('', 'lg:block lg:flex-1')">
            <span class="block truncate font-semibold text-text">{{ s.name }}</span>
            <span class="mt-0.5 block truncate text-xs text-text-dim">{{ s.about }}</span>
          </span>
        </button>
      </nav>

      <!-- right under the engines, past a rule: the settings belong to them, not to the bottom of the window -->
      <div class="hidden lg:col-start-1 lg:row-start-9 lg:mt-1.5 lg:block lg:border-t lg:border-border lg:pt-1.5">
        <router-link
          to="/models"
          class="flex min-h-10 min-w-0 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-sm text-text-dim transition-colors hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
          :class="rail('', 'lg:flex-row lg:justify-start lg:gap-2 lg:px-2 2xl:px-2.5')"
          :title="t('header.models')"
        >
          <GearIcon class="h-5 w-5 shrink-0" :class="rail('', 'lg:h-4 lg:w-4')" />
          <span class="min-w-0 truncate" :class="rail('lg:sr-only', '')">{{ t('create.models') }}</span>
          <span class="hidden text-[10.5px] leading-none" :class="rail('lg:block', '')" aria-hidden="true">{{ t('create.rail.models') }}</span>
        </router-link>
      </div>
    </div>

    <!-- the column fits the window under the header and above the player: the form's body is its one scroll and the
         footer with Create stays in sight under it -->
    <!-- the form steps aside for the notes on a narrow window: the workspace's "Form" shows it as a drawer -->
    <div v-if="formAside && ws.formDrawer" class="fixed inset-0 z-40 bg-black/50" aria-hidden="true" @click="ws.formDrawer = false"></div>
    <div
      v-show="!fullPage && (!formAside || ws.formDrawer)"
      :class="formAside
        ? 'fixed inset-y-0 start-0 z-50 flex w-[min(480px,94vw)] min-w-0 flex-col space-y-3 overflow-y-auto border-e border-border bg-bg p-3 shadow-2xl'
        : ['relative min-w-0 space-y-3 lg:sticky lg:top-[calc(var(--header-h,4rem)+0.25rem)] lg:flex lg:h-[var(--side-max)] lg:max-h-[var(--side-max)] lg:flex-col', phoneTab === 'session' && 'max-md:hidden']"
      :role="formAside ? 'dialog' : undefined" :aria-label="formAside ? t('score.workspace.form') : undefined"
    >
      <!-- tabindex -1: a reuse moves the focus here (onReuse); the form keeps at least 16rem. The idea line is the
           sheet's own first row now (each form renders it). The named container the forms ask for: as wide as the
           column -->
      <template v-for="e in ENGINES" :key="e.id">
        <div
          v-if="opened.has(e.id)" v-show="paneShown(e.id)" :id="`create-panel-${e.id}`"
          role="tabpanel" :aria-labelledby="`create-tab-${e.id}`" tabindex="-1"
          class="@container/form scroll-mt-[calc(var(--header-h,4rem)+0.75rem)] outline-none lg:flex lg:min-h-[16rem] lg:flex-1 lg:flex-col"
        ><component :is="e.pane" /></div>
      </template>
      <RecipeDrop />
    </div>

    <!-- the sheet's inspector ("Detailed"): its own column from 1800 px, else a drawer over the session from the end
         side. Each engine's form teleports its sections into its own box here; only the shown engine's box is in
         view. Always in the page (v-show): "Simple" keeps the fields reachable for a check that opens them -->
    <div v-if="inspSheet" class="fixed inset-0 z-40 bg-black/50" aria-hidden="true" @click="hideInsp"></div>
    <aside
      v-show="inspColumn || inspDrawer" ref="inspEl" :aria-label="t('sheet.inspector')"
      :role="inspSheet ? 'dialog' : undefined" :aria-modal="inspSheet || undefined"
      :style="inspDrawer && !inspSheet && drawerBox ? { top: `${drawerBox.top}px`, height: `${drawerBox.height}px` } : undefined"
      :class="inspColumn
        ? 'min-w-0 lg:sticky lg:top-[calc(var(--header-h,4rem)+0.25rem)] lg:h-[var(--side-max)]'
        : inspSheet
          ? 'insp-drawer insp-sheet fixed inset-x-0 bottom-0 top-[max(1.5rem,env(safe-area-inset-top))] z-50'
          : ['insp-drawer fixed end-3 top-[calc(var(--header-h,4rem)+0.25rem)] h-[min(var(--side-max),calc(100dvh-var(--header-h,4rem)-0.75rem))] w-[min(400px,calc(100vw-1.5rem))] shadow-2xl lg:end-6',
             /* over the form's own drawer (the notes on a narrow window) it stands above it */
             formAside ? 'z-50' : 'z-40']"
    >
      <div v-for="e in ENGINES" v-show="e.id === engine" :id="`sheet-insp-${e.id}`" :key="e.id" class="h-full"></div>
    </aside>

    <!-- LoRA training: a long page of its own steps, it scrolls with the window -->
    <div v-if="loraMode" id="create-panel-lora" role="tabpanel" aria-labelledby="create-tab-ace_step" class="min-w-0 max-w-6xl"><LoraTrainingPage /></div>

    <!-- the pages beside the engines -->
    <div v-if="side" :key="side" class="min-w-0 max-w-3xl"><SpeechPage v-if="side === 'speech'" /><OnlineMusicPage v-else /></div>

    <!-- the notes in the session's whole place, as tall as the window under the header. From 3200 px the whole session
         stays in sight beside them: their header closes instead of going back. Under the inspector's drawer they are
         dimmed and inert, as the session is -->
    <NotesWorkspace
      v-if="notesOpen" :engine="engine" class="h-[var(--side-max)] transition-opacity lg:sticky lg:top-[calc(var(--header-h,4rem)+0.25rem)]"
      :class="inspDrawer && !inspSheet && 'pointer-events-none opacity-35'" :inert="(inspDrawer && !inspSheet) || undefined"
      :narrow="formAside" :beside="sessionBeside" :form-shown="ws.formDrawer" @toggle-form="ws.formDrawer = !ws.formDrawer"
    />

    <SessionPanel
      v-show="!fullPage && (!notesOpen || sessionBeside)" id="create-session"
      class="mt-3 scroll-mt-[calc(var(--header-h,4rem)+0.75rem)] transition-opacity lg:sticky lg:top-[calc(var(--header-h,4rem)+0.25rem)] lg:mt-0 lg:h-[var(--side-max)]"
      :class="[inspDrawer && !inspSheet && 'pointer-events-none opacity-35', phoneTab === 'song' && 'max-md:hidden']" :inert="inspDrawer || undefined"
      :loaded="loaded" @reuse="onReuse" @count="sessionCount = $event"
    />
  </div>
</template>
