<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const model = defineModel<string | null | undefined>()
defineProps<{ label?: string, error?: string }>()
const id = `ta-${useId()}`
</script>

<template>
  <div>
    <label v-if="label" :for="id" class="label">{{ label }}</label>
    <textarea :id="id" v-model="model" v-bind="$attrs" rows="3" class="field resize-y" :class="{ 'field-error': error }" />
    <p v-if="error" class="mt-1 text-sm text-red-600" role="alert">{{ error }}</p>
  </div>
</template>
