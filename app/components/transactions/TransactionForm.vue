<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import type { Transaction } from '~/types'
import { today } from '~/utils/dates'

/**
 * Formulaire d'ajout / modification / duplication d'une transaction (TRX-01, 03, 06 à 09, 11, 12).
 * Ouvert depuis n'importe quelle page via le store UI (bouton « + » ou touche N).
 */
const ui = useUiStore()
const data = useDataStore()
const api = useApi()
const toast = useToast()
const { format } = useMoney()

const open = computed({ get: () => ui.transactionForm.open, set: v => (ui.transactionForm.open = v) })
const editing = computed(() => (ui.transactionForm.transaction && !ui.transactionForm.duplicate ? ui.transactionForm.transaction : null))
const isTransfer = computed(() => editing.value?.type === 'transfer')

const amountRegex = /^\d{1,10}(?:[.,]\d{1,2})?$/
const schema = toTypedSchema(z.object({
  type: z.enum(['expense', 'income', 'transfer']),
  amount: z.string({ required_error: 'Le montant est obligatoire.' })
    .trim()
    .regex(amountRegex, 'Montant invalide (2 décimales maximum).')
    .refine(v => Number.parseFloat(v.replace(',', '.')) > 0, 'Le montant doit être supérieur à 0.'),
  date: z.string({ required_error: 'La date est obligatoire.' }).min(1, 'La date est obligatoire.'),
  account_id: z.number({ required_error: 'Choisissez un compte.', invalid_type_error: 'Choisissez un compte.' }),
  category_id: z.number().nullable().optional(),
  description: z.string().max(255, '255 caractères maximum.').optional().nullable(),
  note: z.string().max(5000).optional().nullable(),
  place: z.string().max(100, '100 caractères maximum.').optional().nullable(),
}))

const { defineField, handleSubmit, errors, setErrors, resetForm, values, setFieldValue, isSubmitting } = useForm({ validationSchema: schema })
const [type] = defineField('type')
const [amount, amountAttrs] = defineField('amount')
const [date, dateAttrs] = defineField('date')
const [accountId] = defineField('account_id')
const [categoryId] = defineField('category_id')
const [description, descriptionAttrs] = defineField('description')
const [note] = defineField('note')
const [place] = defineField('place')

const tags = ref<string[]>([])
const tagInput = ref('')
const showMore = ref(false)
const splitMode = ref(false)
const splits = ref<{ category_id: number | null, amount: string }[]>([])
const file = ref<File | null>(null)
const removeAttachment = ref(false)
const placeSuggestions = ref<string[]>([])
const amountInput = ref<HTMLInputElement | null>(null)
const keepOpen = ref(false)

function init() {
  const t = ui.transactionForm.transaction
  const defaultAccount = data.activeAccounts[0]?.id
  resetForm({
    values: {
      type: t?.type ?? ui.transactionForm.presetType,
      amount: t ? String(t.amount) : '',
      date: t && !ui.transactionForm.duplicate ? t.date : today(),
      account_id: t?.account_id ?? defaultAccount,
      category_id: t?.category_id ?? null,
      description: t?.description ?? '',
      note: t?.note ?? '',
      place: t?.place ?? '',
    },
  })
  tags.value = t?.tags?.map(x => x.name) ?? []
  splits.value = t?.splits?.length ? t.splits.map(s => ({ category_id: s.category_id, amount: String(s.amount) })) : []
  splitMode.value = splits.value.length > 1
  showMore.value = !!(t?.note || t?.place || t?.tags?.length || splitMode.value)
  file.value = null
  removeAttachment.value = false
}

watch(() => ui.transactionForm.open, async (v) => {
  if (!v) return
  // Initialise tout de suite (pas d'attente réseau), puis complète le compte par défaut
  // une fois les données chargées, sans écraser ce que l'utilisateur a déjà saisi.
  init()
  await nextTick()
  amountInput.value?.focus()
  await data.ensure()
  if (!values.account_id && data.activeAccounts[0]) setFieldValue('account_id', data.activeAccounts[0].id)
})

// Changer de type vide la catégorie si elle ne correspond plus.
watch(type, (t) => {
  const cat = values.category_id ? data.categoryById.get(values.category_id) : null
  if (cat && cat.type !== t) setFieldValue('category_id', null)
  if (t !== 'expense') splitMode.value = false
})

