import http from './http'
import type {
  AdminStats,
  LoginPayload,
  LoginResponse,
  ProjectRequest,
  ProjectRequestList,
  ProjectRequestQuery,
  UpdateProjectRequest,
} from '../types'

export const adminApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await http.post<LoginResponse>('/admin/login', payload)
    return data
  },

  async getStats(): Promise<AdminStats> {
    const { data } = await http.get<AdminStats>('/admin/stats')
    return data
  },

  async getProjectRequests(params: ProjectRequestQuery): Promise<ProjectRequestList> {
    const { data } = await http.get<ProjectRequestList>('/admin/project-requests', { params })
    return data
  },

  async getRecentProjectRequests(): Promise<ProjectRequest[]> {
    const { data } = await http.get<ProjectRequest[]>('/admin/project-requests/recent')
    return data
  },

  async getProjectRequest(id: string): Promise<ProjectRequest> {
    const { data } = await http.get<ProjectRequest>(`/admin/project-requests/${id}`)
    return data
  },

  async updateProjectRequest(id: string, payload: UpdateProjectRequest): Promise<ProjectRequest> {
    const { data } = await http.patch<ProjectRequest>(`/admin/project-requests/${id}`, payload)
    return data
  },
}
