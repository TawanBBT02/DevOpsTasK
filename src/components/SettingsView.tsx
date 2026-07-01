import React, { useState } from "react";
import { useTaskFlow } from "../context/TaskFlowContext";
import { 
  User, 
  Settings, 
  Bell, 
  Palette, 
  Check, 
  Moon, 
  Sun, 
  Layout, 
  AlertCircle 
} from "lucide-react";

export const SettingsView: React.FC = () => {
  const { currentUser, settings, updateProfile, updateSettings, showToast } = useTaskFlow();

  // Profile fields state
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [role, setRole] = useState(currentUser.role);
  const [profileError, setProfileError] = useState("");

  // Handler for saving profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");

    if (!name.trim()) {
      setProfileError("Profile name is required.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      setProfileError("Please enter a valid email address.");
      return;
    }
    if (!role.trim()) {
      setProfileError("Job title / Role is required.");
      return;
    }

    updateProfile(name.trim(), email.trim(), role.trim());
  };

  return (
    <div className="space-y-6 max-w-4xl" id="settings-view">
      
      {/* Title */}
      <div id="settings-header">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize your profile, task layouts, visual preferences, and dashboard styles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="settings-grid">
        
        {/* Left Side: Navigation Links & Profile quick card */}
        <div className="space-y-6" id="settings-left-col">
          {/* Quick Profile Summary Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs text-center">
            <div className="relative inline-block mb-3.5 mx-auto">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-full mx-auto object-cover ring-4 ring-blue-50 dark:ring-blue-950"
              />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{currentUser.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{currentUser.role}</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium truncate mt-1">{currentUser.email}</p>
          </div>

          {/* Quick Help box */}
          <div className="bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30 rounded-xl p-4">
            <h4 className="text-xs font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <span>Mock Workspace</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              TaskFlow handles all data locally in your browser cache. Changes persist immediately across dashboard widgets and boards!
            </p>
          </div>
        </div>

        {/* Right Side: Main Config Sections */}
        <div className="md:col-span-2 space-y-6" id="settings-right-col">
          
          {/* Section 1: Profile Details Form */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <User className="h-4.5 w-4.5 text-blue-600" />
              <span>Profile Details</span>
            </h2>

            <form onSubmit={handleSaveProfile} className="space-y-4" id="settings-profile-form">
              {profileError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200/50 rounded-lg text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Email address */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Job Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Job Title / Role</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Project Manager, Frontend Developer"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Save Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </section>

          {/* Section 2: UI Preferences */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Palette className="h-4.5 w-4.5 text-blue-600" />
              <span>UI & Layout Preferences</span>
            </h2>

            <div className="space-y-5">
              {/* Theme Selector (Light vs Dark) */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Visual Theme Mode</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Toggle between clean high-contrast light and slate dark styles.</p>
                </div>

                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200/50 dark:border-slate-800/80">
                  <button
                    onClick={() => updateSettings({ theme: "light" })}
                    className={`
                      inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all
                      ${settings.theme === "light" 
                        ? "bg-white dark:bg-slate-800 text-blue-600 shadow-xs" 
                        : "text-slate-500 hover:text-slate-800"
                      }
                    `}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    <span>Light</span>
                  </button>
                  <button
                    onClick={() => updateSettings({ theme: "dark" })}
                    className={`
                      inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all
                      ${settings.theme === "dark" 
                        ? "bg-white dark:bg-slate-800 text-blue-600 shadow-xs" 
                        : "text-slate-500 hover:text-slate-200"
                      }
                    `}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              {/* Color Profile Customizer (7 Colors) */}
              <div className="border-t border-slate-50 dark:border-slate-850 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Color Profile (7 Colors)</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Choose your primary brand identity and workspace accents.</p>
                  </div>

                  <div className="flex flex-wrap gap-2 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/80">
                    {[
                      { id: "blue" as const, name: "Blue", primaryHex: "#2563eb" },
                      { id: "purple" as const, name: "Purple", primaryHex: "#7c3aed" },
                      { id: "emerald" as const, name: "Emerald", primaryHex: "#059669" },
                      { id: "rose" as const, name: "Rose", primaryHex: "#e11d48" },
                      { id: "amber" as const, name: "Amber", primaryHex: "#d97706" },
                      { id: "teal" as const, name: "Teal", primaryHex: "#0d9488" },
                      { id: "indigo" as const, name: "Indigo", primaryHex: "#4f46e5" },
                    ].map((cp) => {
                      const isActive = (settings.colorProfile || "blue") === cp.id;
                      return (
                        <button
                          key={cp.id}
                          type="button"
                          onClick={() => {
                            updateSettings({ colorProfile: cp.id });
                            showToast(`Color profile switched to ${cp.name}!`, "success");
                          }}
                          className={`
                            relative flex items-center justify-center h-7 w-7 rounded-full transition-all cursor-pointer ring-offset-2 dark:ring-offset-slate-900
                            ${isActive ? "ring-2 ring-blue-500 scale-110" : "hover:scale-105 opacity-80 hover:opacity-100"}
                          `}
                          style={{ backgroundColor: cp.primaryHex }}
                          title={cp.name}
                        >
                          {isActive && (
                            <Check className="h-3.5 w-3.5 text-white drop-shadow-xs" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Layout Denseness Toggle (Comfortable vs Compact) */}
              <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-850 pt-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Compact List Density</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Choose between airy layouts and denser data density styles.</p>
                </div>

                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200/50 dark:border-slate-800/80">
                  <button
                    onClick={() => updateSettings({ layout: "comfortable" })}
                    className={`
                      inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all
                      ${settings.layout === "comfortable" 
                        ? "bg-white dark:bg-slate-800 text-blue-600 shadow-xs" 
                        : "text-slate-500 hover:text-slate-800"
                      }
                    `}
                  >
                    <span>Comfortable</span>
                  </button>
                  <button
                    onClick={() => updateSettings({ layout: "compact" })}
                    className={`
                      inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all
                      ${settings.layout === "compact" 
                        ? "bg-white dark:bg-slate-800 text-blue-600 shadow-xs" 
                        : "text-slate-500 hover:text-slate-200"
                      }
                    `}
                  >
                    <span>Compact</span>
                  </button>
                </div>
              </div>

            </div>
          </section>

          {/* Section 3: Notification Preferences (Visual Switch toggles only) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Bell className="h-4.5 w-4.5 text-blue-600" />
              <span>Notification Preferences (Visual only)</span>
            </h2>

            <div className="space-y-4">
              {/* Email Notifications */}
              <label className="flex items-center justify-between cursor-pointer py-1">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Email Notifications</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Receive digests of task assignments and project changes.</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => updateSettings({ emailNotifications: e.target.checked })}
                  className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                />
              </label>

              {/* Push Notifications */}
              <label className="flex items-center justify-between cursor-pointer border-t border-slate-50 dark:border-slate-850 pt-4 py-1">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Real-time Push Alerts</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Receive immediate system push updates on assignments.</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.pushNotifications}
                  onChange={(e) => updateSettings({ pushNotifications: e.target.checked })}
                  className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                />
              </label>

              {/* Weekly Digest */}
              <label className="flex items-center justify-between cursor-pointer border-t border-slate-50 dark:border-slate-850 pt-4 py-1">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Weekly Performance Report</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">A condensed recap of team board velocities and completion percentages.</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.weeklyDigest}
                  onChange={(e) => updateSettings({ weeklyDigest: e.target.checked })}
                  className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                />
              </label>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};
