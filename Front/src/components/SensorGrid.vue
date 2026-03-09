<template>
  <div class="grid grid-cols-2 gap-3">
    <!-- Kelembaban -->
    <div class="sensor-card p-4 rounded-2xl bg-slate-900/60 border border-white/[0.06] relative overflow-hidden">
      <div class="flex items-center gap-2 mb-3">
        <span class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
        <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kelembaban Tanah</span>
      </div>
      <div class="flex items-baseline gap-1">
        <span class="text-3xl font-extrabold text-emerald-400">{{ tanahPct }}</span>
        <span class="text-sm opacity-50 font-semibold">%</span>
      </div>
      <p class="text-[11px] text-slate-500 mt-1">{{ tanahHint }}</p>
      <div class="h-1.5 bg-white/[0.06] rounded-full mt-3 overflow-hidden">
        <div class="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-500" :style="{ width: tanahPct + '%' }"></div>
      </div>
    </div>

    <!-- Ketinggian Air -->
    <div class="sensor-card p-4 rounded-2xl bg-slate-900/60 border border-white/[0.06] relative overflow-hidden">
      <div class="flex items-center gap-2 mb-3">
        <span class="w-2 h-2 rounded-full bg-blue-400 shrink-0"></span>
        <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ketinggian Air</span>
      </div>
      <div class="flex items-baseline gap-1">
        <span class="text-3xl font-extrabold text-blue-400">{{ jarak }}</span>
        <span class="text-sm opacity-50 font-semibold">cm</span>
      </div>
      <p class="text-[11px] text-slate-500 mt-1">{{ jarakHint }}</p>
      <div class="h-9 mt-2">
        <svg class="w-full h-full" viewBox="0 0 100 36" preserveAspectRatio="none">
          <path :d="jarakPath" fill="none" stroke="#60a5fa" stroke-width="1.5" />
        </svg>
      </div>
      <div class="flex justify-between text-[9px] text-slate-600 mt-0.5"><span>Lama</span><span>Baru</span></div>
    </div>

    <!-- Suhu Mesin -->
    <div class="sensor-card p-4 rounded-2xl bg-slate-900/60 border border-white/[0.06] relative overflow-hidden">
      <div class="flex items-center gap-2 mb-3">
        <span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
        <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Suhu Mesin</span>
      </div>
      <div class="flex items-baseline gap-1">
        <span class="text-3xl font-extrabold text-amber-400">{{ suhu.toFixed(1) }}</span>
        <span class="text-sm opacity-50 font-semibold">°C</span>
      </div>
      <p class="text-[11px] text-slate-500 mt-1">{{ suhuHint }}</p>
      <div class="h-9 mt-2">
        <svg class="w-full h-full" viewBox="0 0 100 36" preserveAspectRatio="none">
          <path :d="suhuPath" fill="none" stroke="#fbbf24" stroke-width="1.5" />
        </svg>
      </div>
      <div class="flex justify-between text-[9px] text-slate-600 mt-0.5"><span>Lama</span><span>Baru</span></div>
    </div>

    <!-- Pompa -->
    <div class="sensor-card p-4 rounded-2xl bg-slate-900/60 border border-white/[0.06] flex flex-col items-center justify-center">
      <div class="flex items-center gap-2 mb-2">
        <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
        <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pompa</span>
      </div>
      <div class="text-4xl my-2">{{ pompa.includes('ON') ? '💧' : '⏸️' }}</div>
      <div :class="['flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border', pompa.includes('ON') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400']">
        {{ pompa.includes('ON') ? 'AKTIF' : 'STANDBY' }}
      </div>
      <p class="text-[11px] text-slate-500 mt-2 text-center">{{ pumpHint }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  tanahPct: number, tanahHint: string,
  jarak: number, jarakHint: string, jarakPath: string,
  suhu: number, suhuHint: string, suhuPath: string,
  pompa: string, pumpHint: string
}>()
</script>
