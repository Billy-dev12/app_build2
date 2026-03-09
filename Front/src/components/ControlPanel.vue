<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 relative">
    <!-- Main Card Mode -->
    <div class="p-6 rounded-2xl glass-panel relative overflow-hidden group">
      <div v-if="isLoading" class="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-10 flex items-center justify-center transition-all duration-300">
        <div class="flex flex-col items-center gap-3">
          <div class="w-8 h-8 border-[3px] border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin"></div>
          <span class="text-[10px] font-black text-emerald-400 tracking-[0.2em] uppercase glow-text">Syncing State</span>
        </div>
      </div>

      <div class="flex justify-between items-start mb-2">
        <h3 class="text-base font-extrabold flex items-center gap-2">💧 Pengaturan Pompa</h3>
        <button @click="$emit('reset:system')" class="text-[9px] font-bold text-slate-500 hover:text-emerald-400 transition-colors bg-white/5 px-2 py-1 rounded border border-white/5">RESET NORMAL</button>
      </div>
      <p class="text-xs text-slate-500 leading-relaxed mb-6 italic">Mode otomatis disarankan untuk menjaga kelembaban tanah secara efisien.</p>
      
      <div class="flex flex-col gap-5">
        <div class="flex justify-between items-center bg-white/[0.03] p-4 rounded-2xl border border-white/[0.05] hover:bg-white/[0.05] transition-colors">
          <div class="flex flex-col">
            <span class="text-[10px] uppercase text-slate-500 font-bold tracking-wider mb-0.5">Status Mode</span>
            <span class="text-sm font-black tracking-tight" :class="isManual ? 'text-amber-400' : 'text-emerald-400'">
              {{ isManual ? '🟡 KENDALI MANUAL' : '🟢 SISTEM OTOMATIS' }}
            </span>
          </div>
          <button @click="$emit('toggle:mode')" :disabled="isLoading"
            :class="['px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all hover:scale-105 active:scale-95 border shadow-lg disabled:opacity-20', isManual ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300']">
            {{ isManual ? 'Set Otomatis' : 'Set Manual' }}
          </button>
        </div>

        <div class="flex justify-between items-center bg-white/[0.03] p-4 rounded-2xl border border-white/[0.05] transition-all" :style="{ opacity: isManual ? 1 : 0.2, filter: isManual ? 'none' : 'grayscale(1)' }">
          <div class="flex flex-col">
            <span class="text-[10px] uppercase text-slate-500 font-bold tracking-wider mb-0.5">Status Pompa</span>
            <span class="text-sm font-black tracking-tight" :class="pumpOn ? 'text-emerald-400' : 'text-slate-400'">
              {{ pumpOn ? 'AKTIF' : 'STANDBY' }}
            </span>
          </div>
          <button @click="$emit('toggle:pump')" :disabled="!isManual || isLoading"
            :class="['px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all hover:scale-105 active:scale-95 border shadow-lg disabled:opacity-20', pumpOn ? 'bg-red-500/20 border-red-500/30 text-red-300' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300']">
            {{ pumpOn ? 'Matikan' : 'Nyalakan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Card Threshold -->
    <div class="p-6 rounded-2xl glass-panel relative overflow-hidden">
      <div v-if="isLoading" class="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-10 flex items-center justify-center">
        <div class="w-8 h-8 border-[3px] border-blue-500/20 border-t-blue-400 rounded-full animate-spin"></div>
      </div>

      <h3 class="text-base font-extrabold mb-2 flex items-center gap-2">📏 Batas Ketinggian Air</h3>
      <p class="text-xs text-slate-500 leading-relaxed mb-6 italic">Pompa akan berhenti otomatis jika air mencapai batas ini.</p>
      
      <div class="flex flex-col gap-5 bg-white/[0.03] p-5 rounded-2xl border border-white/[0.05]">
        <div class="flex justify-between items-end">
          <div class="flex flex-col">
            <span class="text-[10px] uppercase text-slate-500 font-bold tracking-wider mb-1">Target Threshold</span>
            <div class="text-4xl font-black text-blue-400 tracking-tighter drop-shadow-[0_0_15px_rgba(96,165,250,0.3)]">{{ threshold }}<span class="text-xs ml-1 font-bold opacity-40">CM</span></div>
          </div>
          <div class="text-[9px] text-blue-300 font-black bg-blue-500/20 px-3 py-1.5 rounded-full border border-blue-400/20 shadow-inner">ZONE AMAN</div>
        </div>
        
        <div class="relative pt-2">
          <input type="range" min="5" max="50" :value="threshold" :disabled="isLoading"
            @change="$emit('update:threshold', ($event.target as HTMLInputElement).valueAsNumber)" 
            class="custom-range accent-blue-500 w-full" />
        </div>
          
        <div class="flex justify-between text-[9px] text-slate-500 font-black px-1">
          <span class="flex items-center gap-1.5">🌊 5cm (Penuh)</span>
          <span class="flex items-center gap-1.5">🏜️ 50cm (Surut)</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ isManual: boolean, pumpOn: boolean, threshold: number, isLoading?: boolean }>()
defineEmits(['toggle:mode', 'toggle:pump', 'update:threshold', 'reset:system'])
</script>

<style scoped>
.glow-text {
  text-shadow: 0 0 10px rgba(52, 211, 153, 0.5);
}
</style>
