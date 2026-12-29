import { nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAceMusicStore } from '../stores/aceMusic'
import { useFeaturesStore } from '../stores/features'
import { useSongChangeStore } from '../stores/songChange'
import type { ChangeSong } from '../stores/songChange'
import { changeReason, songBpm } from '../utils/songChange'

/** "Remix in another style": the song goes into ACE Music's form (its words too, the style left to write; "Put back"
 *  returns what was there). Where this install cannot do it, the window says why. */
export function useAceRemix() {
  const router = useRouter()
  const am = useAceMusicStore()
  const features = useFeaturesStore()
  const change = useSongChangeStore()
  async function remix(song: ChangeSong): Promise<void> {
    if (changeReason(features.features, 'remix', true)) { change.whyNoRemix(song); return }
    change.close()
    am.requestInsert({
      caption: '', lyrics: song.lyrics, duration: null, bpm: null, keyscale: '', timesignature: null,
      remix: { trackId: song.trackId, title: song.name || song.title, hasNotes: song.hasNotes, sourceBpm: songBpm(song), chords: true, bpm: null },
    }, { undoable: true, flash: true })
    try { localStorage.setItem('remiqora_create_engine', 'ace_music') } catch { /* private window */ }
    const now = router.currentRoute.value
    await router.push({ name: 'create', query: { ...(now.name === 'create' ? now.query : {}), engine: 'ace_music' } })
    await nextTick()
    document.getElementById('create-panel-ace_music')?.focus()
  }
  return { remix }
}
