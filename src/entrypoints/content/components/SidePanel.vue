<script setup lang="ts">
import { ref } from 'vue'
import FolderTree from './FolderTree.vue'
import Outline from './Outline.vue'

defineProps<{
  headings: { level: number; text: string; slug: string }[]
  collapsed: boolean
  view: 'folder' | 'outline'
}>()
const emit = defineEmits<{ 'update:collapsed': [boolean]; 'update:view': ['folder' | 'outline'] }>()

const width = ref(260)
const resizing = ref(false)
let startX = 0
let startW = 0

function onDown(e: MouseEvent) {
  resizing.value = true
  startX = e.clientX
  startW = width.value
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}
function onMove(e: MouseEvent) {
  width.value = Math.min(600, Math.max(180, startW + e.clientX - startX))
}
function onUp() {
  resizing.value = false
  document.removeEventListener('mousemove', onMove)
  document.removeEventListener('mouseup', onUp)
}
</script>

<template>
  <aside class="mdr-side" :style="{ '--side-width': `${width}px` }">
    <div class="mdr-side__tabs">
      <button :class="{ active: view === 'outline' }" @click="emit('update:view', 'outline')">Outline</button>
      <button :class="{ active: view === 'folder' }" @click="emit('update:view', 'folder')">Files</button>
    </div>
    <div class="mdr-side__content">
      <Outline v-if="view === 'outline'" :headings="headings" />
      <FolderTree v-else />
    </div>
    <div class="mdr-side__splitter" @mousedown="onDown" />
  </aside>
</template>
