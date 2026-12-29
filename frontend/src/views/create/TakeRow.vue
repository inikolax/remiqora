<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '../../stores/player'
import type { PlayerTrack } from '../../stores/player'
import { useMarksStore } from '../../stores/marks'
import { useFeaturesStore } from '../../stores/features'
import { normalizeNotesFrom, useScoreWorkspace } from '../../stores/scoreWorkspace'
import type { NotesFrom } from '../../stores/scoreWorkspace'
import { notesCardTitle, notesWhere } from '../../utils/notesFromText'
import { hasNotes as engineHasNotes, useNotesView } from '../../composables/useNotesView'
import { useAceMusicStore } from '../../stores/aceMusic'
import type { AmJob } from '../../stores/aceMusic'
import { useAceMusicLive } from '../../composables/useAceMusicLive'
import { useSingFromNotes } from '../../composables/useSingFromNotes'
import type { SingEngine } from '../../composables/useSingFromNotes'
import { downloadScore } from '../../utils/scoreExport'
import type { ScoreFormat } from '../../utils/scoreExport'
import { abcToScore } from '../../audio/score'
import { ENGINE_SHORT, useTakes } from '../../composables/useTakes'
import type { Take } from '../../composables/useTakes'
import { formatClock, formatDayTime } from '../../composables/formatCreated'
import { downloadFormat, downloadSavedTrack, setDownloadFormat } from '../../composables/useTrackDownload'
import { downloadFileName } from '../../utils/downloadName'
import type { DownloadFormat } from '../../composables/useTrackDownload'
import { useDismiss } from '../../composables/useDismiss'
import { confirmTrackDeletion } from '../../composables/useTrackUsage'
import { songName } from '../../utils/trackTitle'
import { takePercent, takeProgressText, takeStageText } from './takeStage'
import { trackBpm } from '../../utils/bpmFromText'
import { singerFromParams } from '../../utils/singer'
import { spanOf } from '../../utils/songChange'
import { useSongChangeStore } from '../../stores/songChange'
import type { ChangeSong } from '../../stores/songChange'
import { useStudioStore } from '../../stores/studio'
import { useVoiceChangeStore } from '../../stores/voiceChange'
import { useDownloadDialogStore } from '../../stores/downloadDialog'
import { studioBlock, wordsLanguage, wordsVerdict } from '../../utils/studio'
import { useAceRemix } from '../../composables/useAceRemix'
import FavoriteStar from '../../components/shared/FavoriteStar.vue'
import MiniWave from '../../components/shared/MiniWave.vue'
import StemsPanel from '../../components/shared/StemsPanel.vue'
import WordsPanel from '../../components/shared/WordsPanel.vue'
import MidiPanel from '../../components/shared/MidiPanel.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import ReuseIcon from '../../components/shared/icons/ReuseIcon.vue'
import DownloadIcon from '../../components/shared/icons/DownloadIcon.vue'
import MoreIcon from '../../components/shared/icons/MoreIcon.vue'
import TrashIcon from '../../components/shared/icons/TrashIcon.vue'
import TakeMenu from './TakeMenu.vue'
import type { TakeAction } from './TakeMenu.vue'
import StylePeek from './StylePeek.vue'

/**
 * One take inside its song's block (SongBlock), 40px high and quiet: play, "Take N" with whose notes it was sung
 * to, the waveform, the time it was made, the length, the star and a menu. The song's name and style are in the
 * block's header, not here. Repeat and download show on hover or keyboard focus; an unlit star only on hover.
 * A take being made shows how far it is and Stop; a failed or stopped one says so and offers a repeat and the bin.
 * As the column narrows the waveform goes first, then the time; the length, the star and the menu always stay.
 */
/** `n`: the take's number inside its song; `otherDay`: made on another day than the heading it sits under. */
const props = defineProps<{ take: Take; n: number; songTitle: string; several?: boolean; tracks: Map<string, PlayerTrack>; queue: PlayerTrack[]; otherDay?: boolean }>()
const emit = defineEmits<{ reuse: [take: Take] }>()
const { t } = useI18n()
const player = usePlayerStore()
const marks = useMarksStore()
const features = useFeaturesStore()
const ws = useScoreWorkspace()
const notesView = useNotesView()
const { cancel, remove, reuse, previousTime, canContinue, continueSong, hasNotes, notesOfTake, canSingNotes, takeSettings, notesSourceOf, notesFromTake } = useTakes()
const am = useAceMusicStore()
const live = useAceMusicLive()
const singFrom = useSingFromNotes()
const route = useRoute()
const router = useRouter()

const keyOf = (x: Take): string => (x.dbId != null ? `track:${x.dbId}` : x.key)

const playable = computed(() => props.take.status === 'done' && props.take.audioUrl != null)
const active = computed(() => props.take.status === 'queued' || props.take.status === 'running')
/** A take with nothing to play (failed or stopped): it says why, and its bin is shown without hovering. */
const dead = computed(() => !playable.value && !active.value)
const isCurrent = computed(() => player.isCurrent(keyOf(props.take)))
const isPlaying = computed(() => isCurrent.value && player.playing)
const fav = computed(() => marks.isFavorite(props.take.dbId))
const when = computed(() => formatDayTime(props.take.createdAt))
/** When it was made: the time alone, or "yesterday, 20:40" under a heading of another day. */
const madeLabel = computed(() => (props.otherDay
  ? `${when.value.day.charAt(0).toLocaleLowerCase()}${when.value.day.slice(1)}, ${when.value.time}`
  : when.value.time))
const takeLabel = computed(() => t('create.takeN', { n: props.n }))

