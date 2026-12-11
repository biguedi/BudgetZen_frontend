<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const model = defineModel<any>()
const props = defineProps<{
  label?: string
  error?: string
  options?: { value: any, label: string, disabled?: boolean }[]
  placeholder?: string
  hint?: string
  id?: string
  srOnlyLabel?: boolean
}>()
const uid = useId()
const selectId = computed(() => props.id || `sel-${uid}`)
</script>

<template>
  <div>
    <label v-if="label" :for="selectId" class="label" :class="{ 'sr-only': srOnlyLabel }">{{ label }}</label>
    <div class="relative">
      <select
        :id="selectId"
        v-model="model"
        v-bind="$attrs"
        class="field appearance-none pr-9"
        :class="{ 'field-error': error }"
        :aria-invalid="!!error || undefined"
      >
        <option v-if="placeholder !== undefined" :value="null">{{ placeholder }}</option>
        <slot>
          <option v-for="o in options" :key="String(o.value)" :value="o.value" :disabled="o.disabled">{{ o.label }}</option>
        </slot>
      </select>
      <Icon name="lucide:chevron-down" class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
    </div>
    <p v-if="error" class="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="mt-1 text-xs muted">{{ hint }}</p>
  </div>
</template>
