<script setup lang="ts">
/** Logo BudgetZen : symbole lotus (public/logo-mark.png, tiré de « Logo principal.png ») + nom. */
withDefaults(defineProps<{ compact?: boolean, size?: 'sm' | 'md' | 'lg', inverted?: boolean }>(), { size: 'md' })
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <img
      src="/logo-mark.png"
      alt=""
      aria-hidden="true"
      class="shrink-0 object-contain"
      :class="{ 'size-8': size === 'sm', 'size-10': size === 'md', 'size-14': size === 'lg' }"
      width="167"
      height="167"
    >
    <span
      v-if="!compact"
      class="font-display font-extrabold tracking-tight"
      :class="[inverted ? 'text-white' : 'text-plum dark:text-white', { 'text-lg': size === 'sm', 'text-xl': size === 'md', 'text-3xl': size === 'lg' }]"
    >Budget<span :class="inverted ? 'text-leaf' : 'text-forest-600 dark:text-leaf'">Zen</span></span>
  </span>
</template>
