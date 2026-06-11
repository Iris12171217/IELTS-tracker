<template>
  <div class="plan-view">
    <!-- 顶部激励区 -->
    <div class="motivation-header">
      <div class="greeting">
        <h1>{{ greetingText }} 👋</h1>
        <p class="subtitle">{{ motivationMessage }}</p>
      </div>
      <div class="countdown-badge" :class="{ urgent: daysRemaining <= 7 }">
        {{ countdownText }}
      </div>
    </div>

    <!-- 总体进度卡片 -->
    <div class="overall-progress-card">
      <div class="card-header">
        <h2>🎯 目标进度</h2>
        <div class="streak-info" v-if="store.currentStreak > 0">
          🔥 已连续打卡 {{ store.currentStreak }} 天
        </div>
      </div>

      <div class="subjects-progress">
        <div class="subject-item" v-for="(goal, key) in store.goals" :key="key">
          <div class="subject-header">
            <span class="subject-name">{{ getSubjectLabel(key) }}</span>
            <span class="subject-score">{{ goal.current }} / {{ goal.target }}</span>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar">
              <div class="progress-fill"
                :class="getProgressClass(goal.current, goal.target)"
                :style="{ width: `${getProgressPercent(goal.current, goal.target)}%` }">
              </div>
            </div>
            <span class="progress-percent">{{ getProgressPercent(goal.current, goal.target) }}%</span>
          </div>
        </div>
      </div>

      <div class="encouragement">
        <p>💪 {{ encouragementMessage }}</p>
      </div>
    </div>

    <!-- 视图切换 -->
    <div class="view-controls">
      <button
        @click="setView('month')"
        :class="{ active: store.viewLevel === 'month' }"
        class="view-btn">
        📅 月计划
      </button>
      <button
        @click="setView('week')"
        :class="{ active: store.viewLevel === 'week' }"
        class="view-btn">
        📆 周计划
      </button>
      <button
        @click="setView('day')"
        :class="{ active: store.viewLevel === 'day' }"
        class="view-btn">
        📝 日计划
      </button>
    </div>

    <!-- 月计划视图 -->
    <div class="month-view" v-if="store.viewLevel === 'month'">
      <div class="month-card">
        <div class="month-header">
          <h3>{{ store.currentMonth?.name }}</h3>
          <p class="month-goal">🎯 本月目标：{{ store.currentMonth?.goal }}</p>
        </div>

        <div class="month-progress-section">
          <h4>📊 本月进度</h4>
          <div class="monthly-progress">
            <div class="progress-item">
              <label>月度完成度</label>
              <div class="progress-bar-large">
                <div class="progress-fill success"
                  :style="{ width: `${getMonthProgress()}%` }">
                </div>
              </div>
              <span class="progress-value">{{ getMonthProgress() }}%</span>
            </div>
          </div>
        </div>

        <div class="month-targets">
          <h4>🎯 本月目标</h4>
          <div class="targets-grid">
            <div class="target-item" v-for="(target, key) in store.currentMonth?.targets" :key="key">
              <span class="target-label">{{ getSubjectLabel(key) }}</span>
              <span class="target-range">{{ target.from }} → {{ target.to }}</span>
            </div>
          </div>
        </div>

        <div class="weeks-overview">
          <h4>📆 周安排</h4>
          <div class="weeks-list">
            <div
              class="week-summary"
              v-for="week in store.currentMonth?.weeks"
              :key="week.id"
              @click="selectWeek(week)">
              <div class="week-name">{{ week.name }}</div>
              <div class="week-focus">{{ week.focus }}</div>
              <div class="week-progress">
                <div class="mini-progress">
                  <div class="mini-fill" :style="{ width: `${getWeekProgress(week.id)}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 周计划视图 -->
    <div class="week-view" v-if="store.viewLevel === 'week'">
      <div class="week-card">
        <div class="week-header">
          <h3>{{ currentWeekInfo?.name }}</h3>
          <p class="week-focus">💡 本周重点：{{ currentWeekInfo?.focus }}</p>
        </div>

        <div class="week-progress-section">
          <h4>📊 本周进度</h4>
          <div class="week-stats">
            <div class="stat-item">
              <div class="stat-label">已完成天数</div>
              <div class="stat-value">{{ completedDays }}/7</div>
              <div class="stat-bar">
                <div class="stat-fill" :style="{ width: `${(completedDays/7)*100}%` }"></div>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-label">学习时长</div>
              <div class="stat-value">{{ weekHours }}h</div>
              <div class="stat-bar">
                <div class="stat-fill" :style="{ width: `${Math.min((weekHours/20)*100, 100)}%` }"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="days-grid">
          <div
            class="day-card"
            v-for="day in weekDays"
            :key="day.date"
            :class="{ today: day.isToday, completed: day.completed }"
            @click="selectDate(day.date)">
            <div class="day-header">
              <span class="day-name">{{ day.name }}</span>
              <span class="day-date">{{ day.shortDate }}</span>
            </div>
            <div class="day-tasks">
              <div class="task-count">{{ day.tasks?.length || 0 }} 个任务</div>
              <div class="day-progress-mini" v-if="day.tasks && day.tasks.length > 0">
                <div class="mini-bar">
                  <div class="mini-fill" :style="{ width: `${getDayProgress(day.date)}%` }"></div>
                </div>
              </div>
              <div class="day-status" v-if="day.completed">✅</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 日计划视图 -->
    <div class="day-view" v-if="store.viewLevel === 'day'">
      <div class="day-card-large">
        <div class="day-header-large">
          <div class="day-info">
            <h3>{{ formatDateLong(selectedDate) }}</h3>
            <p class="day-status" :class="{ done: todayCompleted }">
              {{ todayCompleted ? '✅ 今日已完成' : '⏳ 今日进行中' }}
            </p>
          </div>
          <div class="day-progress-circle" v-if="todayTasksList.length > 0">
            <div class="circle-progress">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" stroke-width="8"/>
                <circle
                  cx="50" cy="50" r="45" fill="none"
                  :stroke="todayCompleted ? '#10b981' : '#4f46e5'"
                  stroke-width="8"
                  stroke-linecap="round"
                  :stroke-dasharray="`${getTodayTaskProgress() * 2.83} 283`"
                  transform="rotate(-90 50 50)"/>
              </svg>
              <span class="circle-text">{{ getTodayTaskProgress() }}%</span>
            </div>
          </div>
        </div>

        <div class="tasks-section">
          <h4>📝 今日任务</h4>
          <div class="tasks-list" v-if="todayTasksList.length > 0">
            <label
              class="task-item"
              v-for="(task, index) in todayTasksList"
              :key="index">
              <input
                type="checkbox"
                :checked="isTaskCompleted(task)"
                @change="toggleTask(task)">
              <div class="task-content">
                <span :class="{ completed: isTaskCompleted(task) }">{{ task }}</span>
                <span class="task-check" v-if="isTaskCompleted(task)">✓</span>
              </div>
            </label>
          </div>
          <div class="empty-tasks" v-else>
            <p>🎉 今天暂无计划任务</p>
            <router-link to="/checkin" class="add-task-link">去打卡记录学习</router-link>
          </div>

          <div class="tasks-encouragement" v-if="todayTasksList.length > 0 && !todayCompleted">
            <p>💪 {{ getTaskEncouragement() }}</p>
          </div>
        </div>

        <div class="today-checkin" v-if="store.todayCheckIn">
          <h4>📊 今日学习记录</h4>
          <div class="checkin-stats">
            <div class="stat-row">
              <span>总时长</span>
              <strong>{{ store.todayCheckIn.studyHours }}h</strong>
            </div>
            <div class="stat-row">
              <span>听力</span>
              <span>{{ store.todayCheckIn.listeningHours }}h</span>
            </div>
            <div class="stat-row">
              <span>阅读</span>
              <span>{{ store.todayCheckIn.readingHours }}h</span>
            </div>
            <div class="stat-row">
              <span>口语</span>
              <span>{{ store.todayCheckIn.speakingHours }}h</span>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <router-link to="/checkin" class="action-btn primary">
            ✅ 打卡记录
          </router-link>
          <router-link to="/tools" class="action-btn secondary">
            🛠️ 学习工具
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useProgressStore } from '../stores/progress'
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isToday, differenceInDays } from 'date-fns'
import { zhCN } from 'date-fns/locale/zh-CN'

