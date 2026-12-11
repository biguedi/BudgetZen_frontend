<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const model = defineModel<string | number | null | undefined>()
const props = defineProps<{
  label?: string
  error?: string
  hint?: string
  icon?: string
  suffix?: string
  id?: string
  srOnlyLabel?: boolean
}>()
const uid = useId()
const inputId = computed(() => props.id || `in-${uid}`)

// Champs mot de passe : bouton œil / œil barré pour afficher ou masquer la saisie.
const attrs = useAttrs()
const isPassword = computed(() => attrs.type === 'password')
const revealed = ref(false)
const inputType = computed(() => (isPassword.value && revealed.value ? 'text' : (attrs.type as string | undefined)))
</script>

<template>
  <div>
    <label v-if="label" :for="inputId" class="label" :class="{ 'sr-only': srOnlyLabel }">{{ label }}</label>
    <div class="relative">
      <Icon v-if="icon" :name="icon" class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        :id="inputId"
        v-model="model"
        v-bind="$attrs"
        :type="inputType"
        class="field"
        :class="[{ 'field-error': error, 'pl-9': icon, 'pr-14': suffix, 'pr-11': isPassword }]"
        :aria-invalid="!!error || undefined"
        :aria-describedby="error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined"
      >
      <button
        v-if="isPassword"
        type="button"
        class="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-forest-500 dark:text-slate-400 dark:hover:bg-night-line dark:hover:text-white"
        :aria-label="revealed ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        :aria-pressed="revealed"
        :aria-controls="inputId"
        @click="revealed = !revealed"
      >
        <Icon :name="revealed ? 'lucide:eye-off' : 'lucide:eye'" class="size-4.5" aria-hidden="true" />
      </button>
      <span v-if="suffix" class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">{{ suffix }}</span>
    </div>
    <p v-if="error" :id="`${inputId}-err`" class="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="`${inputId}-hint`" class="mt-1 text-xs muted">{{ hint }}</p>
  </div>
</template>
