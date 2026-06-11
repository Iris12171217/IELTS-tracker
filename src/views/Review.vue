<template>
  <div class="review">
    <div class="page-header">
      <h1>📝 周复盘</h1>
      <p class="subtitle">每周日晚上进行复盘</p>
    </div>

    <form @submit.prevent="handleSubmit" class="review-form">
      <!-- 本周数据 -->
      <div class="form-section">
        <h3>📊 本周数据</h3>
        <div class="week-stats">
          <div class="stat-row">
            <label>雅思学习时长</label>
            <div class="input-group">
              <input type="number" v-model.number="form.studyHours" min="0" step="0.5">
              <span>小时</span>
            </div>
          </div>
          <div class="stat-row">
            <label>精听完成</label>
            <div class="input-group">
              <input type="number" v-model.number="form.listeningCount" min="0">
              <span>篇</span>
            </div>
          </div>
          <div class="stat-row">
            <label>阅读完成</label>
            <div class="input-group">
              <input type="number" v-model.number="form.readingCount" min="0">
              <span>篇</span>
            </div>
          </div>
          <div class="stat-row">
            <label>口语练习</label>
            <div class="input-group">
              <input type="number" v-model.number="form.speakingCount" min="0">
              <span>次</span>
            </div>
          </div>
          <div class="stat-row">
            <label>写作完成</label>
            <div class="input-group">
              <input type="number" v-model.number="form.writingCount" min="0">
              <span>篇</span>
            </div>
          </div>
                  </div>
      </div>

      <!-- 本周亮点 -->
      <div class="form-section">
        <h3>✅ 本周亮点</h3>
        <div class="form-group">
          <textarea v-model="form.highlights" rows="4"
            placeholder="本周做得好的3件事..."></textarea>
        </div>
      </div>

      <!-- 本周问题 -->
      <div class="form-section">
        <h3>❌ 本周问题</h3>
        <div class="form-group">
          <textarea v-model="form.problems" rows="4"
            placeholder="本周需要改进的地方..."></textarea>
        </div>
      </div>

      <!-- 下周调整 -->
      <div class="form-section">
        <h3>🔧 下周调整</h3>
        <div class="form-group">
          <textarea v-model="form.adjustments" rows="4"
            placeholder="下周计划的调整..."></textarea>
        </div>
      </div>

      <!-- 月度进度 -->
      <div class="form-section">
        <h3>📈 月度进度检查</h3>
        <div class="month-check">
          <div class="check-item" v-for="(goal, key) in store.goals" :key="key">
            <label>{{ goalLabels[key] }}</label>
            <div class="progress-inputs">
              <input type="number" v-model.number="form.currentGoals[key].current"
                :placeholder="goal.current.toString()" step="0.1">
              <span>/ {{ goal.target }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 提交 -->
      <div class="form-actions">
        <button type="submit" class="submit-btn">
          保存周复盘
        </button>
      </div>
    </form>

    <!-- 历史复盘 -->
    <div class="history-section" v-if="store.weeklyReviews.length > 0">
      <h3>📜 历史复盘</h3>
      <div class="history-list">
        <div class="history-item" v-for="review in sortedReviews" :key="review.weekNumber">
          <div class="history-header">
            <span class="week-label">第 {{ review.weekNumber }} 周</span>
            <span class="week-date">{{ formatReviewDate(review.createdAt) }}</span>
          </div>
          <div class="history-content">
            <div class="history-section">
              <strong>✅ 亮点:</strong>
              <p>{{ review.highlights }}</p>
            </div>
            <div class="history-section">
              <strong>📈 学习:</strong>
              <p>{{ review.studyHours }}h | 精听{{ review.listeningCount }}篇 | 阅读{{ review.readingCount }}篇</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useProgressStore } from '../stores/progress'
import { format } from 'date-fns'

const store = useProgressStore()

const form = ref({
  studyHours: 0,
  listeningCount: 0,
  readingCount: 0,
  speakingCount: 0,
  writingCount: 0,
  highlights: '',
  problems: '',
  adjustments: '',
  currentGoals: {
    listening: { current: store.goals.listening.current },
    reading: { current: store.goals.reading.current },
    speaking: { current: store.goals.speaking.current },
    writing: { current: store.goals.writing.current }
  }
})

const goalLabels = {
  listening: '听力',
  reading: '阅读',
  speaking: '口语',
  writing: '写作'
}

const sortedReviews = computed(() => {
  return [...store.weeklyReviews].sort((a, b) => b.weekNumber - a.weekNumber)
})

const formatReviewDate = (dateStr) => {
  if (!dateStr) return ''
  return format(new Date(dateStr), 'MM/dd')
}

const handleSubmit = () => {
  const reviewData = {
    studyHours: form.value.studyHours,
    listeningCount: form.value.listeningCount,
    readingCount: form.value.readingCount,
    speakingCount: form.value.speakingCount,
    writingCount: form.value.writingCount,
    highlights: form.value.highlights,
    problems: form.value.problems,
    adjustments: form.value.adjustments
  }

  store.addWeeklyReview(reviewData)

  // 更新目标
  Object.keys(form.value.currentGoals).forEach(key => {
    const newValue = form.value.currentGoals[key].current
    if (newValue !== undefined && newValue !== null) {
      store.updateGoal(key, 'current', newValue)
    }
  })

  alert('✅ 周复盘保存成功！')
  form.value = {
    studyHours: 0,
    listeningCount: 0,
    readingCount: 0,
    speakingCount: 0,
    writingCount: 0,
    highlights: '',
    problems: '',
    adjustments: '',
    currentGoals: {
      listening: { current: store.goals.listening.current },
      reading: { current: store.goals.reading.current },
      speaking: { current: store.goals.speaking.current },
      writing: { current: store.goals.writing.current }
    }
  }
}
</script>

<style scoped>
.review {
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

.subtitle {
  color: var(--text-light);
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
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

/* 统计行 */
.week-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: var(--bg);
  border-radius: 8px;
}

.stat-row label {
  font-size: 0.875rem;
  font-weight: 500;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.input-group input {
  width: 60px;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  text-align: center;
}

.input-group span {
  font-size: 0.75rem;
  color: var(--text-light);
}

.form-group {
  margin: 0;
}

.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.875rem;
  resize: vertical;
}

/* 月度检查 */
.month-check {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.check-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: var(--bg);
  border-radius: 8px;
}

.check-item label {
  font-weight: 500;
}

.progress-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.progress-inputs input {
  width: 70px;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  text-align: center;
}

.progress-inputs span {
  font-size: 0.875rem;
  color: var(--text-light);
}

/* 操作 */
.form-actions {
  display: flex;
  justify-content: center;
}

.submit-btn {
  padding: 1rem 3rem;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.submit-btn:hover {
  background: var(--primary-dark);
}

/* 历史 */
.history-section h3 {
  margin-bottom: 1rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.history-item {
  background: var(--surface);
  border-radius: 12px;
  padding: 1.5rem;
}

.history-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.week-label {
  font-weight: 600;
}

.week-date {
  color: var(--text-light);
  font-size: 0.875rem;
}

.history-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.history-section strong {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
}

.history-section p {
  color: var(--text-light);
  font-size: 0.875rem;
  white-space: pre-wrap;
}

/* 响应式 */
@media (max-width: 768px) {
  .week-stats {
    grid-template-columns: 1fr;
  }

  .check-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
