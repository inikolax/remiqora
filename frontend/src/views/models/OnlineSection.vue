<script setup lang="ts">
// Models and settings, songs made online (ACE Music V1 and V1.1 Preview): the last section, off until the user saves a key
// of their own and ticks that the text leaves this computer and the songs are paid for. The key goes from the field
// straight to the backend: it is in no reactive state, and the field is emptied before the request is even answered.
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError } from '../../api/http'
import { useOnlineMusicStore } from '../../stores/onlineMusic'
import { ONLINE_SERVICE, onlineTrouble } from '../../utils/onlineMusic'
import GlobeIcon from '../../components/shared/icons/GlobeIcon.vue'
import CheckIcon from '../../components/shared/icons/CheckIcon.vue'

const { t } = useI18n()
const store = useOnlineMusicStore()
const service = { service: ONLINE_SERVICE }
onMounted(() => { if (!store.info) void store.load() })

const keyInput = ref<HTMLInputElement | null>(null)
/** Something is typed: only that is kept here, never what. */
const typed = ref(false)
const replacing = ref(false)
const deleting = ref(false)
/** Asked anew every time it is turned on, never remembered. */
const agreed = ref(false)
const busy = ref<'key' | 'switch' | null>(null)
const note = ref<{ key: string; bad: boolean } | null>(null)
const info = computed(() => store.info)
const askKey = computed(() => !!info.value && (!info.value.key_set || replacing.value))

async function saveKey() {
  const el = keyInput.value
  const key = el?.value.trim()
  if (!el || !key || busy.value) return
  el.value = ''
  typed.value = false
  busy.value = 'key'
  note.value = null
  try {
    const checked = await store.saveKey(key)
    replacing.value = false
    note.value = checked ? null : { key: 'onlineMusic.keyUnchecked', bad: false }
  } catch (e) {
    const refused = e instanceof ApiError && e.status === 400
    note.value = { key: !refused ? 'onlineMusic.keyFailed' : onlineTrouble(e.message) === 'key' ? 'onlineMusic.keyRefused' : 'onlineMusic.keyWrong', bad: true }
  } finally {
    busy.value = null
  }
}
async function turn(on: boolean) {
  if (busy.value || (on && !agreed.value)) return
  busy.value = 'switch'
  note.value = null
  try {
    await store.setEnabled(on)
    agreed.value = false
  } catch {
    note.value = { key: 'onlineMusic.failed', bad: true }
  } finally {
    busy.value = null
  }
}
async function dropKey() {
  deleting.value = false
  note.value = null
  try {
    // without a key nothing can be ordered: switched off too, so a later key does not turn it on by itself
    if (info.value?.enabled) await store.setEnabled(false)
    await store.deleteKey()
  } catch {
    note.value = { key: 'onlineMusic.failed', bad: true }
  }
}
const QUIET = 'rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:border-text-dim hover:text-text disabled:opacity-50'
const LINK = 'text-accent1-text hover:underline'
</script>

