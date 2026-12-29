import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { claimPlayback, releasePlaybackIfCurrent } from './audioPlayback'
import { samePlace } from '../utils/songChange'
import type { ChangeSpan } from '../utils/songChange'

/** A version to hear: `original` or one of the new takes. */
export interface HeardVersion { src: string; original: boolean }
export type Join = 'start' | 'end'

/** Around a join: seconds before and after it. */
const AROUND_S = 3

/**
 * The original and what was made of it, switched at the same place of the song. Their lengths may differ (a part cut out
 * or put in), so this is not useTakeCompare's one clock for all: each version waits in its own <audio>, one plays, and a
 * switch goes on in the other from the place that matches (utils/songChange samePlace). A join is played as a few seconds
 * around it, over and over when `loop` is on.
 */
export function useVersions(list: () => HeardVersion[], span: () => ChangeSpan | null) {
  const els: HTMLAudioElement[] = []
  const active = ref(0)
  const playing = ref(false)
  const time = ref(0)
  const loop = ref(false)
  /** The join being played; null: the whole song. */
  const join = ref<Join | null>(null)
  let timer: ReturnType<typeof setInterval> | null = null

  /** Where a join is in a version; null when it has none there. */
  function joinAt(i: number, which: Join): number | null {
    const s = span()
    if (!s || s.kind === 'variation' || s.kind === 'bars') return null
    if (which === 'start') return s.from
    return list()[i]?.original ? s.oldTo : s.newTo
  }
  const hasEnd = computed(() => { const s = span(); return !!s && s.kind !== 'cut' && joinAt(0, 'end') != null })

  function stopTimer(): void { if (timer) clearInterval(timer); timer = null }
  function build(): void {
    teardown()
    for (const v of list()) {
      const el = new Audio()
      el.preload = 'auto'
      el.src = v.src
      // paused from outside (another player started), or at its end
      el.addEventListener('pause', () => { if (playing.value && els[active.value] === el && !el.ended) { playing.value = false; stopTimer() } })
      el.addEventListener('ended', () => { if (els[active.value] === el) { playing.value = false; stopTimer(); join.value = null; time.value = 0 } })
      els.push(el)
    }
    if (active.value >= els.length) active.value = 0
  }
  function teardown(): void {
    playing.value = false
    stopTimer()
    for (const el of els) { el.pause(); releasePlaybackIfCurrent(el); el.removeAttribute('src'); el.load() }
    els.length = 0
    time.value = 0
    join.value = null
  }
  function tick(): void {
    const el = els[active.value]
    if (!el || el.seeking || el.readyState < 1) return
    time.value = el.currentTime
    const at = join.value ? joinAt(active.value, join.value) : null
    if (at == null || el.currentTime < at + AROUND_S) return
    if (loop.value) el.currentTime = Math.max(0, at - AROUND_S)
    else pause()
  }
  function start(at: number): void {
    const el = els[active.value]
    if (!el) return
    time.value = at
    // (before the metadata is in, this is where it starts from)
    el.currentTime = at
    playing.value = true
    claimPlayback(el)
    void el.play().catch(() => { if (els[active.value] === el) { playing.value = false; stopTimer() } })
    stopTimer()
    timer = setInterval(tick, 40)
  }
  function pause(): void {
    playing.value = false
    stopTimer()
    els[active.value]?.pause()
  }
  function toggle(): void {
    if (playing.value) { pause(); return }
    join.value = null
    start(time.value)
  }
  function playJoin(which: Join): void {
    if (playing.value && join.value === which) { pause(); return }
    const at = joinAt(active.value, which)
    if (at == null) return
    join.value = which
    start(Math.max(0, at - AROUND_S))
  }
  function pick(i: number): void {
    if (i === active.value || !els[i]) return
    const v = list()
    const s = span()
    const was = active.value
    let to = time.value
    const [a, b] = join.value ? [joinAt(was, join.value), joinAt(i, join.value)] : [null, null]
    // a join: as far from it in the other version; else the same place of the song
    if (a != null && b != null) to = b + (to - a)
    else if (s && v[was].original !== v[i].original) to = samePlace(to, s, v[was].original)
    const on = playing.value
    playing.value = false
    els[was].pause()
    active.value = i
    time.value = Math.max(0, to)
    if (on) start(time.value)
  }
  function seek(sec: number): void {
    join.value = null
    time.value = Math.max(0, sec)
    if (playing.value) start(time.value)
  }

  watch(() => list().map((x) => x.src).join('|'), () => { active.value = 0; build() }, { immediate: true })
  onBeforeUnmount(teardown)
  return { active, playing, time, loop, join, hasEnd, toggle, playJoin, pick, seek, pause }
}
