<script setup lang="ts">
const { toasts, dismiss } = useToast()
const icons = { success: 'lucide:circle-check', error: 'lucide:circle-x', info: 'lucide:info', warning: 'lucide:triangle-alert' }
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end" aria-live="polite" role="status">
    <TransitionGroup enter-active-class="transition duration-200" enter-from-class="translate-y-2 opacity-0" leave-active-class="transition duration-150" leave-to-class="opacity-0">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm shadow-lg dark:bg-night-card"
        :class="{
          success: 'border-forest-200 dark:border-leaf/30',
          error: 'border-red-200 dark:border-red-500/40',
          info: 'border-slate-200 dark:border-night-line',
          warning: 'border-amber-200 dark:border-amber-500/40',
        }[t.type]"
      >
        <Icon :name="icons[t.type]" class="size-5 shrink-0" :class="{ success: 'text-forest-600 dark:text-leaf', error: 'text-red-600', info: 'text-lagoon', warning: 'text-amber-500' }[t.type]" aria-hidden="true" />
        <p class="flex-1">{{ t.message }}</p>
        <button v-if="t.action" type="button" class="rounded-md px-2 py-1 font-semibold text-forest-700 hover:bg-forest-50 dark:text-leaf dark:hover:bg-leaf/10" @click="t.action.onClick(); dismiss(t.id)">
          {{ t.action.label }}
        </button>
        <button type="button" class="grid size-7 place-items-center rounded-md text-slate-400 hover:text-slate-700" aria-label="Fermer la notification" @click="dismiss(t.id)">
          <Icon name="lucide:x" class="size-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
