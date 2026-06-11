<template>
  <div class="tools">
    <div class="page-header">
      <h1>🛠️ 学习工具</h1>
    </div>

    <!-- 语料库标签 -->
    <div class="tabs">
      <button
        @click="activeTab = 'speaking'"
        :class="{ active: activeTab === 'speaking' }">
        🗣️ 口语语料库
      </button>
      <button
        @click="activeTab = 'writing'"
        :class="{ active: activeTab === 'writing' }">
        ✍️ 写作语料库
      </button>
      <button
        @click="activeTab = 'vocabulary'"
        :class="{ active: activeTab === 'vocabulary' }">
        📖 错词本
      </button>
      <button
        @click="activeTab = 'exam'"
        :class="{ active: activeTab === 'exam' }">
        📊 模考记录
      </button>
    </div>

    <!-- 口语语料库 -->
    <div class="tab-content" v-if="activeTab === 'speaking'">
      <div class="materials-header">
        <h2>口语语料库</h2>
        <button @click="showSpeakingForm = true" class="add-btn">+ 添加语料</button>
      </div>

      <div class="materials-list" v-if="store.speakingMaterials.length > 0">
        <div class="material-card" v-for="material in store.speakingMaterials" :key="material.id">
          <div class="material-header">
            <span class="material-type">{{ material.type }}</span>
            <button @click="deleteSpeakingMaterial(material.id)" class="delete-btn">删除</button>
          </div>
          <h3>{{ material.title }}</h3>
          <p class="material-content">{{ material.content }}</p>
          <div class="material-tags" v-if="material.tags">
            <span class="tag" v-for="tag in material.tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </div>

      <div class="empty-state" v-else>
        <p>还没有添加口语语料</p>
        <p class="hint">添加Part 1/2/3的高分表达、万能素材等</p>
      </div>

      <!-- 添加口语语料表单 -->
      <div class="modal-overlay" v-if="showSpeakingForm" @click="showSpeakingForm = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>添加口语语料</h3>
            <button @click="showSpeakingForm = false" class="close-btn">×</button>
          </div>
          <form @submit.prevent="addSpeakingMaterial" class="material-form">
            <div class="form-group">
              <label>类型</label>
              <select v-model="newSpeaking.type" required>
                <option value="Part1">Part 1 - 基础问答</option>
                <option value="Part2">Part 2 - 个人陈述</option>
                <option value="Part3">Part 3 - 深入讨论</option>
                <option value="万能素材">万能素材</option>
                <option value="连接词">连接词/句型</option>
              </select>
            </div>
            <div class="form-group">
              <label>标题</label>
              <input type="text" v-model="newSpeaking.title" required
                placeholder="例如：描述一个你崇拜的人">
            </div>
            <div class="form-group">
              <label>内容</label>
              <textarea v-model="newSpeaking.content" rows="6" required
                placeholder="输入完整的语料内容..."></textarea>
            </div>
            <div class="form-group">
              <label>标签（用逗号分隔）</label>
              <input type="text" v-model="newSpeaking.tags"
                placeholder="例如：人物类,STAR结构,高分表达">
            </div>
            <button type="submit" class="submit-btn">保存</button>
          </form>
        </div>
      </div>
    </div>

    <!-- 写作语料库 -->
    <div class="tab-content" v-if="activeTab === 'writing'">
      <div class="materials-header">
        <h2>写作语料库</h2>
        <button @click="showWritingForm = true" class="add-btn">+ 添加语料</button>
      </div>

      <div class="materials-list" v-if="store.writingMaterials.length > 0">
        <div class="material-card" v-for="material in store.writingMaterials" :key="material.id">
          <div class="material-header">
            <span class="material-type">{{ material.type }}</span>
            <button @click="deleteWritingMaterial(material.id)" class="delete-btn">删除</button>
          </div>
          <h3>{{ material.title }}</h3>
          <p class="material-content">{{ material.content }}</p>
          <div class="material-tags" v-if="material.tags">
            <span class="tag" v-for="tag in material.tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </div>

      <div class="empty-state" v-else>
        <p>还没有添加写作语料</p>
        <p class="hint">添加高分句型、连接词、论点展开等</p>
      </div>

      <!-- 添加写作语料表单 -->
      <div class="modal-overlay" v-if="showWritingForm" @click="showWritingForm = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>添加写作语料</h3>
            <button @click="showWritingForm = false" class="close-btn">×</button>
          </div>
          <form @submit.prevent="addWritingMaterial" class="material-form">
            <div class="form-group">
              <label>类型</label>
              <select v-model="newWriting.type" required>
                <option value="小作文">小作文 - 数据描述</option>
                <option value="大作文">大作文 - 议论文</option>
                <option value="连接词">连接词/过渡词</option>
                <option value="句型">高分句型</option>
                <option value="论点">论点展开</option>
              </select>
            </div>
            <div class="form-group">
              <label>标题</label>
              <input type="text" v-model="newWriting.title" required
                placeholder="例如：数据描述常用句型">
            </div>
            <div class="form-group">
              <label>内容</label>
              <textarea v-model="newWriting.content" rows="6" required
                placeholder="输入语料内容..."></textarea>
            </div>
            <div class="form-group">
              <label>标签（用逗号分隔）</label>
              <input type="text" v-model="newWriting.tags"
                placeholder="例如：图表题,上升趋势,对比">
            </div>
            <button type="submit" class="submit-btn">保存</button>
          </form>
        </div>
      </div>
    </div>

    <!-- 错词本 -->
    <div class="tab-content" v-if="activeTab === 'vocabulary'">
      <div class="vocab-header">
        <h2>错词本</h2>
        <div class="vocab-count">{{ wrongWords.length }} 个单词</div>
      </div>

      <div class="word-input">
        <input type="text" v-model="newWord" @keyup.enter="addWord"
          placeholder="输入新单词...">
        <button @click="addWord" class="add-btn">添加</button>
      </div>

      <div class="words-grid" v-if="wrongWords.length > 0">
        <div class="word-card" v-for="(word, index) in wrongWords" :key="index">
          <span>{{ word }}</span>
          <button @click="removeWord(index)" class="remove-btn">×</button>
        </div>
      </div>

      <div class="empty-state" v-else>
        <p>还没有记录错词</p>
      </div>
    </div>

    <!-- 模考记录 -->
    <div class="tab-content" v-if="activeTab === 'exam'">
      <h2>模考记录</h2>

      <div class="mock-form">
        <div class="mock-inputs">
          <div class="input-row">
            <label>听力</label>
            <input type="number" v-model.number="mockScores.listening" min="0" max="40">
            <span>/ 40</span>
          </div>
          <div class="input-row">
            <label>阅读</label>
            <input type="number" v-model.number="mockScores.reading" min="0" max="40">
            <span>/ 40</span>
          </div>
          <div class="input-row">
            <label>写作</label>
            <input type="number" v-model.number="mockScores.writing" min="0" max="9" step="0.5">
            <span>/ 9</span>
          </div>
          <div class="input-row">
            <label>口语</label>
            <input type="number" v-model.number="mockScores.speaking" min="0" max="9" step="0.5">
            <span>/ 9</span>
          </div>
        </div>
        <div class="mock-total">
          总分: <strong>{{ totalMockScore }}</strong>
        </div>
        <button @click="saveMock" class="save-btn">保存模考</button>
      </div>

      <div class="exam-history" v-if="mockHistory.length > 0">
        <h3>历史记录</h3>
        <div class="history-list">
          <div class="history-item" v-for="(mock, index) in mockHistory" :key="index">
            <div class="history-date">{{ formatMockDate(mock.date) }}</div>
            <div class="history-scores">
              <span>L: {{ mock.listening }}</span>
              <span>R: {{ mock.reading }}</span>
              <span>W: {{ mock.writing }}</span>
              <span>S: {{ mock.speaking }}</span>
              <strong>总: {{ mock.total }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProgressStore } from '../stores/progress'
