<template>
  <div class="checkin">
    <div class="page-header">
      <h1>✅ 每日打卡</h1>
      <p class="date">{{ todayDate }}</p>
    </div>

    <form @submit.prevent="handleSubmit" class="checkin-form">
      <!-- 学习时长 -->
      <div class="form-section">
        <h3>⏱️ 学习时长</h3>
        <div class="time-inputs">
          <div class="time-field">
            <label>听力</label>
            <input type="number" v-model.number="form.listeningHours" min="0" max="12" step="0.5">
            <span>小时</span>
          </div>
          <div class="time-field">
            <label>阅读</label>
            <input type="number" v-model.number="form.readingHours" min="0" max="12" step="0.5">
            <span>小时</span>
          </div>
          <div class="time-field">
            <label>口语</label>
            <input type="number" v-model.number="form.speakingHours" min="0" max="12" step="0.5">
            <span>小时</span>
          </div>
          <div class="time-field">
            <label>写作</label>
            <input type="number" v-model.number="form.writingHours" min="0" max="12" step="0.5">
            <span>小时</span>
          </div>
        </div>
        <div class="total-hours">
          今日总时长: <strong>{{ totalHours }}小时</strong>
        </div>
      </div>

      <!-- 完成情况 -->
      <div class="form-section">
        <h3>📝 完成情况</h3>
        <div class="checkbox-group">
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.listeningDone">
            <span>听力精听完成</span>
          </label>
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.readingDone">
            <span>阅读精读完成</span>
          </label>
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.speakingDone">
            <span>口语练习完成</span>
          </label>
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.vocabularyDone">
            <span>词汇学习完成</span>
          </label>
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.writingDone">
            <span>写作练习完成</span>
          </label>
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.leetcodeDone">
            <span>刷题完成</span>
          </label>
          <label class="checkbox-item">
            <input type="checkbox" v-model="form.appDevDone">
            <span>App开发完成</span>
          </label>
        </div>
      </div>

      <!-- 详细记录 -->
      <div class="form-section">
        <h3>📖 详细记录</h3>

        <div class="form-group">
          <label>今日错词（用逗号分隔）</label>
          <input type="text" v-model="form.wrongWords" placeholder="例如: housing, refundable, lease">
        </div>

        <div class="form-group">
          <label>今日语音现象</label>
          <textarea v-model="form.phonetics" rows="2"
            placeholder="例如: which is连读成whichiz, are弱读成ə"></textarea>
        </div>

        <div class="form-group">
          <label>今日收获（最重要3个东西）</label>
          <textarea v-model="form.learnings" rows="3"
            placeholder="1. xxx&#10;2. xxx&#10;3. xxx"></textarea>
        </div>

        <div class="form-group">
          <label>遇到的问题</label>
          <textarea v-model="form.problems" rows="2"
            placeholder="今天遇到什么困难？明天怎么解决？"></textarea>
        </div>

        <div class="form-group">
          <label>投入产出比（1-10分）</label>
          <div class="rating">
            <button v-for="i in 10" :key="i"
              type="button"
              @click="form.rating = i"
              :class="{ active: form.rating === i }">
              {{ i }}
            </button>
          </div>
        </div>
      </div>

      <!-- 明日计划 -->
      <div class="form-section">
        <h3>🎯 明日计划</h3>
        <div class="form-group">
          <label>计划内容</label>
          <textarea v-model="form.tomorrowPlan" rows="3"
            placeholder="听力: ___&#10;阅读: ___&#10;口语: ___"></textarea>
        </div>
      </div>

      <!-- 提交 -->
      <div class="form-actions">
        <button type="submit" class="submit-btn" :disabled="submitting">
          {{ submitting ? '保存中...' : '保存打卡' }}
        </button>
        <button type="button" @click="handleReset" class="reset-btn">
          重置
        </button>
      </div>
    </form>

    <!-- 历史记录 -->
    <div class="history-section" v-if="recentCheckIns.length > 0">
      <h3>📜 最近打卡</h3>
      <div class="history-list">
        <div class="history-item" v-for="item in recentCheckIns" :key="item.date">
          <div class="history-date">{{ formatDate(item.date) }}</div>
          <div class="history-stats">
            <span>⏱️ {{ item.studyHours }}h</span>
            <span>✅ {{ completedCount(item) }}/{{ totalTasks(item) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProgressStore } from '../stores/progress'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale/zh-CN'

const router = useRouter()
const store = useProgressStore()

const todayDate = computed(() => {
  return format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN })
})

const form = ref({
  listeningHours: 0,
  readingHours: 0,
  speakingHours: 0,
  writingHours: 0,
  listeningDone: false,
  readingDone: false,
  speakingDone: false,
  vocabularyDone: false,
  writingDone: false,
  leetcodeDone: false,
  appDevDone: false,
  wrongWords: '',
  phonetics: '',
  learnings: '',
  problems: '',
  rating: 7,
  tomorrowPlan: ''
})

const submitting = ref(false)

const totalHours = computed(() => {
  const h = (form.value.listeningHours || 0) +
    (form.value.readingHours || 0) +
    (form.value.speakingHours || 0) +
    (form.value.writingHours || 0)
  return Math.round(h * 10) / 10
})

const recentCheckIns = computed(() => {
  return store.checkIns
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
})

