export type Yue2Precision = 'q8_0' | 'q4_0' | 'bf16'

/**
 * The session options YuE2 is loaded with, exactly as the backend's queue builds them (gen_queue.yue2_session_options and
 * yue2_memory.session_options): any difference makes the engine load the model again for the next take.
 * `lora`: the instrumental adapter; `memory`: the options that lower the peak on a small card.
 */
export function yue2SessionOptions(precision: Yue2Precision, lora: string | null = null, memory: Record<string, string> = {}): Record<string, string> {
  return {
    ...(precision === 'q8_0' ? {} : { 'yue2.model_gguf': `yue2-3b-${precision}.gguf` }),
    ...(lora ? { 'yue2.ar_lora': lora.replace(/\\/g, '/'), 'yue2.ar_lora_scale': '1.0' } : {}),
    ...memory,
  }
}
