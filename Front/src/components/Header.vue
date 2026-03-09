<template>
  <header class="flex items-center justify-between px-6 py-2.5 bg-[#0a0f1a]/95 border-b border-white/[0.06] shrink-0 z-20">
    <div class="flex items-center gap-2">
      <div class="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center text-sm shadow-lg shadow-emerald-500/30">🌱</div>
      <span class="text-lg font-extrabold text-white">FarmConnect</span>
    </div>
    <div class="flex gap-0">
      <button @click="$emit('update:tab', 'monitor')" :class="['px-4 py-2 text-sm font-semibold border-b-2 transition-colors bg-transparent border-none cursor-pointer', tab === 'monitor' ? 'text-emerald-400 !border-emerald-400' : 'text-slate-500 !border-transparent hover:text-slate-100']">📊 Monitoring</button>
      <button @click="$emit('update:tab', 'kontrol')" :class="['px-4 py-2 text-sm font-semibold border-b-2 transition-colors bg-transparent border-none cursor-pointer', tab === 'kontrol' ? 'text-emerald-400 !border-emerald-400' : 'text-slate-500 !border-transparent hover:text-slate-100']">⚙️ Kontrol</button>
    </div>
    <div class="flex items-center gap-3">
      <span class="text-xs text-slate-500 font-medium">{{ time }}</span>
      <div :class="['flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border', wsConnected ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400']">
        <span :class="wsConnected ? 'glow-dot-on' : 'glow-dot-off'"></span>
        {{ wsConnected ? 'LIVE' : 'OFF' }}
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ tab: string, time: string, wsConnected: boolean }>()
defineEmits(['update:tab'])
</script>
