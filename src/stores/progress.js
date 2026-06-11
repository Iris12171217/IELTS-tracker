import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { differenceInDays, format } from 'date-fns'
import { zhCN } from 'date-fns/locale/zh-CN'

// 雅思备考计划数据
const PLAN_DATA = {
  name: '雅思备考计划',
  startDate: '2024-06-12',
  endDate: '2024-08-31',
  description: '从雅思基础提升到目标分数',
  months: [
    {
      id: 'month-1',
      name: '第一个月（6月）',
      goal: '夯实基础期',
      startDate: '2024-06-12',
      endDate: '2024-06-30',
      targets: {
        listening: { from: 3.0, to: 5.0 },
        reading: { from: 4.0, to: 5.5 },
        speaking: { from: 4.5, to: 5.5 },
        writing: { from: 5.0, to: 5.5 }
      },
      weeks: [
        {
          id: 'w1-1',
          name: '第一周（6/12-6/16）',
          focus: '适应期 - 建立学习习惯',
          dailyTasks: [
            { date: '2024-06-12', tasks: ['场景词汇听写', '精听1篇', '阅读精读1篇', '口语Part1:工作学习'] },
            { date: '2024-06-13', tasks: ['场景词汇听写', '精听1篇', '阅读精读1篇', '口语Part1:家乡'] },
            { date: '2024-06-14', tasks: ['场景词汇听写', '精听1篇', '阅读精读1篇', '口语跟读'] },
            { date: '2024-06-15', tasks: ['场景词汇听写', '精听1篇', '阅读精读1篇', '口语跟读'] },
            { date: '2024-06-16', tasks: ['场景词汇听写', '精听1篇', '阅读精读1篇', '周复盘'] },
            { date: '2024-06-17', tasks: ['休息日', '整理错词'] },
            { date: '2024-06-18', tasks: ['场景词汇听写', '精听1篇', '阅读精读1篇', '口语跟读'] }
          ]
        },
        { id: 'w1-2', name: '第二周', focus: '基础期 - 精听训练', dailyTasks: [] },
        { id: 'w1-3', name: '第三周', focus: '基础期 - 阅读技巧', dailyTasks: [] },
        { id: 'w1-4', name: '第四周', focus: '月度模考', dailyTasks: [] }
      ]
    },
    {
      id: 'month-2',
      name: '第二个月（7月）',
      goal: '强化提升期',
      startDate: '2024-07-01',
      endDate: '2024-07-31',
      targets: {
        listening: { from: 5.0, to: 6.0 },
        reading: { from: 5.5, to: 6.0 },
        speaking: { from: 5.5, to: 6.0 },
        writing: { from: 5.5, to: 6.0 }
      },
      weeks: [
        { id: 'w2-1', name: '第一周', focus: 'Section 2-3精听', dailyTasks: [] },
        { id: 'w2-2', name: '第二周', focus: '阅读限时训练', dailyTasks: [] },
        { id: 'w2-3', name: '第三周', focus: '口语Part 2素材', dailyTasks: [] },
        { id: 'w2-4', name: '第四周', focus: '模考强化', dailyTasks: [] }
      ]
    },
    {
      id: 'month-3',
      name: '第三个月（8月）',
      goal: '冲刺期',
      startDate: '2024-08-01',
      endDate: '2024-08-31',
      targets: {
        listening: { from: 6.0, to: 6.5 },
        reading: { from: 6.0, to: 6.5 },
        speaking: { from: 6.0, to: 6.0 },
        writing: { from: 6.0, to: 6.0 }
      },
      weeks: [
        { id: 'w3-1', name: '第一周', focus: '模考冲刺', dailyTasks: [] },
        { id: 'w3-2', name: '第二周', focus: '考前准备', dailyTasks: [] },
        { id: 'w3-3', name: '第三周', focus: '保持状态', dailyTasks: [] },
        { id: 'w3-4', name: '第四周', focus: '考试日', dailyTasks: [] }
      ]
    }
  ]
}

