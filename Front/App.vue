<template>
  <LoadingModal :show="!iotOnline && wsConnected" />
  <Toast :toasts="toasts" />
  <AIBubble ref="aiBubbleRef" />

  <div class="flex flex-col h-dvh">
    <Header 
      v-model:tab="currentTab" 
      :time="currentTime" 
      :wsConnected="wsConnected" 
    />

    <main class="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
      <template v-if="currentTab === 'monitor'">
        <!-- STATUS BAR -->
        <section :class="[
          'flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-500 border',
          statusBarClass === 'safe' ? 'bg-emerald-500/[0.08] border-emerald-500/15' :
          statusBarClass === 'warn' ? 'bg-amber-500/[0.08] border-amber-500/15' :
          'bg-red-500/[0.08] border-red-500/15 banner-glow'
        ]">
          <div class="flex items-center gap-3">
            <span class="text-xl">{{ statusEmoji }}</span>
            <div>
              <div :class="['text-sm font-extrabold', statusBarClass === 'safe' ? 'text-emerald-400' : statusBarClass === 'warn' ? 'text-amber-400' : 'text-red-400']">{{ statusTitle }}</div>
              <div class="text-[11px] text-slate-500">{{ statusDesc }}</div>
            </div>
          </div>
          <button @click="emergencyStop" class="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer hover:bg-red-500 hover:-translate-y-0.5 transition-all whitespace-nowrap border-none">🚨 DARURAT</button>
        </section>

        <!-- DATA GRID -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SensorGrid 
            :tanahPct="tanahPct" :tanahHint="tanahHint"
            :jarak="sensorData.jarak" :jarakHint="jarakHint" :jarakPath="jarakPath"
            :suhu="sensorData.suhu" :suhuHint="suhuHint" :suhuPath="suhuPath"
            :pompa="sensorData.pompa" :pumpHint="pumpHint"
          />

          <ChartSection 
            v-model:mode="chartMode"
            :linePath="chartLinePath"
            :areaPath="chartAreaPath"
            :stroke="chartStroke"
            :fill="chartFill"
            :historyLength="history.length"
          />
        </section>

        <!-- BOTTOM ROW -->
        <section class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <!-- Farm Visual -->
          <div class="rounded-2xl overflow-hidden relative h-44 border border-white/[0.06]">
            <img src="/farm-hero.png" alt="Sawah" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex flex-col justify-end p-4">
              <p class="text-sm font-extrabold">🌾 Sistem Irigasi</p>
              <p class="text-[11px] text-slate-400">{{ farmOverlayDesc }}</p>
              <div class="flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/15 px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-400 mt-2 w-fit">
                <span class="glow-dot-on" style="width:5px;height:5px"></span>
                {{ controls.isManual ? 'Manual Mode' : 'Auto Irrigation ON' }}
              </div>
            </div>
          </div>

          <HealthCard :devices="deviceHealth" />
          <ActivityLog :logs="activityLogs" />
        </section>
      </template>

      <!-- KONTROL -->
      <template v-else>
        <ControlPanel 
          :isManual="controls.isManual"
          :pumpOn="controls.pumpOn"
          :threshold="controls.threshold"
          :isLoading="pendingControl"
          @toggle:mode="toggleMode"
          @toggle:pump="togglePump"
          @update:threshold="val => { controls.threshold = val; sendControl() }"
          @reset:system="resetSystem"
        />
      </template>
    </main>

    <footer class="py-2 text-center text-[9px] text-slate-700 border-t border-white/[0.04] shrink-0">FarmConnect © 2026 — Smart Farm Monitoring</footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import LoadingModal from './components/LoadingModal.vue'
import Toast from './components/Toast.vue'
import Header from './components/Header.vue'
import SensorGrid from './components/SensorGrid.vue'
import ChartSection from './components/ChartSection.vue'
import HealthCard from './components/HealthCard.vue'
import ActivityLog from './components/ActivityLog.vue'
import ControlPanel from './components/ControlPanel.vue'
import AIBubble from './components/AIBubble.vue'

interface SensorData { jarak: number; sensorJarak: string; tanah: number; suhu: number; pompa: string }
interface LogEntry { time: string; msg: string; category: string }
interface ToastEntry { id: number; msg: string; type: string }

const aiBubbleRef = ref<any>(null)
const sensorData = ref<SensorData>({ jarak: 0, sensorJarak: 'OFF', tanah: 1023, suhu: 0, pompa: 'OFF' })
const history = ref<SensorData[]>([])
const activityLogs = ref<LogEntry[]>([])
const toasts = ref<ToastEntry[]>([])
let toastId = 0

// === DROUGHT / KEKERINGAN ALERT (3 minute throttle) ===
let lastDroughtAlert = 0
let droughtAlertTimer: any = null

