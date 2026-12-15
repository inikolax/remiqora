/**
 * Project export for other DAWs: every audible lane rendered on its own from 0:00 (lane volume, pan and
 * effects included, neutral master), all the same length, plus the tempo.
 *  - "stems": a ZIP with stems/NN Name.wav, a Reaper project (.RPP) and a README.
 *  - "dawproject": a DAWproject container (Bitwig Studio, Studio One, Cubase 14+) - project.xml in the
 *    layout of the format's own example (https://github.com/bitwig/dawproject), audio inside.
 */
import { defaultChannelSettings, defaultMasterSettings } from '../audio/mixerEngine'
import { freezeSpan } from '../audio/laneFreeze'
import { effectiveLaneGain } from '../audio/timelineEngine'
import { audibleDuration } from '../audio/timelineTypes'
import type { TimelineLane, TimelineProject } from '../audio/timelineTypes'
import { encodeWav } from '../audio/wavEncoder'
import { TRACK_COLORS } from './trackColors'
import { makeZip } from './zip'
import type { ZipEntry } from './zip'

type Render = (project: TimelineProject, buffers: Map<string, AudioBuffer>, totalDurationSec: number, opts?: { anyClipSolo?: boolean }) => Promise<AudioBuffer>

interface Stem {
  name: string
  /** File name without folder, e.g. "01 Drums.wav". */
  file: string
  color: string
  wav: Uint8Array
  seconds: number
  sampleRate: number
}

export type DawExportKind = 'stems' | 'dawproject'

function safeFileName(name: string): string {
  // eslint-disable-next-line no-control-regex
  return name.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Track'
}

function xml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function laneHex(lane: TimelineLane): string {
  return TRACK_COLORS.find((c) => c.id === lane.colorId)?.baseHex ?? '#a855f7'
}

/** Whether any clip of the project is soloed: then only soloed clips are heard, on every lane. */
export function anyClipSolo(project: TimelineProject): boolean {
  return project.lanes.some((l) => l.clips.some((c) => c.solo))
}

/** Lanes that are heard in the mix (lane and clip mute / solo respected) and have at least one audible clip. */
export function exportableLanes(project: TimelineProject): TimelineLane[] {
  const anySolo = project.lanes.some((l) => l.settings.solo)
  const clipSolo = anyClipSolo(project)
  return project.lanes.filter((l) => effectiveLaneGain(l.settings, anySolo) > 0 && l.clips.some((c) => !c.muted && (!clipSolo || c.solo)))
}

async function renderStems(
  project: TimelineProject,
  buffers: Map<string, AudioBuffer>,
  render: Render,
  onProgress?: (done: number, total: number) => void,
): Promise<Stem[]> {
  const lanes = exportableLanes(project)
  // clip solo counts over the whole project, not over the one lane each stem is rendered from
  const clipSolo = anyClipSolo(project)
  // the audible part only: a muted clip or a silenced lane past the end adds no silence
  const end = audibleDuration(project)
  const rendered: AudioBuffer[] = []
  for (const [i, lane] of lanes.entries()) {
    onProgress?.(i, lanes.length)
    const alone = { ...lane, settings: { ...lane.settings, muted: false, solo: false } }
    // the render starts exactly at the project's 0:00 (its effect chain's delay taken off) and rings out past the end
    rendered.push(await render({ ...project, lanes: [alone], master: defaultMasterSettings(), loopRegion: undefined }, buffers, end, { anyClipSolo: clipSolo }))
  }
  onProgress?.(lanes.length, lanes.length)
  // Same length for every stem (effect tails differ), so DAWs line them up without trimming.
  const length = Math.max(1, ...rendered.map((b) => b.length))
  const used = new Set<string>()
  const stems: Stem[] = []
  for (const [i, buf] of rendered.entries()) {
    const padded = new AudioBuffer({ numberOfChannels: 2, length, sampleRate: buf.sampleRate })
    for (let c = 0; c < 2; c++) padded.copyToChannel(buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)), c)
    let base = `${String(i + 1).padStart(2, '0')} ${safeFileName(lanes[i].name)}`
    while (used.has(base.toLowerCase())) base += '_'
    used.add(base.toLowerCase())
    stems.push({
      name: lanes[i].name || `Track ${i + 1}`,
      file: `${base}.wav`,
      color: laneHex(lanes[i]),
      wav: new Uint8Array(await encodeWav(padded).arrayBuffer()),
      seconds: length / buf.sampleRate,
      sampleRate: buf.sampleRate,
    })
  }
  return stems
}

