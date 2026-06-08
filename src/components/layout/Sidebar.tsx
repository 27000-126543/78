import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FlaskConical,
  Cpu,
  FlaskRound,
  ShieldAlert,
  FileSearch,
  Database,
  Wallet,
  Users,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { cn, roleLabel } from "../../utils/helpers";

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles: string[];
}

const navItems: NavItem[] = [
  {
    icon: LayoutDashboard,
    label: "首页大屏",
    path: "/dashboard",
    roles: ["student", "advisor", "labAdmin", "safetyOfficer", "dean"],
  },
  {
    icon: FlaskConical,
    label: "实验室预约",
    path: "/labs",
    roles: ["student", "advisor", "labAdmin", "dean"],
  },
  {
    icon: Cpu,
    label: "大型设备",
    path: "/equipment",
    roles: ["student", "advisor", "labAdmin", "dean"],
  },
  {
    icon: FlaskRound,
    label: "危化品管理",
    path: "/chemicals",
    roles: ["student", "advisor", "labAdmin", "safetyOfficer", "dean"],
  },
  {
    icon: ShieldAlert,
    label: "安全巡检",
    path: "/safety",
    roles: ["labAdmin", "safetyOfficer", "dean"],
  },
  {
    icon: Database,
    label: "实验数据",
    path: "/data",
    roles: ["student", "advisor", "dean"],
  },
  {
    icon: Wallet,
    label: "经费管理",
    path: "/budget",
    roles: ["advisor", "dean"],
  },
  {
    icon: Users,
    label: "用户管理",
    path: "/admin/users",
    roles: ["dean"],
  },
  {
    icon: Settings,
    label: "规则配置",
    path: "/admin/rules",
    roles: ["dean", "labAdmin"],
  },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuthStore();

  if (!currentUser) return null;

  const visibleItems = navItems.filter((item) =>
    item.roles.includes(currentUser.role)
  );

  return (
    <aside className="w-64 h-screen bg-deep-600 border-r border-white/10 flex flex-col sticky top-0">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <FlaskConical className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-white">
              LabOS
            </h1>
            <p className="text-xs text-white/50">智慧科研实验室</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
          location.pathname === item.path ||
          location.pathname.startsWith(item.path + "/");
          return (
            <div
              key={item.path}
              className={cn("sidebar-item", isActive && "active")}
              onClick={() => navigate(item.path)}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="glass-card p-4 mb-3">
          <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold">
            {currentUser.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {currentUser.name}
            </p>
            <span
              className={cn(
                "tag",
                currentUser.role === "student"
                  ? "bg-blue-500/20 text-blue-400"
                  : currentUser.role === "advisor"
                  ? "bg-primary-500/20 text-primary-400"
                  : currentUser.role === "safetyOfficer"
                  ? "bg-warning-500/20 text-warning-400"
                  : currentUser.role === "dean"
                  ? "bg-danger-500/20 text-danger-400"
                  : "bg-white/10 text-white/60"
              )}
            >
              {roleLabel(currentUser.role)}
            </span>
          </div>
        </div>
      </div>
      <button
        onClick={() => {
          logout();
          navigate("/login");
        }}
        className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-white/70 hover:text-danger-400 hover:bg-danger-500/10 transition-all text-sm"
      >
        <LogOut className="w-4 h-4" />
        退出登录
      </button>
    </div>
    </aside>
  );
}
