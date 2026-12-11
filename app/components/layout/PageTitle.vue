<script setup lang="ts">
const props = defineProps<{ title: string, subtitle?: string }>()
useHead({ title: () => props.title })
</script>

<template>
  <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 class="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{{ title }}</h1>
      <p v-if="subtitle || $slots.subtitle" class="mt-1 text-sm muted"><slot name="subtitle">{{ subtitle }}</slot></p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
