export interface User {
  id: string;
  name: string;
  avatar: string;
  email: string;
  role: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  progress: number; // percentage (0 - 100)
}

export interface Comment {
  id: string;
  authorId: string;
  message: string;
  timestamp: string; // ISO-8601 string
}

export type TaskStatus = "To Do" | "In Progress" | "Review" | "Done";
export type TaskPriority = "Low" | "Medium" | "High" | "Critical";

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  assigneeId: string;
  labels: string[];
  comments: Comment[];
}

export type ColorProfile = "blue" | "purple" | "emerald" | "rose" | "amber" | "teal" | "indigo";

export interface SettingsState {
  theme: 'light' | 'dark';
  layout: 'comfortable' | 'compact';
  colorProfile?: ColorProfile;
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;
}
