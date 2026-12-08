<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Preferences } from '~/shared/defaults'
import { createRenderer } from './lib/md'
import { renderMermaidBlocks } from './lib/mermaid'
import { setupTheme } from './lib/theme'
import { setupAutoRefresh } from './lib/refresh'
import SidePanel from './components/SidePanel.vue'

const props = defineProps<{ kind: 'file' | 'folder'; rawText: string; prefs: Preferences }>()

const { render } = createRenderer(props.prefs)
let lastSrc = props.rawText
const bodyHtml = ref('')
const headings = ref<{ level: number; text: string; slug: string }[]>([])
const sideCollapsed = ref(props.prefs.sideCollapsed)
const sideWidth = ref(props.prefs.sideWidth)
const view = ref<'folder' | 'outline'>('outline')

setupTheme(() => props.prefs)

const sideW = computed(() => (sideCollapsed.value ? '0px' : `${sideWidth.value}px`))
const centered = computed(() => props.prefs.centered)
const kind = computed(() => props.kind)

watch([sideCollapsed, sideWidth], async ([collapsed, width]) => {
  const { preferences } = await browser.storage.local.get('preferences')
  void browser.storage.local.set({ preferences: { ...props.prefs, ...preferences, sideCollapsed: collapsed, sideWidth: width } })
})

async function doRender(src: string) {
  const res = render(src)
  bodyHtml.value = res.html
  headings.value = res.headings
  await nextTick()
  if (res.mermaidBlocks.length) await renderMermaidBlocks(res.mermaidBlocks, props.prefs.plugins.mermaid.options.theme ?? 'auto')
}

function resolveHeadingAnchors() {
  document.querySelectorAll('.mdr-content :is(h1,h2,h3,h4,h5,h6)').forEach((el) => {
    if (!el.id) el.id = encodeURIComponent(el.textContent?.trim().toLowerCase().replace(/\s+/g, '-') ?? '')
  })
}

onMounted(async () => {
  if (kind.value === 'file') {
    await doRender(props.rawText)
    resolveHeadingAnchors()
  }
})

async function refetchRaw(): Promise<string | null> {
  try {
    const res = await fetch(location.href, { cache: 'no-store' })
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

const stopRefresh = setupAutoRefresh(async () => {
  if (kind.value !== 'file') return
  const src = await refetchRaw()
  if (src === null || src === lastSrc) return
  lastSrc = src
  await doRender(src)
  resolveHeadingAnchors()
}, props.prefs)

onUnmounted(() => stopRefresh())
</script>

<template>
  <div class="mdr-root" :class="{ 'mdr-centered': centered }" :style="{ '--side-w': sideW }">
    <main v-if="kind === 'file'" class="mdr-body">
      <article class="mdr-content" v-html="bodyHtml" />
    </main>
    <main v-else class="mdr-body" />
    <SidePanel
      v-if="!sideCollapsed"
      v-model:collapsed="sideCollapsed"
      v-model:view="view"
      v-model:width="sideWidth"
      :headings="headings"
    />
    <button v-else class="mdr-side-expand" title="打开侧栏" @click="sideCollapsed = false">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  </div>
</template>
