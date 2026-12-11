<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(defineProps<{ title?: string, size?: 'sm' | 'md' | 'lg' | 'xl', persistent?: boolean }>(), { size: 'md' })
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
const titleId = `modal-${useId()}`
let previouslyFocused: HTMLElement | null = null

function close() {
  if (props.persistent) return
  open.value = false
  emit('close')
}

function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') { e.stopPropagation(); close() }
  // Piège du focus dans la modale (accessibilité clavier)
  if (e.key === 'Tab' && panel.value) {
    const els = panel.value.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')
    if (!els.length) return
    const first = els[0]!; const last = els[els.length - 1]!
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }
}

watch(open, async (v) => {
  if (v) {
    previouslyFocused = document.activeElement as HTMLElement
    document.body.style.overflow = 'hidden'
    await nextTick()
    const target = panel.value?.querySelector<HTMLElement>('[autofocus], input, select, textarea, button:not([data-close])')
    target?.focus()
  }
  else {
    document.body.style.overflow = ''
    previouslyFocused?.focus?.()
  }
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' })
</script>

<template>
  <Teleport to="body">
    <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0" leave-active-class="transition duration-150" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center bg-plum/40 backdrop-blur-[2px] sm:items-center sm:p-4" @mousedown.self="close">
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="title ? titleId : undefined"
          class="animate-fade-up flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl dark:bg-night-card"
          :class="{ sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' }[size]"
        >
          <div v-if="title || $slots.header" class="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-night-line">
            <slot name="header">
              <h2 :id="titleId" class="text-lg font-bold">{{ title }}</h2>
            </slot>
            <button v-if="!persistent" data-close type="button" class="-mr-2 grid size-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-night-line" aria-label="Fermer" @click="close">
              <Icon name="lucide:x" class="size-5" />
            </button>
          </div>
          <div class="scrollbar-thin overflow-y-auto px-5 py-4">
            <slot />
          </div>
          <div v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-night-line">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