import { format } from 'date-fns'

const store = useProgressStore()

const activeTab = ref('speaking')
const showSpeakingForm = ref(false)
const showWritingForm = ref(false)

const newSpeaking = ref({
  type: 'Part1',
  title: '',
  content: '',
  tags: ''
})

const newWriting = ref({
  type: '小作文',
  title: '',
  content: '',
  tags: ''
})

// 错词本
const wrongWords = ref([])
const newWord = ref('')

// 模考
const mockScores = ref({
  listening: 0,
  reading: 0,
  writing: 0,
  speaking: 0
})

const mockHistory = ref([])

const totalMockScore = computed(() => {
  const l = mockScores.value.listening || 0
  const r = mockScores.value.reading || 0
  const w = mockScores.value.writing || 0
  const s = mockScores.value.speaking || 0

  const listeningBand = getBand(l, 40)
  const readingBand = getBand(r, 40)

  return (listeningBand + readingBand + w + s).toFixed(1)
})

const getBand = (score, max) => {
  const percentage = (score / max) * 100
  if (percentage >= 90) return 9
  if (percentage >= 80) return 8
  if (percentage >= 70) return 7
  if (percentage >= 60) return 6
  if (percentage >= 50) return 5
  if (percentage >= 40) return 4
  return 3
}

// 口语语料
const addSpeakingMaterial = () => {
  store.addSpeakingMaterial({
    type: newSpeaking.value.type,
    title: newSpeaking.value.title,
    content: newSpeaking.value.content,
    tags: newSpeaking.value.tags.split(',').map(t => t.trim()).filter(t => t)
  })

  newSpeaking.value = { type: 'Part1', title: '', content: '', tags: '' }
  showSpeakingForm.value = false
}

