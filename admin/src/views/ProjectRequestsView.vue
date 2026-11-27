<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowRight, Files, Refresh, Search, Warning } from '@element-plus/icons-vue'
import { adminApi } from '../api/admin'
import { getErrorMessage } from '../api/http'
import StatusTag from '../components/StatusTag.vue'
import { STATUS_OPTIONS } from '../constants/request'
import type { ProjectRequest, ProjectStatus } from '../types'
import { formatBudget, formatDate } from '../utils/format'

const route = useRoute()
const router = useRouter()
const items = ref<ProjectRequest[]>([])
const loading = ref(false)
const listError = ref('')
const filters = reactive({ keyword: '', status: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
let listSequence = 0

const drawerOpen = ref(false)
const detail = ref<ProjectRequest | null>(null)
const detailLoading = ref(false)
const detailError = ref('')
const saving = ref(false)
const saveError = ref('')
const editFormRef = ref<FormInstance>()
const editForm = reactive<{ status: ProjectStatus; admin_notes: string }>({
  status: 'pending',
  admin_notes: '',
})
let detailSequence = 0

const editRules: FormRules = {
  status: [{ required: true, message: '请选择跟进状态', trigger: 'change' }],
  admin_notes: [{ max: 2000, message: '跟进备注不能超过 2000 个字符', trigger: 'blur' }],
}

async function loadList() {
  const sequence = ++listSequence
  loading.value = true
  listError.value = ''
  try {
    const data = await adminApi.getProjectRequests({
      page: pagination.page,
      page_size: pagination.pageSize,
      status: filters.status,
      keyword: filters.keyword.trim(),
    })
    if (sequence !== listSequence) return
    items.value = data.items
    pagination.total = data.total
    pagination.page = data.page
    pagination.pageSize = data.page_size
  } catch (error) {
    if (sequence !== listSequence) return
    listError.value = getErrorMessage(error, '项目需求加载失败')
  } finally {
    if (sequence === listSequence) loading.value = false
  }
}

function search() {
  pagination.page = 1
  void loadList()
}

function resetFilters() {
  filters.keyword = ''
  filters.status = ''
  pagination.page = 1
  void loadList()
}

function changePage(page: number) {
  pagination.page = page
  void loadList()
}

function changePageSize(size: number) {
  pagination.pageSize = size
  pagination.page = 1
  void loadList()
}

function showRequest(id: string) {
  void router.push({ query: { ...route.query, id: String(id) } })
}

async function openDetail(id: string) {
  const sequence = ++detailSequence
  drawerOpen.value = true
  detailLoading.value = true
  detailError.value = ''
  saveError.value = ''
  detail.value = null
  try {
    const data = await adminApi.getProjectRequest(id)
    if (sequence !== detailSequence) return
    detail.value = data
    editForm.status = data.status
    editForm.admin_notes = data.admin_notes
  } catch (error) {
    if (sequence !== detailSequence) return
    detailError.value = getErrorMessage(error, '需求详情加载失败')
  } finally {
    if (sequence === detailSequence) detailLoading.value = false
  }
}

function invalidateDetail() {
  detailSequence += 1
}

function clearDetailQuery() {
  detail.value = null
  if (route.query.id) {
    const query = { ...route.query }
    delete query.id
    void router.replace({ query })
  }
}

async function saveRequest() {
  if (!detail.value || saving.value || !editFormRef.value) return
  const valid = await editFormRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  saveError.value = ''
  try {
    const updated = await adminApi.updateProjectRequest(detail.value.id, {
      status: editForm.status,
      admin_notes: editForm.admin_notes.trim(),
    })
    detail.value = updated
    editForm.status = updated.status
    editForm.admin_notes = updated.admin_notes
    const index = items.value.findIndex((item) => item.id === updated.id)
    if (index !== -1) items.value[index] = updated
    ElMessage.success('跟进信息已保存')
  } catch (error) {
    saveError.value = getErrorMessage(error, '保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

watch(
  () => route.query.id,
  (id) => {
    const value = Array.isArray(id) ? id[0] : id
    if (value) void openDetail(value)
  },
  { immediate: true },
)

onMounted(loadList)
</script>

<template>
  <div class="requests-page">
    <div class="page-heading">
      <div>
        <h1>项目需求</h1>
        <p>查看客户咨询，及时更新跟进状态与沟通记录。</p>
      </div>
      <el-button class="page-heading__actions" :icon="Refresh" :loading="loading" @click="loadList">
        刷新列表
      </el-button>
    </div>

    <section class="filter-panel content-panel" aria-label="筛选项目需求">
      <div class="filter-field filter-field--keyword">
        <label for="request-keyword">关键词</label>
        <el-input
          id="request-keyword"
          v-model="filters.keyword"
          :prefix-icon="Search"
          clearable
          maxlength="100"
          placeholder="搜索姓名、联系方式或需求内容"
          @clear="search"
          @keyup.enter="search"
        />
      </div>
      <div class="filter-field filter-field--status">
        <label for="request-status">跟进状态</label>
        <el-select id="request-status" v-model="filters.status" placeholder="全部状态" clearable @change="search">
          <el-option label="全部状态" value="" />
          <el-option v-for="option in STATUS_OPTIONS" :key="option.value" :label="option.label" :value="option.value" />
        </el-select>
      </div>
      <div class="filter-actions">
        <el-button type="primary" :icon="Search" @click="search">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>
    </section>

    <section class="requests-panel content-panel">
      <div class="panel-header requests-panel__header">
        <div>
          <h2>需求列表</h2>
          <p v-if="!listError && !loading">共 {{ pagination.total }} 条记录</p>
        </div>
      </div>

      <div v-if="loading && items.length === 0" class="list-skeleton">
        <el-skeleton v-for="index in 6" :key="index" animated :rows="1" />
      </div>
      <div v-else-if="listError" class="state-block state-block--error">
        <span class="state-block__icon"><el-icon><Warning /></el-icon></span>
        <strong>需求列表加载失败</strong>
        <p>{{ listError }}</p>
        <el-button @click="loadList">重新加载</el-button>
      </div>
      <div v-else-if="items.length === 0" class="state-block">
        <span class="state-block__icon"><el-icon><Files /></el-icon></span>
        <strong>{{ filters.keyword || filters.status ? '没有符合条件的需求' : '还没有项目需求' }}</strong>
        <p>{{ filters.keyword || filters.status ? '可以尝试更换关键词或清除状态筛选。' : '客户从网站提交咨询后，会显示在这里。' }}</p>
        <el-button v-if="filters.keyword || filters.status" @click="resetFilters">清除筛选</el-button>
      </div>

      <div v-else v-loading="loading" class="request-results">
        <el-table :data="items" class="requests-table" row-key="id">
          <el-table-column label="需求人" min-width="150">
            <template #default="{ row }">
              <button type="button" class="request-name" @click="showRequest(row.id)">{{ row.name }}</button>
              <div class="request-id">需求 #{{ row.id }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="project_type" label="项目类型" min-width="150" show-overflow-tooltip />
          <el-table-column label="预算" min-width="115">
            <template #default="{ row }">{{ formatBudget(row.budget) }}</template>
          </el-table-column>
          <el-table-column prop="contact" label="联系方式" min-width="150" show-overflow-tooltip />
          <el-table-column label="状态" width="100">
            <template #default="{ row }"><StatusTag :status="row.status" /></template>
          </el-table-column>
          <el-table-column label="提交时间" min-width="160">
            <template #default="{ row }"><span class="table-date">{{ formatDate(row.created_at) }}</span></template>
          </el-table-column>
          <el-table-column label="操作" width="88" fixed="right">
            <template #default="{ row }">
              <el-button text type="primary" @click="showRequest(row.id)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="request-cards">
          <article v-for="request in items" :key="request.id" class="request-card">
            <div class="request-card__top">
              <div>
                <strong>{{ request.name }}</strong>
                <span>需求 #{{ request.id }}</span>
              </div>
              <StatusTag :status="request.status" />
            </div>
            <dl>
              <div><dt>项目类型</dt><dd>{{ request.project_type }}</dd></div>
              <div><dt>联系方式</dt><dd>{{ request.contact }}</dd></div>
              <div><dt>预算</dt><dd>{{ formatBudget(request.budget) }}</dd></div>
              <div><dt>提交时间</dt><dd>{{ formatDate(request.created_at) }}</dd></div>
            </dl>
            <el-button text type="primary" @click="showRequest(request.id)">
              查看并跟进<el-icon class="el-icon--right"><ArrowRight /></el-icon>
            </el-button>
          </article>
        </div>
      </div>

      <div v-if="pagination.total > 0 && !listError" class="pagination-wrap">
        <el-pagination
          background
          :current-page="pagination.page"
          :page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="changePage"
          @size-change="changePageSize"
        />
      </div>
    </section>

    <el-drawer
      v-model="drawerOpen"
      class="request-drawer"
      size="560px"
      destroy-on-close
      @close="invalidateDetail"
      @closed="clearDetailQuery"
    >
      <template #header>
        <div class="drawer-title">
          <strong>需求详情</strong>
          <span v-if="detail">需求 #{{ detail.id }}</span>
        </div>
      </template>

      <div v-if="detailLoading" class="detail-skeleton">
        <el-skeleton animated :rows="10" />
      </div>
      <div v-else-if="detailError" class="state-block state-block--error detail-state">
        <span class="state-block__icon"><el-icon><Warning /></el-icon></span>
        <strong>需求详情加载失败</strong>
        <p>{{ detailError }}</p>
        <el-button @click="openDetail(String(route.query.id))">重新加载</el-button>
      </div>
      <div v-else-if="detail" class="request-detail">
        <section class="detail-overview">
          <div class="detail-overview__heading">
            <div>
              <span class="detail-label">需求人</span>
              <h2>{{ detail.name }}</h2>
            </div>
            <StatusTag :status="detail.status" />
          </div>
          <dl class="detail-grid">
            <div><dt>项目类型</dt><dd>{{ detail.project_type }}</dd></div>
            <div><dt>联系方式</dt><dd class="detail-contact">{{ detail.contact }}</dd></div>
            <div><dt>项目预算</dt><dd>{{ formatBudget(detail.budget) }}</dd></div>
            <div><dt>提交时间</dt><dd>{{ formatDate(detail.created_at) }}</dd></div>
            <div class="detail-grid__wide"><dt>最近更新</dt><dd>{{ formatDate(detail.updated_at) }}</dd></div>
          </dl>
        </section>

        <section class="detail-section">
          <h3>需求描述</h3>
          <p class="detail-description">{{ detail.detail || '客户未填写需求描述。' }}</p>
        </section>

        <section class="detail-section detail-edit-section">
          <div class="detail-edit-section__heading">
            <div>
              <h3>跟进处理</h3>
              <p>更新当前状态，记录沟通结果和后续安排。</p>
            </div>
          </div>
          <el-alert v-if="saveError" class="save-error" :title="saveError" type="error" show-icon :closable="false" />
          <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-position="top">
            <el-form-item label="跟进状态" prop="status">
              <el-select v-model="editForm.status" style="width: 100%">
                <el-option v-for="option in STATUS_OPTIONS" :key="option.value" :label="option.label" :value="option.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="管理员备注" prop="admin_notes">
              <el-input
                v-model="editForm.admin_notes"
                type="textarea"
                :rows="6"
                maxlength="2000"
                show-word-limit
                placeholder="记录沟通时间、客户诉求、报价情况或下一步安排"
              />
            </el-form-item>
          </el-form>
        </section>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerOpen = false">关闭</el-button>
          <el-button
            type="primary"
            :loading="saving"
            :disabled="detailLoading || !!detailError || !detail"
            @click="saveRequest"
          >
            保存跟进信息
          </el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<style scoped>
.filter-panel { display: flex; margin-bottom: 20px; padding: 20px 22px; align-items: flex-end; gap: 16px; }
.filter-field { display: flex; flex-direction: column; gap: 8px; }
.filter-field label { color: #52697b; font-size: 12px; font-weight: 600; }
.filter-field--keyword { width: min(390px, 100%); }
.filter-field--status { width: 170px; }
.filter-actions { display: flex; margin-left: auto; }
.requests-panel { overflow: hidden; }
.requests-panel__header { padding-block: 17px; }
.request-results { min-height: 180px; }
.request-name { max-width: 100%; overflow: hidden; padding: 0; border: 0; color: var(--ink); background: transparent; font-size: 13px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
.request-name:hover { color: var(--orange-dark); }
.request-id { margin-top: 3px; color: #92a0ac; font-size: 10px; }
.table-date { color: #6f8291; font-size: 12px; }
.list-skeleton { display: flex; min-height: 400px; padding: 27px 22px; flex-direction: column; gap: 28px; }
.pagination-wrap { display: flex; overflow-x: auto; padding: 20px 22px; justify-content: flex-end; border-top: 1px solid var(--line); }
.request-cards { display: none; }
.drawer-title { display: flex; align-items: baseline; gap: 10px; }
.drawer-title strong { font-size: 18px; }
.drawer-title span { color: var(--muted); font-size: 12px; font-weight: 400; }
.detail-skeleton { padding: 28px 24px; }
.detail-state { min-height: 420px; }
.detail-overview { padding: 25px 24px; background: #f7f9fb; border-bottom: 1px solid var(--line); }
.detail-overview__heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.detail-label { color: var(--muted); font-size: 11px; }
.detail-overview h2 { margin: 5px 0 0; font-size: 23px; letter-spacing: -.025em; }
.detail-grid { display: grid; margin: 24px 0 0; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px; }
.detail-grid div { min-width: 0; }
.detail-grid__wide { grid-column: 1 / -1; }
.detail-grid dt { margin-bottom: 6px; color: #758897; font-size: 11px; }
.detail-grid dd { overflow-wrap: anywhere; margin: 0; color: #263f54; font-size: 13px; line-height: 1.6; }
.detail-contact { user-select: all; }
.detail-section { padding: 24px; border-bottom: 1px solid var(--line); }
.detail-section h3 { margin: 0 0 13px; font-size: 14px; }
.detail-description { margin: 0; color: #40576a; font-size: 13px; line-height: 1.9; white-space: pre-wrap; overflow-wrap: anywhere; }
.detail-edit-section { border-bottom: 0; }
.detail-edit-section__heading p { margin: -5px 0 20px; color: var(--muted); font-size: 12px; line-height: 1.7; }
.save-error { margin-bottom: 20px; }
.drawer-footer { display: flex; justify-content: flex-end; gap: 10px; }

@media (max-width: 820px) {
  .filter-panel { display: grid; grid-template-columns: minmax(0, 1fr) 150px; }
  .filter-field--keyword { width: 100%; }
  .filter-field--status { width: 100%; }
  .filter-actions { margin-left: 0; grid-column: 1 / -1; }
}

@media (max-width: 720px) {
  .requests-table { display: none; }
  .request-cards { display: flex; padding: 14px; flex-direction: column; gap: 12px; background: #f7f9fb; }
  .request-card { padding: 17px 16px 10px; border: 1px solid var(--line); border-radius: 10px; background: #fff; }
  .request-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
  .request-card__top > div { display: flex; min-width: 0; flex-direction: column; gap: 4px; }
  .request-card__top strong { font-size: 15px; }
  .request-card__top span:not(.el-tag) { color: #91a0ac; font-size: 10px; }
  .request-card dl { display: grid; margin: 17px 0 9px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
  .request-card dl div { min-width: 0; }
  .request-card dt { margin-bottom: 4px; color: #8293a0; font-size: 10px; }
  .request-card dd { overflow-wrap: anywhere; margin: 0; color: #40576a; font-size: 12px; line-height: 1.6; }
  .pagination-wrap { padding: 18px 12px; justify-content: center; }
}

@media (max-width: 520px) {
  .filter-panel { padding: 16px; grid-template-columns: 1fr; gap: 14px; }
  .filter-actions { grid-column: auto; }
  .filter-actions .el-button { flex: 1; }
  .detail-grid { gap: 17px 14px; }
}
</style>

<style>
.request-drawer { max-width: 100vw; }
.request-drawer .el-drawer__footer { padding: 16px 24px; border-top: 1px solid var(--line); }
</style>