/** A failed take says what happened and what to do (utils/takeError); the engine's own text stays behind a fold.
 *  A text no pattern knows is shown as it is, under a plain title. */
const failure = computed(() => (props.take.status === 'failed' ? props.take.failure : null))
/** An unknown error longer than what two lines hold for sure gets a Details toggle (the full text, readable on
 *  touch); a known one always has its fold with the engine's words. */
const longError = computed(() => failure.value != null && (failure.value.known || failure.value.raw.length > 70))
const errorOpen = ref(false)

/** What the backend is doing with a running take, in words: starting the engine, loading the model or a LoRA,
 *  saving; anything else (making it, or a word of the engine's own) is "Making". */
const stageLabel = computed(() => {
  const said = takeStageText(props.take, t)
  return listening.value ? `${said} · ${t('aceMusic.live.on')}` : said
})
const singer = computed(() => (props.take.engine === 'ace_music' ? singerFromParams(props.take.params) : null))
/** The quiet line under the bar: while the engine starts or loads, that this is normal; then, when a finished take of
 *  the same engine kept its time, how long that one took. Nothing made up when there is no such take. */
const subLine = computed(() => {
  const x = props.take
  if (x.status !== 'running') return ''
  if (x.stage === 'starting engine' || x.stage === 'loading model' || x.stage === 'loading models') return t('create.stage.firstStart')
  // whose voice it is made with (ACE Music's singer by reference)
  if (singer.value?.title) return t('aceMusic.singer.takeLine', { title: singer.value.title })
  const prev = previousTime(x)
  return prev != null ? t('create.stage.lastTook', { time: formatClock(prev) }) : ''
})
/** Once the line has shown, its place is kept for the rest of the take, so the row does not jump when it empties. */
const hadSubLine = ref(false)
watch(subLine, (v) => { if (v) hadSubLine.value = true }, { immediate: true })

// ---- ACE Music while it runs: its stage in words, Pause / Resume, and listening to what is ready ----
const amJob = computed(() => (props.take.engine === 'ace_music' ? props.take.job as AmJob : null))
const amRunning = computed(() => props.take.status === 'running' && !!amJob.value)
const amPaused = computed(() => amRunning.value && (props.take.stage ?? amJob.value?.stage) === 'paused')
const pausing = ref(false)
async function togglePause(): Promise<void> {
  if (!amJob.value || pausing.value) return
  pausing.value = true
  try { await am.pause(amJob.value.id, amPaused.value) } catch { /* the take ended meanwhile: the poll says how */ } finally { pausing.value = false }
}
// the take that is listened to keeps its stop after it is saved (its row then has another key): the audio already
// scheduled plays on
const listening = computed(() => {
  const k = live.listeningKey.value
  if (!k) return false
  return k === props.take.key || (!!amJob.value && k === `ace_music:${am.madeIn[amJob.value.id] ?? ''}`)
})
// (a song with a singer or a sound from a track is heard only when it is whole)
const canListen = computed(() => amRunning.value && !singer.value && !props.take.params.style_ref && !!amJob.value?.engineTaskId)
function toggleListen(): void {
  const id = amJob.value?.engineTaskId
  if (listening.value) live.stop()
  else if (id) void live.start(props.take.key, id)
}

// the time a take has run, for an engine that reports no progress (YuE2)
const now = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | null = null
watch(() => props.take.status === 'running', (on) => {
  if (on && !ticker) { now.value = Date.now(); ticker = setInterval(() => { now.value = Date.now() }, 1000) }
  if (!on && ticker) { clearInterval(ticker); ticker = null }
}, { immediate: true })
onBeforeUnmount(() => { if (ticker) clearInterval(ticker) })
/** The engine's percent, when it reports one; a 0% from the queue is "no report yet", not progress. */
const percent = computed(() => takePercent(props.take))
/** How far a running take is: the engine's percent, else the time it has run; nothing while it waits. */
const progressLabel = computed(() => takeProgressText(props.take, now.value))

function play(): void {
  const tr = props.tracks.get(props.take.key)
  if (tr) player.toggle(tr, props.queue)
}

const menuOpen = ref(false)
const peekOpen = ref(false)
const menuBox = ref<HTMLElement | null>(null)
const menuBtn = ref<HTMLElement | null>(null)
const peekBox = ref<HTMLElement | null>(null)
// Escape gives the focus back to ⋯, else it would fall to <body> with the menu gone
useDismiss(menuOpen, () => [menuBox.value], () => { menuOpen.value = false }, { returnTo: () => menuBtn.value })
useDismiss(peekOpen, () => [peekBox.value], () => { peekOpen.value = false }, { returnTo: () => menuBtn.value })
/** The take's own style and words (they may differ from the header's, which shows the song's newest take). */
function peekFromMenu(): void {
  peekOpen.value = true
  void nextTick(() => peekBox.value?.querySelector<HTMLElement>('[role=dialog]')?.focus())
}

/** Stopping a running take loses the minutes it has run: the first click asks ("Stop?"), the second stops. A take
 *  still waiting in the queue loses nothing and stops at once. */
const stopArmed = ref(false)
let stopTimer: ReturnType<typeof setTimeout> | null = null
function askStop(): void {
  if (stopTimer) clearTimeout(stopTimer)
  if (props.take.status !== 'running' || stopArmed.value) {
    stopArmed.value = false
    cancel(props.take)
    return
  }
  stopArmed.value = true
  stopTimer = setTimeout(() => { stopArmed.value = false }, 4000)
}
onBeforeUnmount(() => { if (stopTimer) clearTimeout(stopTimer) })

