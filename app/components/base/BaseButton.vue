<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  loading?: boolean
  disabled?: boolean
  icon?: string
  iconRight?: string
  to?: string
  block?: boolean
}>(), { variant: 'primary', size: 'md', type: 'button' })

const classes = computed(() => [
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition select-none',
  'disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2',
  props.block && 'w-full',
  {
    sm: 'min-h-9 px-3 text-sm',
    md: 'min-h-11 px-4 text-sm',
    lg: 'min-h-12 px-5 text-base',
  }[props.size],
  {
    primary: 'bg-forest-600 text-white shadow-sm hover:bg-forest-700 active:bg-forest-800 dark:bg-leaf dark:text-plum dark:hover:bg-forest-200',
    secondary: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-night-line dark:bg-night-card dark:text-slate-100 dark:hover:bg-night-line/60',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-night-line/60 dark:hover:text-white',
    danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700',
    soft: 'bg-forest-50 text-forest-700 hover:bg-forest-100 dark:bg-leaf/10 dark:text-leaf dark:hover:bg-leaf/20',
  }[props.variant],
])
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes">
    <Icon v-if="icon" :name="icon" class="size-4 shrink-0" aria-hidden="true" />
    <slot />
    <Icon v-if="iconRight" :name="iconRight" class="size-4 shrink-0" aria-hidden="true" />
  </NuxtLink>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <Icon v-if="loading" name="lucide:loader-circle" class="size-4 shrink-0 animate-spin" aria-hidden="true" />
    <Icon v-else-if="icon" :name="icon" class="size-4 shrink-0" aria-hidden="true" />
    <slot />
    <Icon v-if="iconRight && !loading" :name="iconRight" class="size-4 shrink-0" aria-hidden="true" />
  </button>
</template>