const accountOptions = computed(() => {
  const list = data.accounts.filter(a => !a.is_archived || a.id === values.account_id)
  return list.map(a => ({ value: a.id, label: `${a.name} (${a.currency})` }))
})
const accountCurrency = computed(() => data.accountById.get(values.account_id as number)?.currency)

// Étiquettes (TRX-08)
const tagSuggestions = computed(() => data.tags.map(t => t.name).filter(n => !tags.value.includes(n) && n.toLowerCase().includes(tagInput.value.toLowerCase())).slice(0, 6))
function addTag(name = tagInput.value) {
  const n = name.trim().replace(/^#/, '').slice(0, 50)
  if (n && !tags.value.includes(n)) tags.value.push(n)
  tagInput.value = ''
}

function onTagKey(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag() }
  else if (e.key === 'Backspace' && !tagInput.value) tags.value.pop()
}

// Lieux déjà saisis (TRX-12)
let placeTimer: ReturnType<typeof setTimeout>
watch(place, (q) => {
  clearTimeout(placeTimer)
  placeTimer = setTimeout(async () => {
    try { placeSuggestions.value = (await api.get<{ data: string[] }>('/transactions/places', { q: q || '' })).data }
    catch { placeSuggestions.value = [] }
  }, 300)
})

// Transaction fractionnée (TRX-11)
const amountNumber = computed(() => Number.parseFloat(String(values.amount || '0').replace(',', '.')) || 0)
const splitTotal = computed(() => splits.value.reduce((s, x) => s + (Number.parseFloat(String(x.amount).replace(',', '.')) || 0), 0))
const splitRemaining = computed(() => Math.round((amountNumber.value - splitTotal.value) * 100) / 100)
function enableSplit() {
  splitMode.value = true
  if (splits.value.length < 2) {
    splits.value = [
      { category_id: values.category_id ?? null, amount: amountNumber.value ? String(amountNumber.value) : '' },
      { category_id: null, amount: '' },
    ]
  }
}
const expenseCategories = computed(() => data.categoriesOf('expense'))

function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0] || null
  if (f && f.size > 5 * 1024 * 1024) {
    toast.error('Le fichier dépasse 5 Mo.')
    ;(e.target as HTMLInputElement).value = ''
    return
  }
  file.value = f
}

const submit = handleSubmit(async (v) => {
  const payload: Record<string, any> = {
    amount: v.amount.replace(',', '.'),
    date: v.date,
    description: v.description || null,
    note: v.note || null,
    place: v.place || null,
    tags: tags.value,
    tag_ids: [],
  }
  if (!isTransfer.value) {
    payload.type = v.type
    payload.account_id = v.account_id
    payload.category_id = v.category_id ?? null
    if (splitMode.value) {
      if (Math.abs(splitRemaining.value) > 0.004) {
        toast.error('La somme des parts doit être égale au montant total.')
        return
      }
      payload.splits = splits.value.map(s => ({ category_id: s.category_id, amount: String(s.amount).replace(',', '.') }))
    }
    else if (editing.value?.splits?.length) {
      payload.splits = []
    }
  }
  try {
    const res = editing.value
      ? await api.put<{ data: Transaction }>(`/transactions/${editing.value.id}`, payload)
      : await api.post<{ data: Transaction }>('/transactions', payload)
    const id = res.data.id
    if (file.value) {
      const form = new FormData()
      form.append('file', file.value)
      await api.upload(`/transactions/${id}/attachment`, form)
    }
    else if (removeAttachment.value && editing.value?.has_attachment) {
      await api.del(`/transactions/${id}/attachment`)
    }
    toast.success(editing.value ? 'Transaction modifiée.' : `${v.type === 'income' ? 'Revenu' : 'Dépense'} de ${format(payload.amount, accountCurrency.value)} ajouté${v.type === 'income' ? '' : 'e'}.`)
    data.touch()
    if (keepOpen.value && !editing.value) {
      const keep = { type: v.type, account_id: v.account_id, date: v.date }
      init()
      Object.entries(keep).forEach(([k, val]) => setFieldValue(k as any, val as any))
      await nextTick()
      amountInput.value?.focus()
    }
    else {
      ui.closeTransaction()
    }
  }
  catch (e: any) {
    if (e.status === 422) {
      setErrors(Object.fromEntries(Object.entries(e.errors || {}).map(([k, m]) => [k, (m as string[])[0]])))
      if (e.errors?.splits) toast.error(e.errors.splits[0])
    }
    else {
      toast.error(e.message)
    }
  }
})

