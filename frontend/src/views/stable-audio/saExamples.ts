// Ready descriptions for Stable Audio, shown in the words' place of its sheet ("Example descriptions"). The prompt is
// English in every language: the model reads English only, in the words of a sample library's metadata (Freesound,
// AudioSparx). The visible titles are the locales' (sa3Gen.examples.items.<id>). No service tags here: the form adds
// them when it sends, as it does for a typed description.
import type { Sa3Kind } from '../../stores/stableAudio'

export interface SaExample { id: string; kind: Sa3Kind; prompt: string }

export const SA_EXAMPLES: SaExample[] = [
  { id: 'lofi', kind: 'music', prompt: 'Lo-fi hip hop beat for studying, dusty vinyl crackle, mellow Rhodes chords, soft boom bap drums, warm round bass, relaxed and cozy, 80 BPM' },
  { id: 'synthwave', kind: 'music', prompt: 'Night-drive synthwave, pulsing analog bass arpeggio, gated reverb snare, lush polysynth pads, a bright saw lead melody, nostalgic 80s mood, 100 BPM' },
  { id: 'ambient', kind: 'music', prompt: 'Calm ambient soundscape, slowly evolving warm synth pad, soft granular textures, distant felt piano notes, long reverb, peaceful and spacious, no drums' },
  { id: 'drums', kind: 'music', prompt: 'Funk drum loop, tight dry kick and crisp snare, swung sixteenth hi-hats, ghost notes, live room sound, close-miked kit, 96 BPM' },
  { id: 'orchestra', kind: 'music', prompt: 'Epic cinematic orchestral build, driving staccato strings, deep taiko drums, rising French horns and brass, choir-like pads, big trailer climax, 120 BPM' },
  { id: 'rain', kind: 'sfx', prompt: 'Steady rain on a window pane at night, soft drops tapping the glass, distant thunder rumble, cozy indoor perspective, close stereo recording' },
  { id: 'forest', kind: 'sfx', prompt: 'Forest ambience at dawn, many songbirds near and far, light wind in the leaves, a woodpecker in the distance, wide natural stereo field recording' },
  { id: 'door', kind: 'sfx', prompt: 'A heavy wooden door slamming shut in a stone hallway, a hard low thud with a metal latch click, long natural reverb tail' },
  { id: 'whoosh', kind: 'sfx', prompt: 'A fast airy whoosh passing from left to right, clean and smooth, short sharp tail, for a video transition' },
  { id: 'coins', kind: 'sfx', prompt: 'A handful of metal coins dropped onto a wooden table, bright jingling clinks, coins spinning and settling, close-miked, dry room' },
]
