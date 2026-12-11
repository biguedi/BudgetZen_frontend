<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

/** Paramètres (module 5.2) : profil, sécurité, préférences, import, données. */
const route = useRoute()
const router = useRouter()
const tabs = [
  { value: 'profile', label: 'Profil', icon: 'lucide:user' },
  { value: 'security', label: 'Sécurité', icon: 'lucide:shield' },
  { value: 'preferences', label: 'Préférences', icon: 'lucide:sliders-horizontal' },
  { value: 'import', label: 'Import', icon: 'lucide:file-up' },
  { value: 'data', label: 'Mes données', icon: 'lucide:database' },
]
const tab = computed({
  get: () => (tabs.some(t => t.value === route.query.tab) ? String(route.query.tab) : 'profile'),
  set: v => router.replace({ query: { ...route.query, tab: v } }),
})
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <PageTitle :title="$t('nav.settings')" subtitle="Gérez votre compte et vos préférences." />
    <BaseTabs v-model="tab" :tabs="tabs" class="mb-6" />
    <ProfileSection v-if="tab === 'profile'" />
    <SecuritySection v-else-if="tab === 'security'" />
    <PreferencesSection v-else-if="tab === 'preferences'" />
    <div v-else-if="tab === 'import'" class="space-y-6"><ImportWizard /><RulesSection /></div>
    <DataSection v-else-if="tab === 'data'" />
  </div>
</template>
