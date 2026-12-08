<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  headings: { level: number; text: string; slug: string }[]
  filter?: string
}>()

const activeSlug = ref('')

const visible = computed(() => {
  const q = props.filter?.trim().toLowerCase()
  if (!q) return props.headings
  return props.headings.filter((h) => h.text.toLowerCase().includes(q))
})

function jump(slug: string) {
  document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let observer: IntersectionObserver | undefined

watch(() => props.headings, () => {
  observer?.disconnect()
  activeSlug.value = props.headings[0]?.slug ?? ''
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeSlug.value = entry.target.id
      }
    },
    { rootMargin: '0px 0px -80% 0px' },
  )
  document.querySelectorAll('.mdr-content :is(h1,h2,h3,h4,h5,h6)').forEach((el) => observer!.observe(el))
}, { immediate: true, flush: 'post' })
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <nav class="mdr-outline">
    <div v-if="!visible.length" class="mdr-tree-error">{{ props.filter ? '无匹配标题' : '（无标题）' }}</div>
    <ul v-else>
      <li
        v-for="h in visible"
        :key="h.slug + h.level"
        :aria-current="activeSlug === h.slug ? 'location' : undefined"
        :class="['leaf', `level-${h.level}`, { active: activeSlug === h.slug }]"
        :style="{ paddingLeft: `${(h.level - 1) * 14}px` }"
        @click="jump(h.slug)"
      >
        {{ h.text }}
      </li>
    </ul>
  </nav>
</template>