/** A tool opened from the menu, under the row: stems, MIDI, the words. */
const tool = ref<'stems' | 'midi' | 'words' | null>(null)

// ---- the words: the mark on the row, and the panel under it ----
const studio = useStudioStore()
const canVoice = computed(() => studioBlock(features.features, 'voice_change') !== 'absent')
const canWords = computed(() => studioBlock(features.features, 'words') !== 'absent')
const wordsAgain = ref(false)
/** Opened by hand, or from the menu to be checked. */
const wordsAuto = ref(false)
/** Every opening from the menu is a new panel: it starts what it was opened for. */
const wordsTurn = ref(0)
const wordsMark = computed<{ text: string; warn: boolean } | null>(() => {
  const id = props.take.dbId
  if (id == null) return null
  if (studio.going('words', id)) return { text: t('words.mark.going'), warn: false }
  const found = studio.words[id]
  if (found) {
    const languages = studio.info?.languages ?? {}
    const v = wordsVerdict(found, wordsLanguage(props.take.params, props.take.lyrics, languages), languages)
    if (v === 'silent') return null
    if (v === 'language') return { text: t('words.mark.language'), warn: true }
    if (v === 'other') return { text: t(found.lyrics ? 'words.mark.other' : 'words.mark.heard'), warn: !!found.lyrics }
  }
  const n = studio.counts[id]
  if (!n || !n.total) return null
  return n.bad ? { text: t('words.bad', { n: n.bad }, n.bad), warn: true } : { text: t('words.mark.clear'), warn: false }
})
function openWords(again = false): void {
  wordsAgain.value = again
  wordsAuto.value = true
  wordsTurn.value++
  tool.value = 'words'
}
function toggleWords(): void {
  if (tool.value === 'words') { tool.value = null; return }
  wordsAgain.value = false
  wordsAuto.value = false
  tool.value = 'words'
}
const wordsBtn = ref<HTMLElement | null>(null)
function closeTool(): void {
  const back = tool.value === 'words' && wordsBtn.value ? wordsBtn.value : menuBtn.value
  tool.value = null
  back?.focus()
}

/** The song's name as the header shows it, with the take's number when the song has several takes. */
function fileTitle(): string {
  const x = props.take
  const song = props.songTitle || songName(x.title, x.style, x.lyrics).name || t('create.untitled')
  return props.several ? t('create.takeTitle', { title: song, n: props.n }) : song
}
/** "Other…": everything else the take can be saved as. The window gives the focus back to ⋯. */
function downloadOther(): void {
  const x = props.take
  if (x.dbId == null) return
  menuBtn.value?.focus()
  downloads.open([{ id: x.dbId, title: fileTitle(), origin: x.voiced ? 'editor' : x.engine, durationSec: x.durationSec }])
}
/** A saved take through the server (the remembered format, or the one picked in the menu, which is then
 *  remembered); an unsaved one as its raw file. */
function download(format?: DownloadFormat): void {
  const x = props.take
  if (!x.audioUrl) return
  const title = fileTitle()
  if (x.dbId != null) {
    if (format) setDownloadFormat(format)
    void downloadSavedTrack(x.dbId, title)
    return
  }
  const a = document.createElement('a')
  a.href = x.audioUrl
  a.download = downloadFileName(title, /\.(\w{2,5})$/.exec(x.filename ?? '')?.[1] ?? 'wav')
  a.click()
}
const downloadLabel = computed(() => (props.take.dbId != null
  ? t('create.downloadAs', { format: downloadFormat.value.toUpperCase() })
  : t('trackCard.downloadTagged')))
function repeat(): void {
  reuse(props.take, props.n)
  emit('reuse', props.take)
}
/** "Continue the song": like a repeat, and the YuE2 form then makes continuations of this take. */
function continueTake(): void {
  continueSong(props.take, props.n)
  emit('reuse', props.take)
}
/** Notes to open: the ones YuE2 wrote for the take, or the ones it was given. */
const hasScore = computed(() => hasNotes(props.take))
/** YuE2 wrote the take's notes itself (the engine's .abc was kept). */
const wroteScore = computed(() => props.take.engine === 'yue2' && (props.take.job as { abcPlan?: string | null }).abcPlan != null)
/** Whose notes a YuE2 take was sung to: the form's ('own', they went with the request, so a take being made shows
 *  it too), the ones YuE2 wrote for it ('yue'), or none. A continuation is sung to its source take's notes and gets
 *  no mark of its own. */
const notesOf = computed<'own' | 'yue' | null>(() => {
  if (props.take.engine !== 'yue2' || dead.value) return null
  const p = props.take.params as { abc?: unknown; continues?: unknown }
  if (p.continues != null) return null
  if (typeof p.abc === 'string' && p.abc.trim()) return 'own'
  return playable.value && wroteScore.value ? 'yue' : null
})
/** By which notes a take was sung to the form's notes (a YuE2 take given notes, an ACE Music take sung by notes): where
 *  they came from as the form said it when it was made (`notes_from`, kept with the take); a take from before that is
 *  "your notes". Null when the take was not sung to given notes. */
const sungFrom = computed<NotesFrom | null>(() => {
  const x = props.take
  const p = x.params as { notes_from?: unknown; by_notes?: unknown }
  if (x.engine === 'yue2' ? notesOf.value !== 'own' : !(x.engine === 'ace_music' && !dead.value && p.by_notes === true)) return null
  return p.notes_from ? normalizeNotesFrom(p.notes_from) : { kind: 'own' }
})
/** The row's mark for it: "by notes · from take 3", "by notes · “Wind”", "your notes", "YuE2 notes". */
/** An ACE Music take sung by a score with no notes in either voice (a song without words over notes with no instrument
 *  part): only the chords, the tempo and the key reached the engine, so the row says that rather than "by your notes". */
