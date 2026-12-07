export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'TESTING' | 'COMPLETED';

export type TaskPriority = 'High' | 'Normal' | 'Low';

export type TaskCategory = 'UI Design' | 'Development' | 'Testing' | 'Documentation';

export type UserRole = 'PROJECT_MANAGER' | 'MEMBER';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Task {
  task_id: number;
  title: string;
  description?: string;
  category: TaskCategory;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  due_date: string | null;
  assignee_ids: number[];
  assigned_by: number;
  created_at: string;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  TESTING: 'Testing',
  COMPLETED: 'Completed',
};
