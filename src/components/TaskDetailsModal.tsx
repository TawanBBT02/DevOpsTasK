import React, { useState } from "react";
import { useTaskFlow } from "../context/TaskFlowContext";
import { Task, TaskStatus, TaskPriority } from "../types";
import { 
  X, 
  Calendar, 
  User, 
  Tag, 
  MessageSquare, 
  Clock, 
  Trash2, 
  Edit3, 
  FolderOpen,
  Send,
  AlertCircle
} from "lucide-react";

interface TaskDetailsModalProps {
  onOpenEditTask: (task: Task) => void;
}

export const TaskDetailsModal: React.FC<TaskDetailsModalProps> = ({ onOpenEditTask }) => {
  const { 
    selectedTaskId, 
    setSelectedTaskId, 
    tasks, 
    projects, 
    teamMembers, 
    moveTask, 
    updateTask, 
    deleteTask, 
    addComment,
    currentUser
  } = useTaskFlow();

  const [commentText, setCommentText] = useState("");
  const COMMENT_LIMIT = 500;

  // Retrieve task details
  const task = tasks.find(t => t.id === selectedTaskId);
  if (!task) return null;

  const project = projects.find(p => p.id === task.projectId);
  const assignee = teamMembers.find(m => m.id === task.assigneeId);

  // Status and Priorities
  const statuses: TaskStatus[] = ["To Do", "In Progress", "Review", "Done"];
  const priorities: TaskPriority[] = ["Low", "Medium", "High", "Critical"];

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    moveTask(task.id, e.target.value as TaskStatus);
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateTask({
      ...task,
      priority: e.target.value as TaskPriority
    });
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (commentText.length > COMMENT_LIMIT) return;

    addComment(task.id, commentText.trim());
    setCommentText("");
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this task? This action cannot be undone.")) {
      deleteTask(task.id);
    }
  };

  // Build simulated activity timeline list
  const activityTimeline = [
    { text: "Sarah Johnson created this task", time: "July 1, 2026, 09:00 AM" },
    ...(task.comments.map(c => {
      const author = teamMembers.find(m => m.id === c.authorId)?.name || "Unknown Teammate";
      return {
        text: `${author} posted a comment: "${c.message.length > 50 ? c.message.substring(0, 50) + '...' : c.message}"`,
        time: new Date(c.timestamp).toLocaleString()
      };
    }))
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="task-details-overlay">
      {/* Click outside backdrop close handler */}
      <div className="fixed inset-0" onClick={() => setSelectedTaskId(null)} />

      {/* Modal Container */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col z-10" id="task-details-card">
        
        {/* Header toolbar */}
        <div className="flex h-14 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-900/20 uppercase tracking-wide">
              {project?.name || "Global Project"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Edit button */}
            <button
              onClick={() => {
                onOpenEditTask(task);
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              title="Edit Task"
              id="details-edit-btn"
            >
              <Edit3 className="h-4.5 w-4.5" />
            </button>

            {/* Delete button */}
            <button
              onClick={handleDelete}
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              title="Delete Task"
              id="details-delete-btn"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>

            {/* Divider */}
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

            {/* Close button */}
            <button
              onClick={() => setSelectedTaskId(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              id="details-close-btn"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" id="details-body">
          
          {/* Title and description */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {task.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap bg-slate-50/55 dark:bg-slate-950/25 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
              {task.description || <span className="italic text-slate-400">No description provided for this task.</span>}
            </p>
          </div>

          {/* Labels */}
          {task.labels.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Labels</span>
              <div className="flex flex-wrap gap-1.5">
                {task.labels.map(l => (
                  <span key={l} className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-2.5 py-1 rounded-md">
                    <Tag className="h-3 w-3 text-slate-400" />
                    <span>{l}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Config Selectors Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 dark:bg-slate-950/15 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
            
            {/* Status Select */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Status</label>
              <select
                value={task.status}
                onChange={handleStatusChange}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                {statuses.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Priority Select */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Priority</label>
              <select
                value={task.priority}
                onChange={handlePriorityChange}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                {priorities.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Assignee Details */}
            <div className="space-y-1 border-t border-slate-200/50 dark:border-slate-800/50 sm:border-t-0 pt-3 sm:pt-0">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Assignee</label>
              {assignee ? (
                <div className="flex items-center gap-2.5 py-0.5">
                  <img src={assignee.avatar} alt={assignee.name} referrerPolicy="no-referrer" className="h-7 w-7 rounded-full object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-250 truncate">{assignee.name}</p>
                    <p className="text-[10px] text-slate-450 truncate">{assignee.role}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic py-1">No member assigned.</p>
              )}
            </div>

            {/* Due date details */}
            <div className="space-y-1 border-t border-slate-200/50 dark:border-slate-800/50 sm:border-t-0 pt-3 sm:pt-0">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Due Date</label>
              <div className="flex items-center gap-2 py-1 text-xs text-slate-850 dark:text-slate-250 font-semibold">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>{task.dueDate}</span>
              </div>
            </div>

          </div>

          {/* Activity / Comment section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <span>Discussion ({task.comments.length})</span>
            </h3>

            {/* Comments Timeline */}
            <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
              {task.comments.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50/25 dark:bg-slate-950/10 rounded-lg">
                  No comments yet. Start the conversation below!
                </p>
              ) : (
                task.comments.map((comment) => {
                  const author = teamMembers.find(m => m.id === comment.authorId);
                  return (
                    <div key={comment.id} className="flex gap-3 text-xs bg-slate-50/45 dark:bg-slate-950/15 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                      <img 
                        src={author?.avatar || "https://ui-avatars.com/api/?name=Teammate"} 
                        alt={author?.name} 
                        referrerPolicy="no-referrer"
                        className="h-6.5 w-6.5 rounded-full object-cover shrink-0 mt-0.5"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-850 dark:text-white truncate">{author?.name || "Teammate"}</span>
                          <span className="text-[9px] text-slate-400 font-medium shrink-0">{new Date(comment.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-650 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
                          {comment.message}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Post comment input */}
            <form onSubmit={handlePostComment} className="space-y-2 pt-2" id="comments-form">
              <div className="relative">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ask a question or post progress updates..."
                  rows={2}
                  maxLength={COMMENT_LIMIT}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 resize-none"
                />
              </div>
              
              <div className="flex justify-between items-center text-[10px]">
                <span className={`font-semibold ${commentText.length > COMMENT_LIMIT * 0.9 ? "text-red-500" : "text-slate-400"}`}>
                  {commentText.length} / {COMMENT_LIMIT} characters
                </span>
                
                <button
                  type="submit"
                  disabled={!commentText.trim() || commentText.length > COMMENT_LIMIT}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-[10px] uppercase tracking-wide transition-all cursor-pointer"
                >
                  <Send className="h-3 w-3" />
                  <span>Comment</span>
                </button>
              </div>
            </form>
          </div>

          {/* Activity Timeline (Mock) */}
          <div className="space-y-3.5 border-t border-slate-100 dark:border-slate-800 pt-5">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span>Activity Timeline</span>
            </h3>

            <div className="relative pl-4 border-l border-slate-200 dark:border-slate-800 space-y-4" id="timeline-log">
              {activityTimeline.map((item, i) => (
                <div key={i} className="relative text-xs">
                  {/* Timeline dot */}
                  <span className="absolute -left-5.5 top-1.5 h-2.5 w-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
                  <div>
                    <p className="text-slate-700 dark:text-slate-300 font-medium">{item.text}</p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