const chordsOnly = computed(() => !!sungFrom.value && props.take.engine === 'ace_music' && (props.take.params as { notes_chords_only?: unknown }).notes_chords_only === true)
const sungFromText = computed(() => {
  const f = sungFrom.value
  if (!f) return ''
  if (chordsOnly.value) return t('create.notes.byChords')
  if (f.kind === 'take') return f.n != null ? t('create.notes.byTake', { n: f.n }) : t('create.notes.byTakeAny')
  if (f.kind === 'track') return t('create.notes.byTrack', { title: f.title })
  if (f.kind === 'yue') return t('create.notes.byYue')
  if (f.kind === 'ace') return t('create.notes.byAce')
  return t('create.notes.byOwn')
})
/** The mark in parts: what never gives way ("by notes · «", "»") and the source track's name, which may be long (a
 *  file name) and truncates with an ellipsis, so a long one never runs over the stage text or the waveform. */
const sungFromParts = computed<{ pre: string; name: string; post: string }>(() => {
  const f = sungFrom.value
  if (f?.kind !== 'track' || chordsOnly.value) return { pre: sungFromText.value, name: '', post: '' }
  const MARK = '\u0000'
  const [pre, post = ''] = t('create.notes.byTrack', { title: MARK }).split(MARK)
  return { pre, name: f.title, post }
})
const sungFromTip = computed(() => (chordsOnly.value ? t('create.notes.byChordsTip') : sungFrom.value?.kind === 'own' ? t('create.notes.byOwnTip') : sungFrom.value ? notesCardTitle(sungFrom.value, t) : ''))
/** "See the notes": the take's score in Create's notes workspace, view-only (listen, compare); the form's notes stay as
 *  they are until "Sing to these notes". */
async function openNotes(): Promise<void> {
  const x = props.take
  try {
    const abc = await notesOfTake(x)
    if (!abc) { sayNoNotes(); return }
    const name = props.songTitle || songName(x.title, x.style, x.lyrics).name || t('create.untitled')
    ws.openCopy({
      key: x.key, title: t('create.notes.takeTitle', { title: name, n: props.n }), song: name, trackTitle: x.title, n: props.n, lyrics: x.lyrics, style: x.style,
      trackId: x.dbId, engine: x.engine, from: notesFromTake(x, props.n), settings: canSingNotes(x) ? takeSettings(x) : null,
    }, abc)
    void notesView.open({ keepCopy: true, engine: engineHasNotes(x.engine) ? x.engine : undefined })
  } catch {
    // no score kept for this take: nothing to open
    sayNoNotes()
  }
}

/** A take with no notes after all says so here (no notice system in the app). */
const noNotes = ref(false)
let noNotesTimer: ReturnType<typeof setTimeout> | null = null
function sayNoNotes(): void {
  noNotes.value = true
  if (noNotesTimer) clearTimeout(noNotesTimer)
  noNotesTimer = setTimeout(() => { noNotes.value = false }, 5000)
  void nextTick(() => menuBtn.value?.focus())
}
onBeforeUnmount(() => { if (noNotesTimer) clearTimeout(noNotesTimer) })

/** "Sing to these notes ▸ YuE2 · ACE": the take's notes, words and style go into that engine's form (undoable), the
 *  notes sung; Create there sings them. The notes are fetched first, one fetch at a time. */
const singBusy = ref(false)
async function singTake(engine: SingEngine): Promise<void> {
  if (singBusy.value) return
  singBusy.value = true
  try {
    const src = await notesSourceOf(props.take, props.n, props.songTitle)
    if (!src) { sayNoNotes(); return }
    await singFrom.sing(src, engine)
  } catch {
    sayNoNotes()
  } finally {
    singBusy.value = false
  }
}
/** The engines that can sing this take's notes (installed ones), none when the take's notes are only looked at. */
const singEngines = computed<SingEngine[]>(() => (canSingNotes(props.take) && !singBusy.value
  ? (['yue2', 'ace_music'] as SingEngine[]).filter((e) => features.has(e === 'yue2' ? 'yue2' : 'aceMusic'))
  : []))

/** The notes group's heading: how many bars (read once the menu opens) and who wrote them. */
const BARS = new Map<string, number>()
const scoreBars = ref<number | null>(null)
watch(menuOpen, async (open) => {
  if (!open || !hasScore.value) return
  const x = props.take
  const known = BARS.get(x.key)
  if (known != null) { scoreBars.value = known; return }
  try {
    const abc = await notesOfTake(x)
    const bars = abc.trim() ? abcToScore(abc).score.bars : 0
    BARS.set(x.key, bars)
    if (props.take.key === x.key) scoreBars.value = bars
  } catch { /* no notes after all: the heading says only who */ }
})
const notesWho = computed(() => {
  const x = props.take
  // sung to notes that came from somewhere: from where ("from take 1", "written by YuE2")
  if (sungFrom.value && sungFrom.value.kind !== 'own') return notesWhere(sungFrom.value, t)
  if (x.engine === 'ace_music') return t((x.params as { by_notes?: unknown }).by_notes === true ? 'create.menu.notesBy.own' : 'create.menu.notesBy.ace')
  if (notesOf.value === 'own') return t('create.menu.notesBy.own')
  return t('create.menu.notesBy.yue')
})
const notesHead = computed(() => [scoreBars.value ? t('score.chips.bars', { n: scoreBars.value }, scoreBars.value) : '', notesWho.value].filter(Boolean).join(' · '))