const store = useProgressStore()

const selectedDate = ref(new Date().toISOString().split('T')[0])

// 问候语和激励信息
const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const motivationMessage = computed(() => {
  const days = store.daysRemaining
  if (days <= 0) return '考试日到了，祝你取得好成绩！🎉'
  if (days <= 7) return '最后冲刺！坚持就是胜利！💪'
  if (days <= 30) return '备考进入关键期，继续加油！🔥'
  if (store.currentStreak >= 7) return `连续打卡${store.currentStreak}天，你真棒！🌟`
  if (store.currentStreak >= 3) return `连续打卡${store.currentStreak}天，保持这个势头！💪`
  return '每一步努力都让你离目标更近！🎯'
})

const encouragementMessage = computed(() => {
  const totalProgress = getAverageProgress()
  if (totalProgress >= 80) return '太棒了！你的努力正在开花结果！🌟'
  if (totalProgress >= 50) return '你已经完成了一半！继续坚持！💪'
  if (totalProgress >= 30) return '进步看得见，每一天都很重要！📈'
  return '千里之行始于足下，加油！🚀'
})

const countdownText = computed(() => store.countdownText)

const todayCompleted = computed(() => {
  return store.todayCheckIn?.completed || false
})

const currentWeekInfo = computed(() => {
  return store.currentMonth?.weeks[0]
})

