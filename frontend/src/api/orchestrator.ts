import { apiFetch, apiJson } from './http'
import type { GpuModelId, OrchestratorStatus } from '../types'

export interface Yue2ModelSpecConfig {
  id: string
  family: string
  path: string
  task: string
  mode: string
  model_spec_override?: string
}

export interface OrchestratorConfig {
  yue2_specs: {
    yue2: Yue2ModelSpecConfig
    sheetsage2: Yue2ModelSpecConfig
    muscriptor: Yue2ModelSpecConfig
    [key: string]: Yue2ModelSpecConfig
  }
  /** YuE2's instrumental adapter (an AR LoRA merged at load); absent on an older backend. */
  yue2_instrumental?: { installed: boolean; path: string }
  /** YuE2 on a small card: the options the queue adds to every load; absent on an older backend. */
  yue2_memory?: { saving: boolean; session_options: Record<string, string> }
}

export function getConfig(): Promise<OrchestratorConfig> {
  return apiFetch<OrchestratorConfig>('/api/orchestrator/config')
}

export function getStatus(): Promise<OrchestratorStatus> {
  return apiFetch<OrchestratorStatus>('/api/orchestrator/status')
}

export function switchModel(model: GpuModelId): Promise<OrchestratorStatus> {
  return apiJson<OrchestratorStatus>('/api/orchestrator/switch', { model })
}

export function stopActive(): Promise<OrchestratorStatus> {
  return apiJson<OrchestratorStatus>('/api/orchestrator/stop', {})
}
