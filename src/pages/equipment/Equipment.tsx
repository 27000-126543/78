import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Cpu,
  Clock,
  Users,
  ScanLine,
  Play,
  Square,
  Zap,
  AlertCircle,
  X,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import Header from "../../components/layout/Header";
import { useEquipmentStore } from "../../store/useEquipmentStore";
import { useAuthStore } from "../../store/useAuthStore";
import {
  cn,
  formatDateTime,
  formatMoney,
  formatTime,
} from "../../utils/helpers";

const statusColor: Record<string, string> = {
  idle: "bg-success-500/20 text-success-400",
  running: "bg-primary-500/20 text-primary-400",
  maintenance: "bg-warning-500/20 text-warning-400",
};
const statusLabel: Record<string, string> = {
  idle: "空闲",
  running: "运行中",
  maintenance: "维护中",
};

export default function Equipment() {
  const { currentUser } = useAuthStore();
  const {
    equipments,
    usages,
    getUserUsages,
    scheduleUsage,
    startUsage,
    endUsage,
    recommendTimeSlots,
  } = useEquipmentStore();
  const [tab, setTab] = useState<"browse" | "usage">("browse");
  const [showSchedule, setShowSchedule] = useState<string | null>(null);
  const [showScan, setShowScan] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState("");

  const myUsages = currentUser ? getUserUsages(currentUser.id) : [];
  const activeUsages = myUsages.filter((u) => u.status === "active" || u.status === "scheduled");

  const handleSchedule = () => {
    if (!showSchedule || !selectedSlot || !currentUser) return;
    const start = new Date(selectedSlot);
    const end = new Date(start.getTime() + 2 * 3600000);
    scheduleUsage(showSchedule, currentUser.id, start.toISOString(), end.toISOString());
    setShowSchedule(null);
    setSelectedSlot("");
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="大型设备预约" />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setTab("browse")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "browse"
                ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            设备列表
          </button>
          <button
            onClick={() => setTab("usage")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "usage"
                ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            使用记录 ({activeUsages.length})
          </button>
        </div>

        {tab === "browse" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipments.map((eq) => (
              <div key={eq.id} className="glass-card overflow-hidden group hover:glow-border transition-all">
                <div className="relative h-44 overflow-hidden">
                  <img src={eq.image} alt={eq.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-500 via-deep-500/30 to-transparent" />
                  <div className="absolute top-3 right-3">
                    <span className={cn("tag", statusColor[eq.status])}>
                      {eq.status === "running" && <Zap className="w-3 h-3 animate-pulse" />}
                      {statusLabel[eq.status]}
                    </span>
                  </div>
                  <div className="absolute top-3 left-3">
                    <span className="tag bg-white/10 text-white/70 backdrop-blur-sm">{eq.category}</span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <h4 className="font-semibold text-white mb-1">{eq.name}</h4>
                    <p className="text-xs text-white/50">{eq.model}</p>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-xs text-white/50 leading-relaxed">{eq.description}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-card p-3">
                      <div className="flex items-center gap-1.5 text-white/40 text-xs mb-1">
                        <Cpu className="w-3 h-3" /> 负载
                      </div>
                      <p className="font-display text-lg font-bold text-white">{eq.currentLoad}%</p>
                      <div className="progress-bar mt-1.5 h-1">
                        <div className="progress-fill" style={{ width: `${eq.currentLoad}%` }} />
                      </div>
                    </div>
                    <div className="glass-card p-3">
                      <div className="flex items-center gap-1.5 text-white/40 text-xs mb-1">
                        <Users className="w-3 h-3" /> 排队
                      </div>
                      <p className="font-display text-lg font-bold text-white">{eq.queueCount}人</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div>
                      <span className="font-display text-lg font-bold text-primary-400">
                        {formatMoney(eq.hourlyRate)}
                      </span>
                      <span className="text-xs text-white/40"> /小时</span>
                    </div>
                    <div className="flex gap-2">
                      {eq.status !== "maintenance" && (
                        <>
                          {eq.status === "idle" && (
                            <button
                              onClick={() => setShowScan(eq.id)}
                              className="btn-secondary !py-2 !px-3 text-xs flex items-center gap-1.5"
                            >
                              <ScanLine className="w-3.5 h-3.5" /> 扫码上机
                            </button>
                          )}
                          <button
                            onClick={() => setShowSchedule(eq.id)}
                            className="btn-primary !py-2 !px-3 text-xs flex items-center gap-1.5"
                          >
                            <Clock className="w-3.5 h-3.5" /> 预约
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {activeUsages.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-white/80 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-400" /> 进行中
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeUsages.map((u) => {
                    const eq = equipments.find((e) => e.id === u.equipmentId);
                    return (
                      <div key={u.id} className="glass-card glow-border p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-white">{eq?.name}</h4>
                            <p className="text-xs text-white/50">{eq?.category}</p>
                          </div>
                          <span className={cn("tag",
                            u.status === "active" ? "bg-primary-500/20 text-primary-400" : "bg-warning-500/20 text-warning-400"
                          )}>
                            {u.status === "active" ? "使用中" : "待开始"}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                          <div>
                            <p className="text-white/40 text-xs">预约开始</p>
                            <p className="text-white">{formatDateTime(u.scheduledStart)}</p>
                          </div>
                          <div>
                            <p className="text-white/40 text-xs">实际开始</p>
                            <p className="text-white">{u.actualStart ? formatDateTime(u.actualStart) : "--"}</p>
                          </div>
                        </div>
                        {u.status === "scheduled" && (
                          <button
                            onClick={() => startUsage(u.id)}
                            className="btn-primary w-full flex items-center justify-center gap-2"
                          >
                            <Play className="w-4 h-4" /> 扫码开始使用
                          </button>
                        )}
                        {u.status === "active" && (
                          <div className="space-y-3">
                            <div className="glass-card p-3 flex items-center justify-between">
                              <span className="text-sm text-white/60 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-warning-400" />
                                超时15分钟自动释放并按实际使用计费
                              </span>
                            </div>
                            <button
                              onClick={() => endUsage(u.id)}
                              className="btn-danger w-full flex items-center justify-center gap-2"
                            >
                              <Square className="w-4 h-4" /> 结束使用并结算
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div>
              <h3 className="text-sm font-medium text-white/80 mb-3">历史记录</h3>
              <div className="glass-card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>设备</th>
                      <th>预约时段</th>
                      <th>实际使用</th>
                      <th>状态</th>
                      <th>费用</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myUsages.filter((u) => u.status === "completed" || u.status === "timeout").map((u) => {
                      const eq = equipments.find((e) => e.id === u.equipmentId);
                      return (
                        <tr key={u.id}>
                          <td className="font-medium text-white">{eq?.name}</td>
                          <td className="text-white/60">
                            {formatTime(u.scheduledStart)} - {formatTime(u.scheduledEnd)}
                          </td>
                          <td className="text-white/60">
                            {u.actualStart && u.actualEnd
                              ? `${Math.round((new Date(u.actualEnd).getTime() - new Date(u.actualStart).getTime()) / 60000)} 分钟`
                              : "--"}
                          </td>
                          <td>
                            <span className={cn("tag",
                              u.status === "completed" ? "bg-success-500/20 text-success-400" : "bg-danger-500/20 text-danger-400"
                            )}>
                              {u.status === "completed" ? "已完成" : "超时释放"}
                            </span>
                          </td>
                          <td className="font-display text-primary-400 font-semibold">{formatMoney(u.cost)}</td>
                        </tr>
                      );
                    })}
                    {myUsages.filter((u) => u.status === "completed" || u.status === "timeout").length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-12 text-white/40">暂无历史记录</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {showSchedule && (
        <div className="modal-backdrop" onClick={() => setShowSchedule(null)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-400" />
                  智能推荐时段
                </h3>
                <p className="text-white/50 text-sm mt-1">基于设备负载与排队人数</p>
              </div>
              <button onClick={() => setShowSchedule(null)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {recommendTimeSlots(showSchedule, 2).map((slot) => (
                <button
                  key={slot}
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    "p-4 rounded-xl border text-left transition-all",
                    selectedSlot === slot
                      ? "bg-primary-500/20 border-primary-500 text-white"
                      : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                  )}
                >
                  <p className="font-display font-semibold">{formatDateTime(slot)}</p>
                  <p className="text-xs text-white/40 mt-1">预计 2 小时</p>
                </button>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowSchedule(null)} className="btn-secondary">
                取消
              </button>
              <button onClick={handleSchedule} disabled={!selectedSlot} className="btn-primary">
                确认预约
              </button>
            </div>
          </div>
        </div>
      )}

      {showScan && (() => {
        const eq = equipments.find((e) => e.id === showScan);
        const usage = myUsages.find((u) => u.equipmentId === showScan && u.status === "scheduled");
        const code = usage?.id || `USE-${showScan}-${Date.now()}`;
        return (
          <div className="modal-backdrop" onClick={() => setShowScan(null)}>
            <div className="modal-content p-8 max-w-sm text-center" onClick={(e) => e.stopPropagation()}>
              <div className="w-14 h-14 rounded-full bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
                <ScanLine className="w-7 h-7 text-primary-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-1">扫码上机</h3>
              <p className="text-white/50 text-sm mb-6">{eq?.name}</p>
              <div className="bg-white p-4 rounded-xl inline-block mb-4">
                <QRCodeSVG value={code} size={180} level="H" />
              </div>
              <p className="text-xs text-white/40 mb-4 font-mono">{code}</p>
              <div className="glass-card p-3 mb-6">
                <p className="text-xs text-white/50 flex items-center justify-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-success-400" />
                  请在设备端扫描二维码开始使用
                </p>
              </div>
              <button onClick={() => setShowScan(null)} className="btn-secondary w-full">
                关闭
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
