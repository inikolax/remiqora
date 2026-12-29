export type ModelId = 'ace_step' | 'yue2' | 'stable_audio' | 'ace_music'
/** speech: a text read aloud; ace_music_api: a song made online with the user's own key. */
export type TrackOrigin = ModelId | 'editor' | 'upload' | 'speech' | 'ace_music_api'
/** What can hold the GPU: the three music engines and the cover maker (Z-Image Turbo), which makes no tracks. */
export type GpuModelId = ModelId | 'cover'

export type ModelRuntimeStatus = 'stopped' | 'starting' | 'running' | 'stopping' | 'error'

export interface ModelStatusEntry {
  id: GpuModelId
  label: string
  status: ModelRuntimeStatus
  error: string | null
}

export interface OrchestratorStatus {
  active_model: GpuModelId | null
  models: Partial<Record<GpuModelId, ModelStatusEntry>>
}

export type JobStatus = 'queued' | 'running' | 'done' | 'failed' | 'cancelled'
