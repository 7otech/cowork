import type { ProjectStatus } from '../types'

export const STATUS_OPTIONS: Array<{ value: ProjectStatus; label: string }> = [
  { value: 'pending', label: '待跟进' },
  { value: 'contacted', label: '已联系' },
  { value: 'completed', label: '已完成' },
  { value: 'closed', label: '已关闭' },
]

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  pending: '待跟进',
  contacted: '已联系',
  completed: '已完成',
  closed: '已关闭',
}
