<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Connexion' })

/** Connexion (AUTH-02), double authentification (AUTH-07), connexion sociale (AUTH-08). */
const { login, refreshIdentity } = useSanctumAuth()
const client = useSanctumClient()
const config = useRuntimeConfig()
const route = useRoute()
const user = useCurrentUser()

const form = reactive({ email: '', password: '', remember: true })
const twoFactor = ref(false)
const code = ref('')
const useRecovery = ref(false)
const error = ref('')
const loading = ref(false)

const socialErrors: Record<string, string> = {
  social: 'La connexion sociale a échoué. Réessayez.',
  social_email: 'Votre compte social ne fournit pas d\'adresse email.',
  suspended: 'Ce compte est suspendu.',
}
if (typeof route.query.error === 'string') error.value = socialErrors[route.query.error] || ''

async function afterLogin() {
  await refreshIdentity()
  const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : null
  await navigateTo(user.value?.onboarded ? (redirect || '/dashboard') : '/onboarding')
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const res: any = await login({ ...form }, false)
    if (res?.two_factor) {
      twoFactor.value = true
      return
    }
    await afterLogin()
  }
  catch (e: any) {
    error.value = e?.data?.errors?.email?.[0] || e?.data?.message || 'Connexion impossible. Vérifiez votre connexion.'
  }
  finally { loading.value = false }
}

async function submitCode() {
  error.value = ''
  loading.value = true
  try {
    await client('/api/v1/two-factor-challenge', { method: 'POST', body: useRecovery.value ? { recovery_code: code.value } : { code: code.value } })
    await afterLogin()
  }
  catch (e: any) {
    error.value = e?.data?.errors?.code?.[0] || e?.data?.message || 'Code invalide.'
  }
  finally { loading.value = false }
}

const social = (p: string) => `${config.public.apiBase}/auth/${p}/redirect`
</script>

<template>
  <div>
    <template v-if="!twoFactor">
      <h1 class="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Connexion</h1>
      <p class="mt-3 max-w-xs text-sm muted">Heureux de vous revoir ! Connectez-vous à votre compte.</p>

      <div v-if="error" class="mt-6 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300" role="alert">
        <Icon name="lucide:circle-alert" class="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {{ error }}
      </div>

      <form class="mt-8 space-y-5" novalidate @submit.prevent="submit">
        <BaseInput v-model="form.email" class="!py-3" label="Adresse email" type="email" autocomplete="email" placeholder="vous@exemple.com" required autofocus />
        <BaseInput v-model="form.password" class="!py-3" label="Mot de passe" type="password" autocomplete="current-password" placeholder="••••••••" required />
        <div class="flex items-center justify-between gap-3">
          <label class="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300"><input v-model="form.remember" type="checkbox" class="size-4 rounded accent-forest-600"> Se souvenir de moi</label>
          <NuxtLink to="/forgot-password" class="text-xs muted hover:text-forest-700 hover:underline dark:hover:text-leaf">Mot de passe oublié ?</NuxtLink>
        </div>
        <BaseButton type="submit" block size="lg" :loading="loading" class="!mt-7">Se connecter</BaseButton>
      </form>

      <div class="mt-6 flex items-center gap-3 text-xs muted"><span class="h-px flex-1 bg-slate-200 dark:bg-night-line" />ou continuer avec<span class="h-px flex-1 bg-slate-200 dark:bg-night-line" /></div>
      <div class="mt-4 grid grid-cols-2 gap-3">
        <a :href="social('google')" class="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 dark:border-night-line dark:hover:bg-night-line/50"><Icon name="logos:google-icon" class="size-4" aria-hidden="true" /> Google</a>
        <a :href="social('github')" class="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 dark:border-night-line dark:hover:bg-night-line/50"><Icon name="lucide:github" class="size-4" aria-hidden="true" /> GitHub</a>
      </div>

      <p class="mt-10 text-sm muted">Nouveau sur BudgetZen ? <NuxtLink to="/register" class="font-semibold text-forest-700 hover:underline dark:text-leaf">Créer un compte</NuxtLink></p>
    </template>

    <template v-else>
      <span class="grid size-12 place-items-center rounded-xl bg-forest-50 text-forest-600 dark:bg-leaf/10 dark:text-leaf"><Icon name="lucide:shield-check" class="size-6" aria-hidden="true" /></span>
      <h1 class="mt-4 font-display text-2xl font-extrabold">Double authentification</h1>
      <p class="mt-2 text-sm muted">{{ useRecovery ? 'Saisissez l\'un de vos codes de secours.' : 'Saisissez le code à 6 chiffres affiché dans votre application d\'authentification.' }}</p>
      <div v-if="error" class="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10" role="alert">{{ error }}</div>
      <form class="mt-6 space-y-4" @submit.prevent="submitCode">
        <BaseInput v-model="code" :label="useRecovery ? 'Code de secours' : 'Code'" :inputmode="useRecovery ? 'text' : 'numeric'" autocomplete="one-time-code" autofocus required />
        <BaseButton type="submit" block size="lg" :loading="loading">Vérifier</BaseButton>
      </form>
      <button type="button" class="mt-4 text-sm link" @click="useRecovery = !useRecovery; code = ''">{{ useRecovery ? 'Utiliser un code de l\'application' : 'Utiliser un code de secours' }}</button>
    </template>
  </div>
</template>
