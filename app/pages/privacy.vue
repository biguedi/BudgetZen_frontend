<script setup lang="ts">
definePageMeta({ layout: 'public' })
useHead({ title: 'Politique de confidentialité' })
</script>

<template>
  <article class="prose-bz mx-auto max-w-3xl px-4 py-12 sm:px-6">
    <h1 class="font-display text-3xl font-extrabold">Politique de confidentialité</h1>
    <p class="muted">Dernière mise à jour : 10 décembre 2026</p>

    <h2>1. Données collectées</h2>
    <p>BudgetZen collecte uniquement les données nécessaires au service : nom, adresse email, mot de passe (stocké sous forme de hachage bcrypt), préférences d'affichage, et les données financières que vous saisissez (comptes, transactions, budgets, objectifs, justificatifs). Aucune connexion à votre banque n'est effectuée.</p>

    <h2>2. Finalités</h2>
    <p>Vos données servent exclusivement à vous fournir les fonctionnalités de suivi budgétaire, à vous envoyer les notifications que vous avez activées et à assurer la sécurité du compte. Elles ne sont ni vendues, ni louées, ni utilisées à des fins publicitaires.</p>

    <h2>3. Hébergement et sécurité</h2>
    <p>Les données sont hébergées dans l'Union européenne. Les échanges sont chiffrés (HTTPS), l'accès est cloisonné par utilisateur et les justificatifs sont stockés hors de l'espace public. La double authentification est disponible dans les paramètres.</p>

    <h2>4. Durée de conservation</h2>
    <p>Vos données sont conservées tant que votre compte est actif. La suppression du compte efface immédiatement et définitivement l'ensemble de vos données.</p>

    <h2>5. Vos droits (RGPD)</h2>
    <ul>
      <li><strong>Accès et portabilité :</strong> exportez toutes vos données au format JSON ou CSV depuis Paramètres › Mes données.</li>
      <li><strong>Rectification :</strong> modifiez vos informations à tout moment depuis votre profil.</li>
      <li><strong>Effacement :</strong> supprimez votre compte depuis Paramètres › Mes données.</li>
    </ul>

    <h2>6. Cookies</h2>
    <p>BudgetZen n'utilise que des cookies strictement nécessaires (session et protection CSRF). Aucun cookie de suivi ou publicitaire n'est déposé.</p>

    <h2>7. Contact</h2>
    <p>Pour toute question relative à vos données, contactez le responsable du traitement à l'adresse indiquée dans les mentions légales.</p>
  </article>
</template>
