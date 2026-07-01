import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Project, Task, Comment, TaskStatus, TaskPriority, SettingsState } from "../types";
import { INITIAL_CURRENT_USER, INITIAL_TEAM_MEMBERS, INITIAL_PROJECTS, INITIAL_TASKS } from "../mockData";

export type ViewType = "dashboard" | "projects" | "board" | "list" | "settings";

export interface FilterState {
  assigneeId: string;
  projectId: string;
  status: string;
  priority: string;
  dueDate: string; // 'all', 'today', 'overdue', 'week'
}

interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface TaskFlowContextType {
  currentUser: User;
  teamMembers: User[];
  projects: Project[];
  tasks: Task[];
  settings: SettingsState;
  isLoggedIn: boolean;
  currentView: ViewType;
  selectedProjectId: string; // 'all' or specific ID
  searchQuery: string;
  filters: FilterState;
  selectedTaskId: string | null;
  toasts: ToastMessage[];
  
  // Actions
  login: (email: string) => boolean;
  logout: () => void;
  updateProfile: (name: string, email: string, role: string) => void;
  updateSettings: (updates: Partial<SettingsState>) => void;
  setCurrentView: (view: ViewType) => void;
  setSelectedProjectId: (projectId: string) => void;
  setSearchQuery: (query: string) => void;
  updateFilters: (updates: Partial<FilterState>) => void;
  clearFilters: () => void;
  setSelectedTaskId: (taskId: string | null) => void;
  
  // Task actions
  addTask: (taskData: Omit<Task, "id" | "comments">) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, newStatus: TaskStatus) => void;
  addComment: (taskId: string, message: string) => void;
  
  // Project actions
  addProject: (name: string, description: string) => void;
  deleteProject: (projectId: string) => void;
  
  // Toasts
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  dismissToast: (id: string) => void;
}

const TaskFlowContext = createContext<TaskFlowContextType | undefined>(undefined);

