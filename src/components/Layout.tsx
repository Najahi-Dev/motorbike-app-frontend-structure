// ============================================
// Main App Layout - Sidebar + Content Area
// ============================================

import { useState } from "react";
import {
  LayoutDashboard,
  Bike,
  ShoppingCart,
  Receipt,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { cn } from "@/utils/cn";

export type Screen = "dashboard" | "inventory" | "sales" | "expenses";

interface LayoutProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  children: React.ReactNode;
}

const navItems: { id: Screen; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory", icon: Bike },
  { id: "sales", label: "Sales", icon: ShoppingCart },
  { id: "expenses", label: "Expenses", icon: Receipt },
];

export function Layout({ activeScreen, onNavigate, children }: LayoutProps) {
  const { currentUser, logout } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden modal-overlay-enter"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gradient-to-b from-[#0f1f33] to-[#1e3a5f] shadow-xl",
          "transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm">
            <Bike size={22} className="text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white tracking-tight">
              MotoManager
            </h1>
            <p className="text-[10px] text-blue-200/80 uppercase tracking-widest">
              Showroom System
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/60 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "group w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                  "transition-all duration-200",
                  isActive
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-white/60 hover:bg-white/8 hover:text-white/90",
                )}
              >
                <item.icon
                  size={20}
                  className={cn(
                    "transition-all duration-200",
                    isActive
                      ? "text-blue-300"
                      : "text-white/40 group-hover:text-blue-300/70",
                  )}
                />
                {item.label}
                {isActive && (
                  <div className="ml-auto h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-sm font-bold">
              {currentUser?.name?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {currentUser?.name}
              </p>
              <p className="text-[11px] text-blue-200/60 capitalize">
                {currentUser?.role}
              </p>
            </div>
            <button
              onClick={logout}
              className="rounded-lg p-2 text-white/40 hover:bg-white/10 hover:text-red-300 transition-all duration-200"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-3 lg:px-6 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu size={22} />
          </button>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-slate-900 capitalize">
              {activeScreen}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden sm:inline">{currentUser?.email}</span>
            <Badge role={currentUser?.role || "staff"} />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="page-transition">{children}</div>
        </main>
      </div>
    </div>
  );
}

function Badge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    admin: "bg-purple-100 text-purple-700",
    manager: "bg-blue-100 text-blue-700",
    staff: "bg-slate-100 text-slate-700",
  };
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-semibold capitalize",
        colors[role] || colors.staff,
      )}
    >
      {role}
    </span>
  );
}
