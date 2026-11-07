<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchDir } from '../lib/dirlist'
import { filterMarkdown, type TreeNode } from '../lib/types'
import TreeRow from './TreeRow.vue'

const root = ref<TreeNode[]>([])
const dirUrl = parentDirUrl(location.href)

onMounted(async () => {
  root.value = filterMarkdown(await fetchDir(dirUrl))
})

function parentDirUrl(url: string): string {
  return url.endsWith('/') ? url : url.slice(0, url.lastIndexOf('/') + 1)
}
</script>

<template>
  <nav class="mdr-folder-tree">
    <ul>
      <TreeRow v-for="node in root" :key="node.path" :node="node" />
    </ul>
  </nav>
</template>
