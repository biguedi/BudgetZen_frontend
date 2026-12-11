// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

// Icônes utilisées dynamiquement (catégories, objectifs) : incluses dans le bundle client.
const dynamicIcons = [
  'shopping-cart', 'house', 'car', 'heart-pulse', 'gamepad-2', 'shopping-bag', 'repeat', 'graduation-cap', 'gift',
  'ellipsis', 'briefcase', 'award', 'undo-2', 'coins', 'tag', 'fuel', 'plane', 'shield', 'bike', 'piggy-bank',
  'utensils', 'coffee', 'shirt', 'baby', 'dog', 'dumbbell', 'music', 'film', 'book', 'smartphone', 'wifi', 'zap',
  'droplet', 'flame', 'bus', 'train-front', 'wrench', 'stethoscope', 'pill', 'scissors', 'palette', 'camera',
  'beer', 'pizza', 'landmark', 'banknote', 'wallet', 'credit-card', 'trending-up', 'hand-coins', 'building-2',
  'circle-help', 'sparkles', 'trophy', 'tree-palm', 'mountain', 'laptop', 'sofa', 'hammer', 'percent', 'receipt',
  'trending-down', 'chart-pie', 'calendar', 'globe', 'umbrella', 'paw-print', 'gem', 'ticket', 'store',
].map(i => `lucide:${i}`)

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Application SPA : le front ne touche jamais la base et passe toujours par l'API Laravel.
  ssr: false,

  modules: ['nuxt-auth-sanctum', '@pinia/nuxt', '@nuxt/icon', '@nuxtjs/i18n'],

  // Noms de composants sans préfixe de dossier (ex. components/layout/AppSidebar.vue → <AppSidebar>)
  components: [{ path: '~/components', pathPrefix: false }],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'BudgetZen',
      titleTemplate: '%s · BudgetZen',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'BudgetZen : suivez vos dépenses, fixez des budgets et atteignez vos objectifs d\'épargne.' },
        { name: 'theme-color', content: '#086313' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap' },
      ],
    },
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000',
      appName: 'BudgetZen',
    },
  },

  // Authentification Laravel Sanctum (mode SPA, cookies de session + CSRF).
  sanctum: {
    baseUrl: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000',
    mode: 'cookie',
    endpoints: {
      csrf: '/sanctum/csrf-cookie',
      login: '/api/v1/login',
      logout: '/api/v1/logout',
      user: '/api/v1/user',
    },
    redirectIfAuthenticated: false,
    redirectIfUnauthenticated: false,
    redirect: {
      keepRequestedRoute: true,
      onLogin: false,
      onLogout: '/login',
      onAuthOnly: '/login',
      onGuestOnly: '/dashboard',
    },
    globalMiddleware: { enabled: false },
    logLevel: 1,
  },

  icon: {
    clientBundle: {
      scan: true,
      icons: dynamicIcons,
      sizeLimitKb: 512,
    },
  },

  i18n: {
    defaultLocale: 'fr',
    strategy: 'no_prefix',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: false,
  },

  typescript: {
    strict: true,
  },
})
