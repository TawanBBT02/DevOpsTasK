import React, { useState } from "react";
import { useTaskFlow, ViewType } from "../context/TaskFlowContext";
import { 
  Menu, 
  Search, 
  X, 
  Bell, 
  Settings, 
  User, 
  ChevronDown, 
  LogOut,
  FolderOpen,
  Sun,
  Moon
} from "lucide-react";

interface HeaderProps {
  onOpenSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSidebar }) => {
  const { 
    currentUser, 
    setCurrentView, 
    projects, 
    selectedProjectId, 
    setSelectedProjectId, 
    searchQuery, 
    setSearchQuery,
    logout,
    settings,
    updateSettings
  } = useTaskFlow();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Mock notifications
  const notifications = [
    { id: 1, text: "David Chen assigned 'Implement navigation' to you", time: "2 hours ago", read: false },
    { id: 2, text: "Sarah Johnson commented on 'Design homepage'", time: "4 hours ago", read: false },
    { id: 3, text: "Welcome to TaskFlow! Get started by exploring boards", time: "1 day ago", read: true },
  ];

  const handleProjectFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedProjectId(e.target.value);
  };

  const handleProfileNav = (view: ViewType) => {
    setCurrentView(view);
    setIsProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 md:px-6 transition-colors" id="app-header">
      
      {/* Mobile Hamburger & Logo */}
      <div className="flex items-center gap-3 md:gap-0" id="header-left">
        <button 
          onClick={onOpenSidebar}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
          id="hamburger-btn"
        >
          <Menu className="h-5.5 w-5.5" />
        </button>

        {/* Small mobile logo indicator */}
        <div className="flex items-center gap-2 md:hidden" id="mobile-logo">
          <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
            TF
          </div>
          <span className="text-sm font-bold text-slate-900 dark:text-white">TaskFlow</span>
        </div>
      </div>

      {/* Global Context Search & Filters */}
      <div className="hidden sm:flex flex-1 max-w-2xl mx-4 items-center gap-4" id="header-center">
        {/* Search */}
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title, label, or description..."
            className="w-full pl-9 pr-9 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
            id="global-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              id="clear-search-btn"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Project Context Quick Filter */}
        <div className="relative flex items-center gap-1.5 shrink-0" id="project-context-filter">
          <FolderOpen className="h-4 w-4 text-slate-400" />
          <select
            value={selectedProjectId}
            onChange={handleProjectFilterChange}
            className="text-xs font-medium text-slate-700 dark:text-slate-300 bg-transparent pr-8 pl-1 py-1 cursor-pointer focus:outline-none rounded hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors appearance-none border-none"
            id="project-selector-dropdown"
          >
            <option value="all">All Projects</option>
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id}>
                {proj.name}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-0 flex items-center text-slate-400">
            <ChevronDown className="h-3 w-3" />
          </div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3.5" id="header-right">
        {/* Mobile Search Icon (only visible on smallest mobile) */}
        <div className="sm:hidden">
          <button 
            onClick={() => setCurrentView("board")}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Go to board search"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsProfileOpen(false);
            }}
            className={`
              relative rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors
              ${isNotificationsOpen ? "bg-slate-100 dark:bg-slate-800 text-slate-900" : ""}
            `}
            id="notifications-bell"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
          </button>

          {/* Notifications Dropdown */}
          {isNotificationsOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setIsNotificationsOpen(false)} />
              <div className="absolute right-0 mt-2.5 w-80 z-40 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-2" id="notifications-dropdown">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">Notifications</span>
                  <span className="text-[10px] font-medium bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                    2 New
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3.5 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors flex gap-2">
                      <div className="h-2 w-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                      <div>
                        <p className="text-xs text-slate-800 dark:text-slate-200">{n.text}</p>
                        <span className="text-[10px] text-slate-400 block mt-1">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button 
          onClick={() => updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={`Switch to ${settings.theme === "dark" ? "light" : "dark"} mode`}
          id="header-theme-toggle-btn"
        >
          {settings.theme === "dark" ? (
            <Sun className="h-5 w-5 text-amber-500" />
          ) : (
            <Moon className="h-5 w-5 text-slate-600" />
          )}
        </button>

        {/* Quick Settings Shortcut */}
        <button 
          onClick={() => setCurrentView("settings")}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Settings"
          id="header-settings-btn"
        >
          <Settings className="h-5 w-5" />
        </button>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotificationsOpen(false);
            }}
            className="flex items-center gap-2 focus:outline-none"
            id="profile-dropdown-btn"
          >
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800 cursor-pointer"
            />
          </button>

          {/* Profile Dropdown Menu */}
          {isProfileOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setIsProfileOpen(false)} />
              <div className="absolute right-0 mt-2.5 w-56 z-40 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1.5" id="profile-dropdown">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-400">Signed in as</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-0.5">{currentUser.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentUser.email}</p>
                </div>
                
                <div className="p-1">
                  <button 
                    onClick={() => handleProfileNav("settings")}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    <span>My Profile</span>
                  </button>
                  
                  <button 
                    onClick={() => handleProfileNav("settings")}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    <span>Preferences</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 p-1 mt-1">
                  <button 
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