/** Deleting takes two clicks on the same button: the first turns it into a red "Delete?" for a few seconds. */
const armed = ref(false)
let disarmTimer: ReturnType<typeof setTimeout> | null = null
async function deleteTake(): Promise<void> {
  if (props.take.dbId != null && !(await confirmTrackDeletion([props.take.dbId], t))) return
  if (isCurrent.value) player.close()
  void remove(props.take)
}
function askDelete(): void {
  if (disarmTimer) clearTimeout(disarmTimer)
  if (armed.value) {
    armed.value = false
    void deleteTake()
    return
  }
  armed.value = true
  disarmTimer = setTimeout(() => { armed.value = false }, 4000)
}
onBeforeUnmount(() => { if (disarmTimer) clearTimeout(disarmTimer) })
const binLabel = computed(() => (props.take.dbId != null
  ? (armed.value ? t('create.toTrashConfirm') : t('create.toTrash'))
  : (armed.value ? t('trackCard.confirmDelete') : t('trackCard.deleteTrack'))))

/** The take's notes as a file (ABC as written, MIDI or MusicXML). */
async function saveScore(format: ScoreFormat): Promise<void> {
  try {
    const abc = await notesOfTake(props.take)
    if (abc) downloadScore(abc, props.take.filename || props.songTitle || 'score', format)
  } catch { /* no score kept for this take */ }
}
/** "Cover with ACE Music": ACE Music's form, set to follow this take's notes (its words in the form, the style left
 *  to write). */
async function coverTake(): Promise<void> {
  const x = props.take
  if (x.dbId == null) return
  am.requestCover({ trackId: x.dbId, title: props.songTitle || songName(x.title, x.style, x.lyrics).name || t('create.untitled'), origin: x.engine }, x.lyrics)
  try { localStorage.setItem('remiqora_create_engine', 'ace_music') } catch { /* private window */ }
  await router.replace({ name: 'create', query: { ...route.query, engine: 'ace_music' } })
  await nextTick()
  document.getElementById('create-panel-ace_music')?.focus()
}

// ---- "Change the song", its comparison with the original and "Remix" (views/ace-music/SongChangeDialog) ----
const change = useSongChangeStore()
const voice = useVoiceChangeStore()
const downloads = useDownloadDialogStore()
const { remix } = useAceRemix()
function changeSong(): ChangeSong {
  const x = props.take
  return {
    trackId: x.dbId as number, title: x.title, name: props.songTitle || songName(x.title, x.style, x.lyrics).name || t('create.untitled'), n: props.n,
    // (with another voice it is a file to ACE Music, whichever engine made the song)
    origin: x.voiced ? 'editor' : x.engine, durationSec: x.durationSec, hasNotes: hasScore.value, lyrics: x.lyrics, caption: x.style, params: x.params,
  }
}
function openChange(what: 'change' | 'compare' | 'remix'): void {
  if (props.take.dbId == null) return
  // the menu's item is gone: the window gives the focus back to ⋯
  menuBtn.value?.focus()
  if (what === 'compare' && props.take.voiced) void voice.openCompare(changeSong())
  else if (what === 'remix') void remix(changeSong())
  else if (what === 'compare') void change.openCompare(changeSong())
  // a take that is playing: the passage starts where it is
  else void change.openFor(changeSong(), { at: isCurrent.value && player.time > 0 ? player.time : null })
}
/** What the take was made of another one by: a changed part, a new end, another version, a remix. */
const madeBy = computed<{ text: string; tip: string } | null>(() => {
  const x = props.take
  if (x.voiced) { const text = t('aceMusic.voice.mark', { title: x.voiced.title || t('aceMusic.singer.someSong') }); return { text, tip: text } }
  if (x.engine !== 'ace_music') return null
  const p = x.params as { remix_of?: unknown; remix_title?: unknown }
  if (p.remix_of != null) {
    const text = t('aceMusic.change.mark.remix')
    return { text, tip: typeof p.remix_title === 'string' && p.remix_title ? `${t('aceMusic.change.factRemix')}: ${p.remix_title}` : text }
  }
  const span = spanOf(x.params)
  if (!span) return null
  const text = t(`aceMusic.change.mark.${span.kind}`)
  if (span.kind === 'variation' || span.kind === 'bars') return { text, tip: text }
  const to = span.kind === 'insert' ? span.newTo : span.oldTo
  return { text, tip: t('aceMusic.change.markOf', { what: text, where: `${formatClock(span.from)}${to != null ? `–${formatClock(to)}` : ''}` }) }
})

function act(what: TakeAction, format?: DownloadFormat | ScoreFormat | SingEngine): void {
  menuOpen.value = false
  if (what === 'change' || what === 'compare' || what === 'remix') openChange(what)
  else if (what === 'voice') { menuBtn.value?.focus(); if (props.take.dbId != null) voice.openFor(changeSong()) }
  else if (what === 'words' || what === 'wordsAgain') { openWords(what === 'wordsAgain'); void nextTick(() => menuBtn.value?.focus()) }
  else if (what === 'other') downloadOther()
  else if (what === 'cover') void coverTake()
  else if (what === 'sing') void singTake(format === 'ace_music' ? 'ace_music' : 'yue2')
  else if (what === 'score') { void saveScore((format as ScoreFormat) || 'abc'); void nextTick(() => menuBtn.value?.focus()) }
  else if (what === 'reuse') repeat()
  else if (what === 'continue') continueTake()
  else if (what === 'notes') void openNotes()
  else if (what === 'style') peekFromMenu()
  else if (what === 'delete') void deleteTake()
  else {
    // the item that had the focus is gone with the menu: ⋯ gets it back (reuse moves it to the form)
    if (what === 'download') download(format as DownloadFormat | undefined)
    else if (what === 'stems' || what === 'midi') tool.value = what
    void nextTick(() => menuBtn.value?.focus())
  }
}
const ICON_BTN = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1'
const BIN = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-status-failed/10 hover:text-status-failed focus-visible:outline-2 focus-visible:outline-accent1'
const BIN_ARMED = 'flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-status-failed/15 px-2 text-xs font-medium text-status-failed focus-visible:outline-2 focus-visible:outline-accent1'
/** The notes mark: it may carry a track's name, so it shrinks down to its fixed words, the name truncating. */
const BADGE_OWN_FIT = 'inline-flex min-w-0 max-w-full whitespace-nowrap rounded-md bg-status-done/10 px-1.5 py-px text-xs text-status-done'
const BADGE_YUE = 'shrink-0 whitespace-nowrap rounded-md px-1 py-px text-xs text-text-dim'
</script>

