// What the page sends must match what the backend fills in by itself: ACE-Step's top-p, YuE2's options at load.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ACE_TOP_P_MAX, aceTopPDefault, clampAceTopP } from '../src/utils/aceTopP.ts'
import { yue2SessionOptions } from '../src/utils/yue2Load.ts'

test('top-p: 0.9999 with thinking on, 0.9 without it and for a song from a description', () => {
  assert.equal(aceTopPDefault(true, false), 0.9999)
  assert.equal(aceTopPDefault(false, false), 0.9)
  assert.equal(aceTopPDefault(true, true), 0.9)
})

test('top-p: 1 would be read as "not set", so it stops just under it', () => {
  assert.equal(clampAceTopP(1), ACE_TOP_P_MAX)
  assert.equal(clampAceTopP(0.995), 0.995)
  assert.equal(clampAceTopP(0), 0.01)
})

test('YuE2 options: the precision, the adapter and the memory options, as the queue merges them', () => {
  assert.deepEqual(yue2SessionOptions('q8_0'), {})
  const memory = { 'yue2.vae_tile_frames': '256', 'yue2.attention_tile_rows': '1024' }
  assert.deepEqual(yue2SessionOptions('q8_0', null, memory), memory)
  assert.deepEqual(yue2SessionOptions('bf16', 'E:\\AI\\lora.gguf', memory), {
    'yue2.model_gguf': 'yue2-3b-bf16.gguf', 'yue2.ar_lora': 'E:/AI/lora.gguf', 'yue2.ar_lora_scale': '1.0', ...memory,
  })
})
