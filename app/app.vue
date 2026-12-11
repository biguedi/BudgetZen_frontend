<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLoadingIndicator color="#A2DB91" :height="3" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ToastContainer />
    <ConfirmDialog />
  </div>
</template>
