export type ProjectStatus = 'pending' | 'contacted' | 'completed' | 'closed'

export interface ProjectRequest {
  id: string
  name: string
  contact: string
  project_type: string
  budget: string
  detail: string
  status: ProjectStatus
  admin_notes: string
  created_at: string
  updated_at: string
}

export interface AdminStats {
  total: number
  pending: number
  contacted: number
  completed: number
  today: number
}

export interface ProjectRequestList {
  items: ProjectRequest[]
  total: number
  page: number
  page_size: number
}

export interface ProjectRequestQuery {
  page: number
  page_size: number
  status: string
  keyword: string
}

export interface UpdateProjectRequest {
  status: ProjectStatus
  admin_notes: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  expires_in: number
}
