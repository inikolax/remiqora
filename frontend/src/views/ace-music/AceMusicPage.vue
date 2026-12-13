<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useFeaturesStore } from '../../stores/features'
import ModelOfflineBanner from '../../components/shared/ModelOfflineBanner.vue'
import NotInstalled from '../../components/shared/NotInstalled.vue'
import GenerateForm from './GenerateForm.vue'

const orchestrator = useOrchestratorStore()
const features = useFeaturesStore()

const modelStatus = computed(() => orchestrator.statuses.ace_music?.status ?? 'stopped')
const modelError = computed(() => orchestrator.statuses.ace_music?.error ?? null)
// the engine's availability is read once the page opens (the features default to "installed" until then)
onMounted(() => { if (!features.loaded) void features.refresh() })
</script>

<template>
  <div class="space-y-3 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <NotInstalled v-if="!features.has('aceMusic')" feature="aceMusic" />
    <template v-else>
      <!-- stopped: the form works, Create starts the engine and the form says so under its button; a start under
           way or failed says so itself -->
      <ModelOfflineBanner v-if="modelStatus !== 'stopped' && modelStatus !== 'running'" model-id="ace_music" :status="modelStatus" :error="modelError" />
      <GenerateForm />
    </template>
  </div>
</template>
