import React, { useState } from "react";
import { useTaskFlow } from "../context/TaskFlowContext";
import { X, AlertCircle } from "lucide-react";

interface ProjectFormModalProps {
  onClose: () => void;
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({ onClose }) => {
  const { addProject, showToast } = useTaskFlow();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setError("");

    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (name.length > 50) {
      setError("Project name cannot exceed 50 characters.");
      return;
    }

    if (description.length > 300) {
      setError("Project description cannot exceed 300 characters.");
      return;
    }

    addProject(name.trim(), description.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="project-form-overlay">
      <div className="fixed inset-0" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl w-full max-w-md z-10 flex flex-col" id="project-form-card">
        
        {/* Header */}
        <div className="flex h-14 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Create New Project
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" id="project-form">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200/50 rounded-lg text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Name input */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Project Name <span className="text-red-500">*</span>
              </label>
              <span className="text-[10px] text-slate-400 font-semibold">{name.length}/50</span>
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Marketing Launch, Android App"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              maxLength={50}
            />
          </div>

          {/* Description input */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Description</label>
              <span className="text-[10px] text-slate-400 font-semibold">{description.length}/300</span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a short, comprehensive objective statement..."
              rows={3}
              maxLength={300}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold text-xs border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || name.length > 50 || description.length > 300}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-lg shadow-xs cursor-pointer transition-all"
            >
              Create Project
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
