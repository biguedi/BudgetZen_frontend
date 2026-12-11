<script setup lang="ts">
withDefaults(defineProps<{ icon?: string | null, color?: string | null, size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <span
    class="grid shrink-0 place-items-center rounded-xl"
    :class="{ sm: 'size-8', md: 'size-10', lg: 'size-12' }[size]"
    :style="{ backgroundColor: `${color || '#64748B'}1f`, color: color || '#64748B' }"
    aria-hidden="true"
  >
    <Icon :name="icon || 'lucide:circle-help'" :class="{ sm: 'size-4', md: 'size-5', lg: 'size-6' }[size]" />
  </span>
</template>