// 写作语料
const addWritingMaterial = () => {
  store.addWritingMaterial({
    type: newWriting.value.type,
    title: newWriting.value.title,
    content: newWriting.value.content,
    tags: newWriting.value.tags.split(',').map(t => t.trim()).filter(t => t)
  })

  newWriting.value = { type: '小作文', title: '', content: '', tags: '' }
  showWritingForm.value = false
}

// 错词本
const addWord = () => {
  if (newWord.value.trim()) {
    wrongWords.value.push(newWord.value.trim())
    newWord.value = ''
    saveVocabToStorage()
  }
}

const removeWord = (index) => {
  wrongWords.value.splice(index, 1)
  saveVocabToStorage()
}

const saveVocabToStorage = () => {
  localStorage.setItem('wrong-words', JSON.stringify(wrongWords.value))
}

// 模考
const saveMock = () => {
  const mock = {
    date: new Date().toISOString(),
    ...mockScores.value,
    total: totalMockScore.value
  }

  mockHistory.value.unshift(mock)
  localStorage.setItem('mock-history', JSON.stringify(mockHistory.value.slice(0, 10)))

  mockScores.value = { listening: 0, reading: 0, writing: 0, speaking: 0 }
  alert('✅ 模考记录已保存')
}

const formatMockDate = (dateStr) => {
  return format(new Date(dateStr), 'MM/dd HH:mm')
}

const loadFromStorage = () => {
  wrongWords.value = JSON.parse(localStorage.getItem('wrong-words') || '[]')
  mockHistory.value = JSON.parse(localStorage.getItem('mock-history') || '[]')
}

onMounted(() => {
  loadFromStorage()
})
</script>

<style scoped>
.tools {
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2rem;
}

/* 标签 */
.tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.tabs button {
  padding: 0.75rem 1.5rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.tabs button:hover {
  background: var(--bg);
}

.tabs button.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

/* 内容区 */
.tab-content {
  background: var(--surface);
  border-radius: 16px;
  padding: 2rem;
  min-height: 400px;
}

.materials-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.materials-header h2 {
  font-size: 1.5rem;
}

.add-btn {
  padding: 0.5rem 1rem;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

/* 语料卡片 */
.materials-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.material-card {
  padding: 1.5rem;
  background: var(--bg);
  border-radius: 12px;
  border-left: 4px solid var(--primary);
}

.material-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.material-type {
  padding: 0.25rem 0.75rem;
  background: var(--primary);
  color: white;
  border-radius: 12px;
  font-size: 0.75rem;
}

.delete-btn {
  padding: 0.25rem 0.75rem;
  background: transparent;
  color: var(--danger);
  border: 1px solid var(--danger);
  border-radius: 4px;
  font-size: 0.75rem;
  cursor: pointer;
}

.material-card h3 {
  margin-bottom: 0.5rem;
  font-size: 1.125rem;
}

.material-content {
  color: var(--text-light);
  white-space: pre-wrap;
  line-height: 1.6;
  margin-bottom: 0.75rem;
}

.material-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tag {
  padding: 0.25rem 0.5rem;
  background: var(--surface);
  border-radius: 12px;
  font-size: 0.75rem;
  color: var(--text-light);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-light);
}

.hint {
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--surface);
  border-radius: 16px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-header h3 {
  font-size: 1.25rem;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--bg);
  border-radius: 8px;
  font-size: 1.5rem;
  cursor: pointer;
}

.material-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.875rem;
}

.submit-btn {
  padding: 0.75rem;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

/* 错词本 */
.vocab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.vocab-count {
  padding: 0.25rem 0.75rem;
  background: var(--primary);
  color: white;
  border-radius: 12px;
  font-size: 0.875rem;
}

.word-input {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.word-input input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.words-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.word-card {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--bg);
  border-radius: 20px;
}

.remove-btn {
  width: 20px;
  height: 20px;
  padding: 0;
  background: var(--danger);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 0.75rem;
}

/* 模考 */
.mock-form {
  margin-bottom: 2rem;
}

.mock-inputs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.input-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.input-row label {
  font-size: 0.875rem;
  font-weight: 500;
  width: 40px;
}

.input-row input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  text-align: center;
}

.input-row span {
  font-size: 0.75rem;
  color: var(--text-light);
}

.mock-total {
  text-align: center;
  margin-bottom: 1rem;
  font-size: 1.125rem;
}

.mock-total strong {
  color: var(--primary);
  font-size: 1.5rem;
  margin-left: 0.5rem;
}

.save-btn {
  width: 100%;
  padding: 0.75rem;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.exam-history {
  margin-top: 2rem;
}

.exam-history h3 {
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
  background: var(--bg);
  border-radius: 8px;
}

.history-date {
  font-size: 0.875rem;
  color: var(--text-light);
}

.history-scores {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
}

.history-scores strong {
  color: var(--primary);
}

/* 响应式 */
@media (max-width: 768px) {
  .tabs {
    flex-direction: column;
  }

  .tabs button {
    width: 100%;
  }

  .mock-inputs {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
