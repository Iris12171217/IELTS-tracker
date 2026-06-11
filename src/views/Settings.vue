<template>
  <div class="settings">
    <div class="page-header">
      <h1>⚙️ 设置</h1>
    </div>

    <!-- 提醒设置 -->
    <div class="setting-section">
      <h3>🔔 学习提醒</h3>
      <div class="setting-item">
        <label class="switch">
          <input type="checkbox" v-model="settings.reminderEnabled">
          <span class="slider"></span>
        </label>
        <div class="setting-info">
          <span class="setting-label">启用提醒</span>
          <span class="setting-desc">每天在指定时间提醒学习</span>
        </div>
      </div>
      <div class="setting-item" v-if="settings.reminderEnabled">
        <label for="reminder-time">提醒时间</label>
        <input type="time" id="reminder-time" v-model="settings.reminderTime">
      </div>
      <div class="setting-item" v-if="settings.reminderEnabled">
        <button @click="requestNotificationPermission" class="permission-btn">
          {{ settings.notificationsEnabled ? '✅ 已开启手机通知' : '📱 开启手机通知' }}
        </button>
        <div class="setting-info">
          <span class="setting-desc">开启后可在浏览器关闭时收到提醒</span>
        </div>
      </div>
    </div>

    <!-- 备考设置 -->
    <div class="setting-section">
      <h3>📅 备考设置</h3>
      <div class="setting-item">
        <label for="exam-date">考试日期</label>
        <input type="date" id="exam-date" v-model="settings.examDate" @change="saveSettings">
      </div>
      <div class="setting-info" v-if="settings.examDate">
        <span class="countdown-display">
          距离考试还有 <strong>{{ daysRemaining }}</strong> 天
        </span>
      </div>
    </div>

    <!-- 目标设置 -->
    <div class="setting-section">
      <h3>🎯 学习目标</h3>
      <div class="goals-inputs">
        <div class="goal-input" v-for="(goal, key) in store.goals" :key="key">
          <label>{{ goalLabels[key] }}</label>
          <div class="goal-inputs">
            <div class="input-group">
              <label>当前</label>
              <input type="number" v-model.number="goal.current" @change="saveGoals">
            </div>
            <div class="input-group">
              <label>目标</label>
              <input type="number" v-model.number="goal.target" @change="saveGoals">
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据管理 -->
    <div class="setting-section">
      <h3>💾 数据管理</h3>
      <div class="data-actions">
        <button @click="exportData" class="action-btn export-btn">
          📤 导出数据
        </button>
        <button @click="importData" class="action-btn import-btn">
          📥 导入数据
        </button>
        <button @click="confirmReset" class="action-btn reset-btn">
          🗑️ 清空数据
        </button>
      </div>
      <input type="file" ref="fileInput" @change="handleImport" style="display: none" accept=".json">
    </div>

    <!-- 关于 -->
    <div class="setting-section">
      <h3>ℹ️ 关于</h3>
      <div class="about-info">
        <p><strong>雅思备考追踪器</strong></p>
        <p>版本: 1.0.0</p>
        <p>一个简单好用的雅思学习追踪工具</p>
        <p>数据存储在本地浏览器中</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useProgressStore } from '../stores/progress'

const store = useProgressStore()
const fileInput = ref(null)

const settings = computed({
  get: () => store.settings,
  set: (val) => store.updateSettings(val)
})

const goalLabels = {
  listening: '听力',
  reading: '阅读',
  speaking: '口语',
  writing: '写作'
}

const daysRemaining = computed(() => store.daysRemaining)

const saveGoals = () => {
  store.saveToStorage()
}

const saveSettings = () => {
  store.saveToStorage()
}

const requestNotificationPermission = async () => {
  const granted = await store.requestNotificationPermission()
  if (granted) {
    alert('✅ 手机通知已开启！')
    // 发送测试通知
    store.sendNotification('雅思备考提醒', '通知设置成功！')
  } else {
    alert('❌ 无法开启通知，请检查浏览器权限设置')
  }
}

const exportData = () => {
  const data = {
    checkIns: store.checkIns,
    weeklyReviews: store.weeklyReviews,
    goals: store.goals,
    settings: store.settings,
    exportDate: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ielts-tracker-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const importData = () => {
  fileInput.value.click()
}

const handleImport = (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)

      if (confirm('确定要导入数据吗？这将覆盖当前所有数据。')) {
        localStorage.setItem('ielts-tracker', JSON.stringify({
          checkIns: data.checkIns || [],
          weeklyReviews: data.weeklyReviews || [],
          goals: data.goals || store.goals,
          settings: data.settings || store.settings
        }))

        alert('✅ 数据导入成功！页面将重新加载。')
        location.reload()
      }
    } catch (err) {
      alert('❌ 导入失败：文件格式不正确')
    }
  }
  reader.readAsText(file)
}

const confirmReset = () => {
  if (confirm('确定要清空所有数据吗？此操作不可撤销！')) {
    if (confirm('再次确认：真的要删除所有学习记录吗？')) {
      localStorage.removeItem('ielts-tracker')
      alert('✅ 数据已清空，页面将重新加载。')
      location.reload()
    }
  }
}
</script>

<style scoped>
.settings {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2rem;
}

.setting-section {
  background: var(--surface);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.setting-section h3 {
  margin-bottom: 1rem;
  font-size: 1.125rem;
}

/* 开关 */
.setting-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
}

.switch {
  position: relative;
  width: 50px;
  height: 26px;
  flex-shrink: 0;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border);
  transition: 0.3s;
  border-radius: 26px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: var(--primary);
}

input:checked + .slider:before {
  transform: translateX(24px);
}

.setting-info {
  display: flex;
  flex-direction: column;
}

.setting-label {
  font-weight: 500;
}

.setting-desc {
  font-size: 0.875rem;
  color: var(--text-light);
}

.setting-item label:first-child {
  font-weight: 500;
  min-width: 80px;
}

.setting-item input[type="time"] {
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 1rem;
}

.permission-btn {
  padding: 0.5rem 1rem;
  background: var(--success);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
}

.setting-item input[type="date"] {
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 1rem;
}

.countdown-display {
  padding: 1rem;
  background: var(--bg);
  border-radius: 8px;
  text-align: center;
}

.countdown-display strong {
  color: var(--primary);
  font-size: 1.25rem;
}

/* 目标 */
.goals-inputs {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.goal-input label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.goal-inputs {
  display: flex;
  gap: 1rem;
}

.input-group {
  flex: 1;
}

.input-group label {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.75rem;
  color: var(--text-light);
}

.input-group input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
}

/* 数据操作 */
.data-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.action-btn {
  flex: 1;
  min-width: 120px;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.export-btn {
  background: var(--success);
  color: white;
}

.export-btn:hover {
  opacity: 0.9;
}

.import-btn {
  background: var(--primary);
  color: white;
}

.import-btn:hover {
  opacity: 0.9;
}

.reset-btn {
  background: var(--danger);
  color: white;
}

.reset-btn:hover {
  opacity: 0.9;
}

/* 关于 */
.about-info {
  color: var(--text-light);
}

.about-info p {
  margin-bottom: 0.5rem;
}

.about-info strong {
  color: var(--text);
}
</style>
