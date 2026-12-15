/**
 * A MIDI keyboard through Web MIDI (as the Notes page's piano, components/score/PianoInput.vue): access is asked for
 * only when `start()` is called (the user turned it on), every input is listened to, note on / off go to the
 * callbacks with the velocity. `state` is the device names, or why there is none. Cleans up on unmount.
 */
import { getCurrentInstance, onBeforeUnmount, ref } from 'vue'

export type MidiState = 'off' | 'asking' | 'unsupported' | 'denied' | 'none' | 'on'

export function useMidiInput(on: { noteOn: (note: number, vel: number) => void; noteOff: (note: number) => void }) {
  const state = ref<MidiState>('off')
  /** The connected inputs' names, joined. */
  const deviceName = ref('')
  let access: MIDIAccess | null = null
  /** Bumped by stop() and unmount: a late permission answer binds nothing. */
  let gen = 0

  function onMessage(e: MIDIMessageEvent): void {
    const d = e.data
    if (!d || d.length < 3) return
    const kind = d[0] & 0xf0
    if (kind === 0x90 && d[2] > 0) on.noteOn(d[1], d[2])
    else if (kind === 0x80 || kind === 0x90) on.noteOff(d[1])
  }
  function bind(): void {
    if (!access) return
    const names: string[] = []
    access.inputs.forEach((input) => { input.onmidimessage = onMessage; names.push(input.name || 'MIDI') })
    deviceName.value = names.join(', ')
    state.value = names.length ? 'on' : 'none'
  }
  async function start(): Promise<void> {
    if (access) { bind(); return }
    if (typeof navigator === 'undefined' || !('requestMIDIAccess' in navigator)) { state.value = 'unsupported'; return }
    const my = ++gen
    state.value = 'asking'
    try {
      const a = await navigator.requestMIDIAccess()
      if (my !== gen) return
      access = a
      access.onstatechange = () => bind()
      bind()
    } catch {
      if (my === gen) state.value = 'denied'
    }
  }
  function stop(): void {
    gen++
    if (access) {
      access.onstatechange = null
      access.inputs.forEach((i) => { i.onmidimessage = null })
    }
    access = null
    deviceName.value = ''
    state.value = 'off'
  }
  if (getCurrentInstance()) onBeforeUnmount(stop)
  return { state, deviceName, start, stop }
}