const title = computed(() => (editing.value ? (isTransfer.value ? 'Modifier le virement' : 'Modifier la transaction') : ui.transactionForm.duplicate ? 'Dupliquer la transaction' : 'Nouvelle transaction'))
</script>

<template>
  <BaseModal v-model:open="open" :title="title" size="md">
    <form id="transaction-form" class="space-y-4" novalidate @submit.prevent="submit">
      <!-- Type -->
      <div v-if="!isTransfer" class="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-night" role="radiogroup" aria-label="Type de transaction">
        <button
          v-for="opt in [{ v: 'expense', l: 'Dépense', i: 'lucide:arrow-up-right' }, { v: 'income', l: 'Revenu', i: 'lucide:arrow-down-left' }]"
          :key="opt.v"
          type="button"
          role="radio"
          :aria-checked="type === opt.v"
          class="flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition"
          :class="type === opt.v ? (opt.v === 'expense' ? 'bg-white text-red-600 shadow-sm dark:bg-night-card dark:text-red-400' : 'bg-white text-emerald-600 shadow-sm dark:bg-night-card dark:text-emerald-400') : 'text-slate-500'"
          @click="type = opt.v as any"
        >
          <Icon :name="opt.i" class="size-4" aria-hidden="true" /> {{ opt.l }}
        </button>
      </div>
      <div v-else class="flex items-center gap-2 rounded-xl bg-lagoon/10 px-3 py-2 text-sm text-lagoon dark:text-teal-300">
        <Icon name="lucide:arrow-left-right" class="size-4" aria-hidden="true" /> Les modifications s'appliquent aux deux mouvements du virement.
      </div>

      <!-- Montant -->
      <div>
        <label for="tx-amount" class="label">Montant</label>
        <div class="relative">
          <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-2xl font-bold" :class="type === 'income' ? 'text-emerald-600' : type === 'expense' ? 'text-red-600' : 'text-lagoon'" aria-hidden="true">{{ type === 'income' ? '+' : type === 'expense' ? '−' : '±' }}</span>
          <input
            id="tx-amount"
            ref="amountInput"
            v-model="amount"
            v-bind="amountAttrs"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="0,00"
            class="field tabular !py-3 pl-10 pr-16 font-display !text-2xl font-bold"
            :class="{ 'field-error': errors.amount }"
            :aria-invalid="!!errors.amount"
            aria-describedby="tx-amount-err"
          >
          <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">{{ accountCurrency }}</span>
        </div>
        <p v-if="errors.amount" id="tx-amount-err" class="mt-1 text-sm text-red-600" role="alert">{{ errors.amount }}</p>
      </div>

      <!-- Catégorie -->
      <template v-if="!isTransfer">
        <CategoryPicker v-if="!splitMode" v-model="categoryId" :type="type === 'income' ? 'income' : 'expense'" label="Catégorie" :error="errors.category_id" />
        <div v-else class="rounded-xl border border-slate-200 p-3 dark:border-night-line">
          <div class="mb-2 flex items-center justify-between">
            <p class="text-sm font-semibold">Répartition par catégorie</p>
            <button type="button" class="text-xs link" @click="splitMode = false">Annuler la répartition</button>
          </div>
          <div v-for="(s, i) in splits" :key="i" class="mb-2 flex items-center gap-2">
            <BaseSelect v-model="s.category_id" :label="`Catégorie de la part ${i + 1}`" sr-only-label class="flex-1" placeholder="Catégorie…">
              <option :value="null" disabled>Catégorie…</option>
              <option v-for="c in expenseCategories" :key="c.id" :value="c.id">{{ c.depth ? '↳ ' : '' }}{{ c.name }}</option>
            </BaseSelect>
            <BaseInput v-model="s.amount" :label="`Montant de la part ${i + 1}`" sr-only-label class="w-28" inputmode="decimal" placeholder="0,00" />
            <button type="button" class="grid size-10 shrink-0 place-items-center rounded-lg text-slate-400 hover:text-red-600 disabled:opacity-30" :disabled="splits.length <= 2" aria-label="Retirer la part" @click="splits.splice(i, 1)">
              <Icon name="lucide:x" class="size-4" />
            </button>
          </div>
          <div class="flex items-center justify-between text-xs">
            <button type="button" class="link" @click="splits.push({ category_id: null, amount: splitRemaining > 0 ? String(splitRemaining) : '' })">+ Ajouter une part</button>
            <span :class="Math.abs(splitRemaining) < 0.005 ? 'text-emerald-600' : 'text-amber-600'">Reste à répartir : {{ format(splitRemaining, accountCurrency) }}</span>
          </div>
        </div>
      </template>

      <div class="grid gap-4 sm:grid-cols-2">
        <BaseInput v-model="date" v-bind="dateAttrs" label="Date" type="date" :error="errors.date" />
        <BaseSelect v-if="!isTransfer" v-model="accountId" label="Compte" :options="accountOptions" :error="errors.account_id" />
      </div>

      <BaseInput v-model="description" v-bind="descriptionAttrs" label="Description" placeholder="Ex. Courses de la semaine" maxlength="255" :error="errors.description" />

      <button type="button" class="flex items-center gap-1 text-sm font-medium text-forest-700 dark:text-leaf" :aria-expanded="showMore" @click="showMore = !showMore">
        <Icon :name="showMore ? 'lucide:chevron-up' : 'lucide:chevron-down'" class="size-4" aria-hidden="true" />
        {{ showMore ? 'Moins d\'options' : 'Plus d\'options (note, lieu, étiquettes, justificatif…)' }}
      </button>

      <div v-if="showMore" class="space-y-4">
        <div>
          <BaseInput v-model="place" label="Lieu / commerçant" icon="lucide:map-pin" list="place-suggestions" placeholder="Ex. Carrefour" maxlength="100" autocomplete="off" :error="errors.place" />
          <datalist id="place-suggestions"><option v-for="p in placeSuggestions" :key="p" :value="p" /></datalist>
        </div>

        <div>
          <label for="tag-input" class="label">Étiquettes</label>
          <div class="field flex flex-wrap items-center gap-1.5 !py-2">
            <span v-for="(t, i) in tags" :key="t" class="chip bg-plum-100 text-plum-700 dark:bg-lavender/15 dark:text-lavender">
              #{{ t }}
              <button type="button" class="ml-0.5 hover:text-red-600" :aria-label="`Retirer l'étiquette ${t}`" @click="tags.splice(i, 1)"><Icon name="lucide:x" class="size-3" /></button>
            </span>
            <input
              id="tag-input"
              v-model="tagInput"
              type="text"
              class="min-w-24 flex-1 bg-transparent text-sm outline-none"
              placeholder="vacances, anniversaire…"
              @keydown="onTagKey"
            >
          </div>
          <div v-if="tagSuggestions.length && (tagInput || tags.length < 3)" class="mt-1.5 flex flex-wrap gap-1">
            <button v-for="s in tagSuggestions" :key="s" type="button" class="chip bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-night-line dark:text-slate-300" @click="addTag(s)">+ #{{ s }}</button>
          </div>
        </div>

        <BaseTextarea v-model="note" label="Note" placeholder="Informations complémentaires…" />

        <div v-if="type === 'expense' && !splitMode && !isTransfer">
          <BaseButton variant="soft" size="sm" icon="lucide:split" @click="enableSplit">Répartir sur plusieurs catégories</BaseButton>
        </div>

        <div>
          <span class="label">Justificatif (JPG, PNG ou PDF, 5 Mo max)</span>
          <div v-if="editing?.has_attachment && !removeAttachment && !file" class="mb-2 flex items-center gap-2 text-sm">
            <Icon name="lucide:paperclip" class="size-4" aria-hidden="true" /> {{ editing.attachment_name }}
            <button type="button" class="text-red-600 hover:underline" @click="removeAttachment = true">Retirer</button>
          </div>
          <label class="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 px-3 py-3 text-sm hover:border-forest-600 dark:border-night-line">
            <Icon name="lucide:upload" class="size-5 text-slate-400" aria-hidden="true" />
            <span class="muted">{{ file ? file.name : 'Choisir un fichier ou prendre une photo' }}</span>
            <input type="file" accept="image/jpeg,image/png,application/pdf" capture="environment" class="sr-only" @change="onFile">
          </label>
        </div>
      </div>
    </form>

    <template #footer>
      <label v-if="!editing" class="mr-auto flex items-center gap-2 text-xs muted">
        <input v-model="keepOpen" type="checkbox" class="size-4 accent-forest-600"> Enchaîner les saisies
      </label>
      <BaseButton variant="secondary" @click="ui.closeTransaction()">Annuler</BaseButton>
      <BaseButton type="submit" form="transaction-form" :loading="isSubmitting" icon="lucide:check">{{ editing ? 'Enregistrer' : 'Ajouter' }}</BaseButton>
    </template>
  </BaseModal>
</template>
