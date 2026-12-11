<script setup lang="ts">
import QRCode from 'qrcode'

/** Sécurité : mot de passe (PROF-02), double authentification (AUTH-08), sessions (AUTH-09). */
const user = useCurrentUser()
const api = useApi()
const toast = useToast()
const { confirm } = useConfirm()
const { relative } = useDateFormat()

// Mot de passe
const pwd = reactive({ current_password: '', password: '', password_confirmation: '' })
const pwdErrors = ref<Record<string, string>>({})
const pwdSaving = ref(false)
async function savePassword() {
  pwdErrors.value = {}
  if (pwd.password !== pwd.password_confirmation) { pwdErrors.value.password_confirmation = 'Les mots de passe ne correspondent pas.'; return }
  pwdSaving.value = true
  try {
    await api.put('/user/password', pwd)
    Object.assign(pwd, { current_password: '', password: '', password_confirmation: '' })
    if (user.value) user.value = { ...user.value, has_password: true }
    toast.success('Mot de passe mis à jour.')
  }
  catch (e: any) {
    pwdErrors.value = Object.fromEntries(Object.entries(e.errors || {}).map(([k, m]) => [k, (m as string[])[0]!]))
    if (!Object.keys(pwdErrors.value).length) toast.error(e.message)
  }
  finally { pwdSaving.value = false }
}

// Double authentification
const tfa = reactive({ step: 'idle' as 'idle' | 'setup' | 'codes', secret: '', qr: '', code: '', error: '', codes: [] as string[], loading: false })
const passwordPrompt = reactive({ open: false, password: '', error: '', action: '' as 'disable' | 'codes' | '' })
async function startTfa() {
  tfa.loading = true
  try {
    const res = await api.post<{ secret: string, otpauth_url: string }>('/user/two-factor')
    tfa.secret = res.secret
    tfa.qr = await QRCode.toDataURL(res.otpauth_url, { width: 200, margin: 1 })
    tfa.step = 'setup'
  }
  catch (e: any) { toast.error(e.message) }
  finally { tfa.loading = false }
}
async function confirmTfa() {
  tfa.error = ''
  tfa.loading = true
  try {
    const res = await api.post<{ recovery_codes: string[] }>('/user/two-factor/confirm', { code: tfa.code })
    tfa.codes = res.recovery_codes
    tfa.step = 'codes'
    tfa.code = ''
    if (user.value) user.value = { ...user.value, two_factor_enabled: true }
    toast.success('Double authentification activée.')
  }
  catch (e: any) { tfa.error = e.field?.('code') || e.message }
  finally { tfa.loading = false }
}
function askPassword(action: 'disable' | 'codes') { Object.assign(passwordPrompt, { open: true, password: '', error: '', action }) }
async function submitPassword() {
  passwordPrompt.error = ''
  try {
    if (passwordPrompt.action === 'disable') {
      await api.del('/user/two-factor', { password: passwordPrompt.password })
      if (user.value) user.value = { ...user.value, two_factor_enabled: false }
      tfa.step = 'idle'
      toast.success('Double authentification désactivée.')
    }
    else {
      tfa.codes = (await api.post<{ recovery_codes: string[] }>('/user/two-factor/recovery-codes', { password: passwordPrompt.password })).recovery_codes
      tfa.step = 'codes'
    }
    passwordPrompt.open = false
  }
  catch (e: any) { passwordPrompt.error = e.field?.('password') || e.message }
}
function copyCodes() {
  navigator.clipboard?.writeText(tfa.codes.join('\n'))
  toast.success('Codes copiés.')
}

// Sessions
interface Session { id: string, ip_address: string, device: string, last_activity: string, is_current: boolean }
const sessions = ref<Session[]>([])
async function loadSessions() {
  try { sessions.value = (await api.get<{ data: Session[] }>('/user/sessions')).data }
  catch { /* ignore */ }
}
onMounted(loadSessions)
async function revoke(s: Session) {
  if (!(await confirm({ title: 'Déconnecter cet appareil ?', confirmLabel: 'Déconnecter', danger: true }))) return
  try { await api.del(`/user/sessions/${s.id}`); loadSessions(); toast.success('Session fermée.') }
  catch (e: any) { toast.error(e.message) }
}
const othersPrompt = reactive({ open: false, password: '', error: '' })
async function logoutOthers() {
  othersPrompt.error = ''
  try { await api.post('/user/sessions/logout-others', { password: othersPrompt.password }); othersPrompt.open = false; loadSessions(); toast.success('Autres appareils déconnectés.') }
  catch (e: any) { othersPrompt.error = e.field?.('password') || e.message }
}
</script>

