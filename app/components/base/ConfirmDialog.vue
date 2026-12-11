<script setup lang="ts">
const { state, answer } = useConfirm()
const open = computed({ get: () => state.value.open, set: v => !v && answer(false) })
</script>

<template>
  <BaseModal v-model:open="open" :title="state.title" size="sm">
    <p v-if="state.message" class="text-sm muted">{{ state.message }}</p>
    <template #footer>
      <BaseButton variant="secondary" @click="answer(false)">{{ state.cancelLabel || 'Annuler' }}</BaseButton>
      <BaseButton :variant="state.danger ? 'danger' : 'primary'" @click="answer(true)">{{ state.confirmLabel || 'Confirmer' }}</BaseButton>
    </template>
  </BaseModal>
</template>
