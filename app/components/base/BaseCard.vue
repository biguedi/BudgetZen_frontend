<script setup lang="ts">
withDefaults(defineProps<{ title?: string, subtitle?: string, padded?: boolean }>(), { padded: true })
</script>

<template>
  <section class="card">
    <header v-if="title || $slots.actions" class="flex items-center justify-between gap-3 px-5 pt-4">
      <div>
        <h2 v-if="title" class="text-base font-bold">{{ title }}</h2>
        <p v-if="subtitle" class="text-xs muted">{{ subtitle }}</p>
      </div>
      <div class="flex items-center gap-2"><slot name="actions" /></div>
    </header>
    <div :class="padded ? 'p-5' : ''">
      <slot />
    </div>
  </section>
</template>
