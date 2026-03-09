<template>
  <div class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
    <!-- Suggestion Panel -->
    <Transition name="bubble-fade">
      <div v-if="isOpen" class="w-80 glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="px-4 py-3 flex justify-between items-center border-b border-white/10">
          <span class="text-sm font-bold text-emerald-300 flex items-center gap-2">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
            </svg>
            Saran Asisten Sawah
          </span>
          <button @click="isOpen = false" class="text-slate-500 hover:text-white transition-colors bg-transparent border-none cursor-pointer text-lg leading-none">✕</button>
        </div>

        <!-- Content -->
        <div class="flex-1 p-4 text-xs text-slate-300 leading-relaxed min-h-[100px]">
          <!-- Loading state -->
          <div v-if="isLoading" class="flex flex-col items-center justify-center gap-2 h-20 text-slate-500">
            <div class="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin"></div>
            <span>Menganalisa data sawah...</span>
          </div>

          <!-- Error state -->
          <div v-else-if="error" class="text-red-400 text-center py-4">
            ⚠️ Gagal memuat saran. Coba lagi.
          </div>

          <!-- Suggestion -->
          <div v-else-if="suggestion" class="space-y-2">
            <div class="text-[10px] text-slate-500 flex items-center gap-1 mb-2">
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>
              Data: {{ context }}
            </div>
            <div class="whitespace-pre-line">{{ suggestion }}</div>
            <div class="text-[9px] text-slate-600 pt-2 border-t border-white/5">Diperbarui: {{ timestamp }}</div>
          </div>

          <!-- Empty state -->
          <div v-else class="text-slate-500 text-center py-4">Klik refresh untuk mendapatkan saran.</div>
        </div>

        <!-- Footer Actions -->
        <div class="px-4 py-3 border-t border-white/10 flex gap-2">
          <button @click="fetchSuggestion"
            :disabled="isLoading"
            class="flex-1 flex items-center justify-center gap-2 bg-emerald-600/80 hover:bg-emerald-500 disabled:opacity-40 text-white px-3 py-2 rounded-lg text-xs font-bold transition-all border-none cursor-pointer">
            <svg class="w-3 h-3" :class="{'animate-spin': isLoading}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            Perbarui Saran
          </button>
        </div>
      </div>
    </Transition>

    <!-- Floating Bubble Button -->
    <button @click="toggleBubble"
      class="w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all border-none cursor-pointer relative"
      style="background: linear-gradient(135deg, rgba(52,211,153,0.8) 0%, rgba(16,185,129,0.9) 100%); backdrop-filter: blur(12px); box-shadow: 0 8px 32px rgba(52,211,153,0.3);">
      <!-- New notification dot -->
      <span v-if="hasNotification" class="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 border-2 border-slate-900 rounded-full animate-pulse"></span>
      <svg class="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)
const isLoading = ref(false)
const error = ref(false)
const suggestion = ref('')
const context = ref('')
const timestamp = ref('')
const hasNotification = ref(false)

async function fetchSuggestion() {
  isLoading.value = true
  error.value = false
  try {
    const res = await fetch('http://localhost:9999/api/ai/suggest')
    if (!res.ok) throw new Error()
    const data = await res.json()
    suggestion.value = data.suggestion || ''
    context.value = data.context || ''
    timestamp.value = data.timestamp || ''
    hasNotification.value = false
  } catch {
    error.value = true
  } finally {
    isLoading.value = false
  }
}

function toggleBubble() {
  isOpen.value = !isOpen.value
  if (isOpen.value && !suggestion.value) {
    fetchSuggestion()
  }
}

// Allow parent to trigger a notification dot
defineExpose({ triggerNotification: () => { hasNotification.value = true } })
</script>

<style scoped>
.bubble-fade-enter-active,
.bubble-fade-leave-active {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.bubble-fade-enter-from,
.bubble-fade-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.95);
}
</style>
