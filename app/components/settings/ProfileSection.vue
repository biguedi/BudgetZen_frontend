<script setup lang="ts">
/** Profil : nom, email, photo (PROF-01). */
const user = useCurrentUser()
const api = useApi()
const toast = useToast()

const form = reactive({ name: user.value?.name ?? '', email: user.value?.email ?? '' })
const errors = ref<Record<string, string>>({})
const saving = ref(false)
const uploading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

async function save() {
  saving.value = true
  errors.value = {}
  try {
    user.value = (await api.put<{ data: any }>('/user/profile', form)).data
    toast.success('Profil enregistré.')
  }
  catch (e: any) {
    errors.value = Object.fromEntries(Object.entries(e.errors || {}).map(([k, m]) => [k, (m as string[])[0]!]))
    if (!Object.keys(errors.value).length) toast.error(e.message)
  }
  finally { saving.value = false }
}

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 2 * 1024 * 1024) return toast.error('Image trop lourde (2 Mo maximum).')
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('avatar', file)
    user.value = (await api.upload<{ data: any }>('/user/avatar', fd)).data
    toast.success('Photo mise à jour.')
  }
  catch (err: any) { toast.error(err.field?.('avatar') || err.message) }
  finally { uploading.value = false; if (fileInput.value) fileInput.value.value = '' }
}
async function removeAvatar() {
  try { user.value = (await api.del<{ data: any }>('/user/avatar')).data; toast.success('Photo supprimée.') }
  catch (e: any) { toast.error(e.message) }
}
// Si la photo ne se charge pas (fichier absent, lien storage manquant…), on affiche les initiales.
const avatarFailed = ref(false)
watch(() => user.value?.avatar_url, () => { avatarFailed.value = false })
const initials = computed(() => (user.value?.name || '?').split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase())
</script>

<template>
  <BaseCard title="Profil" subtitle="Vos informations personnelles.">
    <div class="mb-6 flex items-center gap-4">
      <img v-if="user?.avatar_url && !avatarFailed" :src="user.avatar_url" alt="Photo de profil" class="size-20 rounded-full object-cover" @error="avatarFailed = true">
      <div v-else class="grid size-20 place-items-center rounded-full bg-plum font-display text-2xl font-bold text-leaf" aria-hidden="true">{{ initials }}</div>
      <div class="flex flex-wrap gap-2">
        <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" aria-label="Choisir une photo" @change="onFile">
        <BaseButton size="sm" variant="secondary" icon="lucide:upload" :loading="uploading" @click="fileInput?.click()">Changer la photo</BaseButton>
        <BaseButton v-if="user?.avatar_url" size="sm" variant="ghost" icon="lucide:trash-2" @click="removeAvatar">Retirer</BaseButton>
        <p class="w-full text-xs muted">JPG, PNG ou WebP, 2 Mo maximum.</p>
      </div>
    </div>
    <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="save">
      <BaseInput v-model="form.name" label="Nom" autocomplete="name" :error="errors.name" required maxlength="100" />
      <BaseInput v-model="form.email" type="email" label="Email" autocomplete="email" :error="errors.email" required />
      <div class="sm:col-span-2 flex justify-end"><BaseButton type="submit" :loading="saving">Enregistrer</BaseButton></div>
    </form>
  </BaseCard>
</template>
