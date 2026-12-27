import { StorageService } from './storage.service';
import {
  StudentProfile,
  Project,
  GitHubRepo,
  BusinessPlan,
  Client,
  Team,
  Notification,
  BlogPost,
  FeedbackItem,
  Task,
  ContactMessage,
  ActivityLog,
  AdminStats,
  DashboardStats,
  ChatMessage,
} from '../types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4880';

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

async function fetchWithAuth<T>(
  endpoint: string,
  options: RequestInit = {},
  apiKey?: string
): Promise<ApiResponse<T>> {
  try {
    const key = apiKey || (await StorageService.getApiKey());
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (key) {
      headers['x-api-key'] = key;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { data: null, error: errorData.message || `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export const ApiService = {
  // Auth
  async validateApiKey(email: string, apiKey: string): Promise<ApiResponse<StudentProfile>> {
    return fetchWithAuth<StudentProfile>('/api/auth/validate', {
      method: 'POST',
      body: JSON.stringify({ email, api_key: apiKey }),
    });
  },

  // Dashboard
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    return fetchWithAuth<DashboardStats>('/api/dashboard/stats');
  },

  // Business Plans
  async getPlans(): Promise<ApiResponse<BusinessPlan[]>> {
    return fetchWithAuth<BusinessPlan[]>('/api/plans');
  },

  async createPlan(data: Partial<BusinessPlan>): Promise<ApiResponse<BusinessPlan>> {
    return fetchWithAuth<BusinessPlan>('/api/plans', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Notifications
  async getNotifications(): Promise<ApiResponse<Notification[]>> {
    return fetchWithAuth<Notification[]>('/api/notifications');
  },

  async markNotificationRead(id: string): Promise<ApiResponse<void>> {
    return fetchWithAuth<void>(`/api/notifications/${id}/read`, { method: 'PATCH' });
  },

  // Student - Projects
  async getStudentProjects(): Promise<ApiResponse<Project[]>> {
    return fetchWithAuth<Project[]>('/api/alunos/projects');
  },

  async submitProject(data: Partial<Project>): Promise<ApiResponse<Project>> {
    return fetchWithAuth<Project>('/api/alunos/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // GitHub Repos
  async getOrgRepos(): Promise<ApiResponse<GitHubRepo[]>> {
    try {
      const response = await fetch('https://api.github.com/orgs/ltd-estacio/repos?per_page=30&sort=updated', {
        headers: { Accept: 'application/vnd.github.v3+json' },
      });
      if (!response.ok) {
        return { data: null, error: `GitHub API error: ${response.status}` };
      }
      const data = await response.json();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  // Admin - Clients
  async getClients(): Promise<ApiResponse<Client[]>> {
    return fetchWithAuth<Client[]>('/api/admin/clients');
  },

  // Admin - Students
  async getAllStudents(): Promise<ApiResponse<StudentProfile[]>> {
    return fetchWithAuth<StudentProfile[]>('/api/admin/students');
  },

  async updateStudentStatus(id: string, status: string): Promise<ApiResponse<StudentProfile>> {
    return fetchWithAuth<StudentProfile>(`/api/admin/students/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Admin - Teams
  async getTeams(): Promise<ApiResponse<Team[]>> {
    return fetchWithAuth<Team[]>('/api/admin/teams');
  },

  // Admin - Projects
  async getAllProjects(): Promise<ApiResponse<Project[]>> {
    return fetchWithAuth<Project[]>('/api/admin/projects');
  },

  async updateProjectStatus(id: string, status: string): Promise<ApiResponse<Project>> {
    return fetchWithAuth<Project>(`/api/admin/projects/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Admin - Blog
  async getBlogPosts(): Promise<ApiResponse<BlogPost[]>> {
    return fetchWithAuth<BlogPost[]>('/api/admin/blog');
  },

  async createBlogPost(data: Partial<BlogPost>): Promise<ApiResponse<BlogPost>> {
    return fetchWithAuth<BlogPost>('/api/admin/blog', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Admin - Feedback
  async getFeedback(): Promise<ApiResponse<FeedbackItem[]>> {
    return fetchWithAuth<FeedbackItem[]>('/api/admin/feedback');
  },

  // Admin - Tasks
  async getTasks(): Promise<ApiResponse<Task[]>> {
    return fetchWithAuth<Task[]>('/api/admin/tasks');
  },

  async updateTask(id: string, data: Partial<Task>): Promise<ApiResponse<Task>> {
    return fetchWithAuth<Task>(`/api/admin/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  // Admin - Contact
  async getContactMessages(): Promise<ApiResponse<ContactMessage[]>> {
    return fetchWithAuth<ContactMessage[]>('/api/admin/contact');
  },

  async markContactRead(id: string): Promise<ApiResponse<void>> {
    return fetchWithAuth<void>(`/api/admin/contact/${id}/read`, { method: 'PATCH' });
  },

  // Admin - Logs
  async getActivityLogs(): Promise<ApiResponse<ActivityLog[]>> {
    return fetchWithAuth<ActivityLog[]>('/api/admin/logs');
  },

  // Admin - Stats
  async getAdminStats(): Promise<ApiResponse<AdminStats>> {
    return fetchWithAuth<AdminStats>('/api/admin/stats');
  },

  // AI Chat
  async sendChatMessage(messages: ChatMessage[], context?: string): Promise<ApiResponse<{ message: string }>> {
    return fetchWithAuth<{ message: string }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, context }),
    });
  },
};
