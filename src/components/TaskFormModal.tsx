import React, { useState, useEffect } from "react";
import { useTaskFlow } from "../context/TaskFlowContext";
import { Task, TaskStatus, TaskPriority } from "../types";
import { X, AlertCircle, Calendar, Plus, Tag } from "lucide-react";

interface TaskFormModalProps {
  taskToEdit?: Task | null;
  onClose: () => void;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({ taskToEdit, onClose }) => {
  const { addTask, updateTask, projects, teamMembers, showToast } = useTaskFlow();

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [status, setStatus] = useState<TaskStatus>("To Do");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [labelsInput, setLabelsInput] = useState("");

  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Populate fields if editing
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setProjectId(taskToEdit.projectId);
      setAssigneeId(taskToEdit.assigneeId);
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.dueDate);
      setLabelsInput(taskToEdit.labels.join(", "));
    } else {
      // Set default project/assignee if they exist
      if (projects.length > 0) setProjectId(projects[0].id);
      if (teamMembers.length > 0) setAssigneeId(teamMembers[0].id);
      
      // Set default date to today or tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDueDate(tomorrow.toISOString().split("T")[0]);
    }
  }, [taskToEdit, projects, teamMembers]);

  // Validations
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Task title is required.";
    } else if (title.length > 100) {
      newErrors.title = "Task title cannot exceed 100 characters.";
    }

    if (description.length > 1000) {
      newErrors.description = "Description cannot exceed 1000 characters.";
    }

    if (!projectId) {
      newErrors.projectId = "Please select a project.";
    }

    if (!assigneeId) {
      newErrors.assigneeId = "Please select an assignee.";
    }

    if (!dueDate) {
      newErrors.dueDate = "Please select a valid due date.";
    } else {
      const parsedDate = Date.parse(dueDate);
      if (isNaN(parsedDate)) {
        newErrors.dueDate = "Due date is invalid.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);

    if (!validateForm()) {
      showToast("Please correct the errors in the form.", "error");
      return;
    }

    // Process labels
    const labels = labelsInput
      .split(",")
      .map(l => l.trim())
      .filter(l => l !== "");

    const payload = {
      title: title.trim(),
      description: description.trim(),
      projectId,
      assigneeId,
      status,
      priority,
      dueDate,
      labels
    };

    if (taskToEdit) {
      updateTask({
        ...taskToEdit,
        ...payload
      });
    } else {
      addTask(payload);
    }

    onClose();
  };

  const titleLimitLeft = 100 - title.length;
  const isFormValid = title.trim().length > 0 && title.length <= 100 && description.length <= 1000 && projectId && assigneeId && dueDate;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="task-form-overlay">
      <div className="fixed inset-0" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl w-full max-w-lg z-10 flex flex-col max-h-[90vh]" id="task-form-card">
        
        {/* Header */}
        <div className="flex h-14 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {taskToEdit ? "Edit Task Details" : "Create New Task"}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5" id="task-form">
          
          {/* Title input */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Task Title <span className="text-red-500">*</span>
              </label>
              <span className={`text-[10px] font-semibold ${titleLimitLeft < 10 ? "text-red-500" : "text-slate-400"}`}>
                {title.length}/100
              </span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Redesign checkout landing page"
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                errors.title && isSubmitted 
                  ? "border-red-500 bg-red-50/10 focus:ring-red-500/10" 
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:border-blue-500 focus:ring-blue-500/10"
              } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2`}
              maxLength={100}
            />
            {errors.title && isSubmitted && (
              <p className="text-[10px] font-semibold text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.title}
              </p>
            )}
          </div>

          {/* Description textarea */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Description</label>
              <span className={`text-[10px] font-semibold ${1000 - description.length < 50 ? "text-red-500" : "text-slate-400"}`}>
                {description.length}/1000
              </span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a thorough, comprehensive overview of what tasks are required..."
              rows={4}
              maxLength={1000}
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                errors.description && isSubmitted 
                  ? "border-red-500 bg-red-50/10 focus:ring-red-500/10" 
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:border-blue-500 focus:ring-blue-500/10"
              } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 resize-none`}
            />
            {errors.description && isSubmitted && (
              <p className="text-[10px] font-semibold text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Project selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Project <span className="text-red-500">*</span>
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="" disabled>Select project...</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              {errors.projectId && isSubmitted && (
                <p className="text-[10px] font-semibold text-red-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" /> {errors.projectId}
                </p>
              )}
            </div>

            {/* Assignee selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Assignee <span className="text-red-500">*</span>
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="" disabled>Select teammate...</option>
                {teamMembers.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                ))}
              </select>
              {errors.assigneeId && isSubmitted && (
                <p className="text-[10px] font-semibold text-red-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" /> {errors.assigneeId}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Done">Done</option>
              </select>
            </div>

            {/* Priority selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Due date */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Due Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border ${
                  errors.dueDate && isSubmitted 
                    ? "border-red-500 bg-red-50/10 focus:ring-red-500/10" 
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:border-blue-500 focus:ring-blue-500/10"
                } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2`}
              />
            </div>
            {errors.dueDate && isSubmitted && (
              <p className="text-[10px] font-semibold text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.dueDate}
              </p>
            )}
          </div>

          {/* Labels list input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              <span>Labels (separated by commas)</span>
            </label>
            <input
              type="text"
              value={labelsInput}
              onChange={(e) => setLabelsInput(e.target.value)}
              placeholder="e.g. Design, Frontend, Marketing, UI"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-blue-500/10"
            />
            <p className="text-[10px] text-slate-400 mt-1">Type multiple labels divided by comma characters.</p>
          </div>

          {/* Buttons Footer Actions */}
          <div className="flex justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold text-xs border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={isSubmitted && !isFormValid}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-lg shadow-xs cursor-pointer transition-all"
            >
              {taskToEdit ? "Save Changes" : "Create Task"}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
