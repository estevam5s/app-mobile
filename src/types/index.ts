export type UserRole = 'dashboard' | 'alunos' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  api_key: string;
  github_username?: string;
  team_id?: string;
  team_name?: string;
  status: 'active' | 'inactive' | 'pending';
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  student_id: string;
  student_name?: string;
  team_id?: string;
  team_name?: string;
  github_url?: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessPlan {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'active' | 'archived';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  company?: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  member_count: number;
  project_count: number;
  created_at: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'published';
  author_id: string;
  author_name?: string;
  created_at: string;
  updated_at: string;
}

export interface FeedbackItem {
  id: string;
  user_name: string;
  message: string;
  rating: number;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  assigned_to?: string;
  created_at: string;
  due_date?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user_name: string;
  resource: string;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
  private: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface DashboardStats {
  total_plans: number;
  total_analyses: number;
  churn_rate: number;
  break_even_months: number;
}

export interface AdminStats {
  total_users: number;
  total_students: number;
  total_projects: number;
  total_teams: number;
  total_plans: number;
  total_feedback: number;
  unread_messages: number;
  active_clients: number;
}
