<script setup lang="ts">
/** Sélecteur visuel de catégorie (grille d'icônes) filtré par type. */
const model = defineModel<number | null>()
const props = defineProps<{ type: 'expense' | 'income', label?: string, error?: string }>()
const data = useDataStore()
const list = computed(() => data.categoriesOf(props.type))
const showAll = ref(false)
const visible = computed(() => (showAll.value ? list.value : list.value.filter(c => c.depth === 0 || c.id === model.value)))
</script>

<template>
  <fieldset>
    <legend v-if="label" class="label">{{ label }}</legend>
    <div class="grid grid-cols-4 gap-2 sm:grid-cols-5">
      <button
        v-for="c in visible"
        :key="c.id"
        type="button"
        class="flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl border p-1.5 text-center text-[11px] font-medium leading-tight transition"
        :class="model === c.id ? 'border-transparent ring-2' : 'border-slate-200 hover:border-slate-300 dark:border-night-line'"
        :style="model === c.id ? { backgroundColor: `${c.color}1a`, '--tw-ring-color': c.color } : {}"
        :aria-pressed="model === c.id"
        @click="model = model === c.id ? null : c.id"
      >
        <CategoryIcon :icon="c.icon" :color="c.color" size="sm" />
        <span class="line-clamp-2">{{ c.depth ? '↳ ' : '' }}{{ c.name }}</span>
      </button>
    </div>
    <button v-if="list.some(c => c.depth)" type="button" class="mt-2 text-xs link" @click="showAll = !showAll">
      {{ showAll ? 'Masquer les sous-catégories' : 'Afficher les sous-catégories' }}
    </button>
    <p v-if="error" class="mt-1 text-sm text-red-600" role="alert">{{ error }}</p>
  </fieldset>
</template>