const formatDate = (dateStr) => {
  return format(new Date(dateStr), 'MM/dd EEE', { locale: zhCN })
}

const completedCount = (item) => {
  const tasks = ['listeningDone', 'readingDone', 'speakingDone',
    'vocabularyDone', 'writingDone', 'leetcodeDone', 'appDevDone']
  return tasks.filter(t => item[t]).length
}

const totalTasks = (item) => {
  return 7
}

const handleSubmit = () => {
  submitting.value = true

  const checkInData = {
    studyHours: totalHours.value,
    listeningHours: form.value.listeningHours,
    readingHours: form.value.readingHours,
    speakingHours: form.value.speakingHours,
    writingHours: form.value.writingHours,
    listeningDone: form.value.listeningDone,
    readingDone: form.value.readingDone,
    speakingDone: form.value.speakingDone,
    vocabularyDone: form.value.vocabularyDone,
    writingDone: form.value.writingDone,
    leetcodeDone: form.value.leetcodeDone,
    appDevDone: form.value.appDevDone,
    wrongWords: form.value.wrongWords,
    phonetics: form.value.phonetics,
    learnings: form.value.learnings,
    problems: form.value.problems,
    rating: form.value.rating,
    tomorrowPlan: form.value.tomorrowPlan,
    completed: form.value.listeningDone && form.value.readingDone && form.value.speakingDone
  }

  store.addCheckIn(checkInData)

  setTimeout(() => {
    submitting.value = false
    alert('✅ 打卡保存成功！')
    router.push('/')
  }, 500)
}

const handleReset = () => {
  if (confirm('确定要重置表单吗？')) {
    form.value = {
      listeningHours: 0,
      readingHours: 0,
      speakingHours: 0,
      writingHours: 0,
      listeningDone: false,
      readingDone: false,
      speakingDone: false,
      vocabularyDone: false,
      writingDone: false,
      leetcodeDone: false,
      appDevDone: false,
      wrongWords: '',
      phonetics: '',
      learnings: '',
      problems: '',
      rating: 7,
      tomorrowPlan: ''
    }
  }
}

onMounted(() => {
  // 如果今天已打卡，加载已有数据
  if (store.todayCheckIn) {
    const existing = store.todayCheckIn
    form.value = {
      listeningHours: existing.listeningHours || 0,
      readingHours: existing.readingHours || 0,
      speakingHours: existing.speakingHours || 0,
      writingHours: existing.writingHours || 0,
      listeningDone: existing.listeningDone || false,
      readingDone: existing.readingDone || false,
      speakingDone: existing.speakingDone || false,
      vocabularyDone: existing.vocabularyDone || false,
      writingDone: existing.writingDone || false,
      leetcodeDone: existing.leetcodeDone || false,
      appDevDone: existing.appDevDone || false,
      wrongWords: existing.wrongWords || '',
      phonetics: existing.phonetics || '',
      learnings: existing.learnings || '',
      problems: existing.problems || '',
      rating: existing.rating || 7,
      tomorrowPlan: existing.tomorrowPlan || ''
    }
  }
})
</script>

<style scoped>
.checkin {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.date {
  color: var(--text-light);
}

.checkin-form {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form-section {
  background: var(--surface);
  border-radius: 16px;
  padding: 1.5rem;
}

.form-section h3 {
  margin-bottom: 1rem;
  font-size: 1.125rem;
}

/* 时长输入 */
.time-inputs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.time-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.time-field label {
  font-size: 0.875rem;
  color: var(--text-light);
}

.time-field input {
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 1rem;
}

.time-field span {
  font-size: 0.75rem;
  color: var(--text-light);
}

.total-hours {
  text-align: center;
  padding: 1rem;
  background: var(--bg);
  border-radius: 8px;
  font-size: 1rem;
}

.total-hours strong {
  color: var(--primary);
  font-size: 1.25rem;
}

/* 复选框 */
.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: var(--bg);
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.checkbox-item:hover {
  background: var(--border);
}

.checkbox-item input[type="checkbox"] {
  width: 18px;
  height: 18px;
}

.checkbox-item span {
  font-size: 0.875rem;
}

/* 表单 */
.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.form-group input[type="text"],
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.875rem;
}

.form-group input[type="text"]:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--primary);
}

/* 评分 */
.rating {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.rating button {
  width: 36px;
  height: 36px;
  border: 1px solid var(--border);
  background: var(--bg);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.rating button:hover {
  border-color: var(--primary);
}

.rating button.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

/* 操作按钮 */
.form-actions {
  display: flex;
  gap: 1rem;
}

.submit-btn, .reset-btn {
  flex: 1;
  padding: 1rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn {
  background: var(--primary);
  color: white;
}

.submit-btn:hover:not(:disabled) {
  background: var(--primary-dark);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.reset-btn {
  background: var(--bg);
  color: var(--text-light);
}

.reset-btn:hover {
  background: var(--border);
}

/* 历史记录 */
.history-section {
  margin-top: 2rem;
}

.history-section h3 {
  margin-bottom: 1rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--surface);
  border-radius: 12px;
}

.history-date {
  font-weight: 500;
}

.history-stats {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: var(--text-light);
}

/* 响应式 */
@media (max-width: 768px) {
  .time-inputs {
    grid-template-columns: repeat(2, 1fr);
  }

  .checkbox-group {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column;
  }
}
</style>