const weekDays = computed(() => {
  const start = startOfWeek(new Date(selectedDate.value), { weekStartsOn: 1 })
  const end = endOfWeek(new Date(selectedDate.value), { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start, end })

  return days.map(day => {
    const dateStr = day.toISOString().split('T')[0]
    const checkIn = store.checkIns.find(c => c.date === dateStr)

    let tasks = []
    for (const month of store.plan.months) {
      for (const week of month.weeks) {
        const taskData = week.dailyTasks.find(t => t.date === dateStr)
        if (taskData) tasks = taskData.tasks
      }
    }

    return {
      date: dateStr,
      name: format(day, 'EEE', { locale: zhCN }).replace('周', ''),
      shortDate: format(day, 'MM/dd'),
      isToday: isToday(day),
      completed: checkIn?.completed || false,
      tasks: tasks
    }
  })
})

const completedDays = computed(() => {
  return weekDays.value.filter(d => d.completed).length
})

const weekHours = computed(() => {
  return weekDays.value.reduce((sum, day) => {
    const checkIn = store.checkIns.find(c => c.date === day.date)
    return sum + (checkIn?.studyHours || 0)
  }, 0).toFixed(1)
})

const todayTasksList = computed(() => {
  return store.todayTasks?.tasks || []
})

// 工具函数
const getSubjectLabel = (key) => {
  const labels = {
    listening: '听力',
    reading: '阅读',
    speaking: '口语',
    writing: '写作'
  }
  return labels[key] || key
}

const getProgressPercent = (current, target) => {
  return Math.min(Math.round((current / target) * 100), 100)
}

const getProgressClass = (current, target) => {
  const percent = getProgressPercent(current, target)
  if (percent >= 100) return 'success'
  if (percent >= 70) return 'warning'
  return 'primary'
}

const getAverageProgress = () => {
  const goals = store.goals
  let total = 0
  let count = 0
  for (const key in goals) {
    total += getProgressPercent(goals[key].current, goals[key].target)
    count++
  }
  return count > 0 ? total / count : 0
}

const getMonthProgress = () => {
  // 简化计算，基于打卡天数
  const now = new Date()
  const monthStart = new Date(store.currentMonth?.startDate || now)
  const monthEnd = new Date(store.currentMonth?.endDate || now)
  const totalDays = Math.max(1, differenceInDays(monthEnd, monthStart) + 1)
  const passedDays = Math.max(0, differenceInDays(now, monthStart) + 1)
  return Math.round((passedDays / totalDays) * 100)
}

const getWeekProgress = (weekId) => {
  // 简化计算
  return 50 // 可以根据实际数据计算
}

const getDayProgress = (dateStr) => {
  const checkIn = store.checkIns.find(c => c.date === dateStr)
  if (checkIn?.completed) return 100
  if (checkIn?.studyHours > 0) return 50
  return 0
}

const getTodayTaskProgress = () => {
  if (todayTasksList.value.length === 0) return 100
  const completed = todayTasksList.value.filter(t => isTaskCompleted(t)).length
  return Math.round((completed / todayTasksList.value.length) * 100)
}

