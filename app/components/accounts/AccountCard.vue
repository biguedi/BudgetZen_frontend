<script setup lang="ts">
import type { Account } from '~/types'
import { ACCOUNT_TYPES } from '~/utils/constants'

defineProps<{ account: Account }>()
defineEmits<{ edit: [], archive: [], remove: [] }>()
</script>

<template>
  <article class="card relative overflow-hidden p-5" :class="{ 'opacity-60': account.is_archived }">
    <div class="absolute -right-6 -top-6 size-24 rounded-full opacity-15" :style="{ backgroundColor: account.color }" aria-hidden="true" />
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3">
        <CategoryIcon :icon="ACCOUNT_TYPES[account.type]?.icon" :color="account.color" />
        <div>
          <h3 class="font-semibold">{{ account.name }}</h3>
          <p class="text-xs muted">{{ ACCOUNT_TYPES[account.type]?.label }} · {{ account.currency }}</p>
        </div>
      </div>
      <BaseBadge v-if="account.is_archived" icon="lucide:archive">Archivé</BaseBadge>
    </div>
    <p class="mt-4 text-xs muted">Solde actuel</p>
    <AmountDisplay :amount="account.balance ?? 0" :currency="account.currency" type="auto" size="xl" />
    <p class="mt-1 text-xs muted">{{ account.transactions_count ?? 0 }} transaction(s)</p>
    <div class="mt-4 flex flex-wrap gap-1 border-t border-slate-100 pt-3 dark:border-night-line">
      <BaseButton size="sm" variant="ghost" icon="lucide:list" :to="`/transactions?account_ids=${account.id}&period=all`">Opérations</BaseButton>
      <BaseButton size="sm" variant="ghost" icon="lucide:pencil" @click="$emit('edit')">Modifier</BaseButton>
      <BaseButton size="sm" variant="ghost" :icon="account.is_archived ? 'lucide:archive-restore' : 'lucide:archive'" @click="$emit('archive')">{{ account.is_archived ? 'Réactiver' : 'Archiver' }}</BaseButton>
      <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" @click="$emit('remove')">Supprimer</BaseButton>
    </div>
  </article>
</template>