<template>
  <div class="take-row relative border-t border-border/70" :class="isCurrent ? 'is-current' : ''">
    <div
      class="-mx-2 flex min-h-10 items-center gap-3 rounded px-3.5 transition-colors motion-reduce:transition-none"
      :class="[dead ? 'py-1.5' : '', isCurrent ? 'bg-accent1/[0.07]' : 'hover:bg-panel-2']"
    >
      <!-- play; while it is made a clock (waiting) or a spinner; failed a "!", stopped a square: a mark, not only a colour -->
      <button
        v-if="playable" type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
        :class="isPlaying ? 'accent-gradient text-white' : 'bg-panel-2 text-text hover:bg-border'"
        :aria-label="isPlaying ? t('create.pause') : t('create.play')" :title="isPlaying ? t('create.pause') : t('create.play')" @click="play"
      >
        <PauseIcon v-if="isPlaying" class="h-3.5 w-3.5" />
        <PlayIcon v-else class="h-3.5 w-3.5" />
      </button>
      <span v-else class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-panel-2" :class="dead ? 'mt-0.5 self-start' : ''" aria-hidden="true">
        <span v-if="take.status === 'running'" class="h-3 w-3 animate-spin rounded-full border-[1.5px] border-status-running/30 border-t-status-running motion-reduce:animate-none"></span>
        <svg v-else-if="take.status === 'queued'" viewBox="0 0 24 24" class="h-3.5 w-3.5 text-status-running" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
        <svg v-else-if="take.status === 'failed'" viewBox="0 0 24 24" class="h-3.5 w-3.5 text-status-failed" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
        <svg v-else viewBox="0 0 24 24" class="h-3 w-3 text-text-dim" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
      </span>

      <!-- "Take N" and whose notes it was sung to; at least a fixed width beside the waveform, so the waves line up,
           at most 40% of the row, so a long source name never runs over the stage text or the waveform. When the row is
           narrow the waveform gives way first (it shrinks, under 34rem it hides), then the time of day; in the badge
           only the track's name truncates, its words («по нотам», «по вашим нотам») stay whole -->
      <div
        class="flex min-w-0 items-center gap-2.5"
        :class="[playable ? `flex-1 @[34rem]:flex-initial @2xl:min-w-48 ${wordsMark && (madeBy || sungFrom) ? '@[34rem]:max-w-[56%]' : '@[34rem]:max-w-[40%]'}` : 'max-w-[40%] shrink @2xl:min-w-48', dead ? 'self-start pt-1.5' : '']"
      >
        <span class="shrink-0 whitespace-nowrap text-[13px] font-medium text-text">{{ takeLabel }}</span>
        <span v-if="sungFrom" :class="[BADGE_OWN_FIT, playable ? '' : 'hidden @md:inline-flex']" :title="sungFromTip">
          <span class="shrink-0">{{ sungFromParts.pre }}</span><template v-if="sungFromParts.name"><span dir="auto" class="min-w-0 truncate">{{ sungFromParts.name }}</span><span class="shrink-0">{{ sungFromParts.post }}</span></template>
        </span>
        <span v-else-if="notesOf === 'yue'" :class="BADGE_YUE" :title="t('create.notes.byYueTip')">{{ t('create.notes.byYue') }}</span>
        <span v-if="madeBy" class="min-w-0 truncate rounded-md px-1 py-px text-xs text-text-dim" :class="!playable ? 'hidden @md:inline' : wordsMark ? 'hidden @[34rem]:inline' : ''" :title="madeBy.tip">{{ madeBy.text }}</span>
        <!-- what the check of its words said; a press shows the lines under the row -->
        <button
          v-if="playable && wordsMark" ref="wordsBtn" type="button" class="inline-flex min-h-6 min-w-0 items-center rounded-md px-1.5 text-xs hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1"
          :class="wordsMark.warn ? 'bg-status-queued/10 text-status-queued' : 'text-text-dim'" :aria-expanded="tool === 'words'" :title="wordsMark.text" @click="toggleWords"
        ><span class="min-w-0 truncate">{{ wordsMark.text }}</span></button>
      </div>

      <!-- ===== a playable take ===== -->
      <template v-if="playable">
        <div class="hidden h-[22px] min-w-0 flex-1 @[34rem]:block">
          <MiniWave
            :src="take.audioUrl!" class="!h-[22px]" :progress="isCurrent ? player.progress : null" :seekable="isCurrent"
            :duration="take.durationSec" :label="isCurrent ? t('create.position') : takeLabel" @seek="player.seek"
          />
        </div>
        <span
          class="hidden shrink-0 whitespace-nowrap text-end text-xs tabular-nums text-text-dim/80 @xl:inline @2xl:min-w-[2.75rem]"
          :title="`${ENGINE_SHORT[take.engine]}, ${when.full}`"
        >{{ madeLabel }}</span>
        <span class="w-9 shrink-0 text-end text-[13px] tabular-nums text-text">{{ formatClock(take.durationSec) }}</span>
        <button
          v-if="listening" type="button" :class="[ICON_BTN, 'bg-accent1/15 text-text']" aria-pressed="true"
          :title="t('aceMusic.live.stop')" :aria-label="t('aceMusic.live.stop')" @click="toggleListen"
        ><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg></button>
        <span class="flex w-7 shrink-0 justify-center"><FavoriteStar :track-id="take.dbId" class="!h-7 !w-7" :class="fav ? '' : 'quiet'" /></span>
        <span class="acts hidden shrink-0 items-center gap-0.5 @md:flex">
          <button type="button" :class="ICON_BTN" :title="t('create.reuseInForm')" :aria-label="t('create.reuseInForm')" @click="repeat"><ReuseIcon class="h-4 w-4" /></button>
          <button type="button" :class="ICON_BTN" :title="downloadLabel" :aria-label="downloadLabel" @click="download()"><DownloadIcon class="h-4 w-4" /></button>
        </span>
      </template>

      <!-- ===== a take being made: how far, over a thin line, and Stop ===== -->
      <template v-else-if="active">
        <div class="flex min-w-0 flex-1 flex-col gap-1.5 @2xl:max-w-[24rem]">
          <p class="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs text-text-dim">
            <span class="truncate">
              <template v-if="take.status === 'running'">
                <span class="font-medium text-text">{{ stageLabel }}</span><template v-if="progressLabel">{{ t('create.progressSep') }}<span class="tabular-nums">{{ progressLabel }}</span></template>
              </template>
              <span v-else class="font-medium text-text">{{ t('create.queued') }}</span>
            </span>
            <!-- an ACE-Step batch is one row until it is done -->
            <span v-if="take.pending > 1" class="shrink-0 tabular-nums">×{{ take.pending }}</span>
          </p>
          <div
            v-if="take.status === 'running'" class="relative h-[3px] overflow-hidden rounded-full bg-border/70" role="progressbar"
            :aria-label="stageLabel" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="percent != null ? Math.round(percent) : undefined"
            :aria-valuetext="progressLabel || undefined"
          >
            <span v-if="percent != null" class="absolute inset-y-0 start-0 rounded-full bg-status-running transition-[width] motion-reduce:transition-none" :style="{ width: `${percent}%` }"></span>
            <span v-else class="indeterminate absolute inset-y-0 rounded-full bg-status-running"></span>
          </div>
          <!-- one fixed-height line, truncated: the note while the engine starts, then the last take's time -->
          <p v-if="take.status === 'running' && (subLine || hadSubLine)" class="h-4 truncate text-[11.5px] leading-4 text-text-dim/80" :title="subLine || undefined">{{ subLine }}</p>
        </div>
        <!-- ACE Music: listen to what is ready while it is made, and Pause / Resume -->
        <span v-if="amRunning || listening" class="ms-auto flex shrink-0 items-center gap-0.5">
          <button
            v-if="canListen || listening" type="button" :class="[ICON_BTN, listening ? 'bg-accent1/15 text-text' : '']" :aria-pressed="listening"
            :title="listening ? t('aceMusic.live.stop') : t('aceMusic.live.start')" :aria-label="listening ? t('aceMusic.live.stop') : t('aceMusic.live.start')" @click="toggleListen"
          ><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg></button>
          <button
            v-if="amRunning" type="button" :class="ICON_BTN" :disabled="pausing"
            :title="amPaused ? t('aceMusic.resume') : t('aceMusic.pause')" :aria-label="amPaused ? t('aceMusic.resume') : t('aceMusic.pause')" @click="togglePause"
          ><PlayIcon v-if="amPaused" class="h-3.5 w-3.5" /><PauseIcon v-else class="h-3.5 w-3.5" /></button>
        </span>
        <button
          type="button" class="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs focus-visible:outline-2 focus-visible:outline-accent1"
          :class="[amRunning || listening ? '' : 'ms-auto', stopArmed ? 'bg-status-failed/15 font-medium text-status-failed' : 'text-text-dim hover:bg-panel-2 hover:text-status-failed']"
          :title="stopArmed ? t('create.stopConfirm') : t('create.stop')" @click="askStop" @blur="stopArmed = false"
        >
          <svg v-if="!stopArmed" viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          {{ stopArmed ? t('create.stopAsk') : t('create.stop') }}
        </button>
      </template>

      <!-- ===== failed or stopped: what happened, a repeat, the bin in sight ===== -->
      <template v-else>
        <div class="min-w-0 flex-1 pt-1 text-xs" :class="take.status === 'failed' ? 'text-status-failed' : 'text-text-dim'">
          <!-- a known error: what happened and what to do, the engine's words behind a fold -->
          <template v-if="failure?.known">
            <p class="min-w-0 break-words font-medium">{{ t(failure.title, failure.params) }}</p>
            <p class="min-w-0 break-words text-text-dim">
              {{ t(failure.advice, failure.params) }}
              <router-link
                v-if="failure.link" :to="failure.link.to"
                class="whitespace-nowrap rounded text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
              >{{ t(failure.link.label) }}</router-link>
            </p>
            <p v-if="errorOpen" class="mt-1 max-h-48 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-md bg-panel-2 p-2 font-mono text-[11.5px] text-text-dim">{{ failure.raw }}</p>
          </template>
          <!-- an unknown one: a plain title and the engine's text in two lines, all of it behind Details (a hover
               title alone is unreadable on touch) -->
          <template v-else-if="failure">
            <p class="min-w-0 break-words font-medium">{{ t(failure.title, failure.params) }}</p>
            <p class="min-w-0 break-words text-text-dim" :class="errorOpen ? 'whitespace-pre-wrap' : 'line-clamp-2'">{{ failure.raw }}</p>
          </template>
          <p v-else class="min-w-0 break-words" :class="take.status !== 'failed' ? 'truncate' : ''">
            {{ take.status === 'failed' ? t('create.failed') : t('create.stopped') }}
          </p>
          <div class="flex flex-wrap items-center gap-x-3">
            <button
              v-if="longError" type="button" class="min-h-6 rounded text-text-dim underline-offset-2 hover:text-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
              :aria-expanded="errorOpen" @click="errorOpen = !errorOpen"
            >{{ failure?.known ? (errorOpen ? t('create.errors.hideRaw') : t('create.errors.showRaw')) : (errorOpen ? t('create.lessDetails') : t('create.details')) }}</button>
            <!-- no resubmit of its own: the take's settings go into the form, Create makes it again -->
            <button
              type="button" class="inline-flex min-h-6 items-center gap-1 rounded text-start text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
              @click="repeat"
            ><ReuseIcon class="h-3.5 w-3.5" />{{ t('create.reuseInForm') }}</button>
          </div>
        </div>
        <button
          type="button" class="self-start" :class="armed ? BIN_ARMED : BIN" :title="binLabel" :aria-label="binLabel"
          @click="askDelete" @blur="armed = false"
        ><TrashIcon class="h-4 w-4" /><span v-if="armed">{{ t('create.deleteAsk') }}</span></button>
      </template>

      <div v-if="!active" ref="menuBox" class="relative shrink-0" :class="dead ? 'self-start' : ''">
        <button
          ref="menuBtn" type="button" :class="[ICON_BTN, menuOpen ? 'bg-panel-2 text-text' : '']"
          :aria-expanded="menuOpen" aria-haspopup="menu" :title="t('create.takeMenu', { n })" :aria-label="t('create.takeMenu', { n })" @click="menuOpen = !menuOpen"
        ><MoreIcon class="h-4 w-4" /></button>
        <TakeMenu
          v-if="menuOpen" :take="take" :n="n" :has-score="hasScore"
          :can-midi="take.engine !== 'stable_audio'" :can-continue="canContinue(take)" :sing-engines="singEngines" :notes-head="notesHead"
          :can-cover="features.has('aceMusic')" :changed="spanOf(take.params) != null || !!take.voiced" :can-voice="canVoice" :can-words="canWords" :checked="take.dbId != null && !!(studio.counts[take.dbId] || studio.words[take.dbId])" @act="act"
        />
        <div v-if="peekOpen" ref="peekBox" class="absolute end-0 top-full z-30 mt-1">
          <StylePeek :style-text="take.style" :lyrics="take.lyrics" />
        </div>
      </div>
    </div>

    <p v-if="noNotes" class="px-1.5 pb-2 ps-11 text-xs text-text-dim" role="status">{{ t('create.menu.noNotes') }}</p>

    <div v-if="tool && take.dbId != null" class="relative mb-2.5 mt-1">
      <button type="button" class="absolute end-2 top-2 z-10 rounded-md px-1.5 text-text-dim hover:text-text" :aria-label="t('create.closeTool')" :title="t('create.closeTool')" @click="closeTool">✕</button>
      <WordsPanel v-if="tool === 'words'" :key="`${take.dbId}-${wordsTurn}`" :song="changeSong()" :auto="wordsAuto" :again="wordsAgain" class="pe-9" @close="closeTool" />
      <StemsPanel v-else-if="tool === 'stems'" :track-id="take.dbId" :title="take.title" :lyrics="take.lyrics" :model="take.engine" :bpm="trackBpm(take.params, take.style, take.title)" />
      <MidiPanel v-else-if="tool === 'midi'" :track-id="take.dbId" :bpm="trackBpm(take.params, take.style, take.title)" />
    </div>
  </div>