/**
 * One lane rendered on its own over its heard clips ("Freeze to audio"): from its first unmuted clip's start (the
 * buffer's 0) to its last one's end, with the ring-out after it. `dry`: the lane's strip (volume, pan, effects) is left
 * out, since it stays live on the lane and acts on the frozen audio as it did on the notes. The master is neutral, the
 * loop range is ignored, clip solo elsewhere in the project does not silence it. `render` already takes its effect
 * chain's delay off and rings out past the end. Null when no clip of the lane is heard.
 */
export async function renderLaneAlone(
  project: TimelineProject,
  laneId: string,
  buffers: Map<string, AudioBuffer>,
  render: Render,
  o: { dry?: boolean } = {},
): Promise<{ buffer: AudioBuffer; start: number } | null> {
  const lane = project.lanes.find((l) => l.id === laneId)
  const span = lane ? freezeSpan(lane, project.bpm) : null
  if (!lane || !span) return null
  const settings = o.dry ? defaultChannelSettings() : { ...lane.settings, muted: false, solo: false }
  // the render starts at its 0:00: the lane's clips are moved so that the first one starts there
  const clips = lane.clips.filter((c) => !c.muted).map((c) => ({ ...c, solo: false, timelineStart: c.timelineStart - span.start }))
  const alone: TimelineLane = { ...lane, settings, clips }
  const buffer = await render({ ...project, lanes: [alone], master: defaultMasterSettings(), loopRegion: undefined }, buffers, span.end - span.start, { anyClipSolo: false })
  return { buffer, start: span.start }
}

