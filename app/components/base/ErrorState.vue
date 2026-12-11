<script setup lang="ts">
defineProps<{ message?: string | null }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-10 text-center" role="alert">
    <div class="mb-3 grid size-12 place-items-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10">
      <Icon name="lucide:triangle-alert" class="size-6" aria-hidden="true" />
    </div>
    <p class="font-semibold">Impossible de charger les données</p>
    <p class="mt-1 text-sm muted">{{ message || 'Une erreur est survenue.' }}</p>
    <BaseButton class="mt-4" variant="secondary" icon="lucide:rotate-cw" @click="$emit('retry')">Réessayer</BaseButton>
  </div>
</template>
