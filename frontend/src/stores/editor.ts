import { acceptHMRUpdate, defineStore } from 'pinia'
import * as projectsApi from '../api/projects'
import { defaultChannelSettings, defaultMasterSettings } from '../audio/mixerEngine'
import type { ChannelSettings, MasterSettings } from '../audio/mixerEngine'
import { clipDuration, clipEnd, projectDuration, stretchFactor } from '../audio/timelineTypes'
import type { Clip, SnapResolution, TimelineLane, TimelineProject } from '../audio/timelineTypes'
import { defaultLoopEnd, firstFreeStart, normalizeProject, numberedName } from '../audio/timelineMath'
import { keepsNotesWhole, linkedPatch, loopPatch, newLaneSound, readLaneSound, splitNotes } from '../audio/noteClips'
import type { LaneSound, NoteLaneKind } from '../audio/noteClips'
import { freezeOrigin, readFrozen, unfreezeClips } from '../audio/laneFreeze'
import { i18n } from '../i18n'

const t = i18n.global.t

const DEFAULT_PX_PER_SECOND = 40
/** Baseline entry plus 30 undo steps. */
const HISTORY_LIMIT = 31

import { TRACK_COLORS } from '../utils/trackColors'

let laneColorIndex = 0

/** A clip that `holdRange` split, so throwing the AI variants away can put the original back. */
export interface HeldClip {
  laneId: string
  original: Clip
  /** Ids of the pieces the original was split into; the muted inner one is `innerId`. */
  pieceIds: string[]
  innerId: string
}

function newLane(name: string, kind?: NoteLaneKind): TimelineLane {
  const colorId = TRACK_COLORS[laneColorIndex % TRACK_COLORS.length].id
  laneColorIndex++
  const lane: TimelineLane = { id: crypto.randomUUID(), name, clips: [], settings: defaultChannelSettings(), colorId }
  // an instrument or drum lane carries its sound; an audio lane stays as older projects have it (no kind)
  if (kind) { lane.kind = kind; lane.sound = newLaneSound(kind) }
  return lane
}

/** An instrument or drum lane: its clips are note clips played with the lane's sound. */
export const isNoteLane = (lane: Pick<TimelineLane, 'kind'> | undefined | null): boolean => lane?.kind === 'instrument' || lane?.kind === 'drums'

/** A spec for insertLanes / insertNoteLanes. */
export interface LaneSpec {
  name: string; colorId?: string; muted?: boolean; volume?: number; clips: Clip[]; kind?: NoteLaneKind; sound?: LaneSound
  /** The name follows the lane's sound until the user types one. */
  autoName?: boolean
}


/** A note clip's copy: its own id and notes (ids kept: they are per clip). */
function copyClip(clip: Clip, patch: Partial<Clip>): Clip {
  return { ...clip, notes: clip.notes?.map((n) => ({ ...n })), id: crypto.randomUUID(), ...patch }
}

/** A loaded lane read safely: an instrument or drum lane's sound and its frozen notes, an odd kind dropped. */
function readLane(lane: TimelineLane): void {
  if (lane.kind === 'instrument' || lane.kind === 'drums') {
    lane.sound = readLaneSound(lane.sound, lane.kind)
    const frozen = lane.frozen === undefined ? null : readFrozen(lane.frozen)
    if (frozen) lane.frozen = frozen
    else delete lane.frozen
  } else {
    if (lane.kind !== undefined && lane.kind !== 'audio') delete lane.kind
    delete lane.frozen
  }
}

function emptyProject(): TimelineProject {
  return {
    version: 1,
    // no lanes: the empty timeline offers a track from the library, an instrument or drums (EditorPage)
    lanes: [],
    master: defaultMasterSettings(),
    pxPerSecond: DEFAULT_PX_PER_SECOND,
    bpm: 120,
    snapEnabled: true,
  }
}

/**
 * Serialisation used for undo history. Zoom is view state rather than an edit,
 * so it is left out: undoing a clip move must not also jump the zoom back, and
 * zooming between two otherwise identical states must not count as a change.
 */
