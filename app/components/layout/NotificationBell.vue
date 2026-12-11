<script setup lang="ts">
/** Icône cloche avec compteur et liste des alertes (NOTIF-01). */
const store = useNotificationsStore()
const { relative } = useDateFormat()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const levelIcon: Record<string, string> = { danger: 'lucide:octagon-alert', warning: 'lucide:triangle-alert', success: 'lucide:party-popper', info: 'lucide:bell' }
const levelClass: Record<string, string> = {
  danger: 'bg-red-50 text-red-600 dark:bg-red-500/10',
  warning: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10',
  success: 'bg-forest-50 text-forest-600 dark:bg-leaf/10 dark:text-leaf',
  info: 'bg-plum-100 text-plum-600 dark:bg-lavender/15 dark:text-lavender',
}

async function openItem(n: any) {
  if (!n.read_at) await store.markRead([n.id]).catch(() => {})
  open.value = false
  if (n.data.link) navigateTo(n.data.link)
}

function onDocClick(e: MouseEvent) {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="relative grid size-11 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-line"
      :aria-label="`${$t('common.notifications')}${store.unread ? ` (${store.unread} non lues)` : ''}`"
      :aria-expanded="open"
      @click="open = !open; open && store.fetch()"
    >
      <Icon name="lucide:bell" class="size-5" />
      <span v-if="store.unread" class="absolute right-1.5 top-1.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{{ store.unread > 9 ? '9+' : store.unread }}</span>
    </button>
    <Transition enter-active-class="transition duration-150" enter-from-class="opacity-0 -translate-y-1" leave-active-class="transition duration-100" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96 dark:border-night-line dark:bg-night-card">
        <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-night-line">
          <p class="font-semibold">{{ $t('common.notifications') }}</p>
          <button v-if="store.unread" type="button" class="text-xs link" @click="store.markRead()">{{ $t('common.mark_all_read') }}</button>
        </div>
        <ul class="scrollbar-thin max-h-96 overflow-y-auto">
          <li v-for="n in store.items" :key="n.id" class="group flex gap-3 border-b border-slate-50 px-4 py-3 last:border-0 dark:border-night-line/50" :class="{ 'bg-forest-50/50 dark:bg-leaf/5': !n.read_at }">
            <span class="grid size-9 shrink-0 place-items-center rounded-lg" :class="levelClass[n.data.level] || levelClass.info">
              <Icon :name="levelIcon[n.data.level] || 'lucide:bell'" class="size-4.5" aria-hidden="true" />
            </span>
            <button type="button" class="min-w-0 flex-1 text-left" @click="openItem(n)">
              <p class="text-sm font-semibold">{{ n.data.title }}</p>
              <p class="text-sm muted">{{ n.data.message }}</p>
              <p class="mt-0.5 text-xs text-slate-400">{{ relative(n.created_at) }}</p>
            </button>
            <button type="button" class="grid size-8 shrink-0 place-items-center rounded-md text-slate-400 opacity-60 hover:bg-slate-100 hover:text-red-600 group-hover:opacity-100 dark:hover:bg-night-line" aria-label="Supprimer la notification" @click="store.remove(n.id)">
              <Icon name="lucide:trash-2" class="size-4" />
            </button>
          </li>
          <li v-if="!store.items.length" class="px-4 py-10 text-center text-sm muted">
            <Icon name="lucide:bell-off" class="mx-auto mb-2 size-6" aria-hidden="true" />
            {{ $t('common.no_notifications') }}
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>