/** Reaper project; FILE paths are relative to the .RPP, which Reaper resolves next to it. */
function reaperProject(stems: Stem[], bpm: number): string {
  const rpp = (s: string) => s.replace(/"/g, "'")
  const color = (hex: string) => {
    const n = parseInt(hex.slice(1), 16)
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
    return (r | (g << 8) | (b << 16) | 0x1000000) >>> 0 // Windows COLORREF + "custom colour" flag
  }
  const tracks = stems.map((s) => [
    '  <TRACK',
    `    NAME "${rpp(s.name)}"`,
    `    PEAKCOL ${color(s.color)}`,
    '    <ITEM',
    '      POSITION 0',
    `      LENGTH ${s.seconds.toFixed(6)}`,
    `      NAME "${rpp(s.name)}"`,
    '      <SOURCE WAVE',
    `        FILE "stems/${rpp(s.file)}"`,
    '      >',
    '    >',
    '  >',
  ].join('\n'))
  return [
    '<REAPER_PROJECT 0.1 "6.0" 0',
    `  TEMPO ${bpm} 4 4`,
    `  SAMPLERATE ${stems[0]?.sampleRate ?? 48000} 0 0`,
    ...tracks,
    '>',
    '',
  ].join('\n')
}

function dawProjectXml(stems: Stem[], bpm: number): string {
  let n = 0
  const id = () => `id${n++}`
  const f = (v: number) => v.toFixed(6)
  const tempoId = id(), sigId = id()
  const master = { track: id(), channel: id(), mute: id(), pan: id(), vol: id(), lanes: id(), clips: id() }
  const tracks = stems.map((s) => ({
    s, track: id(), channel: id(), mute: id(), pan: id(), vol: id(),
    lanes: id(), clips: id(), inner: id(), warps: id(), audio: id(),
  }))
  const channel = (role: string, cid: string, mute: string, pan: string, vol: string, dest?: string) => [
    `      <Channel audioChannels="2"${dest ? ` destination="${dest}"` : ''} role="${role}" solo="false" id="${cid}">`,
    `        <Mute value="false" id="${mute}" name="Mute"/>`,
    `        <Pan max="1.000000" min="0.000000" unit="normalized" value="0.500000" id="${pan}" name="Pan"/>`,
    `        <Volume max="2.000000" min="0.000000" unit="linear" value="1.000000" id="${vol}" name="Volume"/>`,
    '      </Channel>',
  ].join('\n')
  const structure = tracks.map((t) => [
    `    <Track contentType="audio" loaded="true" id="${t.track}" name="${xml(t.s.name)}" color="${t.s.color}">`,
    channel('regular', t.channel, t.mute, t.pan, t.vol, master.channel),
    '    </Track>',
  ].join('\n'))
  const lanes = tracks.map((t) => {
    const beats = (t.s.seconds * bpm) / 60
    return [
      `      <Lanes track="${t.track}" id="${t.lanes}">`,
      `        <Clips id="${t.clips}">`,
      `          <Clip time="0.0" duration="${f(beats)}" playStart="0.0" fadeTimeUnit="beats" fadeInTime="0.0" fadeOutTime="0.0" name="${xml(t.s.name)}">`,
      `            <Clips id="${t.inner}">`,
      `              <Clip time="0.0" duration="${f(beats)}" contentTimeUnit="beats" playStart="0.0" fadeTimeUnit="beats" fadeInTime="0.0" fadeOutTime="0.0">`,
      `                <Warps contentTimeUnit="seconds" timeUnit="beats" id="${t.warps}">`,
      `                  <Audio algorithm="stretch" channels="2" duration="${f(t.s.seconds)}" sampleRate="${t.s.sampleRate}" id="${t.audio}">`,
      `                    <File path="audio/${xml(t.s.file)}"/>`,
      '                  </Audio>',
      '                  <Warp time="0.0" contentTime="0.0"/>',
      `                  <Warp time="${f(beats)}" contentTime="${f(t.s.seconds)}"/>`,
      '                </Warps>',
      '              </Clip>',
      '            </Clips>',
      '          </Clip>',
      '        </Clips>',
      '      </Lanes>',
    ].join('\n')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Project version="1.0">',
    '  <Application name="Remiqora" version="1.0"/>',
    '  <Transport>',
    `    <Tempo max="666.000000" min="20.000000" unit="bpm" value="${f(bpm)}" id="${tempoId}" name="Tempo"/>`,
    `    <TimeSignature denominator="4" numerator="4" id="${sigId}"/>`,
    '  </Transport>',
    '  <Structure>',
    ...structure,
    `    <Track contentType="audio notes" loaded="true" id="${master.track}" name="Master">`,
    channel('master', master.channel, master.mute, master.pan, master.vol),
    '    </Track>',
    '  </Structure>',
    `  <Arrangement id="${id()}">`,
    `    <Lanes timeUnit="beats" id="${id()}">`,
    ...lanes,
    `      <Lanes track="${master.track}" id="${master.lanes}">`,
    `        <Clips id="${master.clips}"/>`,
    '      </Lanes>',
    '    </Lanes>',
    '  </Arrangement>',
    '  <Scenes/>',
    '</Project>',
    '',
  ].join('\n')
}

function metadataXml(title: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<MetaData>',
    `  <Title>${xml(title)}</Title>`,
    '  <Comment>Exported from Remiqora</Comment>',
    '</MetaData>',
    '',
  ].join('\n')
}

/**
 * Renders the stems and packs them. `readme` is the text for README.txt in the stems ZIP (localised by
 * the caller). Returns the file to download, its suggested name, and each stem's WAV (lane name and bytes).
 */
export async function exportForDaw(
  kind: DawExportKind,
  project: TimelineProject,
  buffers: Map<string, AudioBuffer>,
  render: Render,
  projectName: string,
  readme: (bpm: number, files: string[]) => string,
  onProgress?: (done: number, total: number) => void,
  /** Added to the file's name after " · " (the export's time, so exports of one project differ). */
  stamp = '',
): Promise<{ blob: Blob; fileName: string; stems: { name: string; wav: Uint8Array }[] }> {
  const stems = await renderStems(project, buffers, render, onProgress)
  if (stems.length === 0) throw new Error('nothing to export')
  const bpm = project.bpm || 120
  const enc = new TextEncoder()
  const name = safeFileName(projectName || 'Remiqora')
  const base = stamp ? `${name} · ${safeFileName(stamp)}` : name
  if (kind === 'dawproject') {
    const entries: ZipEntry[] = [
      { name: 'project.xml', data: enc.encode(dawProjectXml(stems, bpm)) },
      { name: 'metadata.xml', data: enc.encode(metadataXml(projectName || name)) },
      ...stems.map((s) => ({ name: `audio/${s.file}`, data: s.wav })),
    ]
    return { blob: makeZip(entries), fileName: `${base}.dawproject`, stems: stems.map((s) => ({ name: s.name, wav: s.wav })) }
  }
  const entries: ZipEntry[] = [
    ...stems.map((s) => ({ name: `stems/${s.file}`, data: s.wav })),
    { name: `${name}.RPP`, data: enc.encode(reaperProject(stems, bpm)) },
    { name: 'README.txt', data: enc.encode(readme(bpm, stems.map((s) => `stems/${s.file}`))) },
  ]
  return { blob: makeZip(entries), fileName: `${base} · stems.zip`, stems: stems.map((s) => ({ name: s.name, wav: s.wav })) }
}