function serialize(project: TimelineProject): string {
  const { pxPerSecond: _zoom, ...rest } = project
  return JSON.stringify(rest)
}

export const useEditorStore = defineStore('editor', {
  state: () => ({
    projectId: null as number | null,
    projectName: t('storeErrors.newProject'),
    project: emptyProject() as TimelineProject,
    playheadSec: 0,
    playing: false,
    selectedClipId: null as string | null,
    selectedLaneId: null as string | null,
    dirty: false,
    /** What the server has (or, for a new project, the starting state); `dirty` is measured against it. */
    savedSnap: '',
    savedName: '',
    /**
     * Bumped whenever a different project is put in the store (newProject, a
     * loadProject that succeeded). A save that resolves after that belongs to
     * a project that is no longer open and must not write into the store.
     */
    session: 0,
    /** Bumped per loadProject/newProject call, so only the latest load may apply. */
    loadSeq: 0,
    loading: false,
    saving: false,
    error: null as string | null,
    history: [] as string[],
    historyIndex: -1,
    /** When the open project was last saved on the server (its updated_at), or null for a new one. */
    serverUpdatedAt: null as string | null,
  }),
  getters: {
    totalDuration: (state) => projectDuration(state.project),
    canUndo: (state) => state.historyIndex > 0,
    canRedo: (state) => state.historyIndex >= 0 && state.historyIndex < state.history.length - 1,
  },
  actions: {
    /** Live (uncommitted) edit: unsaved until the gesture commits and is compared. */
    markDirty() {
      this.dirty = true
    },
    /** Unsaved = the last committed state or the name differs from what was saved. */
    refreshDirty(snap?: string) {
      const current = snap ?? this.history[this.historyIndex] ?? serialize(this.project)
      this.dirty = current !== this.savedSnap || this.projectName !== this.savedName
    },
    /** Marks `snap` / `name` as what the server has (or the clean starting point). */
    /** Drops a selected clip or lane that no longer exists (after an undo, a removal, a variant resolved). */
    pruneSelection() {
      if (this.selectedLaneId && !this.project.lanes.some((l) => l.id === this.selectedLaneId)) this.selectedLaneId = null
      if (this.selectedClipId && !this.project.lanes.some((l) => l.clips.some((c) => c.id === this.selectedClipId))) this.selectedClipId = null
    },
    markSaved(snap: string, name: string) {
      this.savedSnap = snap
      this.savedName = name
      this.refreshDirty()
    },
    snapshot() {
      this.pruneSelection()
      const snap = serialize(this.project)
      // Nothing changed since the last history entry (a click that selected a
      // clip without moving it, a slider dragged back to where it started):
      // do not spend an undo step.
      if (this.historyIndex >= 0 && this.history[this.historyIndex] === snap) {
        this.refreshDirty(snap)
        return
      }
      if (this.historyIndex >= 0 && this.historyIndex < this.history.length - 1) {
        this.history.splice(this.historyIndex + 1)
      }
      this.history.push(snap)
      if (this.history.length > HISTORY_LIMIT) {
        this.history.shift()
      }
      this.historyIndex = this.history.length - 1
      this.refreshDirty(snap)
    },
    restoreHistory(index: number) {
      if (!Number.isInteger(index) || index < 0 || index >= this.history.length) return
      const zoom = this.project.pxPerSecond
      this.project = { ...JSON.parse(this.history[index]), pxPerSecond: zoom }
      this.historyIndex = index
      this.pruneSelection()
      this.refreshDirty()
    },
    undo() {
      if (!this.canUndo) return
      this.restoreHistory(this.historyIndex - 1)
    },
    redo() {
      if (!this.canRedo) return
      this.restoreHistory(this.historyIndex + 1)
    },
    commitSnapshot() {
      this.snapshot()
    },
    clearSelection() {
      this.selectedClipId = null
      this.selectedLaneId = null
    },
    setProjectName(name: string) {
      this.projectName = name
      this.refreshDirty()
    },
    newProject() {
      this.session++
      this.loadSeq++
      this.loading = false
      this.projectId = null
      this.projectName = t('storeErrors.newProject')
      this.project = emptyProject()
      this.playheadSec = 0
      this.playing = false
      this.selectedClipId = null
      this.selectedLaneId = null
      this.history = [serialize(this.project)]
      this.historyIndex = 0
      this.serverUpdatedAt = null
      this.markSaved(this.history[0], this.projectName)
      this.error = null
    },
    async loadProject(id: number) {
      const seq = ++this.loadSeq
      this.loading = true
      this.error = null
      try {
        const full = await projectsApi.getProject(id)
        // A newer load or a new project took over while this one was fetching.
        if (seq !== this.loadSeq) return
        this.session++
        this.projectId = full.id
        this.projectName = full.name
        // read safely: a project saved by an older version, or damaged, still opens (unknown fields are kept)
        this.project = normalizeProject(full.data, { channel: defaultChannelSettings, master: defaultMasterSettings, id: () => crypto.randomUUID() })
        this.serverUpdatedAt = full.updated_at ?? null
        // an instrument or drum lane's sound is read safely (an odd one becomes the built-in piano or kit)
        for (const lane of this.project.lanes ?? []) readLane(lane)
        this.playheadSec = 0
        this.playing = false
        this.selectedClipId = null
        this.selectedLaneId = null
        this.history = [serialize(this.project)]
        this.historyIndex = 0
        this.markSaved(this.history[0], this.projectName)
      } catch (e) {
        if (seq === this.loadSeq) this.error = e instanceof Error ? e.message : String(e)
      } finally {
        if (seq === this.loadSeq) this.loading = false
      }
    },
    /** Puts a recovery copy of unsaved changes back (one undo step: undo returns to the saved project). */
    restoreRecovery(project: unknown, name: string) {
      const zoom = this.project.pxPerSecond
      this.project = { ...normalizeProject(project, { channel: defaultChannelSettings, master: defaultMasterSettings, id: () => crypto.randomUUID() }), pxPerSecond: zoom }
      for (const lane of this.project.lanes) readLane(lane)
      if (name) this.projectName = name
      this.snapshot()
    },
    /** The current project as the undo history stores it (for comparing with a recovery copy). */
    serialized(): string {
      return serialize(this.project)
    },
    /**
     * Resolves to true when the project was written and is still the one in
     * the store. Failures land in `error`.
     */
    async save(): Promise<boolean> {
      const session = this.session
      const sentSnap = serialize(this.project)
      const sentName = this.projectName
      this.saving = true
      this.error = null
      try {
        if (this.projectId == null) {
          const created = await projectsApi.createProject(sentName, this.project)
          // Another project was opened while the request was in flight. The
          // new record exists on the server, but its id and saved state must
          // not be attached to the project that is open now.
          if (session !== this.session) return false
          this.projectId = created.id
          this.serverUpdatedAt = created.updated_at ?? null
        } else {
          const updated = await projectsApi.updateProject(this.projectId, { name: sentName, data: this.project })
          if (session !== this.session) return false
          this.serverUpdatedAt = updated?.updated_at ?? null
        }
        // Edits made while the request was in flight still count as unsaved.
        // Compare the live project, not the last undo step: a lane rename
        // being typed or a slider mid-drag is not in the history yet.
        this.savedSnap = sentSnap
        this.savedName = sentName
        this.refreshDirty(serialize(this.project))
        return true
      } catch (e) {
        if (session === this.session) this.error = e instanceof Error ? e.message : String(e)
        return false
      } finally {
        this.saving = false
      }
    },
    addLane() {
      const lane = newLane(t('storeErrors.defaultLane', { n: this.project.lanes.length + 1 }))
      this.project.lanes.push(lane)
      this.snapshot()
      return lane
    },
    /** Adds an instrument or drum lane (one undo step). */
    addNoteLane(kind: NoteLaneKind, name: string): TimelineLane {
      const lane = newLane(numberedName(name, this.project.lanes.map((l) => l.name)), kind)
      // the name follows the lane's sound until the user types one
      lane.autoName = true
      this.project.lanes.push(lane)
      this.snapshot()
      return lane
    },
    /** A lane's sound or shaping. `commit = false` while a slider moves (the panel commits on release). */
    setLaneSound(laneId: string, sound: LaneSound, commit = true, soundName?: string) {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      // a frozen lane plays its audio: its sound waits until it is unfrozen
      if (!lane || !isNoteLane(lane) || lane.frozen) return
      lane.sound = sound
      if (lane.autoName && soundName?.trim()) lane.name = numberedName(soundName.trim(), this.project.lanes.filter((l) => l !== lane).map((l) => l.name))
      if (commit) this.snapshot()
      else this.markDirty()
    },
    /** Adds several lanes in one undo step (the variants of an AI part). Returns their ids. */
    insertLanes(specs: LaneSpec[]): string[] {
      const ids: string[] = []
      for (const spec of specs) {
        const lane = newLane(spec.name, spec.kind)
        if (spec.sound) lane.sound = spec.sound
        if (spec.autoName) lane.autoName = true
        if (spec.colorId) lane.colorId = spec.colorId
        lane.settings.muted = !!spec.muted
        if (spec.volume != null) lane.settings.volume = spec.volume
        lane.clips.push(...spec.clips)
        this.project.lanes.push(lane)
        ids.push(lane.id)
      }
      this.snapshot()
      return ids
    },
    /**
     * "A sound from any audio": new lanes right below `afterLaneId` (`lanes`), or a lane's new sound with clips added
     * (`onLane`), and the audio clip it came from muted (`muteClipId`, kept to compare). One undo step; returns the
     * new lanes' ids.
     */
    soundFromAudio(o: {
      afterLaneId: string
      lanes?: LaneSpec[]
      onLane?: { laneId: string; sound: LaneSound; clips?: Clip[]; soundName?: string }
      muteClipId?: string
    }): string[] {
      const ids: string[] = []
      let at = this.project.lanes.findIndex((l) => l.id === o.afterLaneId)
      at = at < 0 ? this.project.lanes.length : at + 1
      for (const spec of o.lanes ?? []) {
        const lane = newLane(numberedName(spec.name, this.project.lanes.map((l) => l.name)), spec.kind)
        if (spec.sound) lane.sound = spec.sound
        if (spec.colorId) lane.colorId = spec.colorId
        if (spec.muted) lane.settings.muted = true
        lane.clips.push(...spec.clips)
        this.project.lanes.splice(at++, 0, lane)
        ids.push(lane.id)
      }
      if (o.onLane) {
        const lane = this.project.lanes.find((l) => l.id === o.onLane!.laneId)
        if (lane && isNoteLane(lane) && !lane.frozen) {
          lane.sound = o.onLane.sound
          if (lane.autoName && o.onLane.soundName?.trim()) lane.name = numberedName(o.onLane.soundName.trim(), this.project.lanes.filter((l) => l !== lane).map((l) => l.name))
          lane.clips.push(...(o.onLane.clips ?? []))
        }
      }
      if (o.muteClipId) {
        const clip = this.project.lanes.flatMap((l) => l.clips).find((c) => c.id === o.muteClipId)
        if (clip) clip.muted = true
      }
      this.snapshot()
      return ids
    },
    /**
     * Freezes an instrument or drum lane: `audio` (its notes rendered, see EditorPage.freezeLane) becomes the lane's
     * one clip; the note clips are kept for Unfreeze. One undo step; false when the lane cannot be frozen.
     */
    freezeLane(laneId: string, audio: Clip): boolean {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      if (!lane || !isNoteLane(lane) || lane.frozen) return false
      lane.frozen = { clips: lane.clips, at: audio.timelineStart - audio.trimStart * stretchFactor(audio, this.project.bpm), clipId: audio.id }
      lane.clips = [audio]
      if (this.selectedClipId && !lane.clips.some((c) => c.id === this.selectedClipId) && lane.frozen.clips.some((c) => c.id === this.selectedClipId)) this.selectedClipId = audio.id
      this.snapshot()
      return true
    },
    /** Brings a frozen lane's note clips back (moved as far as its audio was moved) in place of the audio. One undo step. */
    unfreezeLane(laneId: string) {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      if (!lane?.frozen) return
      lane.clips = unfreezeClips(lane.frozen, freezeOrigin(lane, this.project.bpm))
      delete lane.frozen
      this.snapshot()
    },
    /**
     * Replaces a lane that plays one whole track (`sourceUrl`) with one lane per stem of that track: every clip is
     * copied onto each stem lane with the same position, trims, fades and warp, and each stem lane takes the
     * lane's volume, pan and effects. One undo step. Returns the new lane ids ([] if the lane is gone or holds
     * other sources too).
     */
    splitLaneIntoStems(laneId: string, sourceUrl: string, stems: { label: string; url: string; colorId: string }[], shortNames = false): string[] {
      const idx = this.project.lanes.findIndex((l) => l.id === laneId)
      const lane = this.project.lanes[idx]
      if (!lane || !stems.length || isNoteLane(lane) || lane.clips.some((c) => c.sourceUrl !== sourceUrl || c.type === 'midi')) return []
      const settings = JSON.stringify(lane.settings)
      // short: the stem's name alone (a file just imported), so it is not cut off in the track's narrow header
      const others = this.project.lanes.filter((l) => l !== lane).map((l) => l.name)
      const stemLanes = stems.map((s) => {
        const stemLane = newLane(shortNames ? numberedName(s.label, others) : `${lane.name}: ${s.label}`)
        stemLane.colorId = s.colorId
        stemLane.settings = JSON.parse(settings)
        stemLane.clips = lane.clips.map((c) => ({ ...c, id: crypto.randomUUID(), sourceUrl: s.url, sourceLabel: `${c.sourceLabel}: ${s.label}` }))
        return stemLane
      })
      this.project.lanes.splice(idx, 1, ...stemLanes)
      if (this.selectedLaneId === laneId) this.selectedLaneId = stemLanes[0].id
      this.selectedClipId = null
      this.snapshot()
      return stemLanes.map((l) => l.id)
    },
    /**
     * Keeps one variant lane (unmuted, optionally renamed) and drops the others, in one undo step.
     * `held` are the originals a variant plays over (see holdRange): with a kept variant their muted
     * inner pieces are deleted (the variant replaces them); without one the originals are put back.
     */
    resolveVariantLanes(keepId: string | null, dropIds: string[], name?: string, held: HeldClip[] = []) {
      this.project.lanes = this.project.lanes.filter((l) => !dropIds.includes(l.id))
      const kept = keepId ? this.project.lanes.find((l) => l.id === keepId) : undefined
      if (kept) {
        kept.settings = { ...kept.settings, muted: false }
        if (name) kept.name = name
      }
      for (const h of held) {
        const lane = this.project.lanes.find((l) => l.id === h.laneId)
        if (!lane) continue
        if (kept) {
          lane.clips = lane.clips.filter((c) => c.id !== h.innerId)
        } else if (h.pieceIds.every((id) => lane.clips.some((c) => c.id === id))) {
          // Untouched since the split: restore the original clip exactly.
          const at = lane.clips.findIndex((c) => c.id === h.pieceIds[0])
          lane.clips = lane.clips.filter((c) => !h.pieceIds.includes(c.id))
          lane.clips.splice(Math.min(at, lane.clips.length), 0, h.original)
        } else {
          const inner = lane.clips.find((c) => c.id === h.innerId)
          if (inner) inner.muted = false
        }
      }
      if (this.selectedLaneId && dropIds.includes(this.selectedLaneId)) this.selectedLaneId = null
      if (this.selectedClipId && held.some((h) => h.innerId === this.selectedClipId)) this.selectedClipId = null
      this.snapshot()
    },
    /**
     * Silences [start, end) on the given lanes so an AI variant can play there instead: every
     * audio clip crossing the range is split at its edges and the inner piece is muted (the outer
     * pieces get `fadeOut` / `fadeIn` at the cut).
     * No undo step of its own: the caller commits it together with the variant lanes.
     */
    holdRange(laneIds: string[], start: number, end: number, fadeOut: number, fadeIn: number): HeldClip[] {
      const held: HeldClip[] = []
      const bpm = this.project.bpm
      for (const lane of this.project.lanes) {
        if (!laneIds.includes(lane.id)) continue
        const next: Clip[] = []
        for (const clip of lane.clips) {
          const ts = clip.timelineStart
          const te = clipEnd(clip, bpm)
          // a legacy MIDI clip on an audio lane is left alone; an instrument or drum lane's note clips are held too
          if ((clip.type === 'midi' && !isNoteLane(lane)) || clip.muted || te <= start || ts >= end) {
            next.push(clip)
            continue
          }
          const sf = stretchFactor(clip, bpm)
          const at = (time: number) => clip.trimStart + (time - ts) / sf // timeline -> source seconds
          // note clips: each piece takes its own notes, the ones crossing a cut shortened (as splitClip does)
          // a repeating or linked clip keeps its notes whole in every piece (only the windows differ)
          const midi = clip.type === 'midi' && !keepsNotesWhole(clip)
          const [beforeNotes, fromStart] = midi ? splitNotes(clip.notes ?? [], at(Math.max(ts, start))) : [undefined, undefined]
          const [innerNotes, afterNotes] = midi ? splitNotes(fromStart ?? [], at(Math.min(te, end))) : [undefined, undefined]
          const whole = clip.type === 'midi' && !midi
          const pieces: Clip[] = []
          if (ts < start) pieces.push({ ...clip, id: crypto.randomUUID(), trimEnd: at(start), fadeOutDuration: fadeOut, ...(midi ? { notes: beforeNotes } : whole ? { notes: clip.notes?.map((n) => ({ ...n })) } : {}) })
          const inner: Clip = {
            ...clip,
            id: crypto.randomUUID(),
            timelineStart: Math.max(ts, start),
            trimStart: at(Math.max(ts, start)),
            trimEnd: at(Math.min(te, end)),
            muted: true,
            ...(midi ? { notes: innerNotes } : whole ? { notes: clip.notes?.map((n) => ({ ...n })) } : {}),
          }
          pieces.push(inner)
          if (te > end) {
            pieces.push({ ...clip, id: crypto.randomUUID(), timelineStart: end, trimStart: at(end), fadeInDuration: fadeIn, ...(midi ? { notes: afterNotes } : whole ? { notes: clip.notes?.map((n) => ({ ...n })) } : {}) })
          }
          next.push(...pieces)
          held.push({ laneId: lane.id, original: { ...clip }, pieceIds: pieces.map((p) => p.id), innerId: inner.id })
        }
        lane.clips = next
      }
      return held
    },
    /** Live edit; the lane commits one undo step when the name field loses focus. */
    renameLane(laneId: string, name: string) {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      if (lane) {
        lane.name = name
        // typed by hand: it stops following the sound
        delete lane.autoName
        this.markDirty()
      }
    },
    removeLane(laneId: string) {
      this.project.lanes = this.project.lanes.filter((l) => l.id !== laneId)
      // the selection goes with the lane (a clip on it too): snapshot prunes it
      this.snapshot()
    },
    updateLaneColor(laneId: string, colorId: string) {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      if (lane) {
        lane.colorId = colorId
        this.snapshot()
      }
    },
    addClip(laneId: string, clip: Clip) {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      // a frozen lane takes no new notes until it is unfrozen
      if (lane && !(lane.frozen && clip.type === 'midi')) {
        lane.clips.push(clip)
        this.snapshot()
      }
    },
    removeClip(clipId: string) {
      for (const lane of this.project.lanes) {
        const idx = lane.clips.findIndex((c) => c.id === clipId)
        if (idx !== -1) {
          lane.clips.splice(idx, 1)
          if (this.selectedClipId === clipId) this.selectedClipId = null
          this.snapshot()
          return
        }
      }
    },
    /**
     * Cuts a clip in two at a timeline time; returns the right half's id, or null when the time
     * is not inside the clip. The right half inherits everything (fades, mute/solo, MIDI data);
     * only the fades that sat at the cut are reset, so the two new edges get the automatic
     * micro-fade. No undo step of its own: the caller commits.
     */
    splitClip(clipId: string, time: number): string | null {
      for (const lane of this.project.lanes) {
        const clip = lane.clips.find((c) => c.id === clipId)
        if (!clip) continue
        const sf = stretchFactor(clip, this.project.bpm)
        // 0.001 margin to prevent splitting exactly at boundaries
        if (time <= clip.timelineStart + 0.001 || time >= clipEnd(clip, this.project.bpm) - 0.001) return null
        const cut = clip.trimStart + (time - clip.timelineStart) / sf
        // a note clip's notes go to the half they start in; one crossing the cut is shortened to end there. A repeating
        // or linked clip keeps its notes whole in both halves: only the windows move.
        const [leftNotes, rightNotes] = !clip.notes ? [undefined, undefined]
          : keepsNotesWhole(clip) ? [clip.notes, clip.notes.map((n) => ({ ...n }))] : splitNotes(clip.notes, cut)
        const right: Clip = {
          ...clip,
          notes: rightNotes,
          id: crypto.randomUUID(),
          timelineStart: time,
          trimStart: cut,
          fadeInDuration: undefined,
        }
        if (leftNotes) clip.notes = leftNotes
        clip.trimEnd = cut
        clip.fadeOutDuration = undefined
        lane.clips.push(right)
        if (this.selectedClipId === clipId) this.selectedClipId = right.id
        return right.id
      }
      return null
    },
    /** Removes [from, to) (timeline seconds) from a clip: what is left before and after stays in place. One undo step. */
    eraseClipRange(clipId: string, from: number, to: number) {
      const lane = this.project.lanes.find((l) => l.clips.some((c) => c.id === clipId))
      const clip = lane?.clips.find((c) => c.id === clipId)
      if (!lane || !clip || to <= from) return
      const start = clip.timelineStart
      const end = clipEnd(clip, this.project.bpm)
      const keepsLeft = from > start + 0.001
      const keepsRight = to < end - 0.001
      if (!keepsLeft && !keepsRight) {
        this.removeClip(clipId)
        return
      }
      // Cut at the far edge first: the piece after it is a new clip, and `clip` stays the left one.
      if (keepsRight) this.splitClip(clipId, to)
      if (keepsLeft) {
        const innerId = this.splitClip(clipId, from)
        if (innerId) lane.clips = lane.clips.filter((c) => c.id !== innerId)
      } else {
        lane.clips = lane.clips.filter((c) => c.id !== clipId)
      }
      if (this.selectedClipId && !lane.clips.some((c) => c.id === this.selectedClipId)) this.selectedClipId = null
      this.snapshot()
    },
    /** A clip's fields; its linked copies take the content part (notes, bars, repeat) too. */
    updateClip(clipId: string, patch: Partial<Clip>, commit = false) {
      const edits = linkedPatch(this.project.lanes, clipId, patch)
      let found = false
      for (const e of edits) {
        for (const lane of this.project.lanes) {
          const clip = lane.clips.find((c) => c.id === e.clipId)
          if (clip) { Object.assign(clip, e.patch); if (e.clipId === clipId) found = true; break }
        }
      }
      if (!found) return
      if (commit) this.snapshot()
      else this.markDirty()
    },
    /**
     * A copy of a clip on its lane at the first free place at or after its end (on the grid when `step` is given):
     * a plain copy, or a linked one that shares its notes with the original. One undo step; returns the copy's id.
     */
    duplicateClip(clipId: string, o: { linked?: boolean; step?: number } = {}): string | null {
      const bpm = this.project.bpm
      for (const lane of this.project.lanes) {
        const clip = lane.clips.find((c) => c.id === clipId)
        if (!clip) continue
        const dur = clipDuration(clip, bpm)
        const offset = clip.type === 'midi' ? clip.trimStart * stretchFactor(clip, bpm) : 0
        const taken = lane.clips.map((c) => ({ start: c.timelineStart, end: clipEnd(c, bpm) }))
        const at = firstFreeStart(taken, clip.timelineStart + dur, dur, o.step ?? 0, offset)
        let linkId: string | undefined
        if (o.linked && clip.type === 'midi') {
          linkId = clip.linkId ?? crypto.randomUUID()
          clip.linkId = linkId
        }
        const copy = copyClip(clip, { timelineStart: at })
        if (linkId) copy.linkId = linkId
        else delete copy.linkId
        lane.clips.push(copy)
        this.selectedClipId = copy.id
        this.snapshot()
        return copy.id
      }
      return null
    },
    /** Unlinks a clip from its copies (a lone remaining copy is unlinked too). One undo step. */
    makeIndependent(clipId: string) {
      const all = this.project.lanes.flatMap((l) => l.clips)
      const clip = all.find((c) => c.id === clipId)
      if (!clip?.linkId) return
      const id = clip.linkId
      delete clip.linkId
      const rest = all.filter((c) => c.linkId === id)
      if (rest.length === 1) delete rest[0].linkId
      this.snapshot()
    },
    /** "Repeat the content" on or off for a note clip (and its linked copies). One undo step. */
    setClipLoop(clipId: string, on: boolean) {
      const clip = this.project.lanes.flatMap((l) => l.clips).find((c) => c.id === clipId)
      if (!clip || clip.type !== 'midi') return
      this.updateClip(clipId, loopPatch(clip, on), true)
    },
    /**
     * `commit = false` applies a slider's intermediate value without an undo
     * step; the control emits a commit when the gesture ends.
     */
    updateLaneSettings(laneId: string, settings: ChannelSettings, commit = true) {
      const lane = this.project.lanes.find((l) => l.id === laneId)
      if (lane) {
        lane.settings = settings
        if (commit) this.snapshot()
        else this.markDirty()
      }
    },
    updateMasterSettings(settings: MasterSettings, commit = true) {
      this.project.master = settings
      if (commit) this.snapshot()
      else this.markDirty()
    },
    setZoom(pxPerSecond: number) {
      this.project.pxPerSecond = Math.max(5, Math.min(400, pxPerSecond))
    },
    setBpm(bpm: number) {
      this.project.bpm = Math.max(20, Math.min(999, bpm))
      this.snapshot()
    },
    /** The song's key for the piano roll; null = found from the notes. One undo step. */
    setKey(key: string | null) {
      if (key) this.project.key = key
      else delete this.project.key
      this.snapshot()
    },
    toggleSnap() {
      this.project.snapEnabled = !this.project.snapEnabled
      this.snapshot()
    },
    setSnapResolution(resolution: SnapResolution) {
      if (resolution === 'auto') delete this.project.snapResolution
      else this.project.snapResolution = resolution
      this.snapshot()
    },
    toggleLoop() {
      if (!this.project.loopRegion) {
        // The whole project in whole bars; 4 bars when it is still empty.
        this.project.loopRegion = { start: 0, end: defaultLoopEnd(this.totalDuration, this.project.bpm), enabled: true }
      } else {
        this.project.loopRegion.enabled = !this.project.loopRegion.enabled
      }
      this.snapshot()
    },
    setLoopRegion(start: number, end: number) {
      if (this.project.loopRegion) {
        this.project.loopRegion.start = Math.max(0, start)
        this.project.loopRegion.end = Math.max(start + 0.1, end)
      } else {
        this.project.loopRegion = { start: Math.max(0, start), end: Math.max(start + 0.1, end), enabled: true }
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useEditorStore, import.meta.hot))
}
