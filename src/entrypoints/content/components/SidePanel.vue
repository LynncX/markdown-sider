<script setup lang="ts">
import { nextTick, ref } from 'vue'
import FolderTree from './FolderTree.vue'
import Outline from './Outline.vue'

const props = defineProps<{
  headings: { level: number; text: string; slug: string }[]
  collapsed: boolean
  view: 'folder' | 'outline'
  width: number
}>()
const emit = defineEmits<{
  'update:collapsed': [boolean]
  'update:view': ['folder' | 'outline']
  'update:width': [number]
}>()

const filter = ref('')
const searching = ref(false)
const searchInput = ref<HTMLInputElement>()

function toggleSearch() {
  searching.value = !searching.value
  if (!searching.value) filter.value = ''
  else nextTick(() => searchInput.value?.focus())
}

const resizing = ref(false)
let startX = 0
let startW = 0

function onDown(e: MouseEvent) {
  resizing.value = true
  startX = e.clientX
  startW = props.width
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}
function onMove(e: MouseEvent) {
  emit('update:width', Math.min(600, Math.max(180, startW + e.clientX - startX)))
}
function onUp() {
  resizing.value = false
  document.removeEventListener('mousemove', onMove)
  document.removeEventListener('mouseup', onUp)
}
</script>

<template>
  <aside class="mdr-side" :style="{ '--side-width': `${props.width}px` }">
    <div class="mdr-side__tabs">
      <div class="mdr-side__seg">
        <button :class="{ active: view === 'folder' }" title="目录" @click="emit('update:view', 'folder')">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-8.6l-1.7-1.7A1 1 0 0 0 9 5H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1z" />
          </svg>
        </button>
        <button :class="{ active: view === 'outline' }" title="大纲" @click="emit('update:view', 'outline')">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M4 6h16M4 12h10M4 18h14" />
          </svg>
        </button>
      </div>
      <div class="mdr-side__tools">
        <button class="mdr-icon-btn" :class="{ active: searching }" title="过滤" @click="toggleSearch">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
        </button>
        <button class="mdr-icon-btn" title="收起侧栏" @click="emit('update:collapsed', true)">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 17l-5-5 5-5" />
            <path d="M18 17l-5-5 5-5" />
          </svg>
        </button>
      </div>
    </div>
    <div v-if="searching" class="mdr-side__search">
      <input ref="searchInput" v-model="filter" placeholder="过滤…" @keydown.esc="toggleSearch" />
    </div>
    <div class="mdr-side__content">
      <Outline v-if="view === 'outline'" :headings="headings" :filter="filter" />
      <FolderTree v-else :filter="filter" />
    </div>
    <div class="mdr-side__splitter" @mousedown="onDown" />
  </aside>
</template>
