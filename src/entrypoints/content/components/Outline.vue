<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{ headings: { level: number; text: string; slug: string }[] }>()

const activeSlug = ref('')

function jump(slug: string) {
  document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let observer: IntersectionObserver | undefined

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeSlug.value = entry.target.id
      }
    },
    { rootMargin: '0px 0px -80% 0px' },
  )
  document.querySelectorAll('.mdr-content :is(h1,h2,h3,h4,h5,h6)').forEach((el) => observer!.observe(el))
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <nav class="mdr-outline">
    <ul>
      <li
        v-for="h in props.headings"
        :key="h.slug + h.level"
        :class="['leaf', `level-${h.level}`, { active: activeSlug === h.slug }]"
        :style="{ paddingLeft: `${(h.level - 1) * 14}px` }"
        @click="jump(h.slug)"
      >
        {{ h.text }}
      </li>
    </ul>
  </nav>
</template>
