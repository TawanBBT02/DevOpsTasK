import React, { useState, useEffect } from "react";
import { useTaskFlow, ViewType } from "../context/TaskFlowContext";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Users, 
  ArrowRight, 
  Calendar, 
  Briefcase,
  ChevronRight,
  TrendingUp,
  Inbox
} from "lucide-react";

export const DashboardView: React.FC = () => {
  const { tasks, projects, teamMembers, setCurrentView, setSelectedProjectId } = useTaskFlow();
  const [isLoading, setIsLoading] = useState(true);

  // Simulate skeleton loader
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  // Compute stats
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === "Done").length;
  const inProgressTasks = tasks.filter(t => t.status === "In Progress").length;
  const reviewTasks = tasks.filter(t => t.status === "Review").length;
  const toDoTasks = tasks.filter(t => t.status === "To Do").length;
  const criticalTasks = tasks.filter(t => t.priority === "Critical" || t.priority === "High").length;

  // Upcoming deadlines (not done, sorted by date)
  const upcomingDeadlines = tasks
    .filter(t => t.status !== "Done" && t.dueDate)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 4);

  // Recent tasks added or modified
  const recentTasks = [...tasks].slice(-4).reverse();

  // Mock team activities
  const activities = [
    { id: 1, user: teamMembers[2] || teamMembers[0], action: "completed task", target: "Design homepage", time: "2 hours ago" },
    { id: 2, user: teamMembers[0], action: "created new project", target: "Mobile App Phase 2", time: "5 hours ago" },
    { id: 3, user: teamMembers[1] || teamMembers[0], action: "commented on", target: "QA testing", time: "1 day ago" },
    { id: 4, user: teamMembers[3] || teamMembers[0], action: "moved task to Review", target: "Implement navigation", time: "2 days ago" },
  ];

  const handleProjectClick = (projId: string) => {
    setSelectedProjectId(projId);
    setCurrentView("board");
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse p-1" id="dashboard-skeleton">
        {/* Skeleton Stat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 space-y-3">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
            </div>
          ))}
        </div>
        
        {/* Skeleton Grid content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5" />
            <div className="h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5" />
          </div>
          <div className="space-y-6">
            <div className="h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5" />
            <div className="h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="dashboard-welcome">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Workspace Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Here is a summary of your team's active tasks and progress.</p>
        </div>
        <div className="flex gap-2.5 shrink-0" id="dashboard-quick-actions">
          <button
            onClick={() => setCurrentView("board")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            <span>Open Board</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Numerical Analytics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" id="stats-grid">
        {/* Total Projects */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Active Projects</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white block">{projects.length}</span>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            <Briefcase className="h-5 w-5" />
          </div>
        </div>

        {/* Task Completion Rate */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Task Completion</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0}%</span>
              <span className="text-[10px] text-slate-400">({doneTasks}/{totalTasks})</span>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        {/* In Progress Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Work In Progress</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white block">{inProgressTasks}</span>
          </div>
          <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950 text-yellow-600 dark:text-yellow-400">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        {/* Critical Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Critical/High Priority</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white block">{criticalTasks}</span>
          </div>
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3" id="dashboard-main-content">
        
        {/* Left Side: Projects Progress & Recent Tasks */}
        <div className="lg:col-span-2 space-y-6" id="dashboard-left-col">
          
          {/* Projects progress list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-blue-600" />
                <span>Project Performance</span>
              </h2>
              <button 
                onClick={() => setCurrentView("projects")}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <span>All Projects</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-4">
              {projects.length === 0 ? (
                <div className="text-center py-6">
                  <Inbox className="h-8 w-8 text-slate-350 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">No active projects available.</p>
                </div>
              ) : (
                projects.map((proj) => {
                  const projectTasks = tasks.filter(t => t.projectId === proj.id);
                  const total = projectTasks.length;
                  const done = projectTasks.filter(t => t.status === "Done").length;
                  
                  return (
                    <div 
                      key={proj.id} 
                      onClick={() => handleProjectClick(proj.id)}
                      className="group border border-slate-100 dark:border-slate-800/60 rounded-xl p-4 hover:bg-slate-50/60 dark:hover:bg-slate-850/40 cursor-pointer transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {proj.name}
                          </h3>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">
                            {proj.description}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {proj.progress}%
                        </span>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden mb-2">
                        <div 
                          className="bg-blue-600 dark:bg-blue-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="font-medium">{total} total tasks • {done} completed</span>
                        <span className="text-blue-600 dark:text-blue-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          View Board &rarr;
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent tasks preview */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span>Recent Tasks</span>
              </h2>
              <button 
                onClick={() => setCurrentView("list")}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <span>View All Tasks</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentTasks.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500">
                  No tasks created yet. Click "Create Task" in the sidebar to start!
                </div>
              ) : (
                recentTasks.map((t) => {
                  const projName = projects.find(p => p.id === t.projectId)?.name || "Unknown Project";
                  const assignee = teamMembers.find(m => m.id === t.assigneeId);
                  
                  // Priority style
                  const priorityColors = {
                    Low: "bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-green-200/50 dark:border-green-900/35",
                    Medium: "bg-yellow-50 dark:bg-yellow-950/20 text-yellow-700 dark:text-yellow-400 border-yellow-200/50 dark:border-yellow-900/35",
                    High: "bg-orange-50 dark:bg-orange-950/20 text-orange-700 dark:text-orange-400 border-orange-200/50 dark:border-orange-900/35",
                    Critical: "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200/50 dark:border-red-900/35",
                  };

                  return (
                    <div key={t.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${priorityColors[t.priority]}`}>
                            {t.priority}
                          </span>
                          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 truncate">
                            {projName}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-250 truncate mt-1.5">
                          {t.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {/* Status chip */}
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium ${
                          t.status === "Done" ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300" :
                          t.status === "Review" ? "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300" :
                          t.status === "In Progress" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300" :
                          "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                        }`}>
                          {t.status}
                        </span>

                        {/* Assignee Avatar */}
                        {assignee && (
                          <img 
                            src={assignee.avatar} 
                            alt={assignee.name}
                            referrerPolicy="no-referrer"
                            className="h-6 w-6 rounded-full ring-1 ring-slate-200 dark:ring-slate-800"
                            title={assignee.name}
                          />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Upcoming Deadlines & Team Activity */}
        <div className="space-y-6" id="dashboard-right-col">
          
          {/* Upcoming Deadlines */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span>Upcoming Deadlines</span>
            </h2>

            <div className="space-y-3">
              {upcomingDeadlines.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No upcoming tasks due.</p>
              ) : (
                upcomingDeadlines.map((t) => {
                  const isOverdue = new Date(t.dueDate).getTime() < new Date().setHours(0,0,0,0);
                  return (
                    <div 
                      key={t.id} 
                      className={`p-3 rounded-lg border flex flex-col gap-1.5 ${
                        isOverdue 
                          ? "bg-red-50/50 dark:bg-red-950/10 border-red-100 dark:border-red-950/30" 
                          : "bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800"
                      }`}
                    >
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {t.title}
                      </h4>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 dark:text-slate-400">Due: {t.dueDate}</span>
                        {isOverdue ? (
                          <span className="text-red-600 dark:text-red-400 font-bold flex items-center gap-0.5">
                            <AlertTriangle className="h-3 w-3" /> Overdue
                          </span>
                        ) : (
                          <span className="text-slate-500">Active</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Team Activity summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-blue-600" />
              <span>Team Activity</span>
            </h2>

            <div className="space-y-4">
              {activities.map((act) => (
                <div key={act.id} className="flex gap-3 text-xs">
                  <img 
                    src={act.user.avatar} 
                    alt={act.user.name}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 dark:text-slate-200">
                      <span className="font-bold">{act.user.name}</span> {act.action} <span className="font-semibold text-blue-600 dark:text-blue-400">{act.target}</span>
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{act.time}</span>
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