<template>
  <section class="min-w-0 overflow-hidden rounded-xl border border-border bg-panel">
    <div class="flex flex-wrap items-center gap-3 border-b border-border bg-panel-2/60 px-4 py-3">
      <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent1/15 text-accent1"><GlobeIcon class="h-[18px] w-[18px]" /></span>
      <h2 class="min-w-0 flex-1 truncate text-base font-semibold text-text">{{ t('onlineMusic.title', service) }}</h2>
      <span v-if="info" class="rounded-full px-2.5 py-1 text-xs" :class="store.ready ? 'bg-status-done/15 text-status-done' : 'bg-panel-2 text-text-dim'">{{ t(store.ready ? 'onlineMusic.on' : 'onlineMusic.off') }}</span>
    </div>

    <div class="max-w-3xl space-y-4 p-4 text-sm leading-relaxed">
      <p class="text-text-dim">{{ t('onlineMusic.lead', service) }}</p>
      <div class="space-y-1 text-text">
        <p>{{ t('onlineMusic.leaves', service) }}</p>
        <p>{{ t('onlineMusic.stopNote') }}</p>
        <p v-if="info">{{ t('onlineMusic.noPrice') }}
          <a :href="info.prices_url" target="_blank" rel="noopener" :class="LINK">{{ t('onlineMusic.prices') }}</a> ·
          <a :href="info.terms_url" target="_blank" rel="noopener" :class="LINK">{{ t('onlineMusic.terms') }}</a>
        </p>
      </div>

      <p v-if="!info && store.loadError" class="flex flex-wrap items-center gap-3 text-status-failed">{{ t('onlineMusic.unavailable') }}
        <button type="button" :class="QUIET" @click="store.load()">{{ t('onlineMusic.retry') }}</button>
      </p>

      <template v-if="info">
        <div class="border-t border-border pt-4">
          <form v-if="askKey" autocomplete="off" @submit.prevent="saveKey">
            <p class="flex flex-wrap items-baseline gap-x-3">
              <label for="online-key" class="font-medium text-text">{{ t('onlineMusic.key', service) }}</label>
              <a :href="info.keys_url" target="_blank" rel="noopener" class="text-xs" :class="LINK">{{ t('onlineMusic.keyWhere') }}</a>
            </p>
            <div class="mt-1.5 flex flex-wrap items-center gap-2">
              <input
                id="online-key" ref="keyInput" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="online-key-hint"
                class="min-w-0 max-w-md flex-1 basis-56 rounded-lg border border-border bg-panel-2 px-2.5 py-2 text-sm text-text focus:border-accent1 focus:outline-none"
                @input="typed = !!keyInput?.value.trim()"
              />
              <button type="submit" class="rounded-lg border border-border px-3 py-2 text-xs font-medium text-text hover:border-accent1 disabled:opacity-50" :disabled="!typed || !!busy">{{ t(busy === 'key' ? 'onlineMusic.keyChecking' : 'onlineMusic.keySave') }}</button>
              <button v-if="replacing" type="button" class="px-1 text-xs text-text-dim hover:text-text" @click="replacing = false; typed = false">{{ t('onlineMusic.keyKeep') }}</button>
            </div>
            <p id="online-key-hint" class="mt-1.5 text-xs text-text-dim">{{ t('onlineMusic.keyHint') }}</p>
          </form>
          <p v-else-if="deleting" class="flex flex-wrap items-center gap-2 text-text">
            <span>{{ t('onlineMusic.keyDeleteAsk') }}</span>
            <button type="button" class="rounded-lg bg-status-failed/15 px-3 py-1.5 text-xs font-medium text-status-failed hover:bg-status-failed/25" @click="dropKey">{{ t('onlineMusic.yes') }}</button>
            <button type="button" :class="QUIET" @click="deleting = false">{{ t('onlineMusic.no') }}</button>
          </p>
          <p v-else class="flex flex-wrap items-center gap-2 text-text">
            <span class="me-1 inline-flex items-center gap-1.5"><CheckIcon class="h-3.5 w-3.5 text-status-done" />{{ t('onlineMusic.keySet') }}</span>
            <button type="button" :class="QUIET" @click="replacing = true; note = null">{{ t('onlineMusic.keyReplace') }}</button>
            <button type="button" :class="QUIET" @click="deleting = true">{{ t('onlineMusic.keyDelete') }}</button>
          </p>
          <p v-if="note" class="mt-2 text-xs" :class="note.bad ? 'text-status-failed' : 'text-status-queued'" :role="note.bad ? 'alert' : 'status'">{{ t(note.key) }}</p>
        </div>

        <div class="border-t border-border pt-4">
          <template v-if="store.ready">
            <div class="flex flex-wrap items-center gap-2">
              <router-link :to="{ name: 'create', query: { engine: 'online' } }" class="rounded-lg border border-accent1/40 px-3 py-1.5 text-xs font-medium text-accent1-text hover:bg-accent1/10">{{ t('onlineMusic.open') }}</router-link>
              <button type="button" :class="QUIET" :disabled="!!busy" @click="turn(false)">{{ t('onlineMusic.turnOff') }}</button>
            </div>
            <p class="mt-2 text-xs text-text-dim">{{ t('onlineMusic.offNote') }}</p>
          </template>
          <template v-else>
            <label class="flex items-start gap-2.5 text-text" :class="!info.key_set && 'opacity-60'">
              <input v-model="agreed" type="checkbox" class="mt-1 h-4 w-4 shrink-0 accent-accent1" :disabled="!info.key_set" />
              <span>{{ t('onlineMusic.agree') }}</span>
            </label>
            <button type="button" class="mt-3 rounded-lg border border-accent1/40 px-3 py-1.5 text-xs font-medium text-accent1-text hover:bg-accent1/10 disabled:opacity-50 disabled:hover:bg-transparent" :disabled="!agreed || !info.key_set || !!busy" @click="turn(true)">{{ t('onlineMusic.turnOn') }}</button>
          </template>
        </div>
      </template>
    </div>
  </section>
</template>
