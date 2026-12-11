<script setup lang="ts">
defineProps<{ icon?: string, title: string, description?: string, actionLabel?: string, actionIcon?: string }>()
defineEmits<{ action: [] }>()
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <div class="relative mb-4">
      <div class="absolute inset-0 -z-10 scale-150 rounded-full bg-leaf/30 blur-2xl dark:bg-leaf/10" />
      <div class="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-forest-50 to-plum-100 text-forest-600 dark:from-leaf/10 dark:to-lavender/10 dark:text-leaf">
        <Icon :name="icon || 'lucide:sparkles'" class="size-8" aria-hidden="true" />
      </div>
    </div>
    <h3 class="text-base font-bold">{{ title }}</h3>
    <p v-if="description" class="mt-1 max-w-sm text-sm muted">{{ description }}</p>
    <BaseButton v-if="actionLabel" class="mt-5" :icon="actionIcon || 'lucide:plus'" @click="$emit('action')">{{ actionLabel }}</BaseButton>
    <slot />
  </div>
</template>