async function checkDroughtAlert(data: SensorData) {
  const tanahPct = Math.max(0, Math.min(100, Math.round(((1023 - data.tanah) / 1023) * 100)))
  const isDry = tanahPct < 30
  const now = Date.now()

  if (isDry && (now - lastDroughtAlert) >= 3 * 60 * 1000) {
    lastDroughtAlert = now
    
    // Notify bubble first
    aiBubbleRef.value?.triggerNotification()
    
    // Fetch real-time AI advice for the toast (short one-liner)
    try {
      const res = await fetch(`http://${window.location.hostname}:9999/api/ai/suggest?type=notif`)
      if (res.ok) {
        const json = await res.json()
        addToast(json.suggestion, 'error')
      } else {
        addToast(`Peringatan: Tanah kering (${tanahPct}%)!`, 'error')
      }
    } catch {
      addToast(`Peringatan: Tanah kering (${tanahPct}%)!`, 'error')
    }
  }
}

const currentTab = ref<'monitor' | 'kontrol'>('monitor')
const chartMode = ref<'suhu' | 'tanah' | 'air'>('suhu')
const wsConnected = ref(false)
const iotOnline = ref(false) 
const brokerOnline = ref(true)
const currentTime = ref('')
const controls = ref({ threshold: 20, isManual: false, pumpOn: false })
const pendingControl = ref(false)

let ws: WebSocket | null = null
let reconnectTimer: any = null
let clockTimer: any = null

function addToast(msg: string, type: string = 'info') {
  const id = ++toastId
  toasts.value.push({ id, msg, type })
  setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 3000)
}

// === COMPUTED ===
const tanahPct = computed(() => Math.max(0, Math.min(100, Math.round(((1023 - sensorData.value.tanah) / 1023) * 100))))

const statusBarClass = computed(() => {
  if (!iotOnline.value) return 'error'
  if (tanahPct.value < 20 || sensorData.value.suhu > 40) return 'warn'
  return 'safe'
})
const statusEmoji = computed(() => statusBarClass.value === 'safe' ? '🌱' : statusBarClass.value === 'warn' ? '⚠️' : '❌')
const statusTitle = computed(() => {
  if (!brokerOnline.value) return 'Koneksi Server Terputus'
  if (!iotOnline.value) return 'Perangkat IoT Tidak Terhubung'
  if (tanahPct.value < 20) return 'Tanah Kering — Butuh Air'
  return 'Status Sawah: Hijau & Lembab'
})
const statusDesc = computed(() => {
  if (!brokerOnline.value) return 'Gagal terhubung ke MQTT Broker. Periksa koneksi internet.'
  if (!iotOnline.value) return 'Menunggu data dari sensor di lapangan...'
  if (tanahPct.value < 20) return 'Kelembaban kritis. Pompa akan aktif otomatis.'
  return 'Semua berjalan normal. Pompa otomatis aktif sesuai kebutuhan.'
})

const tanahHint = computed(() => tanahPct.value < 30 ? '🏜️ Kering, perlu air' : tanahPct.value < 70 ? '🌿 Lembab, ideal' : '💧 Sangat basah')
const jarakHint = computed(() => sensorData.value.jarak < 10 ? '🔴 Hampir penuh' : sensorData.value.jarak < 25 ? '🟡 Sedang' : '🟢 Masih luas')
const suhuHint = computed(() => sensorData.value.suhu > 40 ? '🚨 Terlalu panas!' : sensorData.value.suhu > 35 ? '🔥 Agak panas' : '✅ Normal')
const pumpHint = computed(() => sensorData.value.pompa.includes('MANUAL') ? 'Kendali manual' : sensorData.value.pompa.includes('FULL') ? 'Wadah penuh' : sensorData.value.pompa.includes('ON') ? 'Menyiram otomatis' : 'Standby')
const farmOverlayDesc = computed(() => sensorData.value.pompa.includes('ON') ? 'Pompa sedang menyiram sawah.' : 'Pompa standby, tanah cukup lembab.')

const deviceHealth = computed(() => [
  { name: 'Sensor Tanah', icon: '🌱', statusClass: iotOnline.value ? 'text-emerald-400' : 'text-red-400', statusText: iotOnline.value ? 'Online' : 'Offline' },
  { name: 'Sensor Air', icon: '💧', statusClass: sensorData.value.sensorJarak === 'ON' ? 'text-emerald-400' : 'text-red-400', statusText: sensorData.value.sensorJarak === 'ON' ? 'Online' : 'Offline' },
  { name: 'Pompa', icon: '⚙️', statusClass: sensorData.value.pompa.includes('ON') ? 'text-emerald-400' : 'text-amber-400', statusText: sensorData.value.pompa.includes('ON') ? '🟢 Aktif' : 'Standby' },
  { name: 'Controller', icon: '🔧', statusClass: wsConnected.value ? 'text-emerald-400' : 'text-red-400', statusText: wsConnected.value ? 'Online' : '🔴 Offline' },
])

