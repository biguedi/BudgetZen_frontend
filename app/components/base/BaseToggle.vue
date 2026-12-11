<script setup lang="ts">
const model = defineModel<boolean>({ default: false })
defineProps<{ label: string, description?: string, disabled?: boolean }>()
const id = `tg-${useId()}`
</script>

<template>
  <div class="flex items-start justify-between gap-4 py-2">
    <div>
      <label :for="id" class="text-sm font-medium">{{ label }}</label>
      <p v-if="description" class="text-xs muted">{{ description }}</p>
    </div>
    <button
      :id="id"
      type="button"
      role="switch"
      :aria-checked="model"
      :disabled="disabled"
      class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50"
      :class="model ? 'bg-forest-600 dark:bg-leaf' : 'bg-slate-300 dark:bg-night-line'"
      @click="model = !model"
    >
      <span class="inline-block size-5 rounded-full bg-white shadow transition" :class="model ? 'translate-x-5.5' : 'translate-x-0.5'" />
    </button>
  </div>
</template>
