import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export function formatMoney(amount: number): string {
  return `¥${amount.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
  })}`;
}

export function roleLabel(role: string): string {
  const map: Record<string, string> = {
    student: "学生",
    advisor: "导师",
    labAdmin: "实验室管理员",
    safetyOfficer: "安全员",
    dean: "院长",
  };
  return map[role] || role;
}

export function roleColor(role: string): string {
  const map: Record<string, string> = {
    student: "bg-blue-500/20 text-blue-400",
    advisor: "bg-primary-500/20 text-primary-400",
    labAdmin: "bg-purple-500/20 text-purple-400",
    safetyOfficer: "bg-warning-500/20 text-warning-400",
    dean: "bg-danger-500/20 text-danger-400",
  };
  return map[role] || "bg-white/10 text-white/60";
}

export function labTypeLabel(type: string): string {
  const map: Record<string, string> = {
    normal: "普通实验室",
    precision: "精密实验室",
    clean: "洁净实验室",
  };
  return map[type] || type;
}

export function labTypeColor(type: string): string {
  const map: Record<string, string> = {
    normal: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    precision: "bg-primary-500/20 text-primary-400 border-primary-500/30",
    clean: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  };
  return map[type] || "";
}

export function hazardLevelLabel(level: string): string {
  const map: Record<string, string> = {
    low: "低危",
    medium: "中危",
    high: "高危",
    critical: "严重",
  };
  return map[level] || level;
}

export function hazardLevelColor(level: string): string {
  const map: Record<string, string> = {
    low: "bg-success-500/20 text-success-400 border-success-500/30",
    medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    high: "bg-warning-500/20 text-warning-400 border-warning-500/30",
    critical: "bg-danger-500/20 text-danger-400 border-danger-500/30",
  };
  return map[level] || "";
}

export function securityLevelLabel(level: string): string {
  const map: Record<string, string> = {
    public: "公开",
    internal: "内部",
    confidential: "涉密",
    secret: "绝密",
  };
  return map[level] || level;
}

export function securityLevelColor(level: string): string {
  const map: Record<string, string> = {
    public: "bg-success-500/20 text-success-400",
    internal: "bg-blue-500/20 text-blue-400",
    confidential: "bg-warning-500/20 text-warning-400",
    secret: "bg-danger-500/20 text-danger-400",
  };
  return map[level] || "";
}

export function getCountdown(deadline: string): {
  days: number;
  hours: number;
  expired: boolean;
  label: string;
} {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, expired: true, label: "已超期" };
  const days = Math.floor(diff / (1000 / 60 / 60 / 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return {
    days,
    hours,
    expired: false,
    label: `${days}天${hours}小时`,
  };
}

export function downloadReport(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
