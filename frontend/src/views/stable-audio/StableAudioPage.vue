<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useStableAudioStore } from '../../stores/stableAudio'
import { useFeaturesStore } from '../../stores/features'
import { useSa3WeightsStore } from '../../stores/sa3Weights'
import ModelOfflineBanner from '../../components/shared/ModelOfflineBanner.vue'
import NotInstalled from '../../components/shared/NotInstalled.vue'
import Sa3Weights from '../../components/shared/Sa3Weights.vue'
import GenerateForm from './GenerateForm.vue'

const orchestrator = useOrchestratorStore()
const store = useStableAudioStore()
const features = useFeaturesStore()

const modelStatus = computed(() => orchestrator.statuses.stable_audio?.status ?? 'stopped')
const modelError = computed(() => orchestrator.statuses.stable_audio?.error ?? null)
const isRunning = computed(() => modelStatus.value === 'running')

const weights = useSa3WeightsStore()

onMounted(() => {
  // also tells the installed parts about a checkpoint that arrived while the app was elsewhere
  if (features.features.stable_audio_env) void weights.load()
  // the history is loaded by Create, for all the engines at once
  store.startBackgroundTasks()
})
onBeforeUnmount(() => store.stopBackgroundTasks())
</script>

<template>
  <div class="space-y-3 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <!-- left out at install: say how to add it; the gated weights are fetched right here -->
    <NotInstalled v-if="!features.features.stable_audio_env" feature="stableAudio" />
    <Sa3Weights v-else-if="!features.has('stableAudio')" first />
    <template v-else>
      <!-- stopped: the form works, Create starts the engine and a line under it says so; a start under way or
           failed says so here. The checkpoints' link is in the form's Model pill -->
      <ModelOfflineBanner v-if="modelStatus !== 'stopped' && !isRunning" model-id="stable_audio" :status="modelStatus" :error="modelError" />
      <GenerateForm />
    </template>
  </div>
</template>
