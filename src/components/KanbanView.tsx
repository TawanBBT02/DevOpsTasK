import React, { useState } from "react";
import { useTaskFlow, FilterState } from "../context/TaskFlowContext";
import { Task, TaskStatus, TaskPriority } from "../types";
import { 
  Plus, 
  Calendar, 
  MessageSquare, 
  Tag, 
  Search, 
  SlidersHorizontal, 
  RotateCcw,
  Check,
  MoreVertical,
  ChevronRight,
  User,
  Inbox,
  AlertCircle,
  X,
  Trash2
} from "lucide-react";

interface KanbanViewProps {
  onOpenCreateTask: () => void;
}

const COLUMNS: { id: TaskStatus; name: string; color: string }[] = [
  { id: "To Do", name: "To Do", color: "border-t-slate-400/80 bg-slate-50/55 dark:bg-slate-900/10" },
  { id: "In Progress", name: "In Progress", color: "border-t-amber-500 bg-amber-50/15 dark:bg-amber-950/5" },
  { id: "Review", name: "Review", color: "border-t-purple-500 bg-purple-50/15 dark:bg-purple-950/5" },
  { id: "Done", name: "Done", color: "border-t-green-500 bg-green-50/15 dark:bg-green-950/5" }
];

const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Critical"];

export const KanbanView: React.FC<KanbanViewProps> = ({ onOpenCreateTask }) => {
  const { 
    tasks, 
    projects, 
    teamMembers, 
    selectedProjectId,
    searchQuery,
    setSearchQuery,
    filters,
    updateFilters,
    clearFilters,
    moveTask,
    deleteTask,
    setSelectedTaskId,
    showToast
  } = useTaskFlow();

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeTaskMenu, setActiveTaskMenu] = useState<string | null>(null);

  // Filter Tasks
  const getFilteredTasks = () => {
    return tasks.filter((t) => {
      // 1. Search Query filter (matches title, description, or labels)
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(query);
        const matchesDesc = t.description.toLowerCase().includes(query);
        const matchesLabels = t.labels.some(l => l.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesLabels) return false;
      }

      // 2. Project ID context filter
      if (selectedProjectId !== "all" && t.projectId !== selectedProjectId) return false;

      // 3. Toolbar filters
      if (filters.projectId !== "all" && t.projectId !== filters.projectId) return false;
      if (filters.assigneeId !== "all" && t.assigneeId !== filters.assigneeId) return false;
      if (filters.status !== "all" && t.status !== filters.status) return false;
      if (filters.priority !== "all" && t.priority !== filters.priority) return false;

      // Due Date filter
      if (filters.dueDate !== "all") {
        const today = new Date().setHours(0,0,0,0);
        const taskDate = new Date(t.dueDate).getTime();
        
        if (filters.dueDate === "overdue") {
          if (taskDate >= today || t.status === "Done") return false;
        } else if (filters.dueDate === "today") {
          const isToday = new Date(t.dueDate).toDateString() === new Date().toDateString();
          if (!isToday) return false;
        } else if (filters.dueDate === "week") {
          const oneWeekFromNow = today + 7 * 24 * 60 * 60 * 1000;
          if (taskDate < today || taskDate > oneWeekFromNow) return false;
        }
      }

      return true;
    });
  };

  const filteredTasks = getFilteredTasks();

  // HTML5 Drag & Drop Logic
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      moveTask(taskId, status);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const hasActiveFilters = 
    filters.projectId !== "all" || 
    filters.assigneeId !== "all" || 
    filters.status !== "all" || 
    filters.priority !== "all" ||
    filters.dueDate !== "all" ||
    searchQuery !== "";

  // Priority Styles Helper
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case "Low": return "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border-green-100 dark:border-green-900/30";
      case "Medium": return "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400 border-yellow-100 dark:border-yellow-900/30";
      case "High": return "bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400 border-orange-100 dark:border-orange-900/30";
      case "Critical": return "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-100 dark:border-red-900/30 font-bold";
    }
  };

  // Highlighting Search Text Helper
  const highlightText = (text: string, search: string) => {
    if (!search) return <span>{text}</span>;
    const parts = text.split(new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === search.toLowerCase() ? (
            <mark key={i} className="bg-yellow-100 dark:bg-yellow-950 text-slate-900 dark:text-slate-100 px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <div className="space-y-5 flex flex-col h-[calc(100vh-120px)]" id="kanban-view-container">
      
      {/* Title & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0" id="kanban-header">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {selectedProjectId !== "all" 
              ? projects.find(p => p.id === selectedProjectId)?.name 
              : "Task Board"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Drag and drop tasks between columns to update project progress.
          </p>
        </div>

        <div className="flex items-center gap-2" id="kanban-actions">
          {/* Toggle Filter Panel */}
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors
              ${isFilterOpen 
                ? "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/30 dark:border-blue-900/40 dark:text-blue-400" 
                : "bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
              }
            `}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>

          {/* Create Task Button */}
          <button
            onClick={onOpenCreateTask}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Panel */}
      {isFilterOpen && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-4 shadow-xs space-y-4 shrink-0" id="kanban-filter-panel">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Search filter inline */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Search</label>
              <div className="relative">
                <Search className="absolute inset-y-0 left-0 pl-2.5 h-3.5 w-3.5 text-slate-400 mt-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Keywords..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Project Filter (if all projects is selected globally) */}
            {selectedProjectId === "all" && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Project</label>
                <select
                  value={filters.projectId}
                  onChange={(e) => updateFilters({ projectId: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  <option value="all">All Projects</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Assignee Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Assignee</label>
              <select
                value={filters.assigneeId}
                onChange={(e) => updateFilters({ assigneeId: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="all">All Teammates</option>
                {teamMembers.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            {/* Priority Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => updateFilters({ priority: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="all">All Priorities</option>
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Due Date filter option */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Timeline</label>
              <select
                value={filters.dueDate}
                onChange={(e) => updateFilters({ dueDate: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="all">All Dates</option>
                <option value="overdue">Overdue Tasks</option>
                <option value="today">Due Today</option>
                <option value="week">Due This Week</option>
              </select>
            </div>

          </div>
        </div>
      )}

      {/* Removable chips/badges for active filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 bg-slate-100/50 dark:bg-slate-900/40 p-2 rounded-lg shrink-0 border border-slate-200/30 dark:border-slate-800/40" id="filter-chips">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase px-1">Active filters:</span>
          
          {searchQuery && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold border border-blue-200/50">
              Query: "{searchQuery}"
              <X className="h-3 w-3 cursor-pointer" onClick={() => setSearchQuery("")} />
            </span>
          )}

          {filters.projectId !== "all" && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold border border-blue-200/50">
              Project: {projects.find(p => p.id === filters.projectId)?.name}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ projectId: "all" })} />
            </span>
          )}

          {filters.assigneeId !== "all" && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold border border-blue-200/50">
              Teammate: {teamMembers.find(m => m.id === filters.assigneeId)?.name}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ assigneeId: "all" })} />
            </span>
          )}

          {filters.priority !== "all" && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold border border-blue-200/50">
              Priority: {filters.priority}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ priority: "all" })} />
            </span>
          )}

          {filters.dueDate !== "all" && (
            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold border border-blue-200/50">
              Timeline: {filters.dueDate}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ dueDate: "all" })} />
            </span>
          )}

          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 ml-auto mr-1 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Clear All</span>
          </button>
        </div>
      )}

      {/* Board Columns Grid */}
      <div className="flex-1 overflow-x-auto min-h-0 -mx-4 md:-mx-6 px-4 md:px-6" id="kanban-columns-container">
        <div className="flex gap-5 h-full pb-3 min-w-[850px] lg:min-w-full" id="columns-scroller">
          {COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            
            return (
              <div
                key={col.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`
                  flex flex-col w-72 lg:flex-1 h-full rounded-2xl border border-slate-200/60 dark:border-slate-800/60 border-t-4 ${col.color}
                `}
                id={`kanban-col-${col.id.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {/* Column Title and Count */}
                <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200/35 dark:border-slate-800/35 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                      {col.name}
                    </span>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 px-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                      {colTasks.length}
                    </span>
                  </div>
                </div>

                {/* Column Cards Lists Container */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3" id={`cards-list-${col.id.replace(/\s+/g, '-').toLowerCase()}`}>
                  {colTasks.length === 0 ? (
                    <div className="h-28 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl flex flex-col items-center justify-center p-4 text-center">
                      <Inbox className="h-5 w-5 text-slate-300 dark:text-slate-650 mb-1" />
                      <span className="text-[10px] text-slate-400">Empty column. Drop tasks here.</span>
                    </div>
                  ) : (
                    colTasks.map((t) => {
                      const assignee = teamMembers.find((m) => m.id === t.assigneeId);
                      const proj = projects.find((p) => p.id === t.projectId);
                      const isOverdue = new Date(t.dueDate).getTime() < new Date().setHours(0,0,0,0) && t.status !== "Done";
                      const isTaskMenuOpen = activeTaskMenu === t.id;

                      return (
                        <div
                          key={t.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, t.id)}
                          onClick={() => setSelectedTaskId(t.id)}
                          className="
                            group bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-xl p-4 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 cursor-grab active:cursor-grabbing transition-all relative select-none
                          "
                          id={`task-card-${t.id}`}
                        >
                          {/* Project tag & Quick status menu */}
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate max-w-[150px]">
                              {proj?.name || "Global"}
                            </span>
                            
                            {/* Mobile action menu popup (touch-friendly move) */}
                            <div className="relative" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setActiveTaskMenu(isTaskMenuOpen ? null : t.id)}
                                className="h-5 w-5 rounded hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                              >
                                <MoreVertical className="h-3.5 w-3.5" />
                              </button>
                              
                              {isTaskMenuOpen && (
                                <>
                                  <div className="fixed inset-0 z-30" onClick={() => setActiveTaskMenu(null)} />
                                  <div className="absolute right-0 mt-1 w-44 z-45 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg shadow-lg py-1">
                                    <div className="px-2.5 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide border-b border-slate-100 dark:border-slate-800 mb-1">
                                      Move Task To:
                                    </div>
                                    {COLUMNS.map(c => (
                                      <button
                                        key={c.id}
                                        disabled={c.id === t.status}
                                        onClick={() => {
                                          moveTask(t.id, c.id);
                                          setActiveTaskMenu(null);
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 disabled:opacity-40 disabled:hover:bg-transparent text-left"
                                      >
                                        <span>{c.name}</span>
                                        {c.id === t.status && <Check className="h-3.5 w-3.5 text-blue-600" />}
                                      </button>
                                    ))}
                                    <div className="border-t border-slate-100 dark:border-slate-800 my-1 pt-1">
                                      <button
                                        onClick={() => {
                                          setSelectedTaskId(t.id);
                                          setActiveTaskMenu(null);
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 text-left"
                                      >
                                        <span>View Details</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          if (window.confirm(`Are you sure you want to delete "${t.title}"? This action cannot be undone.`)) {
                                            deleteTask(t.id);
                                          }
                                          setActiveTaskMenu(null);
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 text-left"
                                        id={`delete-task-kanban-${t.id}`}
                                      >
                                        <span className="flex items-center gap-1.5 font-semibold">
                                          <Trash2 className="h-3.5 w-3.5" />
                                          <span>Delete Task</span>
                                        </span>
                                      </button>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Title */}
                          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                            {highlightText(t.title, searchQuery)}
                          </h4>

                          {/* Description truncate */}
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                            {highlightText(t.description, searchQuery)}
                          </p>

                          {/* Label Badges */}
                          {t.labels.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-3">
                              {t.labels.map((label) => (
                                <span 
                                  key={label}
                                  className="inline-flex items-center text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 px-2 py-0.5 rounded-md"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Card Footer Meta Info */}
                          <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-850">
                            {/* Due Date & Alerts */}
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                              <Calendar className="h-3.5 w-3.5 shrink-0" />
                              <span className={isOverdue ? "text-red-500 font-bold flex items-center gap-0.5" : ""}>
                                {isOverdue && <AlertCircle className="h-3 w-3 text-red-500" />}
                                {t.dueDate}
                              </span>
                            </div>

                            {/* Comments Counter & Assignee */}
                            <div className="flex items-center gap-2.5">
                              {t.comments.length > 0 && (
                                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium" title="Comments">
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  <span>{t.comments.length}</span>
                                </div>
                              )}
                              
                              {assignee ? (
                                <img
                                  src={assignee.avatar}
                                  alt={assignee.name}
                                  referrerPolicy="no-referrer"
                                  className="h-5.5 w-5.5 rounded-full object-cover border border-slate-150 ring-1 ring-slate-100"
                                  title={assignee.name}
                                />
                              ) : (
                                <div className="h-5.5 w-5.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center border border-slate-200">
                                  <User className="h-3 w-3" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