// Sparklines
const genPath = (data: number[], min: number, max: number, h: number = 36) => {
  if (data.length < 2) return ''
  return 'M ' + data.map((v, i) => `${(i / (data.length - 1)) * 100},${h - ((v - min) / (max - min || 1)) * h}`).join(' L ')
}
const jarakPath = computed(() => genPath(history.value.map(h => h.jarak), 0, Math.max(100, ...history.value.map(h => h.jarak))))
const suhuPath = computed(() => genPath(history.value.map(h => h.suhu), 15, 50))

// Chart
const chartData = computed(() => {
  if (chartMode.value === 'suhu') return history.value.map(h => h.suhu)
  if (chartMode.value === 'tanah') return history.value.map(h => Math.round(((1023 - h.tanah) / 1023) * 100))
  return history.value.map(h => h.jarak)
})
const chartLinePath = computed(() => {
  const d = chartData.value
  if (d.length < 2) return ''
  const min = Math.min(...d); const max = Math.max(...d)
  return 'M ' + d.map((v, i) => `${(i / (d.length - 1)) * 200},${100 - ((v - min) / (max - min || 1)) * 90}`).join(' L ')
})
const chartAreaPath = computed(() => chartLinePath.value ? chartLinePath.value + ' L 200,100 L 0,100 Z' : '')
const chartStroke = computed(() => chartMode.value === 'suhu' ? '#fbbf24' : chartMode.value === 'tanah' ? '#34d399' : '#60a5fa')
const chartFill = computed(() => chartMode.value === 'suhu' ? 'rgba(251,191,36,0.08)' : chartMode.value === 'tanah' ? 'rgba(16,185,129,0.08)' : 'rgba(96,165,250,0.08)')

// Watchers
watch(() => sensorData.value.pompa, (n, o) => {
  if (o && n !== o) { n.includes('ON') ? addToast('💧 Pompa menyala', 'info') : addToast('⏸️ Pompa dimatikan', 'warn') }
})
watch(iotOnline, (v) => {
  if (!v) addToast('❌ Perangkat IoT terputus!', 'error')
  else addToast('✅ Perangkat IoT terhubung', 'info')
})
watch(sensorData, (data) => {
  checkDroughtAlert(data)
}, { deep: true })

// Functions
function updateTime() { currentTime.value = new Date().toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }

function connectWS() {
  ws = new WebSocket(`ws://${window.location.hostname}:9999/ws`)
  ws.onopen = () => { wsConnected.value = true }
  ws.onclose = () => { wsConnected.value = false; reconnectTimer = setTimeout(connectWS, 3000) }
  ws.onmessage = (e) => {
    const data = JSON.parse(e.data)
    if (data.status_iot) { iotOnline.value = data.status_iot === 'ONLINE' }
    if (data.status_broker) { 
      brokerOnline.value = data.status_broker === 'ONLINE'
      if (!brokerOnline.value) addToast('📡 Hubungan ke Broker terputus!', 'error');
    }
    if (data.type === 'event') {
      activityLogs.value.unshift({ time: data.timestamp, msg: data.msg, category: data.category })
      if (activityLogs.value.length > 5) activityLogs.value.pop() // LIMIT 5
      return
    }
    if (data.jarak !== undefined) {
      sensorData.value = data; history.value.push({ ...data })
      if (history.value.length > 30) history.value.shift()
      iotOnline.value = true
    }
  }
}

function sendControl() { 
  if (ws?.readyState === WebSocket.OPEN) {
    pendingControl.value = true;
    ws.send(JSON.stringify({ 
      threshold: controls.value.threshold, 
      mode: controls.value.isManual ? 'manual' : 'auto', 
      pump: controls.value.pumpOn ? 'ON' : 'OFF' 
    }));
    // Simulated loading for UX
    setTimeout(() => { pendingControl.value = false }, 800);
  } 
}
function toggleMode() { controls.value.isManual = !controls.value.isManual; sendControl(); addToast(controls.value.isManual ? '🟡 Mode Manual aktif' : '🟢 Mode Otomatis aktif', 'info') }
function togglePump() { if (!controls.value.isManual) return; controls.value.pumpOn = !controls.value.pumpOn; sendControl() }
function emergencyStop() { if (ws?.readyState === WebSocket.OPEN) { ws.send(JSON.stringify({ command: 'EMERGENCY' })); controls.value.isManual = true; controls.value.pumpOn = false; sendControl(); addToast('🚨 EMERGENCY STOP!', 'error') } }
function resetSystem() { if (ws?.readyState === WebSocket.OPEN) { ws.send(JSON.stringify({ command: 'NORMAL' })); addToast('✅ Status Emergency dibersihkan. Silakan nyalakan IoT.', 'info') } }

async function fetchInitial() {
  try { const r = await fetch(`http://${window.location.hostname}:9999/api/data`); const j = await r.json(); if (j.data?.length) { sensorData.value = j.data[0]; history.value = j.data.reverse() } } catch {}
}

onMounted(() => { updateTime(); clockTimer = setInterval(updateTime, 1000); connectWS(); fetchInitial() })
onUnmounted(() => { clearInterval(clockTimer); clearTimeout(reconnectTimer); clearTimeout(droughtAlertTimer); ws?.close() })
</script>
