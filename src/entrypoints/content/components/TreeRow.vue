<script setup lang="ts">
import { computed } from 'vue'
import { fetchDir, DirListError } from '../lib/dirlist'
import { filterMarkdown, type TreeNode } from '../lib/types'

defineOptions({ name: 'TreeRow' })
const props = defineProps<{ node: TreeNode; filter?: string }>()
const current = computed(() => !props.node.isDir && new URL(props.node.path, location.href).href === location.href.split("#")[0])

const matches = computed(() => {
  const q = props.filter?.trim().toLowerCase()
  if (!q) return true
  return props.node.name.toLowerCase().includes(q)
})

async function toggle(node: TreeNode) {
  if (!node.isDir) return
  node.expanded = !node.expanded
  if (node.expanded && !node.children) {
    try {
      node.children = filterMarkdown(await fetchDir(nodeDirUrl(node.path)))
    } catch (e) {
      if (e instanceof DirListError) node.children = []
      else throw e
    }
  }
}
function open(node: TreeNode) {
  if (!node.isDir) location.href = node.path
}
function nodeDirUrl(path: string): string {
  return path.endsWith('/') ? path : path + '/'
}
</script>

<template>
  <li v-if="matches">
    <span v-if="props.node.isDir" class="mdr-tree-row dir" @click="toggle(props.node)">
      <span class="mdr-tree-caret" :class="{ open: props.node.expanded }">
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </span>
      <span class="mdr-tree-icon dir-icon">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-8.6l-1.7-1.7A1 1 0 0 0 9 5H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1z" />
        </svg>
      </span>
      <span class="mdr-tree-name">{{ props.node.name }}</span>
    </span>
    <span v-else class="mdr-tree-row file" :aria-current="current ? 'page' : undefined" :title="props.node.name" @click="open(props.node)">
      <span class="mdr-tree-icon md-badge" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="15" height="15">
          <rect x="0.8" y="2.5" width="14.4" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" />
          <path d="M3.5 10.5v-5l2.2 2.8 2.2-2.8v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M11.2 6.2v3.6m0 0l-1.3-1.3m1.3 1.3l1.3-1.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span class="mdr-tree-name">{{ props.node.name }}</span>
    </span>
    <ul v-if="props.node.isDir && props.node.expanded && props.node.children?.length" class="sub">
      <TreeRow v-for="child in props.node.children" :key="child.path" :node="child" :filter="props.filter" />
    </ul>
    <div v-else-if="props.node.isDir && props.node.expanded && props.node.children && !props.node.children.length" class="mdr-tree-empty">
      （空）
    </div>
  </li>
</template>
