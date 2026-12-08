<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { defaultPreferences, type Preferences } from '~/shared/defaults'

const prefs = ref<Preferences>(defaultPreferences)
const enabled = ref(true)
const systemMode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

onMounted(async () => {
  const { preferences } = await browser.storage.local.get('preferences')
  prefs.value = { ...defaultPreferences, ...(preferences ?? {}) }
  enabled.value = prefs.value.enable
})

async function save(patch: Partial<Preferences>) {
  prefs.value = { ...prefs.value, ...patch }
  await browser.storage.local.set({ preferences: prefs.value })
}
</script>

<template>
  <div class="mdr-settings p-3 w-64 flex flex-col gap-2 text-sm" :data-mdr-global-theme="prefs.globalTheme" :data-mdr-theme="prefs.pageTheme === 'auto' ? systemMode : prefs.pageTheme">
    <div class="flex items-center gap-2">
      <img src="/icon/48.png" width="24" height="24" alt="" />
      <h1 class="font-bold">Markdown Sider</h1>
    </div>
    <label class="flex items-center justify-between">
      <span>Enable</span>
      <input v-model="enabled" type="checkbox" @change="save({ enable: enabled })" />
    </label>
    <label class="flex items-center justify-between">
      <span>Global theme</span>
      <select :value="prefs.globalTheme" @change="save({ globalTheme: ($event.target as HTMLSelectElement).value })">
        <option value="classic">Classic</option>
        <option value="registration">套印</option>
        <option value="blueprint">蓝晒</option>
        <option value="specimen">变奏</option>
      </select>
    </label>
    <label class="flex items-center justify-between">
      <span>Color mode</span>
      <select :value="prefs.pageTheme" @change="save({ pageTheme: ($event.target as HTMLSelectElement).value })">
        <option value="auto">Auto</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
    <label class="flex items-center justify-between">
      <span>Markdown style</span>
      <select :disabled="prefs.globalTheme !== 'classic'" :value="prefs.pageStyle" @change="save({ pageStyle: ($event.target as HTMLSelectElement).value })">
        <option value="default">Default</option>
        <option value="github">GitHub</option>
        <option value="lightmind">LightMind</option>
        <option value="bloom-ink">Bloom Ink</option>
        <option value="maple">Maple</option>
      </select>
    </label>
    <label class="flex items-center justify-between">
      <span>Auto refresh</span>
      <input
        :checked="prefs.refresh" type="checkbox"
        @change="save({ refresh: ($event.target as HTMLInputElement).checked })"
      />
    </label>
    <label class="flex items-center justify-between">
      <span>Side collapsed</span>
      <input
        :checked="prefs.sideCollapsed" type="checkbox"
        @change="save({ sideCollapsed: ($event.target as HTMLInputElement).checked })"
      />
    </label>
    <p v-if="prefs.globalTheme !== 'classic'" class="mdr-settings__hint">Switch to Classic to use your saved Markdown style.</p>
    <p class="text-xs text-gray-4">Reload markdown pages after changing settings.</p>
  </div>
</template>
