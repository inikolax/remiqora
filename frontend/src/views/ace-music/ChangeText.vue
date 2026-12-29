<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useSongChangeStore } from '../../stores/songChange'

/** What the engine is told the song is: its description and, for a song that came without, its words. */
defineProps<{ captionOnly?: boolean; lyricsOnly?: boolean }>()
const { t } = useI18n()
const store = useSongChangeStore()
const AREA = 'mb-2.5 mt-1.5 block w-full resize-y rounded-lg border border-border bg-panel-2 px-3 py-2 text-[14px] leading-normal text-text placeholder:text-text-dim/80 focus:border-accent1 focus:outline-1 focus:outline-accent1'
const LABEL = 'block text-[13px] font-semibold text-text'
</script>

<template>
  <div>
    <label v-if="!lyricsOnly" :class="LABEL">{{ t('aceMusic.change.caption') }} <span class="ms-1 font-normal text-text-dim">{{ t(store.undescribed ? 'aceMusic.change.captionTitle' : 'aceMusic.change.captionSub') }}</span>
      <textarea v-model="store.draft.caption" rows="2" dir="auto" maxlength="2048" class="font-normal" :class="AREA" :placeholder="store.undescribed ? t('aceMusic.change.captionPlaceholder') : store.source?.caption"></textarea>
    </label>
    <template v-if="!captionOnly">
      <label :class="LABEL">{{ t('aceMusic.change.lyrics') }} <span class="ms-1 font-normal text-text-dim">{{ t('aceMusic.change.lyricsSub') }}</span>
        <textarea :value="store.draft.lyrics" rows="4" dir="auto" class="font-normal" :class="AREA" :placeholder="t('aceMusic.change.lyricsPlaceholder')" @input="store.setLyrics(($event.target as HTMLTextAreaElement).value)"></textarea>
      </label>
      <p class="text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.change.textHint') }}</p>
    </template>
  </div>
</template>
