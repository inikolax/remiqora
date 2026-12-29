import { apiFetch, apiJson } from './http'
import { getConfig } from './orchestrator'
import type { Yue2ModelSpecConfig } from './orchestrator'
import { yue2SessionOptions } from '../utils/yue2Load'
import type { Yue2Precision } from '../utils/yue2Load'

const BASE = '/api/yue2'

export type Yue2ModelSpec = Yue2ModelSpecConfig

// Fallback specifications (overwritten dynamically when orchestrator config loads)
export const YUE2_MODEL: Yue2ModelSpec = {
  id: 'yue2',
  family: 'yue2',
  path: 'E:/AI/YuE2-3B/models/Yue2-3B-GGUF',
  task: 'gen',
  mode: 'offline',
}

export const SHEETSAGE_MODEL: Yue2ModelSpec = {
  id: 'sheetsage2',
  family: 'sheetsage2',
  path: 'E:/AI/YuE2-3B/models/SheetSage2-GGUF/sheetsage2-orig.gguf',
  task: 'midi',
  mode: 'offline',
}

let specsPromise: Promise<Record<string, Yue2ModelSpec>> | null = null
/** Where YuE2's instrumental adapter lives (orchestrator config); empty until the config is read. */
let instrumentalPath = ''

export async function getYue2Specs(): Promise<Record<string, Yue2ModelSpec>> {
  if (!specsPromise) {
    specsPromise = getConfig()
      .then((cfg) => {
        if (cfg?.yue2_instrumental?.path) instrumentalPath = cfg.yue2_instrumental.path
        if (cfg?.yue2_specs) {
          if (cfg.yue2_specs.yue2) Object.assign(YUE2_MODEL, cfg.yue2_specs.yue2)
          if (cfg.yue2_specs.sheetsage2) Object.assign(SHEETSAGE_MODEL, cfg.yue2_specs.sheetsage2)
          return cfg.yue2_specs
        }
        return { yue2: YUE2_MODEL, sheetsage2: SHEETSAGE_MODEL }
      })
      .catch(() => {
        specsPromise = null
        return { yue2: YUE2_MODEL, sheetsage2: SHEETSAGE_MODEL }
      })
  }
  return specsPromise
}

export async function getYue2ModelSpec(): Promise<Yue2ModelSpec> {
  const specs = await getYue2Specs()
  return specs.yue2 || YUE2_MODEL
}

export async function getSheetSageModelSpec(): Promise<Yue2ModelSpec> {
  const specs = await getYue2Specs()
  return specs.sheetsage2 || SHEETSAGE_MODEL
}

export type CotMode = 'off' | 'melody' | 'full'

export interface GenerateOptions {
  [key: string]: unknown
  style: string
  cot: CotMode
  cfg_scale?: number
  num_inference_steps?: number
  semantic_temperature?: number
  semantic_top_p?: number
  semantic_top_k?: number
  semantic_repetition_penalty?: number
  semantic_penalty_window?: number
  semantic_min_tokens?: number
  semantic_max_tokens?: number
  abc?: string
  abc_temperature?: number
  abc_top_p?: number
  abc_top_k?: number
  abc_repetition_penalty?: number
  abc_penalty_window?: number
  abc_min_tokens?: number
  abc_max_tokens?: number
}

export interface TaskRunResult {
  audio?: string
  text?: string
  artifacts?: Array<{ id?: string; meta?: { format?: string; extension?: string }; payload?: string }>
  timing?: { wall_ms?: number; audio_duration_ms?: number }
}

export interface HealthResponse {
  status?: string
  backend?: string
}

async function getModels(): Promise<Array<{ id: string; loaded: boolean }>> {
  const json = await apiFetch<{ data?: Array<{ id: string; loaded: boolean }> }>(`${BASE}/v1/models`)
  return json.data || []
}

async function loadModelSpec(spec: Yue2ModelSpec, sessionOptions?: Record<string, string>): Promise<void> {
  await apiJson(`${BASE}/v1/models/load`, {
    id: spec.id,
    path: spec.path,
    family: spec.family,
    task: spec.task,
    mode: spec.mode,
    ...(spec.model_spec_override ? { model_spec_override: spec.model_spec_override } : {}),
    load_options: {},
    session_options: sessionOptions || {},
  })
}

