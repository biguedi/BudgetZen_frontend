<script setup lang="ts">
definePageMeta({ layout: 'public' })
useHead({ title: 'Suivez vos dépenses sereinement', titleTemplate: 'BudgetZen · %s' })

const features = [
  { icon: 'lucide:zap', title: 'Saisie en 10 secondes', text: 'Un bouton « + » sur chaque page, la touche N au clavier, et vos catégories en un geste.' },
  { icon: 'lucide:chart-pie', title: 'Tout est clair', text: 'Solde, dépenses du mois, répartition par catégorie et évolution sur 12 mois.' },
  { icon: 'lucide:gauge', title: 'Budgets et alertes', text: 'Fixez des limites par catégorie et soyez prévenu à 80 % et à 100 %.' },
  { icon: 'lucide:target', title: 'Objectifs d\'épargne', text: 'Suivez votre progression et le montant mensuel conseillé pour réussir.' },
  { icon: 'lucide:repeat', title: 'Abonnements automatiques', text: 'Loyer, Netflix, salaire : les récurrences se créent toutes seules.' },
  { icon: 'lucide:shield-check', title: 'Vos données vous appartiennent', text: 'Hébergement sécurisé, export complet et suppression définitive en un clic.' },
]
</script>

<template>
  <div>
    <section class="relative overflow-hidden">
      <div class="absolute -right-40 -top-40 size-[32rem] rounded-full bg-leaf/40 blur-3xl dark:bg-leaf/10" aria-hidden="true" />
      <div class="absolute -left-40 top-40 size-[28rem] rounded-full bg-lavender/40 blur-3xl dark:bg-lavender/10" aria-hidden="true" />
      <div class="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <BaseBadge color="green" icon="lucide:sparkles">Gratuit · Sans publicité</BaseBadge>
          <h1 class="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Sachez enfin <span class="bg-gradient-to-r from-forest-600 to-teal bg-clip-text text-transparent dark:from-leaf dark:to-lagoon">où part votre argent.</span>
          </h1>
          <p class="mt-5 max-w-lg text-lg muted">BudgetZen vous aide à enregistrer vos dépenses et revenus, fixer des budgets et visualiser l'évolution de vos finances — simplement.</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <BaseButton to="/register" size="lg" icon-right="lucide:arrow-right">Commencer gratuitement</BaseButton>
            <BaseButton to="/login" size="lg" variant="secondary">J'ai déjà un compte</BaseButton>
          </div>
          <p class="mt-4 text-xs muted">Compte de démonstration : demo@budgetzen.fr / Demo1234</p>
        </div>

        <!-- Aperçu de l'application -->
        <div class="relative">
          <div class="card rotate-1 p-5 shadow-2xl shadow-plum/10">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs muted">Solde total</p>
                <p class="font-display text-3xl font-extrabold tabular">4 812,45 €</p>
              </div>
              <BaseBadge color="green" icon="lucide:trending-up">+6,2 %</BaseBadge>
            </div>
            <div class="mt-5 grid grid-cols-3 gap-3 text-center">
              <div class="rounded-xl bg-red-50 p-3 dark:bg-red-500/10"><p class="text-[11px] muted">Dépenses</p><p class="text-sm font-bold tabular text-red-600">−1 524 €</p></div>
              <div class="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10"><p class="text-[11px] muted">Revenus</p><p class="text-sm font-bold tabular text-emerald-600">+2 450 €</p></div>
              <div class="rounded-xl bg-plum-100 p-3 dark:bg-lavender/10"><p class="text-[11px] muted">Épargne</p><p class="text-sm font-bold tabular text-plum-600 dark:text-lavender">926 €</p></div>
            </div>
            <div class="mt-5 space-y-3">
              <div v-for="r in [{ n: 'Alimentation', i: 'lucide:shopping-cart', c: '#3B7A77', a: '−42,90 €', p: 'Carrefour' }, { n: 'Salaire', i: 'lucide:briefcase', c: '#086313', a: '+2 450,00 €', p: 'Virement' }, { n: 'Loisirs', i: 'lucide:gamepad-2', c: '#B095CF', a: '−18,50 €', p: 'Cinéma' }]" :key="r.n" class="flex items-center gap-3">
                <CategoryIcon :icon="r.i" :color="r.c" size="sm" />
                <div class="flex-1"><p class="text-sm font-semibold">{{ r.p }}</p><p class="text-xs muted">{{ r.n }}</p></div>
                <span class="tabular text-sm font-semibold" :class="r.a.startsWith('+') ? 'text-emerald-600' : 'text-red-600'">{{ r.a }}</span>
              </div>
            </div>
          </div>
          <div class="card absolute -bottom-6 -left-6 hidden w-56 -rotate-3 p-4 shadow-xl sm:block">
            <p class="text-xs font-semibold">Budget Restaurants</p>
            <div class="mt-2 h-2 rounded-full bg-slate-100 dark:bg-night-line"><div class="h-2 w-4/5 rounded-full bg-amber-500" /></div>
            <p class="mt-1.5 text-[11px] muted">80 % atteint · reste 30 €</p>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 class="text-center font-display text-3xl font-extrabold">Tout ce qu'il faut, rien de superflu</h2>
      <p class="mx-auto mt-3 max-w-xl text-center muted">Pensé pour les étudiants, les familles et les indépendants qui veulent tenir leur budget sans prise de tête.</p>
      <div class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="f in features" :key="f.title" class="card p-6">
          <span class="grid size-11 place-items-center rounded-xl bg-forest-50 text-forest-600 dark:bg-leaf/10 dark:text-leaf"><Icon :name="f.icon" class="size-5" aria-hidden="true" /></span>
          <h3 class="mt-4 font-bold">{{ f.title }}</h3>
          <p class="mt-1.5 text-sm muted">{{ f.text }}</p>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <div class="relative overflow-hidden rounded-3xl bg-plum px-8 py-12 text-center text-white sm:px-16">
        <div class="absolute -right-10 -top-10 size-60 rounded-full bg-forest-600/50 blur-3xl" aria-hidden="true" />
        <h2 class="relative font-display text-3xl font-extrabold">Prêt à reprendre la main sur votre budget ?</h2>
        <p class="relative mt-3 text-plum-200">Inscription en 30 secondes. Aucune carte bancaire demandée.</p>
        <BaseButton to="/register" size="lg" class="relative mt-6 !bg-leaf !text-plum hover:!bg-forest-200">Créer mon compte</BaseButton>
      </div>
    </section>
  </div>
</template>
