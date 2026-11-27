<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Calendar,
  ChatDotRound,
  CircleCheck,
  Clock,
  Files,
  Refresh,
  Warning,
} from '@element-plus/icons-vue'
import { adminApi } from '../api/admin'
import { getErrorMessage } from '../api/http'
import StatusTag from '../components/StatusTag.vue'
import type { AdminStats, ProjectRequest } from '../types'
import { formatDate } from '../utils/format'

const router = useRouter()
const stats = ref<AdminStats | null>(null)
const recent = ref<ProjectRequest[]>([])
const statsLoading = ref(false)
const recentLoading = ref(false)
const statsError = ref('')
const recentError = ref('')

const statItems = [
  { key: 'total', label: '全部需求', icon: Files, hint: '已收到的项目咨询' },
  { key: 'pending', label: '待跟进', icon: Clock, hint: '需要尽快处理' },
  { key: 'contacted', label: '已联系', icon: ChatDotRound, hint: '正在沟通的需求' },
  { key: 'completed', label: '已完成', icon: CircleCheck, hint: '已完成跟进' },
  { key: 'today', label: '今日新增', icon: Calendar, hint: '今天收到的新需求' },
] as const

async function loadStats() {
  statsLoading.value = true
  statsError.value = ''
  try {
    stats.value = await adminApi.getStats()
  } catch (error) {
    statsError.value = getErrorMessage(error, '统计数据加载失败')
  } finally {
    statsLoading.value = false
  }
}

async function loadRecent() {
  recentLoading.value = true
  recentError.value = ''
  try {
    recent.value = await adminApi.getRecentProjectRequests()
  } catch (error) {
    recentError.value = getErrorMessage(error, '最近需求加载失败')
  } finally {
    recentLoading.value = false
  }
}

function refresh() {
  void Promise.all([loadStats(), loadRecent()])
}

function openRequest(id: string) {
  router.push({ name: 'project-requests', query: { id: String(id) } })
}

onMounted(refresh)
</script>

<template>
  <div class="dashboard-page">
    <div class="page-heading">
      <div>
        <h1>工作台</h1>
        <p>关注新需求，安排今天的跟进工作。</p>
      </div>
      <el-button
        class="page-heading__actions"
        :icon="Refresh"
        :loading="statsLoading || recentLoading"
        @click="refresh"
      >
        刷新数据
      </el-button>
    </div>

    <section class="stats-panel content-panel" aria-label="需求统计">
      <div v-if="statsLoading" class="stats-skeleton">
        <el-skeleton v-for="index in 5" :key="index" animated>
          <template #template>
            <el-skeleton-item variant="text" style="width: 64px; height: 13px" />
            <el-skeleton-item variant="text" style="width: 48px; height: 34px; margin-top: 16px" />
          </template>
        </el-skeleton>
      </div>
      <div v-else-if="statsError" class="state-block state-block--error stats-error">
        <span class="state-block__icon"><el-icon><Warning /></el-icon></span>
        <strong>暂时无法获取统计数据</strong>
        <p>{{ statsError }}</p>
        <el-button @click="loadStats">重新加载</el-button>
      </div>
      <div v-else-if="stats" class="stats-grid">
        <div v-for="item in statItems" :key="item.key" class="stat-item" :class="`stat-item--${item.key}`">
          <div class="stat-item__label">
            <el-icon :size="17"><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </div>
          <strong>{{ stats[item.key] }}</strong>
          <span class="stat-item__hint">{{ item.hint }}</span>
        </div>
      </div>
    </section>

    <section class="recent-panel content-panel">
      <div class="panel-header">
        <div>
          <h2>最近收到的需求</h2>
          <p>按提交时间展示最新 5 条项目咨询</p>
        </div>
        <el-button text type="primary" @click="router.push('/project-requests')">
          查看全部<el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>

      <div v-if="recentLoading" class="recent-skeleton">
        <el-skeleton v-for="index in 4" :key="index" animated :rows="1" />
      </div>
      <div v-else-if="recentError" class="state-block state-block--error">
        <span class="state-block__icon"><el-icon><Warning /></el-icon></span>
        <strong>最近需求加载失败</strong>
        <p>{{ recentError }}</p>
        <el-button @click="loadRecent">重新加载</el-button>
      </div>
      <div v-else-if="recent.length === 0" class="state-block">
        <span class="state-block__icon"><el-icon><Files /></el-icon></span>
        <strong>还没有项目需求</strong>
        <p>客户从网站提交咨询后，会显示在这里。</p>
      </div>
      <div v-else class="recent-list">
        <button
          v-for="request in recent"
          :key="request.id"
          type="button"
          class="recent-row"
          @click="openRequest(request.id)"
        >
          <span class="recent-row__main">
            <span class="recent-row__title">
              <strong>{{ request.name }}</strong>
              <StatusTag :status="request.status" />
            </span>
            <span class="recent-row__project">{{ request.project_type }}</span>
          </span>
          <span class="recent-row__contact">{{ request.contact }}</span>
          <span class="recent-row__time">{{ formatDate(request.created_at) }}</span>
          <el-icon class="recent-row__arrow"><ArrowRight /></el-icon>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.stats-panel { overflow: hidden; margin-bottom: 24px; }
