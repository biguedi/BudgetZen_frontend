<script setup lang="ts">
/** Import de relevé CSV en 4 étapes : fichier, correspondance des colonnes, aperçu, confirmation (IMP-01 à 04). */
const api = useApi()
const toast = useToast()
const data = useDataStore()

type Step = 'file' | 'mapping' | 'review' | 'done'
const step = ref<Step>('file')
const loading = ref(false)
const fileError = ref('')
const preview = ref<{ token: string, headers: string[], sample: string[][], total_rows: number, suggested_mapping: Record<string, number | null> } | null>(null)
const mapping = reactive<{ date: number | null, description: number | null, amount: number | null, debit: number | null, credit: number | null }>({ date: null, description: null, amount: null, debit: null, credit: null })
const amountMode = ref<'single' | 'split'>('single')
const dateFormat = ref('d/m/Y')
const accountId = ref<number | null>(null)
interface Row { index: number, valid: boolean, date?: string, description?: string, amount?: string, type?: 'expense' | 'income', category_id?: number | null, duplicate?: boolean, raw?: string[], include: boolean }
const rows = ref<Row[]>([])
const result = ref(0)

onMounted(async () => { await data.ensure(); accountId.value = data.activeAccounts[0]?.id ?? null })

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  fileError.value = ''
  if (file.size > 5 * 1024 * 1024) { fileError.value = 'Fichier trop volumineux (5 Mo maximum).'; return }
  loading.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    preview.value = (await api.upload<{ data: any }>('/imports/preview', fd)).data
    const s = preview.value!.suggested_mapping || {}
    Object.assign(mapping, { date: s.date ?? null, description: s.description ?? null, amount: s.amount ?? null, debit: s.debit ?? null, credit: s.credit ?? null })
    amountMode.value = mapping.amount === null && (mapping.debit !== null || mapping.credit !== null) ? 'split' : 'single'
    step.value = 'mapping'
  }
  catch (err: any) { fileError.value = err.field?.('file') || err.message }
  finally { loading.value = false; (e.target as HTMLInputElement).value = '' }
}

const columnOptions = computed(() => (preview.value?.headers ?? []).map((h, i) => ({ value: i, label: h || `Colonne ${i + 1}` })))
const payloadMapping = computed(() => amountMode.value === 'single'
  ? { date: mapping.date, description: mapping.description, amount: mapping.amount }
  : { date: mapping.date, description: mapping.description, debit: mapping.debit, credit: mapping.credit })
const mappingValid = computed(() => mapping.date !== null && mapping.description !== null && (amountMode.value === 'single' ? mapping.amount !== null : (mapping.debit !== null || mapping.credit !== null)))

async function analyze() {
  if (!preview.value) return
  loading.value = true
  try {
    const res = await api.post<{ data: Omit<Row, 'include'>[] }>('/imports/analyze', { token: preview.value.token, mapping: payloadMapping.value, date_format: dateFormat.value })
    rows.value = res.data.map(r => ({ ...r, include: r.valid && !r.duplicate }))
    step.value = 'review'
  }
  catch (e: any) { toast.error(e.message) }
  finally { loading.value = false }
}

const stats = computed(() => ({
  selected: rows.value.filter(r => r.include).length,
  invalid: rows.value.filter(r => !r.valid).length,
  duplicates: rows.value.filter(r => r.duplicate).length,
}))

async function confirmImport() {
  if (!preview.value || !accountId.value) return
  loading.value = true
  try {
    const res = await api.post<{ count: number }>('/imports/confirm', {
      token: preview.value.token,
      mapping: payloadMapping.value,
      date_format: dateFormat.value,
      account_id: accountId.value,
      rows: rows.value.filter(r => r.valid).map(r => ({ index: r.index, include: r.include, category_id: r.category_id ?? null })),
    })
    result.value = res.count
    step.value = 'done'
    data.touch()
  }
  catch (e: any) { toast.error(e.message) }
  finally { loading.value = false }
}
function restart() { step.value = 'file'; preview.value = null; rows.value = [] }
const { format } = useMoney()
const steps = ['Fichier', 'Colonnes', 'Vérification', 'Terminé']
const stepIndex = computed(() => ['file', 'mapping', 'review', 'done'].indexOf(step.value))
</script>

