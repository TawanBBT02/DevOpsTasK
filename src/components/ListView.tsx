import React, { useState } from "react";
import { useTaskFlow } from "../context/TaskFlowContext";
import { Task, TaskStatus, TaskPriority } from "../types";
import { 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  MessageSquare, 
  Plus, 
  Trash2, 
  CheckSquare, 
  User, 
  Search, 
  X,
  Inbox
} from "lucide-react";

interface ListViewProps {
  onOpenCreateTask: () => void;
}

type SortField = "title" | "project" | "status" | "priority" | "dueDate" | "assignee";
type SortOrder = "asc" | "desc";

export const ListView: React.FC<ListViewProps> = ({ onOpenCreateTask }) => {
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
    deleteTask,
    moveTask,
    setSelectedTaskId,
    showToast,
    settings
  } = useTaskFlow();

  const cellPadding = settings.layout === "compact" ? "py-1.5 px-3" : "py-3 px-4";

  // Local list states
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("dueDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter Tasks
  const getFilteredTasks = () => {
    return tasks.filter((t) => {
      // 1. Search Query filter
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

  // Sorting Logic
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let aVal: any = "";
    let bVal: any = "";

    switch (sortField) {
      case "title":
        aVal = a.title.toLowerCase();
        bVal = b.title.toLowerCase();
        break;
      case "project":
        aVal = (projects.find(p => p.id === a.projectId)?.name || "").toLowerCase();
        bVal = (projects.find(p => p.id === b.projectId)?.name || "").toLowerCase();
        break;
      case "status":
        aVal = a.status;
        bVal = b.status;
        break;
      case "priority":
        // Prioritize order: Low -> Medium -> High -> Critical
        const pOrder = { Low: 1, Medium: 2, High: 3, Critical: 4 };
        aVal = pOrder[a.priority] || 0;
        bVal = pOrder[b.priority] || 0;
        break;
      case "dueDate":
        aVal = new Date(a.dueDate).getTime();
        bVal = new Date(b.dueDate).getTime();
        break;
      case "assignee":
        aVal = (teamMembers.find(m => m.id === a.assigneeId)?.name || "").toLowerCase();
        bVal = (teamMembers.find(m => m.id === b.assigneeId)?.name || "").toLowerCase();
        break;
    }

    if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
    if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // Pagination calculations
  const totalItems = sortedTasks.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentTasks = sortedTasks.slice(startIndex, endIndex);

  // Checkbox multi-select logic
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedTaskIds(currentTasks.map(t => t.id));
    } else {
      setSelectedTaskIds([]);
    }
  };

  const handleSelectTask = (taskId: string, checked: boolean) => {
    if (checked) {
      setSelectedTaskIds(prev => [...prev, taskId]);
    } else {
      setSelectedTaskIds(prev => prev.filter(id => id !== taskId));
    }
  };

  // Bulk actions
  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete the ${selectedTaskIds.length} selected tasks?`)) {
      selectedTaskIds.forEach(id => deleteTask(id));
      setSelectedTaskIds([]);
      showToast("Selected tasks deleted.", "error");
    }
  };

  const handleBulkMoveToDone = () => {
    selectedTaskIds.forEach(id => moveTask(id, "Done"));
    setSelectedTaskIds([]);
    showToast("Selected tasks marked as Done.", "success");
  };

  // Priority chip style helper
  const getPriorityBadge = (p: TaskPriority) => {
    const badges = {
      Low: "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300",
      Medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300",
      High: "bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300",
      Critical: "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 font-bold",
    };
    return badges[p];
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-120px)]" id="list-view-container">
      
      {/* View Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0" id="list-header">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {selectedProjectId !== "all" 
              ? projects.find(p => p.id === selectedProjectId)?.name 
              : "Task List"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse and manage work through a responsive tabular interface.
          </p>
        </div>

        <button
          onClick={onOpenCreateTask}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Grid search and filters block */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-4 shadow-xs shrink-0" id="list-toolbar">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search list tasks..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filters Quick Toolbar selectors */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Select filter */}
          <select
            value={filters.status}
            onChange={(e) => updateFilters({ status: e.target.value })}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Done">Done</option>
          </select>

          {/* Priority Select filter */}
          <select
            value={filters.priority}
            onChange={(e) => updateFilters({ priority: e.target.value })}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          {/* Teammate filter */}
          <select
            value={filters.assigneeId}
            onChange={(e) => updateFilters({ assigneeId: e.target.value })}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">All Teammates</option>
            {teamMembers.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>

          {/* Clear Filters indicator */}
          {(filters.status !== "all" || filters.priority !== "all" || filters.assigneeId !== "all" || searchQuery) && (
            <button
              onClick={clearFilters}
              className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200/55 dark:border-slate-750 transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Bulk actions options bar */}
      {selectedTaskIds.length > 0 && (
        <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-150 dark:border-blue-900/40 p-3.5 rounded-xl shrink-0" id="list-bulk-bar">
          <span className="text-xs font-semibold text-blue-800 dark:text-blue-300">
            {selectedTaskIds.length} task{selectedTaskIds.length > 1 ? "s" : ""} selected
          </span>
          <div className="h-4 w-px bg-blue-200 dark:bg-blue-800" />
          <div className="flex gap-2">
            <button
              onClick={handleBulkMoveToDone}
              className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 hover:bg-blue-100/50 dark:hover:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Mark Completed</span>
            </button>
            <button
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Selected</span>
            </button>
          </div>
          <button
            onClick={() => setSelectedTaskIds([])}
            className="text-xs text-slate-500 hover:text-slate-850 dark:hover:text-slate-350 ml-auto font-medium"
          >
            Deselect All
          </button>
        </div>
      )}

      {/* Main Table Content */}
      <div className="flex-1 overflow-auto bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl shadow-xs" id="list-table-container">
        {currentTasks.length === 0 ? (
          <div className="text-center py-24" id="list-empty-state">
            <Inbox className="h-12 w-12 text-slate-300 dark:text-slate-650 mx-auto mb-4" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-250">No tasks in this list</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              There are no tasks that match your active search terms, filters, or selected projects.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse" id="list-table">
            {/* Sticky Table Header */}
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-850 z-10">
              <tr className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                {/* Checkbox column */}
                <th className="py-3 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={currentTasks.length > 0 && selectedTaskIds.length === currentTasks.length}
                    className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-4 w-4"
                  />
                </th>
                
                {/* Column Name Header with Sorting toggle */}
                <th 
                  onClick={() => handleSort("title")}
                  className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Task Name</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>

                <th 
                  onClick={() => handleSort("project")}
                  className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Project</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>

                <th 
                  onClick={() => handleSort("status")}
                  className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>

                <th 
                  onClick={() => handleSort("priority")}
                  className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-900/60 font-medium"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Priority</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>

                <th 
                  onClick={() => handleSort("dueDate")}
                  className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Due Date</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>

                <th 
                  onClick={() => handleSort("assignee")}
                  className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Assignee</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>

                <th className="py-3 px-4 font-semibold w-20 text-center">
                  Actions
                </th>
              </tr>
            </thead>

            {/* Table Rows Body */}
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
              {currentTasks.map((t) => {
                const isSelected = selectedTaskIds.includes(t.id);
                const proj = projects.find(p => p.id === t.projectId);
                const assignee = teamMembers.find(m => m.id === t.assigneeId);
                const isOverdue = new Date(t.dueDate).getTime() < new Date().setHours(0,0,0,0) && t.status !== "Done";

                return (
                  <tr 
                    key={t.id}
                    onClick={() => setSelectedTaskId(t.id)}
                    className={`
                      text-xs hover:bg-slate-50/60 dark:hover:bg-slate-850/40 cursor-pointer transition-colors
                      ${isSelected ? "bg-blue-50/15 dark:bg-blue-950/10" : ""}
                    `}
                    id={`task-row-${t.id}`}
                  >
                    {/* Row Checkbox checkbox */}
                    <td className={`${cellPadding} text-center`} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handleSelectTask(t.id, e.target.checked)}
                        className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                      />
                    </td>

                    {/* Task Title */}
                    <td className={`${cellPadding} font-bold text-slate-900 dark:text-white max-w-xs truncate`}>
                      <div className="flex flex-col gap-0.5">
                        <span className="truncate">{t.title}</span>
                        {t.labels.length > 0 && (
                          <div className="flex gap-1 mt-1 shrink-0">
                            {t.labels.map(l => (
                              <span key={l} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded">
                                {l}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Project */}
                    <td className={`${cellPadding} font-semibold text-slate-500 dark:text-slate-400`}>
                      {proj?.name || "Global"}
                    </td>

                    {/* Status */}
                    <td className={cellPadding}>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        t.status === "Done" ? "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300" :
                        t.status === "Review" ? "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300" :
                        t.status === "In Progress" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300" :
                        "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400"
                      }`}>
                        {t.status}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className={cellPadding}>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${getPriorityBadge(t.priority)}`}>
                        {t.priority}
                      </span>
                    </td>

                    {/* Due Date */}
                    <td className={cellPadding}>
                      <span className={`font-semibold ${isOverdue ? "text-red-500 font-bold" : "text-slate-600 dark:text-slate-350"}`}>
                        {t.dueDate} {isOverdue && "(Overdue)"}
                      </span>
                    </td>

                    {/* Assignee */}
                    <td className={cellPadding} onClick={(e) => e.stopPropagation()}>
                      {assignee ? (
                        <div className="flex items-center gap-2">
                          <img 
                            src={assignee.avatar} 
                            alt={assignee.name}
                            referrerPolicy="no-referrer"
                            className="h-6 w-6 rounded-full object-cover"
                          />
                          <span className="font-semibold text-slate-700 dark:text-slate-350 truncate hidden sm:inline max-w-[120px]">
                            {assignee.name}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <User className="h-5 w-5" />
                          <span className="font-semibold text-xs hidden sm:inline">Unassigned</span>
                        </div>
                      )}
                    </td>

                    {/* Actions Cell */}
                    <td className={`${cellPadding} text-center`} onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete "${t.title}"? This action cannot be undone.`)) {
                            deleteTask(t.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center cursor-pointer"
                        title="Delete Task"
                        id={`delete-task-row-${t.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl px-5 py-4 shadow-xs shrink-0" id="list-pagination-footer">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing <strong className="font-bold text-slate-900 dark:text-white">{startIndex + 1}</strong> to <strong className="font-bold text-slate-900 dark:text-white">{endIndex}</strong> of <strong className="font-bold text-slate-900 dark:text-white">{totalItems}</strong> entries
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 disabled:hover:bg-transparent hover:bg-slate-50 text-slate-500"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            
            <div className="flex items-center gap-1 text-xs">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-7 w-7 rounded-lg font-semibold flex items-center justify-center transition-colors ${
                    page === currentPage
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 disabled:hover:bg-transparent hover:bg-slate-50 text-slate-500"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
