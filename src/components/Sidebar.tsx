import React from "react";
import { useTaskFlow, ViewType } from "../context/TaskFlowContext";
import { 
  LayoutDashboard, 
  FolderKanban, 
  Kanban, 
  ListTodo, 
  Settings, 
  Plus, 
  LogOut, 
  X,
  Clock
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCreateTask: () => void;
  onOpenCreateProject: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  onOpenCreateTask, 
  onOpenCreateProject 
}) => {
  const { currentView, setCurrentView, currentUser, logout, projects } = useTaskFlow();

  const menuItems = [
    { id: "dashboard" as ViewType, name: "Dashboard", icon: LayoutDashboard },
    { id: "projects" as ViewType, name: "Projects", icon: FolderKanban, badge: projects.length },
    { id: "board" as ViewType, name: "Board View", icon: Kanban },
    { id: "list" as ViewType, name: "List View", icon: ListTodo },
    { id: "settings" as ViewType, name: "Settings", icon: Settings },
  ];

  const handleNavClick = (viewId: ViewType) => {
    setCurrentView(viewId);
    onClose(); // Close mobile sidebar if open
  };

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={onClose}
          id="sidebar-overlay"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800/80 transition-transform duration-300 ease-in-out md:static md:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
        id="sidebar"
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800" id="sidebar-header">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Kanban className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              TaskFlow
            </span>
          </div>
          {/* Close button for mobile */}
          <button 
            onClick={onClose} 
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 md:hidden"
            id="sidebar-close-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Actions Action Area */}
        <div className="px-4 py-4 space-y-2 border-b border-slate-100 dark:border-slate-800" id="sidebar-actions">
          <button
            onClick={onOpenCreateTask}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors focus:outline-none"
            id="sidebar-create-task-btn"
          >
            <Plus className="h-4 w-4" />
            <span>Create Task</span>
          </button>
          
          <button
            onClick={onOpenCreateProject}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors focus:outline-none"
            id="sidebar-create-proj-btn"
          >
            <Plus className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>Create Project</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto" id="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`
                  flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all group
                  ${isActive 
                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-200"
                  }
                `}
                id={`nav-${item.id}`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4.5 w-4.5 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`
                    inline-flex h-5 items-center justify-center rounded-full px-2 text-xs font-semibold
                    ${isActive ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}
                  `}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Card / Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30" id="sidebar-footer">
          <div className="flex items-center gap-3 mb-3" id="sidebar-user-info">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentUser.role}
              </p>
            </div>
          </div>
          
          <button
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            id="sidebar-logout-btn"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
