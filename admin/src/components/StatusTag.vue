<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectStatus } from '../types'
import { STATUS_LABELS } from '../constants/request'

const props = defineProps<{ status: ProjectStatus }>()

const tagType = computed(() => ({
  pending: 'warning',
  contacted: 'primary',
  completed: 'success',
  closed: 'info',
})[props.status] as 'warning' | 'primary' | 'success' | 'info')
</script>

<template>
  <el-tag class="status-tag" :type="tagType" effect="light" round>
    {{ STATUS_LABELS[status] }}
  </el-tag>
</template>

<style scoped>
.status-tag { min-width: 64px; border: 0; font-weight: 600; }
</style>
