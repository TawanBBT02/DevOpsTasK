import React, { useState } from "react";
import { useTaskFlow } from "../context/TaskFlowContext";
import { Plus, Search, FolderKanban, CheckCircle, Clock, ArrowRight, FolderGit2, Users, Trash2 } from "lucide-react";

interface ProjectsViewProps {
  onOpenCreateProject: () => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ onOpenCreateProject }) => {
  const { projects, tasks, teamMembers, currentUser, deleteProject, setCurrentView, setSelectedProjectId } = useTaskFlow();
  const [projectSearch, setProjectSearch] = useState("");

  const filteredProjects = projects.filter(
    (proj) =>
      proj.name.toLowerCase().includes(projectSearch.toLowerCase()) ||
      proj.description.toLowerCase().includes(projectSearch.toLowerCase())
  );

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setCurrentView("board");
  };

  return (
    <div className="space-y-6" id="projects-view">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="projects-header">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage and track team projects and overall completion status.</p>
        </div>
        <button
          onClick={onOpenCreateProject}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer self-start sm:self-auto"
          id="create-project-btn-grid"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Search and Filters bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-4 shadow-xs" id="projects-toolbar">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
            placeholder="Search projects by name or description..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
            id="project-search-input"
          />
        </div>
      </div>

      {/* Grid of Projects */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl" id="projects-empty">
          <FolderGit2 className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No projects found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {projectSearch ? "No projects match your current keywords. Try another term or clear the filter." : "Get started by creating your very first project to stay organized."}
          </p>
          {!projectSearch && (
            <button
              onClick={onOpenCreateProject}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create first project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="projects-grid">
          {filteredProjects.map((proj) => {
            // Task count & complete tasks count
            const projectTasks = tasks.filter((t) => t.projectId === proj.id);
            const totalTasksCount = projectTasks.length;
            const completedTasksCount = projectTasks.filter((t) => t.status === "Done").length;
            
            return (
              <div
                key={proj.id}
                onClick={() => handleSelectProject(proj.id)}
                className="group relative bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800/70 rounded-2xl p-6 hover:shadow-lg dark:hover:border-slate-700 hover:border-slate-300/85 transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  {/* Icon and Name */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                      <FolderKanban className="h-5 w-5" />
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      {currentUser.role === "Project Manager" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Are you sure you want to delete project "${proj.name}" and all of its tasks? This action cannot be undone.`)) {
                              deleteProject(proj.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                          title="Delete Project"
                          id={`delete-project-${proj.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <span className="text-xs font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950/80 px-2.5 py-1 rounded-full border border-slate-100 dark:border-slate-800">
                        {proj.progress}% Done
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {proj.name}
                  </h3>
                  
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {proj.description}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80">
                  {/* Task Count Indicator */}
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4">
                    <span className="font-semibold flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                      {completedTasksCount}/{totalTasksCount} Tasks
                    </span>
                    <span className="font-medium flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {totalTasksCount - completedTasksCount} Pending
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden mb-5">
                    <div
                      className="bg-blue-600 dark:bg-blue-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>

                  {/* Team Members List */}
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2 overflow-hidden">
                      {teamMembers.slice(0, 3).map((member) => (
                        <img
                          key={member.id}
                          src={member.avatar}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900 object-cover"
                          title={member.name}
                        />
                      ))}
                      {teamMembers.length > 3 && (
                        <div className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-400 ring-2 ring-white dark:ring-slate-900">
                          +{teamMembers.length - 3}
                        </div>
                      )}
                    </div>

                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span>Open Board</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
