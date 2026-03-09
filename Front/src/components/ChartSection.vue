<template>
  <div class="p-5 rounded-2xl bg-slate-900/60 border border-white/[0.06] flex flex-col">
    <div class="flex justify-between items-center mb-3">
      <span class="text-sm font-extrabold flex items-center gap-1.5">📈 Grafik Kondisi</span>
      <div class="flex">
        <button v-for="m in (['suhu','tanah','air'] as const)" :key="m" @click="$emit('update:mode', m)"
          :class="['px-2.5 py-1 text-[10px] font-bold rounded-md cursor-pointer transition-colors border-none bg-transparent', mode === m ? 'bg-white/[0.08] text-slate-100' : 'text-slate-500']">
          {{ m === 'suhu' ? 'Suhu' : m === 'tanah' ? 'Tanah' : 'Air' }}
        </button>
      </div>
    </div>
    <div class="flex-1 min-h-[120px]">
      <svg class="w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
        <line x1="0" y1="25" x2="200" y2="25" stroke="rgba(255,255,255,0.04)" />
        <line x1="0" y1="50" x2="200" y2="50" stroke="rgba(255,255,255,0.04)" />
        <line x1="0" y1="75" x2="200" y2="75" stroke="rgba(255,255,255,0.04)" />
        <path :d="areaPath" :fill="fill" />
        <path :d="linePath" fill="none" :stroke="stroke" stroke-width="2" />
      </svg>
    </div>
    <div class="flex justify-between text-[9px] text-slate-600 mt-1">
      <span>{{ historyLength > 0 ? historyLength + ' data lalu' : '—' }}</span><span>Sekarang</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ mode: string, linePath: string, areaPath: string, stroke: string, fill: string, historyLength: number }>()
defineEmits(['update:mode'])
</script>
