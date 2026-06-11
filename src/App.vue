<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-brand">
        <h1>🎯 雅思备考追踪</h1>
        <span class="streak-badge" v-if="streak > 0">
          🔥 {{ streak }}天
        </span>
      </div>
      <div class="nav-right">
        <div class="countdown" :class="{ urgent: daysRemaining <= 7 }">
          {{ countdownText }}
        </div>
        <div class="nav-links">
          <router-link to="/" :class="{ active: $route.path === '/' }">
            <span class="icon">📅</span> 计划
          </router-link>
          <router-link to="/checkin" :class="{ active: $route.path === '/checkin' }">
            <span class="icon">✅</span> 打卡
          </router-link>
          <router-link to="/review" :class="{ active: $route.path === '/review' }">
            <span class="icon">📝</span> 复盘
          </router-link>
          <router-link to="/tools" :class="{ active: $route.path === '/tools' }">
            <span class="icon">🛠️</span> 工具
          </router-link>
          <router-link to="/settings" :class="{ active: $route.path === '/settings' }">
            <span class="icon">⚙️</span> 设置
          </router-link>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-view />
    </main>

    <!-- 提醒通知 -->
    <div class="reminder-toast" v-if="showReminder && settings.reminderEnabled">
      <div class="toast-content">
        <h3>🔔 学习提醒</h3>
        <p>今天还没有打卡哦，记得完成学习任务！</p>
        <div class="toast-actions">
          <button @click="goToCheckIn" class="primary-btn">去打卡</button>
          <button @click="dismissReminder" class="secondary-btn">稍后</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useProgressStore } from './stores/progress'

const router = useRouter()
const store = useProgressStore()
const showReminder = ref(false)

const streak = computed(() => store.currentStreak)
const settings = computed(() => store.settings)
const daysRemaining = computed(() => store.daysRemaining)
const countdownText = computed(() => store.countdownText)

const checkReminder = () => {
  const now = new Date()
  const [hour, minute] = settings.value.reminderTime.split(':')
  const reminderTime = new Date()
  reminderTime.setHours(parseInt(hour), parseInt(minute), 0, 0)

  // 如果当前时间在提醒时间后30分钟内，且今天未打卡
  const timeDiff = now - reminderTime
  const withinReminderWindow = timeDiff > 0 && timeDiff < 30 * 60 * 1000

  if (withinReminderWindow && !store.todayCheckIn?.completed) {
    showReminder.value = true
  }
}

const goToCheckIn = () => {
  showReminder.value = false
  router.push('/checkin')
}

const dismissReminder = () => {
  showReminder.value = false
  localStorage.setItem('reminder-dismissed', new Date().toDateString())
}

onMounted(() => {
  checkReminder()
  // 每分钟检查一次提醒
  setInterval(checkReminder, 60000)
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary: #4f46e5;
  --primary-dark: #4338ca;
  --success: #10b981;
  --warning: #f59e0b;
  --danger: #ef4444;
  --bg: #f9fafb;
  --surface: #ffffff;
  --text: #1f2937;
  --text-light: #6b7280;
  --border: #e5e7eb;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 1rem 2rem;
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-brand h1 {
  font-size: 1.5rem;
  color: var(--primary);
}

.streak-badge {
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.countdown {
  padding: 0.5rem 1rem;
  background: var(--primary);
  color: white;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
}

.countdown.urgent {
  background: var(--danger);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.nav-links {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.nav-links a {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  text-decoration: none;
  color: var(--text-light);
  border-radius: 8px;
  transition: all 0.2s;
}

.nav-links a:hover {
  background: var(--bg);
  color: var(--primary);
}

.nav-links a.active {
  background: var(--primary);
  color: white;
}

.nav-links .icon {
  font-size: 1.2rem;
}

.main-content {
  flex: 1;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

/* 提醒通知 */
.reminder-toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: var(--surface);
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  padding: 1.5rem;
  max-width: 350px;
  z-index: 1000;
  border-left: 4px solid var(--warning);
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.toast-content h3 {
  margin-bottom: 0.5rem;
  color: var(--warning);
}

.toast-content p {
  color: var(--text-light);
  margin-bottom: 1rem;
}

.toast-actions {
  display: flex;
  gap: 0.5rem;
}

.primary-btn, .secondary-btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.primary-btn {
  background: var(--primary);
  color: white;
}

.primary-btn:hover {
  background: var(--primary-dark);
}

.secondary-btn {
  background: var(--bg);
  color: var(--text-light);
}

.secondary-btn:hover {
  background: var(--border);
}

/* 响应式 */
@media (max-width: 768px) {
  .navbar {
    padding: 1rem;
  }

  .nav-links {
    gap: 0.25rem;
  }

  .nav-links a {
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem;
  }

  .main-content {
    padding: 1rem;
  }

  .reminder-toast {
    right: 1rem;
    left: 1rem;
    max-width: none;
  }
}
</style>
