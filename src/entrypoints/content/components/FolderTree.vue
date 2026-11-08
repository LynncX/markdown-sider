<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchDir, DirListError } from '../lib/dirlist'
import { filterMarkdown, type TreeNode } from '../lib/types'
import TreeRow from './TreeRow.vue'

const props = defineProps<{ filter?: string }>()

const root = ref<TreeNode[]>([])
const error = ref('')
const dirUrl = parentDirUrl(location.href)

const visible = computed(() => {
  const q = props.filter?.trim().toLowerCase()
  if (!q) return root.value
  return root.value.filter((n) => n.name.toLowerCase().includes(q))
})

onMounted(load)

async function load() {
  error.value = ''
  try {
    root.value = filterMarkdown(await fetchDir(dirUrl))
    if (!root.value.length) error.value = '此目录没有 Markdown 文件'
  } catch (e) {
    if (e instanceof DirListError) error.value = `无法读取目录：${e.message}`
    else throw e
  }
}

function parentDirUrl(url: string): string {
  return url.endsWith('/') ? url : url.slice(0, url.lastIndexOf('/') + 1)
}
</script>

<template>
  <nav class="mdr-folder-tree">
    <div v-if="error" class="mdr-tree-error">{{ error }}</div>
    <div v-else-if="!visible.length" class="mdr-tree-error">{{ filter ? '无匹配文件' : '（空）' }}</div>
    <ul v-else>
      <TreeRow v-for="node in visible" :key="node.path" :node="node" :filter="props.filter" />
    </ul>
  </nav>
</template>