.stats-grid, .stats-skeleton { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); }
.stat-item { position: relative; min-width: 0; padding: 24px 22px 22px; }
.stat-item + .stat-item { border-left: 1px solid var(--line); }
.stat-item--pending::after { position: absolute; left: 22px; right: 22px; bottom: 0; height: 3px; background: var(--orange); content: ''; }
.stat-item__label { display: flex; align-items: center; gap: 7px; color: #526b7e; font-size: 13px; }
.stat-item--pending .stat-item__label { color: #bd4c1c; }
.stat-item strong { display: block; margin-top: 13px; color: var(--ink); font-family: 'Avenir Next', sans-serif; font-size: 34px; font-weight: 700; line-height: 1.2; letter-spacing: -.04em; }
.stat-item__hint { display: block; overflow: hidden; margin-top: 8px; color: #8a99a6; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.stats-skeleton { padding: 29px 22px; gap: 30px; }
.stats-error { min-height: 160px; }
.recent-panel { overflow: hidden; }
.recent-list { display: flex; flex-direction: column; }
.recent-row { display: grid; width: 100%; min-height: 88px; padding: 18px 22px; align-items: center; grid-template-columns: minmax(220px, 1.4fr) minmax(150px, .9fr) 165px 24px; gap: 20px; border: 0; border-bottom: 1px solid #edf1f4; background: #fff; text-align: left; cursor: pointer; transition: background .16s; }
.recent-row:last-child { border-bottom: 0; }
.recent-row:hover { background: #fff9f6; }
.recent-row__main { min-width: 0; }
.recent-row__title { display: flex; align-items: center; gap: 10px; }
.recent-row__title strong { overflow: hidden; font-size: 14px; text-overflow: ellipsis; white-space: nowrap; }
.recent-row__project { display: block; overflow: hidden; margin-top: 7px; color: var(--muted); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.recent-row__contact { overflow: hidden; color: #40576a; font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.recent-row__time { color: #7a8c9a; font-size: 12px; }
.recent-row__arrow { color: #9aabb8; }
.recent-skeleton { display: flex; padding: 24px 22px; flex-direction: column; gap: 25px; }

@media (max-width: 1200px) {
  .stat-item { padding-inline: 16px; }
  .stat-item__hint { display: none; }
  .recent-row { grid-template-columns: minmax(200px, 1.3fr) minmax(130px, .8fr) 150px 20px; gap: 14px; }
}

@media (max-width: 760px) {
  .stats-grid, .stats-skeleton { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .stat-item { padding: 20px; border-bottom: 1px solid var(--line); }
  .stat-item + .stat-item { border-left: 0; }
  .stat-item:nth-child(even) { border-left: 1px solid var(--line); }
  .stat-item:last-child { grid-column: 1 / -1; border-bottom: 0; }
  .stat-item strong { font-size: 30px; }
  .recent-row { position: relative; display: flex; min-height: 0; padding: 18px 42px 18px 16px; align-items: flex-start; flex-direction: column; gap: 8px; }
  .recent-row__main { width: 100%; }
  .recent-row__project { margin-top: 6px; }
  .recent-row__contact { font-size: 12px; }
  .recent-row__time { font-size: 11px; }
  .recent-row__arrow { position: absolute; right: 17px; top: 24px; }
  .stats-skeleton { padding: 22px; gap: 20px; }
}
</style>
