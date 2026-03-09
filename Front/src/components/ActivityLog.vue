<template>
  <div class="p-5 rounded-2xl bg-slate-900/60 border border-white/[0.06] flex flex-col">
    <div class="text-sm font-extrabold mb-3 flex items-center gap-1.5">🔥 Aktivitas Terakhir</div>
    <div class="flex-1 flex flex-col gap-2 overflow-y-auto max-h-32">
      <div v-for="(log, i) in logs" :key="i" class="flex gap-2 text-[11px] text-slate-400 animate-fade-in">
        <span class="text-slate-600 font-bold whitespace-nowrap">{{ log.time }}</span>
        <span>{{ log.msg }}</span>
      </div>
      <div v-if="logs.length === 0" class="text-[11px] text-slate-600 text-center py-4">Menunggu aktivitas...</div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ logs: Array<{ time: string, msg: string }> }>()
</script>
