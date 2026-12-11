<script setup lang="ts">
/** Main qui salue (remplace l'émoji 👋), aux couleurs BudgetZen. */
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    class="wave-hand inline-block size-[1.15em] shrink-0 align-[-0.2em]"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- Main -->
    <g class="stroke-forest-600 dark:stroke-leaf" stroke-width="2">
      <path d="M18 11V6a2 2 0 0 0-4 0" />
      <path d="M14 10V4a2 2 0 0 0-4 0v2" />
      <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
      <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
    </g>
    <!-- Traits de mouvement -->
    <g class="stroke-lavender" stroke-width="1.6">
      <path d="M2.5 6.5a5 5 0 0 1 2-3" />
      <path d="M1 9a8 8 0 0 1 1-2" />
    </g>
  </svg>
</template>

<style scoped>
.wave-hand {
  transform-origin: 70% 85%;
  animation: wave 2.4s ease-in-out 0.3s 2;
}
@keyframes wave {
  0%, 60%, 100% { transform: rotate(0deg); }
  10%, 30% { transform: rotate(14deg); }
  20%, 40% { transform: rotate(-8deg); }
  50% { transform: rotate(10deg); }
}
@media (prefers-reduced-motion: reduce) {
  .wave-hand { animation: none; }
}
</style>
