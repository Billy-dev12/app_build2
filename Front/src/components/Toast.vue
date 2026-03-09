<template>
  <div class="fixed top-20 left-6 z-[9998] flex flex-col gap-3 pointer-events-none">
    <div v-for="t in toasts" :key="t.id"
      :class="[
        'toast glass-panel px-5 py-4 rounded-2xl text-sm font-bold shadow-2xl max-w-md transition-all duration-500 pointer-events-auto',
        t.type === 'info' ? 'text-emerald-300 border-emerald-500/20' :
        t.type === 'warn' ? 'text-amber-300 border-amber-500/20' :
        'text-red-300 border-red-500/20'
      ]">
      <div class="flex items-center gap-3">
        <span class="text-xl">{{ t.type === 'info' ? 'ℹ️' : t.type === 'warn' ? '⚠️' : '🚨' }}</span>
        <div class="leading-relaxed">{{ t.msg }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Toast { id: number; msg: string; type: string }
defineProps<{ toasts: Toast[] }>()
</script>
