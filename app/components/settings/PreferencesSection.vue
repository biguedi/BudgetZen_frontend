<script setup lang="ts">
import { CURRENCIES, NOTIFICATION_LABELS } from '~/utils/constants'

/** Préférences : devise, langue, formats, début de mois, thème (PROF-03 à 06) et notifications (NOTIF-05). */
const user = useCurrentUser()
const api = useApi()
const toast = useToast()
const data = useDataStore()
const { setLocale } = useI18n()
const { set: setTheme } = useTheme()

const form = reactive({
  currency: user.value?.currency ?? 'EUR',
  locale: user.value?.locale ?? 'fr',
  theme: user.value?.theme ?? 'system',
  month_start_day: user.value?.month_start_day ?? 1,
  date_format: user.value?.date_format ?? 'dd/MM/yyyy',
  number_format: user.value?.number_format ?? 'fr-FR',
  week_start: user.value?.week_start ?? 1,
})
const notifications = reactive<Record<string, boolean>>({ ...(user.value?.notification_preferences ?? {}) })
const saving = ref(false)

const sample = computed(() => new Intl.NumberFormat(form.number_format, { style: 'currency', currency: form.currency }).format(1234.56))
watch(() => form.theme, t => setTheme(t))

async function save() {
  saving.value = true
  try {
    const before = { currency: user.value?.currency, month: user.value?.month_start_day }
    user.value = (await api.put<{ data: any }>('/user/profile', { ...form, month_start_day: Number(form.month_start_day), week_start: Number(form.week_start), notification_preferences: notifications })).data
    await setLocale(form.locale)
    if (before.currency !== form.currency || before.month !== Number(form.month_start_day)) data.touch()
    toast.success('Préférences enregistrées.')
  }
  catch (e: any) { toast.error(e.message) }
  finally { saving.value = false }
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="save">
    <BaseCard title="Préférences" subtitle="Personnalisez l'affichage des montants et des dates.">
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseSelect v-model="form.currency" label="Devise principale" :options="CURRENCIES.map(c => ({ value: c.code, label: c.label }))" />
        <BaseSelect v-model="form.locale" label="Langue" :options="[{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }]" />
        <BaseSelect v-model="form.number_format" label="Format des nombres" :options="[{ value: 'fr-FR', label: '1 234,56 (France)' }, { value: 'en-US', label: '1,234.56 (US)' }, { value: 'en-GB', label: '1,234.56 (UK)' }, { value: 'de-DE', label: '1.234,56 (Allemagne)' }, { value: 'fr-CH', label: '1 234.56 (Suisse)' }]" :hint="`Aperçu : ${sample}`" />
        <BaseSelect v-model="form.date_format" label="Format des dates" :options="[{ value: 'dd/MM/yyyy', label: '31/12/2026' }, { value: 'MM/dd/yyyy', label: '12/31/2026' }, { value: 'yyyy-MM-dd', label: '2026-12-31' }, { value: 'd MMM yyyy', label: '31 déc. 2026' }]" />
        <BaseSelect v-model="form.month_start_day" label="Début du mois budgétaire" :options="Array.from({ length: 28 }, (_, i) => ({ value: i + 1, label: i === 0 ? 'Le 1er (calendaire)' : `Le ${i + 1} (ex. jour de paie)` }))" />
        <BaseSelect v-model="form.week_start" label="Premier jour de la semaine" :options="[{ value: 1, label: 'Lundi' }, { value: 0, label: 'Dimanche' }]" />
      </div>
      <fieldset class="mt-5">
        <legend class="label">Thème</legend>
        <div class="mt-1 grid grid-cols-3 gap-2">
          <label v-for="t in [{ v: 'light', l: 'Clair', i: 'lucide:sun' }, { v: 'dark', l: 'Sombre', i: 'lucide:moon' }, { v: 'system', l: 'Automatique', i: 'lucide:monitor' }]" :key="t.v" class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm has-[:checked]:border-forest-600 has-[:checked]:bg-forest-50 has-[:checked]:font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-forest-500 dark:border-night-line dark:has-[:checked]:border-leaf dark:has-[:checked]:bg-leaf/10">
            <input v-model="form.theme" type="radio" name="theme" :value="t.v" class="sr-only"><Icon :name="t.i" class="size-4" aria-hidden="true" />{{ t.l }}
          </label>
        </div>
      </fieldset>
    </BaseCard>

    <BaseCard title="Notifications" subtitle="Choisissez ce que vous souhaitez recevoir.">
      <div class="space-y-4">
        <BaseToggle v-for="(label, key) in NOTIFICATION_LABELS" :key="key" v-model="notifications[key]" :label="label" />
      </div>
    </BaseCard>

    <div class="flex justify-end"><BaseButton type="submit" :loading="saving">Enregistrer les préférences</BaseButton></div>
  </form>
</template>