export async function unloadModelId(id: string): Promise<void> {
  await apiJson(`${BASE}/v1/models/unload`, { id })
}

/**
 * Idempotent load: when sessionOptions is explicitly passed (precision
 * switch) always calls load so a resident-but-wrong-precision model gets
 * reloaded; otherwise checks the loaded list first to skip a no-op call.
 */
export async function ensureLoaded(
  specOrId?: Yue2ModelSpec | 'yue2' | 'sheetsage2' | 'muscriptor',
  sessionOptions?: Record<string, string>,
): Promise<void> {
  let spec: Yue2ModelSpec
  if (!specOrId || specOrId === 'yue2') {
    spec = await getYue2ModelSpec()
  } else if (specOrId === 'sheetsage2') {
    spec = await getSheetSageModelSpec()
  } else if (typeof specOrId === 'string') {
    const specs = await getYue2Specs()
    spec = specs[specOrId] || YUE2_MODEL
  } else {
    const specs = await getYue2Specs()
    if (specs && specs[specOrId.id]) {
      spec = { ...specOrId, path: specs[specOrId.id].path }
    } else {
      spec = specOrId
    }
  }

  if (sessionOptions !== undefined) {
    await loadModelSpec(spec, sessionOptions)
    return
  }
  const list = await getModels()
  if (list.some((m) => m.id === spec.id && m.loaded)) return
  await loadModelSpec(spec)
}

/** YuE2 runs in its memory-saving mode here (a small card, or the setting on the Models page). */
export async function yue2SavesMemory(): Promise<boolean> {
  return (await getConfig()).yue2_memory?.saving === true
}

/** The options for a small card, asked anew at every load: the setting on the Models page may have changed. */
async function memorySessionOptions(): Promise<Record<string, string>> {
  return (await getConfig()).yue2_memory?.session_options ?? {}
}

export async function precisionSessionOptions(precision: Yue2Precision): Promise<Record<string, string>> {
  return yue2SessionOptions(precision, null, await memorySessionOptions())
}

/** An instrumental's: with the instrumental adapter merged at load. */
export async function instrumentalSessionOptions(precision: Yue2Precision): Promise<Record<string, string>> {
  await getYue2Specs()
  if (!instrumentalPath) throw new Error('the instrumental adapter is not installed')
  return yue2SessionOptions(precision, instrumentalPath, await memorySessionOptions())
}

export async function uploadFile(file: File): Promise<string> {
  const match = /\.([A-Za-z0-9]{1,8})$/.exec(file.name)
  const filename = `upload.${(match && match[1] && match[1].toLowerCase()) || 'bin'}`
  const json = await apiFetch<{ path: string }>(`${BASE}/v1/ui/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'X-AudioCPP-Filename': filename,
    },
    body: file,
  })
  // The native server's JSON parser mishandles backslash escapes when a
  // Windows path it returned is echoed back in a later request body -
  // forward slashes round-trip fine, so normalize once here.
  return json.path.replace(/\\/g, '/')
}

export async function runTask(model: string, request: unknown, signal?: AbortSignal): Promise<TaskRunResult> {
  return apiFetch<TaskRunResult>(`${BASE}/v1/tasks/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, request }),
    signal,
  })
}

export async function extractAbcFromAudio(audioPath: string): Promise<TaskRunResult> {
  const spec = await getSheetSageModelSpec()
  await ensureLoaded(spec)
  return runTask(spec.id, { audio: audioPath, options: {} })
}

export function abcFromResult(result: TaskRunResult): string {
  if (typeof result.text === 'string' && result.text.trim()) return result.text
  for (const artifact of result.artifacts || []) {
    const format = String(artifact?.meta?.format || artifact?.meta?.extension || artifact?.id || '')
    if (/abc|score/i.test(format) && typeof artifact.payload === 'string') {
      try {
        return atob(artifact.payload)
      } catch {
        return artifact.payload
      }
    }
  }
  return ''
}

export async function health(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>(`${BASE}/health`)
}
