<template>
  <div class="p-5 rounded-2xl bg-slate-900/60 border border-white/[0.06]">
    <div class="text-sm font-extrabold mb-4 flex items-center gap-1.5">⚙️ Status Device</div>
    <div class="flex flex-col gap-3">
      <div class="flex justify-between items-center" v-for="device in devices" :key="device.name">
        <span class="flex items-center gap-2 text-xs text-slate-400"><span>{{ device.icon }}</span> {{ device.name }}</span>
        <span :class="['text-[11px] font-extrabold', device.statusClass]">{{ device.statusText }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ devices: Array<{ name: string, icon: string, statusClass: string, statusText: string }> }>()
</script>