export const useProgressStore = defineStore('progress', () => {
  // 状态
  const checkIns = ref([])
  const weeklyReviews = ref([])
  const plan = ref(PLAN_DATA)
  const viewLevel = ref('day')
  const selectedDate = ref(new Date().toISOString().split('T')[0])
  const goals = ref({
    listening: { current: 3.0, target: 6.5 },
    reading: { current: 4.0, target: 6.5 },
    speaking: { current: 4.5, target: 6.0 },
    writing: { current: 5.0, target: 6.0 }
  })
  const settings = ref({
    reminderTime: '21:00',
    reminderEnabled: true,
    notificationsEnabled: false,
    examDate: '2024-08-31'
  })

  // 语料库
  const speakingMaterials = ref([])
  const writingMaterials = ref([])

  // 从localStorage加载
  const loadFromStorage = () => {
    const saved = localStorage.getItem('ielts-tracker')
    if (saved) {
      const data = JSON.parse(saved)
      checkIns.value = data.checkIns || []
      weeklyReviews.value = data.weeklyReviews || []
      plan.value = data.plan || PLAN_DATA
      goals.value = data.goals || goals.value
      settings.value = { ...settings.value, ...data.settings }
      speakingMaterials.value = data.speakingMaterials || []
      writingMaterials.value = data.writingMaterials || []
    }
  }

  // 保存到localStorage
  const saveToStorage = () => {
    localStorage.setItem('ielts-tracker', JSON.stringify({
      checkIns: checkIns.value,
      weeklyReviews: weeklyReviews.value,
      plan: plan.value,
      goals: goals.value,
      settings: settings.value,
      speakingMaterials: speakingMaterials.value,
      writingMaterials: writingMaterials.value
    }))
  }

  // 计算属性
  const todayCheckIn = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return checkIns.value.find(c => c.date === today)
  })

  const currentStreak = computed(() => {
    let streak = 0
    const today = new Date()

    for (let i = 0; i < 365; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]

      const found = checkIns.value.find(c => c.date === dateStr)
      if (found && found.completed) {
        streak++
      } else if (i > 0) {
        break
      }
    }

    return streak
  })

  const totalStudyHours = computed(() => {
    return checkIns.value.reduce((sum, c) => sum + (c.studyHours || 0), 0)
  })

  // 倒数日
  const daysRemaining = computed(() => {
    if (!settings.value.examDate) return 0
    const examDate = new Date(settings.value.examDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    examDate.setHours(0, 0, 0, 0)
    return Math.max(0, differenceInDays(examDate, today))
  })

  const countdownText = computed(() => {
    const days = daysRemaining.value
    if (days <= 0) return '🎯 考试日'
    if (days === 1) return '📅 明天考试'
    if (days < 7) return `📅 还剩${days}天`
    return `📅 D-${days}`
  })

  // 当前视图数据
  const currentMonth = computed(() => {
    const date = new Date(selectedDate.value)
    return plan.value.months.find(m => {
      const start = new Date(m.startDate)
      const end = new Date(m.endDate)
      return date >= start && date <= end
    }) || plan.value.months[0]
  })

  const currentWeek = computed(() => {
    return currentMonth.value?.weeks.find(w => {
      return true
    })
  })

  const todayTasks = computed(() => {
    const today = selectedDate.value
    for (const month of plan.value.months) {
      for (const week of month.weeks) {
        const task = week.dailyTasks.find(t => t.date === today)
        if (task) return task
      }
    }
    return { date: today, tasks: [], completed: [] }
  })

  // 方法
  const addCheckIn = (checkIn) => {
    const today = new Date().toISOString().split('T')[0]
    const existing = checkIns.value.findIndex(c => c.date === today)

    if (existing >= 0) {
      checkIns.value[existing] = { ...checkIn, date: today, updatedAt: new Date().toISOString() }
    } else {
      checkIns.value.push({ ...checkIn, date: today, createdAt: new Date().toISOString() })
    }

    saveToStorage()
  }

  const addWeeklyReview = (review) => {
    const weekNumber = getWeekNumber(new Date())
    const existing = weeklyReviews.value.findIndex(r => r.weekNumber === weekNumber)

    if (existing >= 0) {
      weeklyReviews.value[existing] = { ...review, weekNumber, updatedAt: new Date().toISOString() }
    } else {
      weeklyReviews.value.push({ ...review, weekNumber, createdAt: new Date().toISOString() })
    }

    saveToStorage()
  }

  const updateGoal = (category, field, value) => {
    goals.value[category][field] = value
    saveToStorage()
  }

  const updateSettings = (newSettings) => {
    settings.value = { ...settings.value, ...newSettings }
    saveToStorage()
  }

  const setViewLevel = (level) => {
    viewLevel.value = level
  }

  const setSelectedDate = (date) => {
    selectedDate.value = date
  }

  // 语料库方法
  const addSpeakingMaterial = (material) => {
    speakingMaterials.value.push({
      id: Date.now().toString(),
      ...material,
      createdAt: new Date().toISOString()
    })
    saveToStorage()
  }

  const deleteSpeakingMaterial = (id) => {
    speakingMaterials.value = speakingMaterials.value.filter(m => m.id !== id)
    saveToStorage()
  }

  const addWritingMaterial = (material) => {
    writingMaterials.value.push({
      id: Date.now().toString(),
      ...material,
      createdAt: new Date().toISOString()
    })
    saveToStorage()
  }

  const deleteWritingMaterial = (id) => {
    writingMaterials.value = writingMaterials.value.filter(m => m.id !== id)
    saveToStorage()
  }

  // 辅助函数
  const getWeekNumber = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  }

  // 请求通知权限
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      settings.value.notificationsEnabled = permission === 'granted'
      saveToStorage()
      return permission === 'granted'
    }
    return false
  }

  const sendNotification = (title, body) => {
    if (settings.value.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.svg',
        badge: '/favicon.svg'
      })
    }
  }

  // 初始化
  loadFromStorage()

  return {
    // 状态
    checkIns,
    weeklyReviews,
    plan,
    viewLevel,
    selectedDate,
    goals,
    settings,
    speakingMaterials,
    writingMaterials,

    // 计算属性
    todayCheckIn,
    currentStreak,
    totalStudyHours,
    daysRemaining,
    countdownText,
    currentMonth,
    currentWeek,
    todayTasks,

    // 方法
    addCheckIn,
    addWeeklyReview,
    updateGoal,
    updateSettings,
    setViewLevel,
    setSelectedDate,
    addSpeakingMaterial,
    deleteSpeakingMaterial,
    addWritingMaterial,
    deleteWritingMaterial,
    requestNotificationPermission,
    sendNotification,
    saveToStorage
  }
})
