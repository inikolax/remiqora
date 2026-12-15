<script setup lang="ts">
// How to write a style or the words for one engine (the "?" beside those fields): a lead and the topic's sections
// from locales/promptHelp, each with a table, a list or examples to pick. The engines read text differently, so every
// engine has its own topics, and all of them are drawn here.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import HelpBody from './HelpBody.vue'
import HelpExamples from './HelpExamples.vue'
import HelpList from './HelpList.vue'
import HelpSection from './HelpSection.vue'
import HelpTable from './HelpTable.vue'

interface PromptHelpSection {
  id: string
  title: string
  intro?: string
  tone?: 'plain' | 'tips' | 'note'
  /** Two columns: a tag or a name, and what it does. `head` names them; `code`: the column that is typed as it is. */
  head?: string[]
  rows?: string[][]
  code?: 'first' | 'second'
  items?: string[]
  examples?: { label?: string; text: string }[]
}

const props = defineProps<{
  /** A key under promptHelp, e.g. "yue2.style". */
  topic: string
  /** Only these sections, without the lead (a window that borrows the tables). */
  only?: string[]
  /** Examples are buttons: a click puts one into the form. */
  pickable?: boolean
}>()
const emit = defineEmits<{ pick: [text: string] }>()
const { t, tm } = useI18n()

const sections = computed(() => {
  const all = tm(`promptHelp.${props.topic}.sections`) as unknown as PromptHelpSection[]
  return props.only ? all.filter((s) => props.only!.includes(s.id)) : all
})
</script>

<template>
  <HelpBody :lead="only ? undefined : t(`promptHelp.${topic}.lead`)">
    <HelpSection v-for="s in sections" :key="s.id" :title="s.title" :intro="s.intro" :tone="s.tone">
      <HelpTable
        v-if="s.rows"
        :columns="[
          { key: 'a', label: s.head?.[0], mono: s.code === 'first' },
          { key: 'b', label: s.head?.[1], mono: s.code === 'second' },
        ]"
        :rows="s.rows.map(([a, b]) => ({ a, b }))"
      />
      <HelpList v-if="s.items" :items="s.items" :class="{ 'mt-2.5': s.rows }" />
      <HelpExamples v-if="s.examples" :items="s.examples" mono :pickable="pickable" @pick="(i) => emit('pick', s.examples![i].text)" />
    </HelpSection>
  </HelpBody>
</template>
