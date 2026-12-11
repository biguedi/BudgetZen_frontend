<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Nouveau mot de passe' })

const route = useRoute()
const client = useSanctumClient()
const toast = useToast()
const form = reactive({ email: String(route.query.email || ''), password: '', password_confirmation: '', token: String(route.query.token || '') })
const errors = ref<Record<string, string>>({})
const loading = ref(false)

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    const res: any = await client('/api/v1/reset-password', { method: 'POST', body: form })
    toast.success(res.message)
    await navigateTo('/login')
  }
  catch (e: any) {
    errors.value = Object.fromEntries(Object.entries(e?.data?.errors || { email: [e?.data?.message || 'Erreur.'] }).map(([k, m]) => [k, (m as string[])[0]!]))
  }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <h1 class="font-display text-3xl font-extrabold">Nouveau mot de passe</h1>
    <p class="mt-2 muted">8 caractères minimum, avec au moins un chiffre et une majuscule.</p>
    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <BaseInput v-model="form.email" label="Adresse email" type="email" autocomplete="email" required :error="errors.email" />
      <BaseInput v-model="form.password" label="Nouveau mot de passe" type="password" autocomplete="new-password" required :error="errors.password" />
      <BaseInput v-model="form.password_confirmation" label="Confirmation" type="password" autocomplete="new-password" required />
      <BaseButton type="submit" block size="lg" :loading="loading">Réinitialiser</BaseButton>
    </form>
  </div>
</template>
