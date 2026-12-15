<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ParamRow from './ParamRow.vue'
import HelpIconButton from '../HelpIconButton.vue'
import { rowMarked } from './types'
import type { ParamGroupSpec } from './types'

/**
 * The groups of an engine's parameters, as the "All parameters" window shows them: a card a group, its simple choice
 * as quick presets in the heading, a row a parameter. The cards flow as balanced masonry (CSS columns): three columns
 * from ~1080 px of width, two from ~700, one below; the reading order runs down column one, then two, then three,
 * which is the groups' own order. Four groups or fewer stay in two columns: three would leave two short columns
 * beside a long one (a hole under each). `dense`: the inspector's look - no cards, one group under another with a
 * small heading and its one-line hint, a hairline between groups, the rows ParamRow's dense ones.
 */
defineProps<{ groups: ParamGroupSpec[]; dense?: boolean }>()
const { t } = useI18n()

const groupChanged = (g: ParamGroupSpec): boolean => g.rows.some(rowMarked)
</script>

<template>
  <div v-if="dense" class="pg-dense">
    <section v-for="g in groups" :key="g.id" :data-group="g.id" class="pg-dgroup scroll-mt-2" :aria-label="g.title">
      <header class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h4 class="flex items-center gap-1.5 text-[13px] font-semibold text-text">
          {{ g.title }}<span v-if="groupChanged(g)" class="h-1.5 w-1.5 rounded-full bg-accent2" :title="t('params.changed')"><span class="sr-only">{{ t('params.changed') }}</span></span>
        </h4>
        <span class="min-w-0 truncate text-[12.5px] text-text-dim/80" :title="g.sub">{{ g.sub }}</span>
        <HelpIconButton v-if="g.help" class="self-center" :topic="g.help.topic" @click="g.help.open()" />
      </header>
      <!-- the group's quick presets: a row of their own, the chips at the end as the controls are -->
      <div v-if="g.quick" class="flex min-h-10 items-center justify-between gap-3">
        <span class="text-[13.5px] text-text/85">{{ t('sheet.preset') }}</span>
        <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('params.quick', { group: g.title })">
          <button
            v-for="o in g.quick.options" :key="o.id" type="button" role="radio" :aria-checked="g.quick.active === o.id"
            class="h-8 whitespace-nowrap px-2.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1"
            :class="g.quick.active === o.id ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
            @click="g.quick.pick(o.id)"
          >{{ o.label }}</button>
        </div>
      </div>
      <ParamRow v-for="r in g.rows" :key="r.id" :row="r" dense><slot :name="r.id" /></ParamRow>
    </section>
  </div>
  <div v-else class="pg-root">
    <div class="pg-cols" :class="groups.length <= 4 && 'pg-cap2'">
      <section
        v-for="g in groups" :key="g.id" :data-group="g.id"
        class="pg-card scroll-mt-2 rounded-lg border border-border bg-panel-2/40" :aria-label="g.title"
      >
        <header class="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1.5">
          <h4 class="flex items-center gap-1.5 text-[13px] font-semibold text-text">
            {{ g.title }}<span v-if="groupChanged(g)" class="h-1.5 w-1.5 rounded-full bg-accent2" :title="t('params.changed')"><span class="sr-only">{{ t('params.changed') }}</span></span>
          </h4>
          <span class="min-w-0 truncate text-xs text-text-dim" :title="g.sub">{{ g.sub }}</span>
          <HelpIconButton v-if="g.help" :topic="g.help.topic" @click="g.help.open()" />
          <!-- the quick presets stay in the heading; they wrap under the title only when they do not fit -->
          <div v-if="g.quick" v-roving class="ms-auto flex flex-wrap gap-1" role="radiogroup" :aria-label="t('params.quick', { group: g.title })">
            <button
              v-for="o in g.quick.options" :key="o.id" type="button" role="radio" :aria-checked="g.quick.active === o.id"
              class="min-h-6 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent1"
              :class="g.quick.active === o.id ? 'border-transparent bg-accent1/20 font-medium text-text' : 'border-border text-text-dim hover:text-text'"
              @click="g.quick.pick(o.id)"
            >{{ o.label }}</button>
          </div>
        </header>
        <ParamRow v-for="r in g.rows" :key="r.id" :row="r"><slot :name="r.id" /></ParamRow>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* the width the columns key on is the groups' own (the window's body), not the screen's; ParamRow keys on it too */
.pg-root { container: pgroups / inline-size; }
.pg-cols { columns: 1; column-gap: 14px; }
@container pgroups (min-width: 700px) { .pg-cols { columns: 2; } }
@container pgroups (min-width: 1080px) { .pg-cols { columns: 3; } .pg-cols.pg-cap2 { columns: 2; } }
/* the inspector's groups: a hairline and 12 px between them, the first without */
.pg-dgroup + .pg-dgroup { margin-top: 12px; padding-top: 12px; border-top: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }
/* a card never splits between columns; the gap under it is the columns' gap */
.pg-card { break-inside: avoid; margin-bottom: 14px; }
</style>
