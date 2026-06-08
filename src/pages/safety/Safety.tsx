import { useState } from "react";
import {
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
  AlertOctagon,
  MapPin,
  Clock,
  ScanLine,
  Plus,
  X,
  ChevronRight,
  TrendingUp,
  User,
} from "lucide-react";
import Header from "../../components/layout/Header";
import { useSafetyStore } from "../../store/useSafetyStore";
import { useAuthStore } from "../../store/useAuthStore";
import type { HazardLevel, HazardStatus } from "../../types";
import {
  cn,
  hazardLevelColor,
  hazardLevelLabel,
  formatDateTime,
  getCountdown,
} from "../../utils/helpers";

const presetPhotos = [
  { name: "设备故障", url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=broken%20laboratory%20equipment%20malfunction&image_size=square" },
  { name: "消防隐患", url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fire%20safety%20hazard%20blocked%20exit&image_size=square" },
  { name: "化学品泄漏", url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chemical%20spill%20laboratory%20floor&image_size=square" },
  { name: "电气问题", url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electrical%20wiring%20hazard%20laboratory&image_size=square" },
];

const levelOptions: { value: HazardLevel; label: string; color: string }[] = [
  { value: "low", label: "低危", color: "bg-success-500/20 text-success-400 border-success-500/30" },
  { value: "medium", label: "中危", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  { value: "high", label: "高危", color: "bg-warning-500/20 text-warning-400 border-warning-500/30" },
  { value: "critical", label: "严重", color: "bg-danger-500/20 text-danger-400 border-danger-500/30" },
];

function StatusDot({ status }: { status: HazardStatus }) {
  const colors: Record<HazardStatus, string> = {
    reported: "bg-warning-500",
    rectifying: "bg-primary-500",
    resolved: "bg-success-500",
    escalated: "bg-danger-500",
  };
  const labels: Record<HazardStatus, string> = {
    reported: "已上报",
    rectifying: "整改中",
    resolved: "已解决",
    escalated: "已升级",
  };
  return (
    <span className={cn("tag",
      status === "resolved" ? "bg-success-500/20 text-success-400" :
      status === "escalated" ? "bg-danger-500/20 text-danger-400" :
      status === "rectifying" ? "bg-primary-500/20 text-primary-400" :
      "bg-warning-500/20 text-warning-400"
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full", colors[status])} />
      {labels[status]}
    </span>
  );
}

export default function Safety() {
  const { currentUser } = useAuthStore();
  const {
    hazards,
    inspections,
    getActiveInspection,
    reportHazard,
    updateHazardStatus,
    resolveHazard,
    startInspection,
    checkpointScan,
  } = useSafetyStore();
  const [tab, setTab] = useState<"hazards" | "inspection">("hazards");
  const [showReport, setShowReport] = useState(false);
  const [showResolve, setShowResolve] = useState<string | null>(null);
  const [showPhoto, setShowPhoto] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formLevel, setFormLevel] = useState<HazardLevel>("medium");
  const [formLocation, setFormLocation] = useState("");
  const [formPhotoUrl, setFormPhotoUrl] = useState("");
  const [formResolution, setFormResolution] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const activeInspection = currentUser ? getActiveInspection(currentUser.id) : null;

  const handleReport = () => {
    if (!formTitle || !formLocation || !currentUser) return;
    reportHazard({
      title: formTitle,
      description: formDesc,
      level: formLevel,
      location: formLocation,
      reporterId: currentUser.id,
      deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
      assigneeId: "u4",
      photoUrl: formPhotoUrl || undefined,
    });
    setMessage({ type: "success", text: "隐患已上报" });
    setShowReport(false);
    setFormTitle(""); setFormDesc(""); setFormLevel("medium"); setFormLocation(""); setFormPhotoUrl("");
    setTimeout(() => setMessage(null), 2500);
  };

  const handleResolve = () => {
    if (!showResolve || !formResolution) return;
    resolveHazard(showResolve, formResolution);
    setMessage({ type: "success", text: "整改完成" });
    setShowResolve(null);
    setFormResolution("");
    setTimeout(() => setMessage(null), 2500);
  };

  const handleScan = (qr: string) => {
    if (!activeInspection) return;
    const result = checkpointScan(activeInspection.id, qr);
    setMessage({
      type: result.success ? "success" : "error",
      text: result.success ? "打卡成功" : result.message || "打卡失败",
    });
    setTimeout(() => setMessage(null), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="安全巡检" />
      <main className="flex-1 p-6 overflow-auto">
        {message && (
          <div className={cn(
            "fixed top-20 right-6 z-50 px-4 py-3 rounded-xl shadow-lg animate-count-up",
            message.type === "success" ? "bg-success-500/20 border border-success-500/30 text-success-400"
              : "bg-danger-500/20 border border-danger-500/30 text-danger-400"
          )}>
            <div className="flex items-center gap-2">
              {message.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {message.text}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setTab("hazards")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "hazards" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            隐患管理
          </button>
          <button
            onClick={() => setTab("inspection")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "inspection" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            巡检任务
          </button>
          {tab === "hazards" && currentUser && ["safetyOfficer", "dean", "labAdmin"].includes(currentUser.role) && (
            <button onClick={() => setShowReport(true)} className="btn-primary !py-2 ml-auto flex items-center gap-2">
              <Plus className="w-4 h-4" /> 上报隐患
            </button>
          )}
        </div>

        {tab === "hazards" ? (
          <>
            <div className="grid grid-cols-4 gap-4 mb-6">
              {(["reported", "rectifying", "resolved", "escalated"] as HazardStatus[]).map((s) => {
                const count = hazards.filter((h) => h.status === s).length;
                return (
                  <div key={s} className="stat-card !p-4">
                    <p className="text-xs text-white/50 mb-1">
                      {s === "reported" ? "已上报" : s === "rectifying" ? "整改中" : s === "resolved" ? "已解决" : "已升级"}
                    </p>
                    <p className="font-display text-3xl font-bold text-white">{count}</p>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {hazards.map((h) => {
                const cd = getCountdown(h.deadline);
                return (
                  <div key={h.id} className={cn(
                    "glass-card p-5 transition-all",
                    h.escalated && "ring-2 ring-danger-500/50"
                  )}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          h.level === "critical" ? "bg-danger-500/20" :
                          h.level === "high" ? "bg-warning-500/20" :
                          h.level === "medium" ? "bg-yellow-500/20" : "bg-success-500/20"
                        )}>
                          {h.level === "critical" ? <AlertOctagon className="w-5 h-5 text-danger-400" /> :
                           h.level === "high" ? <AlertTriangle className="w-5 h-5 text-warning-400" /> :
                           h.level === "medium" ? <ShieldAlert className="w-5 h-5 text-yellow-400" /> :
                           <CheckCircle className="w-5 h-5 text-success-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-semibold text-white">{h.title}</h4>
                            <span className={cn("tag border", hazardLevelColor(h.level))}>
                              {hazardLevelLabel(h.level)}
                            </span>
                            {h.escalated && (
                              <span className="tag bg-danger-500/20 text-danger-400 animate-pulse">
                                <TrendingUp className="w-3 h-3" /> 已升级学院
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-white/60 mb-2">{h.description}</p>
                          {h.photoUrl && (
                            <img
                              src={h.photoUrl}
                              alt="现场照片"
                              onClick={() => setShowPhoto(h.photoUrl!)}
                              className="max-w-40 rounded-lg cursor-pointer hover:opacity-80 transition-opacity mb-2"
                            />
                          )}
                          <div className="flex flex-wrap gap-4 text-xs text-white/40">
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{h.location}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />上报于 {formatDateTime(h.createdAt)}</span>
                            <span className="flex items-center gap-1"><User className="w-3 h-3" />上报人 {h.reporterId}</span>
                          </div>
                        </div>
                      </div>
                      <StatusDot status={h.status} />
                    </div>
                    {h.status !== "resolved" && (
                      <div className="glass-card p-3 mt-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-white/60">整改期限</span>
                          <span className={cn("font-semibold",
                            cd.expired ? "text-danger-400 animate-pulse" : "text-white"
                          )}>
                            {cd.label}
                          </span>
                        </div>
                      </div>
                    )}
                    {h.resolvedAt && (
                      <div className="glass-card p-3 mt-3 bg-success-500/5 border-success-500/20">
                        <p className="text-xs text-success-400">整改方案：{h.resolution}</p>
                      </div>
                    )}
                    <div className="flex gap-2 mt-4 justify-end">
                      {h.status === "reported" && (
                        <button
                          onClick={() => updateHazardStatus(h.id, "rectifying")}
                          className="tag bg-primary-500/20 text-primary-400 cursor-pointer hover:bg-primary-500/30"
                        >
                          开始整改
                        </button>
                      )}
                      {(h.status === "reported" || h.status === "rectifying") && (
                        <button
                          onClick={() => setShowResolve(h.id)}
                          className="tag bg-success-500/20 text-success-400 cursor-pointer hover:bg-success-500/30"
                        >
                          <CheckCircle className="w-3 h-3" /> 完成整改
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            {activeInspection ? (
              <div className="glass-card glow-border p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <ScanLine className="w-5 h-5 text-primary-400 animate-pulse" />
                      正在巡检
                    </h3>
                    <p className="text-white/50 text-sm mt-1">日期：{activeInspection.date}</p>
                  </div>
                  <span className="tag bg-primary-500/20 text-primary-400">
                    {activeInspection.checkpoints.filter((c) => c.checked).length}/{activeInspection.checkpoints.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {activeInspection.checkpoints.map((cp, idx) => (
                    <button
                      key={cp.qrCode}
                      onClick={() => handleScan(cp.qrCode)}
                      className={cn(
                        "w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left",
                        cp.checked
                          ? "bg-success-500/10 border-success-500/30"
                          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-primary-500/30"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                        cp.checked ? "bg-success-500 text-white" : "bg-white/10 text-white/60"
                      )}>
                        {cp.checked ? <CheckCircle className="w-5 h-5" /> : (idx + 1)}
                      </div>
                      <div className="flex-1">
                        <p className={cn("font-medium", cp.checked ? "text-success-400" : "text-white")}>{cp.name}</p>
                        <p className="text-xs text-white/40">
                          {cp.checked ? `打卡时间：${cp.time}` : "点击模拟扫码打卡"}
                        </p>
                      </div>
                      <ChevronRight className={cn("w-5 h-5", cp.checked ? "text-success-400" : "text-white/40")} />
                    </button>
                  ))}
                </div>
                {activeInspection.status === "completed" && (
                  <div className="mt-6 p-4 rounded-xl bg-success-500/10 border border-success-500/30 text-center">
                    <CheckCircle className="w-10 h-10 text-success-400 mx-auto mb-2" />
                    <p className="text-success-400 font-medium">本次巡检已全部完成</p>
                  </div>
                )}
              </div>
            ) : (
              currentUser && ["safetyOfficer", "dean", "labAdmin"].includes(currentUser.role) && (
                <div className="glass-card p-12 text-center">
                  <ShieldAlert className="w-16 h-16 text-white/20 mx-auto mb-4" />
                  <p className="text-white/60 mb-6">当前没有进行中的巡检任务</p>
                  <button
                    onClick={() =>
                      startInspection(currentUser.id, ["A101", "A102", "A区走廊", "B201", "B202", "化学品仓库"])
                    }
                    className="btn-primary"
                  >
                    开始今日巡检
                  </button>
                </div>
              )
            )}

            <div>
              <h3 className="text-sm font-medium text-white/80 mb-3">历史巡检</h3>
              <div className="glass-card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>日期</th>
                      <th>路线</th>
                      <th>进度</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inspections.map((i) => (
                      <tr key={i.id}>
                        <td className="text-white/70">{i.date}</td>
                        <td className="text-white/60 text-xs">{i.route.join(" → ")}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-24 progress-bar">
                              <div className="progress-fill" style={{ width: `${(i.checkpoints.filter(c => c.checked).length / i.checkpoints.length) * 100}%` }} />
                            </div>
                            <span className="text-xs text-white/50">
                              {i.checkpoints.filter(c => c.checked).length}/{i.checkpoints.length}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={cn("tag",
                            i.status === "completed" ? "bg-success-500/20 text-success-400" :
                            i.status === "in_progress" ? "bg-primary-500/20 text-primary-400" :
                            "bg-white/10 text-white/60"
                          )}>
                            {i.status === "completed" ? "已完成" : i.status === "in_progress" ? "进行中" : "待开始"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {showReport && (
        <div className="modal-backdrop" onClick={() => setShowReport(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning-400" /> 上报安全隐患
              </h3>
              <button onClick={() => setShowReport(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-text">隐患标题</label>
                <input
                  type="text" value={formTitle} onChange={(e) => setFormTitle(e.target.value)}
                  className="input-field" placeholder="简要描述隐患"
                />
              </div>
              <div>
                <label className="label-text">隐患位置</label>
                <input
                  type="text" value={formLocation} onChange={(e) => setFormLocation(e.target.value)}
                  className="input-field" placeholder="如：化学楼1楼A101"
                />
              </div>
              <div>
                <label className="label-text">危害等级</label>
                <div className="flex gap-2 flex-wrap">
                  {levelOptions.map((opt) => (
                    <button
                      key={opt.value} onClick={() => setFormLevel(opt.value)}
                      className={cn("tag border transition-all", opt.color,
                        formLevel === opt.value ? "ring-2 ring-offset-2 ring-offset-deep-500" : "opacity-60"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label-text">详细描述</label>
                <textarea
                  value={formDesc} onChange={(e) => setFormDesc(e.target.value)} rows={4}
                  className="input-field resize-none" placeholder="请详细描述隐患情况..."
                />
              </div>
              <div>
                <label className="label-text">现场照片（模拟）</label>
                {!formPhotoUrl && (
                  <p className="text-sm text-warning-400 mb-2">请选择现场照片</p>
                )}
                <div className="grid grid-cols-4 gap-3">
                  {presetPhotos.map((photo) => (
                    <button
                      key={photo.url}
                      onClick={() => setFormPhotoUrl(photo.url)}
                      className={cn(
                        "relative rounded-xl overflow-hidden border-2 transition-all aspect-square",
                        formPhotoUrl === photo.url
                          ? "border-primary-500 ring-2 ring-primary-500/30"
                          : "border-white/10 hover:border-primary-500/30"
                      )}
                    >
                      <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                      <div className={cn(
                        "absolute bottom-0 left-0 right-0 text-xs py-1 text-center",
                        formPhotoUrl === photo.url ? "bg-primary-500 text-white" : "bg-black/50 text-white/80"
                      )}>
                        {photo.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowReport(false)} className="btn-secondary">取消</button>
              <button onClick={handleReport} disabled={!formTitle || !formLocation} className="btn-primary">
                提交上报
              </button>
            </div>
          </div>
        </div>
      )}

      {showResolve && (
        <div className="modal-backdrop" onClick={() => setShowResolve(null)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-success-400" /> 完成整改
              </h3>
              <button onClick={() => setShowResolve(null)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-text">整改方案与结果</label>
                <textarea
                  value={formResolution} onChange={(e) => setFormResolution(e.target.value)} rows={5}
                  className="input-field resize-none" placeholder="请详细描述整改方案与完成情况..."
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowResolve(null)} className="btn-secondary">取消</button>
              <button onClick={handleResolve} disabled={!formResolution} className="btn-primary">
                确认完成
              </button>
            </div>
          </div>
        </div>
      )}

      {showPhoto && (
        <div className="modal-backdrop" onClick={() => setShowPhoto(null)}>
          <div className="relative max-w-3xl max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowPhoto(null)}
              className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={showPhoto}
              alt="现场照片"
              className="rounded-2xl max-w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