export const TaskFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication state (Mocked, defaults to false initially)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem("tf_logged_in");
    return saved === "true";
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem("tf_current_user");
    return saved ? JSON.parse(saved) : INITIAL_CURRENT_USER;
  });

  const [teamMembers, setTeamMembers] = useState<User[]>(() => {
    const saved = localStorage.getItem("tf_team_members");
    return saved ? JSON.parse(saved) : INITIAL_TEAM_MEMBERS;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem("tf_projects");
    let currentProjectsList = saved ? (JSON.parse(saved) as Project[]) : [...INITIAL_PROJECTS];
    
    // Auto-delete any project named "test" or "Test" (case-insensitive) if requested
    const hasTestProj = currentProjectsList.some(p => p.name.toLowerCase() === "test");
    if (hasTestProj) {
      currentProjectsList = currentProjectsList.filter(p => p.name.toLowerCase() !== "test");
      localStorage.setItem("tf_projects", JSON.stringify(currentProjectsList));
    }

    // If "Full Stack Dev" project is missing, add it to the list
    if (!currentProjectsList.some(p => p.id === "p3" || p.name === "Full Stack Dev")) {
      currentProjectsList.push({
        id: "p3",
        name: "Full Stack Dev",
        description: "Backend APIs, database integrations, and robust server architecture development.",
        progress: 0
      });
      localStorage.setItem("tf_projects", JSON.stringify(currentProjectsList));
    }
    return currentProjectsList;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("tf_tasks");
    let currentTasksList = saved ? (JSON.parse(saved) as Task[]) : [...INITIAL_TASKS];
    
    // Auto-remove tasks associated with deleted "test" projects (or projects that no longer exist)
    const savedProjects = localStorage.getItem("tf_projects");
    if (savedProjects) {
      const parsedProjects = JSON.parse(savedProjects) as Project[];
      const validProjectIds = new Set(parsedProjects.map(p => p.id));
      const hasOrphanedTasks = currentTasksList.some(t => !validProjectIds.has(t.projectId));
      if (hasOrphanedTasks) {
        currentTasksList = currentTasksList.filter(t => validProjectIds.has(t.projectId));
        localStorage.setItem("tf_tasks", JSON.stringify(currentTasksList));
      }
    }
    return currentTasksList;
  });

  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem("tf_settings");
    if (saved) {
      const parsed = JSON.parse(saved) as SettingsState;
      if (!parsed.colorProfile) {
        parsed.colorProfile = "blue";
      }
      return parsed;
    }
    return {
      theme: "light",
      layout: "comfortable",
      colorProfile: "blue",
      emailNotifications: true,
      pushNotifications: false,
      weeklyDigest: true,
    };
  });

  // Navigation and Filter state
  const [currentView, setCurrentView] = useState<ViewType>("dashboard");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  const defaultFilters: FilterState = {
    assigneeId: "all",
    projectId: "all",
    status: "all",
    priority: "all",
    dueDate: "all"
  };
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply project progress calculations when tasks list changes
  useEffect(() => {
    setProjects(prevProjects => {
      const updated = prevProjects.map(proj => {
        const projectTasks = tasks.filter(t => t.projectId === proj.id);
        if (projectTasks.length === 0) {
          // If no tasks exist for this project in the task state, keep its progress or default to 0
          // Let's check if the project already has an initial progress that we want to keep
          const initialProject = INITIAL_PROJECTS.find(p => p.id === proj.id);
          return {
            ...proj,
            progress: initialProject ? initialProject.progress : 0
          };
        }
        const completedTasks = projectTasks.filter(t => t.status === "Done");
        const progress = Math.round((completedTasks.length / projectTasks.length) * 100);
        return {
          ...proj,
          progress
        };
      });

      // Save to localStorage
      localStorage.setItem("tf_projects", JSON.stringify(updated));
      return updated;
    });

    localStorage.setItem("tf_tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem("tf_logged_in", String(isLoggedIn));
    localStorage.setItem("tf_current_user", JSON.stringify(currentUser));
    localStorage.setItem("tf_team_members", JSON.stringify(teamMembers));
    localStorage.setItem("tf_settings", JSON.stringify(settings));
  }, [isLoggedIn, currentUser, teamMembers, settings]);

  // Sync theme to document class
  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings.theme]);

  // Sync color profile to document style variables dynamically
  useEffect(() => {
    const root = window.document.documentElement;
    const profile = settings.colorProfile || "blue";

    const colorsMap: Record<string, Record<number | string, string>> = {
      blue: {
        50: "#eff6ff",
        100: "#dbeafe",
        500: "#3b82f6",
        600: "#2563eb",
        700: "#1d4ed8",
        800: "#1e40af",
        900: "#1e3a8a",
        950: "#172554",
      },
      purple: {
        50: "#f5f3ff",
        100: "#ede9fe",
        500: "#8b5cf6",
        600: "#7c3aed",
        700: "#6d28d9",
        800: "#5b21b6",
        900: "#4c1d95",
        950: "#2e1065",
      },
      emerald: {
        50: "#f0fdf4",
        100: "#dcfce7",
        500: "#10b981",
        600: "#059669",
        700: "#047857",
        800: "#065f46",
        900: "#064e3b",
        950: "#022c22",
      },
      rose: {
        50: "#fff1f2",
        100: "#ffe4e6",
        500: "#f43f5e",
        600: "#e11d48",
        700: "#be123c",
        800: "#9f113f",
        900: "#881337",
        950: "#4c0519",
      },
      amber: {
        50: "#fffbeb",
        100: "#fef3c7",
        500: "#f59e0b",
        600: "#d97706",
        700: "#b45309",
        800: "#92400e",
        900: "#78350f",
        950: "#451a03",
      },
      teal: {
        50: "#f0fdfa",
        100: "#ccfbf1",
        500: "#14b8a6",
        600: "#0d9488",
        700: "#0f766e",
        800: "#115e59",
        900: "#134e4a",
        950: "#042f2e",
      },
      indigo: {
        50: "#e0e7ff",
        100: "#c7d2fe",
        500: "#6366f1",
        600: "#4f46e5",
        700: "#4338ca",
        800: "#3730a3",
        900: "#312e81",
        950: "#1e1b4b",
      },
    };

    const palette = colorsMap[profile] || colorsMap.blue;
    Object.entries(palette).forEach(([shade, hex]) => {
      root.style.setProperty(`--color-blue-${shade}`, hex);
    });
  }, [settings.colorProfile]);

  // Toast utilities
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Actions
  const login = (email: string) => {
    // Check if user exists in teamMembers
    const match = teamMembers.find(m => m.email.toLowerCase() === email.trim().toLowerCase());
    if (match) {
      setCurrentUser(match);
      setIsLoggedIn(true);
      showToast(`Welcome back, ${match.name}!`, "success");
      return true;
    } else {
      // Default fallback
      const defaultUser = {
        id: "u1",
        name: "Sarah Johnson",
        avatar: "https://ui-avatars.com/api/?name=Sarah+Johnson&background=2563eb&color=fff&bold=true",
        email: email.trim().toLowerCase(),
        role: "Project Manager"
      };
      setCurrentUser(defaultUser);
      // Add as member if not there
      if (!teamMembers.some(m => m.email.toLowerCase() === email.trim().toLowerCase())) {
        setTeamMembers(prev => [...prev, defaultUser]);
      }
      setIsLoggedIn(true);
      showToast(`Welcome to TaskFlow, ${defaultUser.name}!`, "success");
      return true;
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    showToast("Signed out successfully.", "info");
  };

  const updateProfile = (name: string, email: string, role: string) => {
    const updatedUser = {
      ...currentUser,
      name,
      email,
      role,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2563eb&color=fff&bold=true`
    };
    setCurrentUser(updatedUser);
    setTeamMembers(prev => prev.map(m => m.id === currentUser.id ? updatedUser : m));
    showToast("Profile updated successfully.", "success");
  };

  const updateSettings = (updates: Partial<SettingsState>) => {
    setSettings(prev => ({ ...prev, ...updates }));
    if (updates.theme) {
      showToast(`Switched to ${updates.theme} mode.`, "info");
    } else {
      showToast("Preferences saved.", "success");
    }
  };

  const updateFilters = (updates: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const clearFilters = () => {
    setFilters(defaultFilters);
    showToast("Filters cleared.", "info");
  };

  // Task actions
  const addTask = (taskData: Omit<Task, "id" | "comments">) => {
    const newTask: Task = {
      ...taskData,
      id: `t_${Math.random().toString(36).substr(2, 9)}`,
      comments: []
    };
    setTasks(prev => [...prev, newTask]);
    showToast("Task created successfully!", "success");
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    showToast("Task updated successfully.", "success");
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (selectedTaskId === taskId) {
      setSelectedTaskId(null);
    }
    showToast("Task deleted successfully.", "error");
  };

  const moveTask = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          if (t.status === newStatus) return t;
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
    showToast(`Task moved to ${newStatus}.`, "success");
  };

  const addComment = (taskId: string, message: string) => {
    const newComment: Comment = {
      id: `c_${Math.random().toString(36).substr(2, 9)}`,
      authorId: currentUser.id,
      message,
      timestamp: new Date().toISOString()
    };
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          return { ...t, comments: [...t.comments, newComment] };
        }
        return t;
      })
    );
    showToast("Comment posted.", "success");
  };

  // Project actions
  const addProject = (name: string, description: string) => {
    const newProj: Project = {
      id: `p_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      progress: 0
    };
    setProjects(prev => [...prev, newProj]);
    showToast("Project created successfully!", "success");
  };

  const deleteProject = (projectId: string) => {
    if (currentUser.role !== "Project Manager") {
      showToast("Only a Project Manager can delete projects.", "error");
      return;
    }

    setProjects(prev => {
      const updated = prev.filter(p => p.id !== projectId);
      localStorage.setItem("tf_projects", JSON.stringify(updated));
      return updated;
    });

    setTasks(prev => prev.filter(t => t.projectId !== projectId));

    if (selectedProjectId === projectId) {
      setSelectedProjectId("all");
    }

    showToast("Project and associated tasks deleted.", "error");
  };

  return (
    <TaskFlowContext.Provider
      value={{
        currentUser,
        teamMembers,
        projects,
        tasks,
        settings,
        isLoggedIn,
        currentView,
        selectedProjectId,
        searchQuery,
        filters,
        selectedTaskId,
        toasts,
        
        login,
        logout,
        updateProfile,
        updateSettings,
        setCurrentView,
        setSelectedProjectId,
        setSearchQuery,
        updateFilters,
        clearFilters,
        setSelectedTaskId,
        
        addTask,
        updateTask,
        deleteTask,
        moveTask,
        addComment,
        addProject,
        deleteProject,
        showToast,
        dismissToast
      }}
    >
      {children}
    </TaskFlowContext.Provider>
  );
};

export const useTaskFlow = () => {
  const context = useContext(TaskFlowContext);
  if (!context) {
    throw new Error("useTaskFlow must be used within a TaskFlowProvider");
  }
  return context;
};
