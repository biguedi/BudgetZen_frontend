<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Créer un compte' })

/** Inscription (AUTH-01) : validation côté client (Zod) et serveur (Form Request). */
const client = useSanctumClient()
const { refreshIdentity } = useSanctumAuth()
const toast = useToast()

const schema = toTypedSchema(z.object({
  name: z.string({ required_error: 'Le nom est obligatoire.' }).trim().min(1, 'Le nom est obligatoire.').max(100),
  email: z.string({ required_error: 'L\'email est obligatoire.' }).trim().email('Adresse email invalide.'),
  password: z.string({ required_error: 'Le mot de passe est obligatoire.' })
    .min(8, '8 caractères minimum.')
    .regex(/[0-9]/, 'Au moins un chiffre.')
    .regex(/[A-Z]/, 'Au moins une majuscule.'),
  password_confirmation: z.string({ required_error: 'Confirmez le mot de passe.' }),
  terms: z.literal(true, { errorMap: () => ({ message: 'Vous devez accepter les conditions d\'utilisation.' }) }),
}).refine(d => d.password === d.password_confirmation, { message: 'Les mots de passe ne correspondent pas.', path: ['password_confirmation'] }))

const { defineField, handleSubmit, errors, setErrors, isSubmitting, values } = useForm({ validationSchema: schema, initialValues: { terms: false as any } })
const [name] = defineField('name')
const [email] = defineField('email')
const [password] = defineField('password')
const [confirmation] = defineField('password_confirmation')
const [terms] = defineField('terms')

const rules = computed(() => [
  { ok: (values.password || '').length >= 8, label: '8 caractères' },
  { ok: /[0-9]/.test(values.password || ''), label: '1 chiffre' },
  { ok: /[A-Z]/.test(values.password || ''), label: '1 majuscule' },
])

const submit = handleSubmit(async (v) => {
  try {
    await client('/api/v1/register', { method: 'POST', body: v })
    await refreshIdentity()
    toast.success('Bienvenue sur BudgetZen ! Un email de confirmation vous a été envoyé.')
    await navigateTo('/onboarding')
  }
  catch (e: any) {
    const errs = e?.data?.errors
    if (errs) setErrors(Object.fromEntries(Object.entries(errs).map(([k, m]) => [k, (m as string[])[0]])))
    else toast.error(e?.data?.message || 'Inscription impossible.')
  }
})
</script>

<template>
  <div>
    <h1 class="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Inscription</h1>
    <p class="mt-3 max-w-xs text-sm muted">Gratuit, sans publicité, en moins de 30 secondes.</p>
    <form class="mt-8 space-y-4" novalidate @submit.prevent="submit">
      <BaseInput v-model="name" class="!py-3" label="Nom" autocomplete="name" placeholder="Camille Dupont" :error="errors.name" autofocus />
      <BaseInput v-model="email" class="!py-3" label="Adresse email" type="email" autocomplete="email" placeholder="vous@exemple.com" :error="errors.email" />
      <div>
        <BaseInput v-model="password" class="!py-3" label="Mot de passe" type="password" autocomplete="new-password" placeholder="••••••••" :error="errors.password" />
        <ul class="mt-2 flex flex-wrap gap-3 text-xs" aria-label="Règles du mot de passe">
          <li v-for="r in rules" :key="r.label" class="flex items-center gap-1" :class="r.ok ? 'text-emerald-600 dark:text-emerald-400' : 'muted'">
            <Icon :name="r.ok ? 'lucide:circle-check' : 'lucide:circle'" class="size-3.5" aria-hidden="true" />{{ r.label }}
          </li>
        </ul>
      </div>
      <BaseInput v-model="confirmation" class="!py-3" label="Confirmation du mot de passe" type="password" autocomplete="new-password" placeholder="••••••••" :error="errors.password_confirmation" />
      <div>
        <label class="flex cursor-pointer items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
          <input v-model="terms" type="checkbox" class="mt-px size-4 rounded accent-forest-600" :aria-invalid="!!errors.terms">
          <span>J'accepte les <NuxtLink to="/terms" target="_blank" class="font-medium text-forest-700 hover:underline dark:text-leaf">conditions d'utilisation</NuxtLink> et la <NuxtLink to="/privacy" target="_blank" class="font-medium text-forest-700 hover:underline dark:text-leaf">politique de confidentialité</NuxtLink>.</span>
        </label>
        <p v-if="errors.terms" class="mt-1 text-sm text-red-600" role="alert">{{ errors.terms }}</p>
      </div>
      <BaseButton type="submit" block size="lg" :loading="isSubmitting" class="!mt-7">Créer mon compte</BaseButton>
    </form>
    <p class="mt-10 text-sm muted">Déjà inscrit ? <NuxtLink to="/login" class="font-semibold text-forest-700 hover:underline dark:text-leaf">Se connecter</NuxtLink></p>
  </div>
</template>
