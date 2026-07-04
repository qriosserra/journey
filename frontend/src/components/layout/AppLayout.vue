<script setup lang="ts">
</script>

<template>
  <div class="h-screen flex flex-col bg-background text-foreground overflow-hidden">
    <main class="flex-1 flex overflow-hidden w-full max-w-none px-0 py-0">
      <slot />
    </main>
  </div>
</template>
