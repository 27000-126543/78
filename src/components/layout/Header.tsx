import React, { useEffect, useState } from "react";
import { Bell, RefreshCw, Download, Filter, Calendar } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { useSafetyStore } from "../../store/useSafetyStore";
import { useChemicalStore } from "../../store/useChemicalStore";

interface HeaderProps {
  showFilters?: boolean;
  onRefresh?: () => void;
  onExport?: () => void;
  title?: string;
  onFilterChange?: (filters: { college: string; date: string }) => void;
}

export default function Header({
  showFilters, onRefresh, onExport, title, onFilterChange }: HeaderProps) {
  const { currentUser } = useAuthStore();
  const { hazards } = useSafetyStore();
  const { getLowStockChemicals } = useChemicalStore();
  const [now, setNow] = useState(new Date());
  const [selectedCollege, setSelectedCollege] = useState("全部学院");
  const [selectedDate, setSelectedDate] = useState("全部日期");

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const escalatedCount = hazards.filter((h) => h.escalated).length;
  const lowStockCount = getLowStockChemicals().length;
  const totalWarnings = escalatedCount + lowStockCount;

  const timeStr = now.toLocaleTimeString("zh-CN", { hour12: false });
  const dateStr = now.toLocaleDateString("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "long",
});

  return (
    <header className="h-16 bg-deep-600 border-b border-white/10 flex items-center px-6 gap-4">
      <div className="flex-1">
        {title ? (
          <h2 className="text-xl font-semibold text-white">{title}</h2>
        ) : (
          <>
            <p className="text-xs text-white/50">{dateStr}</p>
            <p className="font-display text-2xl font-bold text-primary-400">
              {timeStr}
            </p>
          </>
        )}
      </div>

      {showFilters && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-white/50" />
            <select
              value={selectedCollege}
              onChange={(e) => {
                const college = e.target.value;
                setSelectedCollege(college);
                onFilterChange?.({ college, date: selectedDate });
              }}
              className="input-field !py-1.5 !px-3 text-sm w-36"
            >
              <option>全部学院</option>
              <option>化学与分子工程学院</option>
              <option>物理与天文学院</option>
              <option>生命科学学院</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-white/50" />
            <select
              value={selectedDate}
              onChange={(e) => {
                const date = e.target.value;
                setSelectedDate(date);
                onFilterChange?.({ college: selectedCollege, date });
              }}
              className="input-field !py-1.5 !px-3 text-sm"
            >
              <option>全部日期</option>
              <option value={new Date().toISOString().slice(0, 10)}>今天</option>
              <option value={new Date(Date.now() - 86400000).toISOString().slice(0, 10)}>昨天</option>
              <option value={new Date(Date.now() - 86400000 * 7).toISOString().slice(0, 10)}>7天前</option>
              <option value={new Date(Date.now() - 86400000 * 30).toISOString().slice(0, 10)}>30天前</option>
            </select>
          </div>
          {onExport && (
            <button onClick={onExport} className="btn-secondary !py-1.5 !px-4 text-sm flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出报告
            </button>
          )}
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
            >
              <RefreshCw className="w-4 h-4 text-white/70 hover:text-white" />
            </button>
          )}
        </div>
      )}

      <div className="relative">
        <button className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all">
          <Bell className="w-5 h-5 text-white/70" />
          {totalWarnings > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-danger-500 text-[10px] font-bold text-white flex items-center justify-center badge-pulse">
              {totalWarnings}
            </span>
          )}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold">
          {currentUser?.name.charAt(0)}
        </div>
      </div>
    </header>
  );
}
