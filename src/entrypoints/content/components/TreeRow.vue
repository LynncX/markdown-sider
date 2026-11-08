<script setup lang="ts">
import { fetchDir, DirListError } from '../lib/dirlist'
import { filterMarkdown, isMarkdownFile, type TreeNode } from '../lib/types'

defineOptions({ name: 'TreeRow' })
const props = defineProps<{ node: TreeNode }>()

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
  <li>
    <span v-if="props.node.isDir" class="mdr-tree-row dir" @click="toggle(props.node)">
      <span class="caret" :class="{ open: props.node.expanded }">▸</span>
      {{ props.node.name }}
    </span>
    <span v-else class="mdr-tree-row file" :title="props.node.name" @click="open(props.node)">
      <span class="caret placeholder" />
      {{ props.node.name }}
    </span>
    <ul v-if="props.node.isDir && props.node.expanded && props.node.children?.length" class="sub">
      <TreeRow v-for="child in props.node.children" :key="child.path" :node="child" />
    </ul>
    <div v-else-if="props.node.isDir && props.node.expanded && props.node.children && !props.node.children.length" class="mdr-tree-empty">
      (empty)
    </div>
  </li>
</template>