</template>

<style scoped>
/* with a mouse, repeat, download and an unlit star wait for the pointer (or the keyboard); their place is kept */
@media (hover: hover) {
  .quiet, .acts { opacity: 0; transition: opacity 0.12s; }
  .take-row:hover .quiet, .take-row:focus-within .quiet, .take-row.is-current .quiet,
  .take-row:hover .acts, .take-row:focus-within .acts { opacity: 1; }
}
/* the lit row (playing, or under the pointer) is a rounded box 8px from the card's edges, like the card's own
   padding below the last take, with corners concentric to the card's (12px - 8px): the divider lines next to it give way */
.take-row.is-current, .take-row.is-current + .take-row { border-top-color: transparent; }
@media (hover: hover) {
  .take-row:hover, .take-row:hover + .take-row { border-top-color: transparent; }
}
/* no hover on a touch screen: the menu has everything */
@media (hover: none) {
  .acts { display: none; }
}
/* a running take with no percent: a short segment sliding along the line */
.indeterminate { width: 30%; animation: take-slide 1.6s ease-in-out infinite; }
@keyframes take-slide {
  from { inset-inline-start: -30%; }
  to { inset-inline-start: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .quiet, .acts { transition: none; }
  /* still: the whole line, faint, says "working" without moving */
  .indeterminate { animation: none; width: 100%; inset-inline-start: 0; opacity: 0.45; }
}
</style>
