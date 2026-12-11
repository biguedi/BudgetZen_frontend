<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Mot de passe oublié' })

/** AUTH-04 : envoi d'un lien valable 60 minutes. */
const client = useSanctumClient()
const email = ref('')
const sent = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  loading.value = true
  error.value = ''
  try {
    const res: any = await client('/api/v1/forgot-password', { method: 'POST', body: { email: email.value } })
    sent.value = res.message
  }
  catch (e: any) { error.value = e?.data?.errors?.email?.[0] || e?.data?.message || 'Erreur.' }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <h1 class="font-display text-3xl font-extrabold">Mot de passe oublié</h1>
    <p class="mt-2 muted">Indiquez votre email : nous vous enverrons un lien pour choisir un nouveau mot de passe.</p>
    <div v-if="sent" class="mt-6 flex gap-2 rounded-lg bg-forest-50 p-4 text-sm text-forest-800 dark:bg-leaf/10 dark:text-leaf" role="status">
      <Icon name="lucide:mail-check" class="size-5 shrink-0" aria-hidden="true" /> {{ sent }}
    </div>
    <form v-else class="mt-6 space-y-4" @submit.prevent="submit">
      <BaseInput v-model="email" label="Adresse email" type="email" autocomplete="email" required autofocus :error="error" />
      <BaseButton type="submit" block size="lg" :loading="loading">Envoyer le lien</BaseButton>
    </form>
    <p class="mt-8 text-center text-sm"><NuxtLink to="/login" class="link">← Retour à la connexion</NuxtLink></p>
  </div>
</template>
