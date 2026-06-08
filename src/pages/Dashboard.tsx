import { useEffect, useState } from "react";
import {
  FlaskConical,
  Cpu,
  FlaskRound,
  ShieldAlert,
  Wallet,
  TrendingUp,
  AlertTriangle,
  Activity,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
} from "recharts";
import Header from "../components/layout/Header";
import { generateDashboardStats } from "../mock/data";
import type { DashboardStats } from "../types";
import { cn, downloadReport } from "../utils/helpers";

function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  trend,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  unit?: string;
  trend?: number;
  color: string;
}) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const duration = 800;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="stat-card relative overflow-hidden group">
      <div className={cn("absolute -right-8 -top-8 w-24 h-24 rounded-full opacity-20 blur-2xl transition-transform group-hover:scale-125", color)} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", color)}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium",
              trend >= 0 ? "bg-success-500/20 text-success-400" : "bg-danger-500/20 text-danger-400"
            )}>
              <TrendingUp className={cn("w-3 h-3", trend < 0 && "rotate-180")} />
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <p className="text-white/50 text-sm mb-1">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className="font-display text-3xl font-bold text-white">{display}</span>
          {unit && <span className="text-white/50 text-sm">{unit}</span>}
        </div>
      </div>
    </div>
  );
}

const COLORS = ["#00D4AA", "#00B08E", "#1AB491", "#4DC4A9", "#80D4C1"];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>(() => generateDashboardStats());
  const [tick, setTick] = useState(0);
  const [college, setCollege] = useState("全部学院");
  const [date, setDate] = useState("全部日期");

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(generateDashboardStats(college, date));
      setTick((t) => t + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, [college, date]);

  const handleExport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      title: "月度实验效能分析报告",
      filters: { college, date },
      stats,
    };
    downloadReport(report, `实验效能报告_${new Date().toISOString().slice(0, 10)}.json`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        showFilters
        onFilterChange={(filters) => {
          setCollege(filters.college);
          setDate(filters.date);
          setStats(generateDashboardStats(filters.college, filters.date));
          setTick((t) => t + 1);
        }}
        onRefresh={() => { setStats(generateDashboardStats(college, date)); setTick((t) => t + 1); }}
        onExport={handleExport}
      />
      <main className="flex-1 p-6 space-y-6 overflow-auto">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-white">实时数据看板</h1>
            <p className="text-white/50 text-sm">每5秒自动刷新 · 数据综合展示</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
            <span className="text-xs text-success-400">实时同步中</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4" key={`stats-${tick}`}>
          <StatCard
            icon={FlaskConical}
            label="实验室占用率"
            value={stats.labOccupancy}
            unit="%"
            trend={5}
            color="bg-gradient-to-br from-blue-500 to-blue-700"
          />
          <StatCard
            icon={Cpu}
            label="设备利用率"
            value={stats.equipmentUtilization}
            unit="%"
            trend={3}
            color="bg-gradient-to-br from-primary-500 to-primary-700"
          />
          <StatCard
            icon={FlaskRound}
            label="低库存危化品"
            value={stats.chemicalLowStock}
            unit="种"
            trend={-1}
            color="bg-gradient-to-br from-warning-500 to-orange-700"
          />
          <StatCard
            icon={ShieldAlert}
            label="安全整改完成率"
            value={stats.safetyCompletionRate}
            unit="%"
            trend={8}
            color="bg-gradient-to-br from-success-500 to-emerald-700"
          />
          <StatCard
            icon={Wallet}
            label="经费执行率"
            value={stats.budgetExecution}
            unit="%"
            trend={2}
            color="bg-gradient-to-br from-purple-500 to-purple-700"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card glow-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">实验室占用趋势</h3>
                <p className="text-white/50 text-xs">今日各时段实验室占用率</p>
              </div>
              <Activity className="w-5 h-5 text-primary-400" />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.labOccupancyTrend}>
                <defs>
                  <linearGradient id="colorOcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4AA" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00D4AA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A2540",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#00D4AA"
                  strokeWidth={2}
                  fill="url(#colorOcc)"
                  name="占用率(%)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card glow-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">设备利用率</h3>
                <p className="text-white/50 text-xs">各设备当前负载情况</p>
              </div>
              <AlertTriangle className="w-5 h-5 text-warning-400" />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.equipmentUtilizationTrend}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {stats.equipmentUtilizationTrend.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A2540",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Legend
                  formatter={(value) => <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-card glow-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">危化品库存</h3>
                <p className="text-white/50 text-xs">当前库存 vs 安全线</p>
              </div>
              <FlaskRound className="w-5 h-5 text-warning-400" />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.chemicalStockData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={12}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A2540",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{value}</span>
                  )}
                />
                <Bar dataKey="stock" name="当前库存" fill="#00D4AA" radius={[0, 4, 4, 0]} />
                <Bar dataKey="threshold" name="安全线" fill="#FF6B35" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card glow-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">安全整改情况</h3>
                <p className="text-white/50 text-xs">各状态隐患数量</p>
              </div>
              <ShieldAlert className="w-5 h-5 text-danger-400" />
            </div>
            <div className="space-y-4 mt-4">
              {stats.safetyRectification.map((item) => {
                const pct = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;
                return (
                  <div key={item.name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-white/80">{item.name}</span>
                      <span className="text-xs text-white/50">
                        {item.completed}/{item.total} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className={cn(
                          "progress-fill",
                          item.name === "已升级" && "bg-gradient-to-r from-danger-500 to-danger-400",
                          item.name === "整改中" && "bg-gradient-to-r from-warning-500 to-yellow-400"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card glow-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">经费执行趋势</h3>
                <p className="text-white/50 text-xs">预算 vs 实际支出</p>
              </div>
              <Wallet className="w-5 h-5 text-purple-400" />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={stats.budgetTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A2540",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{value}</span>
                  )}
                />
                <Line type="monotone" dataKey="budget" name="预算" stroke="#a78bfa" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="spent" name="已支出" stroke="#00D4AA" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
