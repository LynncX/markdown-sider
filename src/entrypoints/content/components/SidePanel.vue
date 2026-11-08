<script setup lang="ts">
import { ref } from 'vue'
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
      <button :class="{ active: view === 'outline' }" @click="emit('update:view', 'outline')">Outline</button>
      <button :class="{ active: view === 'folder' }" @click="emit('update:view', 'folder')">Files</button>
      <button class="mdr-side__collapse" title="收起侧栏" @click="emit('update:collapsed', true)">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 17l-5-5 5-5" />
          <path d="M18 17l-5-5 5-5" />
        </svg>
      </button>
    </div>
    <div class="mdr-side__content">
      <Outline v-if="view === 'outline'" :headings="headings" />
      <FolderTree v-else />
    </div>
    <div class="mdr-side__splitter" @mousedown="onDown" />
  </aside>
</template>