<template>
  <div class="space-y-6">
    <BaseCard :title="user?.has_password ? 'Mot de passe' : 'Définir un mot de passe'" :subtitle="user?.has_password ? undefined : `Vous vous connectez via ${user?.provider}. Ajoutez un mot de passe pour vous connecter aussi par email.`">
      <form class="grid gap-4 sm:grid-cols-3" @submit.prevent="savePassword">
        <BaseInput v-if="user?.has_password" v-model="pwd.current_password" type="password" label="Mot de passe actuel" autocomplete="current-password" :error="pwdErrors.current_password" required />
        <BaseInput v-model="pwd.password" type="password" label="Nouveau mot de passe" autocomplete="new-password" :error="pwdErrors.password" hint="8 caractères min., 1 chiffre, 1 majuscule" required />
        <BaseInput v-model="pwd.password_confirmation" type="password" label="Confirmation" autocomplete="new-password" :error="pwdErrors.password_confirmation" required />
        <div class="flex justify-end sm:col-span-3"><BaseButton type="submit" :loading="pwdSaving">Mettre à jour</BaseButton></div>
      </form>
    </BaseCard>

    <BaseCard title="Double authentification" subtitle="Un code à usage unique (Google Authenticator, Authy…) sera demandé à la connexion.">
      <template #actions><BaseBadge :color="user?.two_factor_enabled ? 'green' : 'slate'">{{ user?.two_factor_enabled ? 'Activée' : 'Désactivée' }}</BaseBadge></template>
      <div v-if="tfa.step === 'setup'" class="grid gap-6 sm:grid-cols-[auto_1fr]">
        <img :src="tfa.qr" alt="QR code à scanner avec votre application d'authentification" class="size-48 rounded-lg border border-slate-200 bg-white p-2">
        <form class="space-y-3" @submit.prevent="confirmTfa">
          <p class="text-sm">1. Scannez ce QR code avec votre application.</p>
          <p class="text-sm">Ou saisissez la clé : <code class="break-all rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-night-line">{{ tfa.secret }}</code></p>
          <p class="text-sm">2. Entrez le code à 6 chiffres affiché.</p>
          <BaseInput v-model="tfa.code" label="Code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" :error="tfa.error" required />
          <div class="flex gap-2"><BaseButton variant="secondary" @click="tfa.step = 'idle'">Annuler</BaseButton><BaseButton type="submit" :loading="tfa.loading">Activer</BaseButton></div>
        </form>
      </div>
      <div v-else-if="tfa.step === 'codes'" class="space-y-3">
        <p class="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">Conservez ces codes de secours en lieu sûr : chacun permet une connexion si vous perdez votre téléphone. Ils ne seront plus affichés.</p>
        <ul class="grid grid-cols-2 gap-2 font-mono text-sm sm:grid-cols-4"><li v-for="c in tfa.codes" :key="c" class="rounded bg-slate-100 px-2 py-1 text-center dark:bg-night-line">{{ c }}</li></ul>
        <div class="flex gap-2"><BaseButton variant="secondary" icon="lucide:copy" @click="copyCodes">Copier</BaseButton><BaseButton @click="tfa.step = 'idle'">J'ai noté mes codes</BaseButton></div>
      </div>
      <div v-else class="flex flex-wrap gap-2">
        <BaseButton v-if="!user?.two_factor_enabled" icon="lucide:shield-check" :loading="tfa.loading" :disabled="!user?.has_password" @click="startTfa">Activer</BaseButton>
        <template v-else>
          <BaseButton variant="secondary" icon="lucide:key-round" @click="askPassword('codes')">Nouveaux codes de secours</BaseButton>
          <BaseButton variant="danger" icon="lucide:shield-off" @click="askPassword('disable')">Désactiver</BaseButton>
        </template>
        <p v-if="!user?.has_password" class="w-full text-xs muted">Définissez d'abord un mot de passe.</p>
      </div>
    </BaseCard>

    <BaseCard title="Sessions actives" subtitle="Appareils actuellement connectés à votre compte." :padded="false">
      <template #actions><BaseButton v-if="sessions.length > 1 && user?.has_password" size="sm" variant="ghost" @click="Object.assign(othersPrompt, { open: true, password: '', error: '' })">Déconnecter les autres</BaseButton></template>
      <ul class="divide-y divide-slate-100 pb-2 dark:divide-night-line">
        <li v-for="s in sessions" :key="s.id" class="flex items-center gap-3 px-5 py-3">
          <Icon :name="/mobile|android|iphone/i.test(s.device) ? 'lucide:smartphone' : 'lucide:monitor'" class="size-5 text-slate-400" aria-hidden="true" />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium">{{ s.device }} <BaseBadge v-if="s.is_current" color="green">Cet appareil</BaseBadge></p>
            <p class="text-xs muted">{{ s.ip_address }} · actif {{ relative(s.last_activity) }}</p>
          </div>
          <BaseButton v-if="!s.is_current" size="sm" variant="ghost" icon="lucide:log-out" aria-label="Déconnecter cet appareil" @click="revoke(s)" />
        </li>
        <li v-if="!sessions.length" class="px-5 py-3 text-sm muted">Aucune session.</li>
      </ul>
    </BaseCard>

    <BaseModal v-model:open="passwordPrompt.open" title="Confirmez votre mot de passe" size="sm">
      <form id="pwd-prompt" @submit.prevent="submitPassword"><BaseInput v-model="passwordPrompt.password" type="password" label="Mot de passe" autocomplete="current-password" :error="passwordPrompt.error" required autofocus /></form>
      <template #footer><BaseButton variant="secondary" @click="passwordPrompt.open = false">Annuler</BaseButton><BaseButton type="submit" form="pwd-prompt" :variant="passwordPrompt.action === 'disable' ? 'danger' : 'primary'">Confirmer</BaseButton></template>
    </BaseModal>
    <BaseModal v-model:open="othersPrompt.open" title="Déconnecter les autres appareils" size="sm">
      <form id="others-prompt" @submit.prevent="logoutOthers"><BaseInput v-model="othersPrompt.password" type="password" label="Mot de passe" autocomplete="current-password" :error="othersPrompt.error" required autofocus /></form>
      <template #footer><BaseButton variant="secondary" @click="othersPrompt.open = false">Annuler</BaseButton><BaseButton type="submit" form="others-prompt" variant="danger">Déconnecter</BaseButton></template>
    </BaseModal>
  </div>
</template>
