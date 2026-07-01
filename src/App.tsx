import React, { useState } from "react";
import { TaskFlowProvider, useTaskFlow } from "./context/TaskFlowContext";
import { LoginScreen } from "./components/LoginScreen";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { DashboardView } from "./components/DashboardView";
import { ProjectsView } from "./components/ProjectsView";
import { KanbanView } from "./components/KanbanView";
import { ListView } from "./components/ListView";
import { SettingsView } from "./components/SettingsView";
import { TaskDetailsModal } from "./components/TaskDetailsModal";
import { TaskFormModal } from "./components/TaskFormModal";
import { ProjectFormModal } from "./components/ProjectFormModal";
import { Task } from "./types";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

const AppContent: React.FC = () => {
  const { 
    isLoggedIn, 
    currentView, 
    selectedTaskId, 
    setSelectedTaskId,
    toasts,
    dismissToast
  } = useTaskFlow();

  // Sidebar collapsible state for mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal display states
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);

  if (!isLoggedIn) {
    return <LoginScreen />;
  }

  // Handle opening form for editing
  const handleOpenEditTask = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskFormOpen(true);
    setSelectedTaskId(null); // Close details modal first
  };

  // Close task form modal helper
  const handleCloseTaskForm = () => {
    setIsTaskFormOpen(false);
    setTaskToEdit(null);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-200" id="taskflow-workspace">
      
      {/* Collapsible sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onOpenCreateTask={() => setIsTaskFormOpen(true)}
        onOpenCreateProject={() => setIsProjectFormOpen(true)}
      />

      {/* Main panel container */}
      <div className="flex flex-1 flex-col overflow-hidden" id="workspace-main-panel">
        
        {/* Top Header */}
        <Header onOpenSidebar={() => setIsSidebarOpen(true)} />

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6" id="workspace-content-body">
          {currentView === "dashboard" && <DashboardView />}
          
          {currentView === "projects" && (
            <ProjectsView onOpenCreateProject={() => setIsProjectFormOpen(true)} />
          )}
          
          {currentView === "board" && (
            <KanbanView onOpenCreateTask={() => setIsTaskFormOpen(true)} />
          )}
          
          {currentView === "list" && (
            <ListView onOpenCreateTask={() => setIsTaskFormOpen(true)} />
          )}
          
          {currentView === "settings" && <SettingsView />}
        </main>
      </div>

      {/* Interactive Overlays / Modals */}

      {/* Task Details Modal */}
      {selectedTaskId && (
        <TaskDetailsModal onOpenEditTask={handleOpenEditTask} />
      )}

      {/* Create / Edit Task Modal */}
      {isTaskFormOpen && (
        <TaskFormModal 
          taskToEdit={taskToEdit} 
          onClose={handleCloseTaskForm} 
        />
      )}

      {/* Create Project Modal */}
      {isProjectFormOpen && (
        <ProjectFormModal 
          onClose={() => setIsProjectFormOpen(false)} 
        />
      )}

      {/* Float Toasts notifications queue */}
      <div className="fixed bottom-5 right-5 z-55 space-y-2 max-w-sm w-full pointer-events-none" id="toasts-portal">
        {toasts.map((toast) => {
          const toastIcon = {
            success: <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />,
            error: <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />,
            info: <Info className="h-4 w-4 text-blue-500 shrink-0" />,
          }[toast.type];

          return (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl rounded-xl p-3.5 animate-slide-in"
              id={`toast-${toast.id}`}
            >
              {toastIcon}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default function App() {
  return (
    <TaskFlowProvider>
      <AppContent />
    </TaskFlowProvider>
  );
}