<template>
  <BaseCard title="Importer un relevé bancaire" subtitle="Fichier CSV exporté depuis votre banque (5 Mo max.).">
    <ol class="mb-6 flex items-center gap-2 text-xs" aria-label="Étapes de l'import">
      <li v-for="(s, i) in steps" :key="s" class="flex items-center gap-2" :aria-current="i === stepIndex ? 'step' : undefined">
        <span class="grid size-6 place-items-center rounded-full font-bold" :class="i <= stepIndex ? 'bg-forest-600 text-white dark:bg-leaf dark:text-plum' : 'bg-slate-200 text-slate-500 dark:bg-night-line'">{{ i + 1 }}</span>
        <span class="hidden sm:inline" :class="i === stepIndex ? 'font-semibold' : 'muted'">{{ s }}</span>
        <span v-if="i < steps.length - 1" class="h-px w-6 bg-slate-200 dark:bg-night-line" />
      </li>
    </ol>


    <!-- 1. Fichier -->
    <label v-if="step === 'file'" class="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-forest-500 hover:bg-forest-50/50 dark:border-night-line dark:hover:bg-leaf/5">
      <Icon :name="loading ? 'lucide:loader-circle' : 'lucide:file-up'" class="size-10 text-forest-600 dark:text-leaf" :class="{ 'animate-spin': loading }" aria-hidden="true" />
      <span class="font-semibold">Choisir un fichier CSV</span>
      <span class="text-sm muted">Séparateur ; ou , détecté automatiquement</span>
      <input type="file" accept=".csv,text/csv,text/plain" class="sr-only" :disabled="loading" @change="onFile">
      <p v-if="fileError" class="text-sm text-red-600" role="alert">{{ fileError }}</p>
    </label>

    <!-- 2. Correspondance -->
    <div v-else-if="step === 'mapping' && preview" class="space-y-5">
      <p class="text-sm">{{ preview.total_rows }} ligne(s) détectée(s). Indiquez à quoi correspond chaque colonne.</p>
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseSelect v-model="mapping.date" label="Colonne date" :options="columnOptions" placeholder="—" />
        <BaseSelect v-model="dateFormat" label="Format de date" :options="[{ value: 'd/m/Y', label: 'JJ/MM/AAAA' }, { value: 'd/m/y', label: 'JJ/MM/AA' }, { value: 'Y-m-d', label: 'AAAA-MM-JJ' }, { value: 'm/d/Y', label: 'MM/JJ/AAAA' }, { value: 'd-m-Y', label: 'JJ-MM-AAAA' }, { value: 'd.m.Y', label: 'JJ.MM.AAAA' }]" />
        <BaseSelect v-model="mapping.description" label="Colonne libellé" :options="columnOptions" placeholder="—" class="sm:col-span-2" />
      </div>
      <BaseTabs v-model="amountMode" :tabs="[{ value: 'single', label: 'Une colonne montant (+/−)' }, { value: 'split', label: 'Colonnes débit / crédit' }]" />
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseSelect v-if="amountMode === 'single'" v-model="mapping.amount" label="Colonne montant" :options="columnOptions" placeholder="—" />
        <template v-else>
          <BaseSelect v-model="mapping.debit" label="Colonne débit" :options="columnOptions" placeholder="—" />
          <BaseSelect v-model="mapping.credit" label="Colonne crédit" :options="columnOptions" placeholder="—" />
        </template>
      </div>
      <div class="scrollbar-thin overflow-x-auto rounded-lg border border-slate-200 dark:border-night-line">
        <table class="w-full text-xs">
          <caption class="sr-only">Aperçu des premières lignes</caption>
          <thead class="bg-slate-50 dark:bg-night"><tr><th v-for="(h, i) in preview.headers" :key="i" class="whitespace-nowrap px-3 py-2 text-left font-semibold">{{ h || `Colonne ${i + 1}` }}</th></tr></thead>
          <tbody class="divide-y divide-slate-100 dark:divide-night-line"><tr v-for="(r, i) in preview.sample.slice(0, 5)" :key="i"><td v-for="(c, j) in r" :key="j" class="whitespace-nowrap px-3 py-1.5">{{ c }}</td></tr></tbody>
        </table>
      </div>
      <div class="flex justify-between gap-2"><BaseButton variant="secondary" @click="restart">Changer de fichier</BaseButton><BaseButton :disabled="!mappingValid" :loading="loading" icon-right="lucide:arrow-right" @click="analyze">Analyser</BaseButton></div>
    </div>

    <!-- 3. Vérification -->
    <div v-else-if="step === 'review'" class="space-y-4">
      <div class="flex flex-wrap gap-2 text-sm">
        <BaseBadge color="green">{{ stats.selected }} à importer</BaseBadge>
        <BaseBadge v-if="stats.duplicates" color="amber" icon="lucide:copy">{{ stats.duplicates }} doublon(s) probable(s)</BaseBadge>
        <BaseBadge v-if="stats.invalid" color="red">{{ stats.invalid }} ligne(s) illisible(s)</BaseBadge>
      </div>
      <div class="max-w-sm"><BaseSelect v-model="accountId" label="Compte de destination" :options="data.activeAccounts.map(a => ({ value: a.id, label: a.name }))" /></div>
      <div class="scrollbar-thin max-h-[28rem] overflow-auto rounded-lg border border-slate-200 dark:border-night-line">
        <table class="w-full text-sm">
          <caption class="sr-only">Transactions détectées</caption>
          <thead class="sticky top-0 z-10 bg-slate-50 text-xs dark:bg-night"><tr><th class="w-10 px-3 py-2"><span class="sr-only">Importer</span></th><th class="px-2 py-2 text-left">Date</th><th class="px-2 py-2 text-left">Libellé</th><th class="px-2 py-2 text-left">Catégorie</th><th class="px-3 py-2 text-right">Montant</th></tr></thead>
          <tbody class="divide-y divide-slate-100 dark:divide-night-line">
            <tr v-for="r in rows" :key="r.index" :class="{ 'opacity-50': !r.include, 'bg-amber-50/60 dark:bg-amber-500/5': r.duplicate }">
              <td class="px-3 py-1.5"><input v-model="r.include" type="checkbox" class="size-4 accent-forest-600" :disabled="!r.valid" :aria-label="`Importer la ligne ${r.index + 1}`"></td>
              <template v-if="r.valid">
                <td class="whitespace-nowrap px-2 py-1.5">{{ r.date }}</td>
                <td class="px-2 py-1.5"><span class="line-clamp-1">{{ r.description }}</span><span v-if="r.duplicate" class="text-xs text-amber-700 dark:text-amber-300">Déjà présente ?</span></td>
                <td class="min-w-40 px-2 py-1.5">
                  <select v-model="r.category_id" class="field !min-h-8 !py-1 text-xs" :aria-label="`Catégorie de la ligne ${r.index + 1}`">
                    <option :value="null">Sans catégorie</option>
                    <option v-for="c in data.categoriesOf(r.type!)" :key="c.id" :value="c.id">{{ c.depth ? '— ' : '' }}{{ c.name }}</option>
                  </select>
                </td>
                <td class="tabular whitespace-nowrap px-3 py-1.5 text-right font-semibold" :class="r.type === 'income' ? 'text-forest-700 dark:text-leaf' : ''">{{ r.type === 'income' ? '+' : '−' }}{{ format(r.amount!) }}</td>
              </template>
              <td v-else colspan="4" class="px-2 py-1.5 text-xs text-red-600">Ligne illisible : {{ r.raw?.join(' | ') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between gap-2"><BaseButton variant="secondary" @click="step = 'mapping'">Retour</BaseButton><BaseButton icon="lucide:check" :disabled="!stats.selected || !accountId" :loading="loading" @click="confirmImport">Importer {{ stats.selected }} transaction(s)</BaseButton></div>
    </div>

    <!-- 4. Terminé -->
    <div v-else-if="step === 'done'" class="flex flex-col items-center gap-3 py-6 text-center">
      <div class="grid size-14 place-items-center rounded-full bg-forest-50 text-forest-700 dark:bg-leaf/10 dark:text-leaf"><Icon name="lucide:check" class="size-7" /></div>
      <p class="font-display text-lg font-bold">{{ result }} transaction(s) importée(s)</p>
      <div class="flex gap-2"><BaseButton variant="secondary" @click="restart">Importer un autre fichier</BaseButton><BaseButton to="/transactions?period=all">Voir les transactions</BaseButton></div>
    </div>
  </BaseCard>
</template>
