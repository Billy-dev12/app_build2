<template>
  <div v-if="show" class="fixed inset-0 z-[9999] bg-[#0a0f1a]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6">
    <div class="loading-spinner"></div>
    <p class="text-base font-bold text-slate-100">Menghubungkan ke Perangkat IoT<span class="loading-dots"></span></p>
    <p class="text-sm text-slate-500 text-center leading-relaxed">Mencari koneksi MQTT dari alat di sawah.<br>Pastikan perangkat menyala dan terhubung ke internet.</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ show: boolean }>()
</script>