const getTaskEncouragement = () => {
  const remaining = todayTasksList.value.filter(t => !isTaskCompleted(t)).length
  if (remaining === 1) return '最后一个任务了，加油！💪'
  if (remaining <= 3) return `还有${remaining}个任务，快完成了！🔥`
  return '今日任务已完成一部分，继续加油！📚'
}

const isTaskCompleted = (task) => {
  return store.todayCheckIn?.completedTasks?.includes(task) || false
}

const toggleTask = (task) => {
  // 可以在这里实现任务完成逻辑
}

const formatDateLong = (dateStr) => {
  return format(new Date(dateStr), 'yyyy年MM月dd日 EEEE', { locale: zhCN })
}

const setView = (level) => {
  store.setViewLevel(level)
}

const selectWeek = (week) => {
  store.setViewLevel('week')
}

const selectDate = (date) => {
  selectedDate.value = date
  store.setSelectedDate(date)
  store.setViewLevel('day')
}
</script>

<style scoped>
.plan-view {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* 激励头部 */
.motivation-header {
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  padding: 2rem;
  border-radius: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.greeting h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.subtitle {
  opacity: 0.9;
  font-size: 1.125rem;
}

.countdown-badge {
  padding: 0.75rem 1.5rem;
  background: rgba(255,255,255,0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  font-size: 1.125rem;
  font-weight: 600;
}

.countdown-badge.urgent {
  background: rgba(239, 68, 68, 0.8);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

/* 总体进度卡片 */
.overall-progress-card {
  background: var(--surface);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.card-header h2 {
  font-size: 1.5rem;
  margin: 0;
}

.streak-info {
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  color: white;
  border-radius: 20px;
  font-weight: 600;
}

.subjects-progress {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.subject-item {
  padding: 1rem;
  background: var(--bg);
  border-radius: 12px;
}

.subject-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.subject-name {
  font-weight: 600;
  font-size: 1rem;
}

.subject-score {
  font-weight: 700;
  color: var(--primary);
}

.progress-bar-container {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.progress-bar {
  flex: 1;
  height: 12px;
  background: var(--border);
  border-radius: 6px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 6px;
  transition: width 0.5s ease;
}

.progress-fill.primary {
  background: linear-gradient(90deg, var(--primary), var(--primary-dark));
}

.progress-fill.success {
  background: linear-gradient(90deg, #10b981, #059669);
}

.progress-fill.warning {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.progress-percent {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--primary);
  min-width: 40px;
  text-align: right;
}

.encouragement {
  margin-top: 1.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  border-radius: 12px;
  text-align: center;
}

.encouragement p {
  margin: 0;
  font-weight: 500;
  color: #92400e;
}

/* 视图切换 */
.view-controls {
  display: flex;
  gap: 0.5rem;
}

.view-btn {
  flex: 1;
  padding: 0.875rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.view-btn:hover {
  background: var(--bg);
}

.view-btn.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

/* 卡片通用样式 */
.month-card,
.week-card,
.day-card-large {
  background: var(--surface);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.month-header,
.week-header,
.day-header-large {
  margin-bottom: 1.5rem;
}

.month-header h3,
.week-header h3,
.day-header-large h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.month-goal,
.week-focus {
  color: var(--primary);
  font-weight: 500;
}

/* 月进度 */
.month-progress-section,
.week-progress-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: var(--bg);
  border-radius: 16px;
}

.month-progress-section h4,
.week-progress-section h4 {
  margin-bottom: 1rem;
}

.monthly-progress {
  margin-bottom: 1rem;
}

.progress-item {
  margin-bottom: 1rem;
}

.progress-item label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.progress-bar-large {
  height: 16px;
  background: var(--border);
  border-radius: 8px;
  overflow: hidden;
}

.progress-item .progress-value {
  float: right;
  font-weight: 700;
  color: var(--primary);
}

/* 周统计 */
.week-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--text-light);
  margin-bottom: 0.5rem;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary);
}

.stat-bar {
  width: 100%;
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.stat-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* 月目标 */
.month-targets {
  margin-bottom: 2rem;
}

.month-targets h4 {
  margin-bottom: 1rem;
}

.targets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.target-item {
  padding: 1rem;
  background: var(--bg);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.target-label {
  font-size: 0.875rem;
  color: var(--text-light);
}

.target-range {
  font-weight: 600;
  color: var(--primary);
}

/* 周列表 */
.weeks-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.week-summary {
  padding: 1.25rem;
  background: var(--bg);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.week-summary:hover {
  background: var(--border);
  transform: translateY(-2px);
}

.week-name {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.week-focus {
  font-size: 0.875rem;
  color: var(--text-light);
  margin-bottom: 0.75rem;
}

.week-progress {
  margin-top: 0.5rem;
}

.mini-progress {
  width: 100%;
  height: 6px;
  background: var(--border);
  border-radius: 3px;
  overflow: hidden;
}

.mini-bar {
  width: 100%;
  height: 100%;
}

.mini-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 3px;
  transition: width 0.3s ease;
}

/* 日卡片网格 */
.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.75rem;
}

.day-card {
  background: var(--bg);
  border-radius: 12px;
  padding: 1rem 0.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.day-card:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
}

.day-card.today {
  background: var(--primary);
  color: white;
}

.day-card.today .day-date,
.day-card.today .task-count {
  color: rgba(255,255,255,0.8);
}

.day-card.completed {
  opacity: 0.7;
}

.day-header {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.day-name {
  font-weight: 600;
}

.day-date {
  font-size: 0.75rem;
  color: var(--text-light);
}

.day-tasks {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.task-count {
  font-size: 0.75rem;
  color: var(--text-light);
}

.day-progress-mini {
  margin-top: 0.25rem;
}

.day-status {
  font-size: 1rem;
  margin-top: 0.25rem;
}

/* 日视图详情 */
.day-header-large {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.day-info {
  flex: 1;
}

.day-status {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  border-radius: 20px;
  background: var(--warning);
  color: white;
  font-weight: 500;
}

.day-status.done {
  background: var(--success);
}

.day-progress-circle {
  flex-shrink: 0;
}

.circle-progress {
  width: 100px;
  height: 100px;
  position: relative;
}

.circle-progress svg {
  width: 100%;
  height: 100%;
}

.circle-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
}

/* 任务列表 */
.tasks-section {
  margin-bottom: 2rem;
}

.tasks-section h4 {
  margin-bottom: 1rem;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.task-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--bg);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.task-item:hover {
  background: var(--border);
}

.task-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.task-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
}

.task-content span.completed {
  text-decoration: line-through;
  color: var(--text-light);
}

.task-check {
  color: var(--success);
  font-weight: 700;
}

.empty-tasks {
  text-align: center;
  padding: 3rem 2rem;
  color: var(--text-light);
}

.add-task-link {
  display: inline-block;
  margin-top: 1rem;
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
}

.tasks-encouragement {
  margin-top: 1rem;
  padding: 1rem;
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  border-radius: 12px;
  text-align: center;
}

.tasks-encouragement p {
  margin: 0;
  color: #1e40af;
  font-weight: 500;
}

/* 今日学习记录 */
.today-checkin {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: var(--bg);
  border-radius: 16px;
}

.today-checkin h4 {
  margin-bottom: 1rem;
}

.checkin-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: var(--surface);
  border-radius: 8px;
}

.stat-row strong {
  color: var(--primary);
}

/* 快捷操作 */
.quick-actions {
  display: flex;
  gap: 1rem;
}

.action-btn {
  flex: 1;
  padding: 1rem;
  border-radius: 12px;
  text-align: center;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
}

.action-btn.primary {
  background: var(--primary);
  color: white;
}

.action-btn.primary:hover {
  background: var(--primary-dark);
}

.action-btn.secondary {
  background: var(--bg);
  color: var(--text);
}

.action-btn.secondary:hover {
  background: var(--border);
}

/* 响应式 */
@media (max-width: 768px) {
  .motivation-header {
    padding: 1.5rem;
  }

  .greeting h1 {
    font-size: 1.5rem;
  }

  .subject-header {
    flex-direction: column;
    gap: 0.25rem;
  }

  .days-grid {
    grid-template-columns: repeat(4, 1fr);
  }

  .week-stats {
    grid-template-columns: 1fr;
  }

  .day-header-large {
    flex-direction: column;
    gap: 1rem;
  }

  .day-progress-circle {
    width: 80px;
    height: 80px;
  }

  .circle-text {
    font-size: 1rem;
  }

  .quick-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .days-grid {
    grid-template-columns: 1fr;
  }

  .view-controls {
    flex-direction: column;
  }

  .targets-grid {
    grid-template-columns: 1fr;
  }
}
</style>
