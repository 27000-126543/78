import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  Search,
  MapPin,
  Users,
  Clock,
  Sparkles,
  Calendar,
  X,
  CheckCircle,
  Ban,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import Header from "../../components/layout/Header";
import { useLabStore } from "../../store/useLabStore";
import { useAuthStore } from "../../store/useAuthStore";
import type { LabType } from "../../types";
import {
  cn,
  labTypeLabel,
  labTypeColor,
  formatDateTime,
  formatMoney,
} from "../../utils/helpers";

const labTypes: { value: LabType | "all"; label: string; color: string }[] = [
  { value: "all", label: "全部", color: "bg-white/10 text-white/70" },
  { value: "normal", label: "普通实验室", color: "bg-blue-500/20 text-blue-400" },
  { value: "precision", label: "精密实验室", color: "bg-primary-500/20 text-primary-400" },
  { value: "clean", label: "洁净实验室", color: "bg-emerald-500/20 text-emerald-400" },
];

export default function Labs() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const {
    labs,
    selectedType,
    setSelectedType,
    recommendLabs,
    createReservation,
    getVisibleReservations,
    cancelReservation,
    approveReservation,
    rejectReservation,
    confirmTrainingPassed,
    getPendingAdvisorReservations,
  } = useLabStore();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"browse" | "my" | "approval">("browse");
  const [showModal, setShowModal] = useState(false);
  const [selectedLab, setSelectedLab] = useState<string | null>(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [lastReservation, setLastReservation] = useState<{
    qrCode: string;
    labName: string;
    cost?: number;
    time: string;
  } | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReservationId, setRejectReservationId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const displayLabs = tab === "browse"
    ? labs
        .filter((l) => {
          if (selectedType !== "all" && l.type !== selectedType) return false;
          if (search && !l.name.includes(search) && !l.location.includes(search)) return false;
          return true;
        })
        .sort((a, b) => (a.currentOccupancy / a.capacity) - (b.currentOccupancy / b.capacity))
    : [];

  const myReservations = currentUser ? getVisibleReservations(currentUser) : [];
  const pendingAdvisorReservations = currentUser && currentUser.role === "advisor"
    ? getPendingAdvisorReservations(currentUser.id)
    : [];
  const recommendations = selectedType !== "all" ? recommendLabs(selectedType, 3) : [];

  const handleReserve = () => {
    if (!selectedLab || !startTime || !endTime || !currentUser) return;
    const start = new Date(startTime);
    const end = new Date(endTime);
    const hours = (end.getTime() - start.getTime()) / 3600000;
    const lab = labs.find((l) => l.id === selectedLab);
    if (!lab || hours <= 0) return;
    const totalCost = hours * lab.hourlyRate;
    const reservation = createReservation(
      {
        userId: currentUser.id,
        labId: selectedLab,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        totalCost,
        purpose: purpose || "科研实验",
      },
      lab.type,
      currentUser.cleanRoomCertified ?? false
    );
    if (reservation.qrCode) {
      setLastReservation({
        qrCode: reservation.qrCode,
        labName: lab.name,
        cost: reservation.status === "confirmed" ? totalCost : undefined,
        time: `${formatDateTime(start.toISOString())} - ${formatDateTime(end.toISOString())}`,
      });
    }
    setShowModal(false);
    setSelectedLab(null);
    setStartTime("");
    setEndTime("");
    setPurpose("");
  };

  const handleApprove = (id: string) => {
    approveReservation(id);
    showToast("审批通过");
  };

  const handleRejectConfirm = () => {
    if (!rejectReservationId || !rejectReason.trim()) return;
    rejectReservation(rejectReservationId, rejectReason.trim());
    setShowRejectModal(false);
    setRejectReservationId(null);
    setRejectReason("");
    showToast("已驳回");
  };

  const selectedLabInfo = selectedLab ? labs.find((l) => l.id === selectedLab) : null;

  const renderReservationTable = (reservations: typeof myReservations, showApprovalActions = false) => (
    <div className="glass-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>实验室</th>
            <th>类型</th>
            <th>时段</th>
            <th>费用</th>
            <th>用途</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((r) => {
            const lab = labs.find((l) => l.id === r.labId);
            const showCost = r.status === "confirmed" && r.totalCost !== undefined && r.totalCost > 0;
            const canShowQr = r.status === "confirmed" && r.qrCode;
            return (
              <tr key={r.id}>
                <td className="font-medium text-white">{lab?.name}</td>
                <td>
                  {lab && (
                    <span className={cn("tag border", labTypeColor(lab.type))}>
                      {labTypeLabel(lab.type)}
                    </span>
                  )}
                </td>
                <td className="text-white/70">
                  {formatDateTime(r.startTime)}
                  <br />
                  <span className="text-xs text-white/40">至 {formatDateTime(r.endTime)}</span>
                </td>
                <td className="font-display text-primary-400 font-semibold">
                  {showCost ? formatMoney(r.totalCost!) : "--"}
                </td>
                <td className="text-white/60">
                  <div>{r.purpose}</div>
                  {r.status === "rejected" && r.rejectReason && (
                    <div className="text-xs text-danger-400 mt-1">驳回原因：{r.rejectReason}</div>
                  )}
                </td>
                <td>
                  <div className="flex flex-col gap-1">
                    <span className={cn("tag",
                      r.status === "confirmed" ? "bg-success-500/20 text-success-400" :
                      r.status === "pending" || r.status === "pending_advisor" ? "bg-warning-500/20 text-warning-400" :
                      r.status === "pending_training" ? "bg-amber-500/20 text-amber-400" :
                      r.status === "rejected" ? "bg-danger-500/20 text-danger-400" :
                      r.status === "cancelled" ? "bg-white/10 text-white/40" :
                      "bg-white/10 text-white/60"
                    )}>
                      {r.status === "confirmed" ? "已确认" :
                       r.status === "pending" ? "待审核" :
                       r.status === "pending_advisor" ? "待导师审批" :
                       r.status === "pending_training" ? "待培训通过" :
                       r.status === "rejected" ? "已拒绝" :
                       r.status === "cancelled" ? "已取消" : "已完成"}
                    </span>
                    {r.status === "pending_training" && !currentUser?.cleanRoomCertified && (
                      <span className="text-xs text-amber-400">请先完成洁净室培训</span>
                    )}
                  </div>
                </td>
                <td>
                  <div className="flex gap-2 flex-wrap">
                    {showApprovalActions && r.status === "pending_advisor" && (
                      <>
                        <button
                          onClick={() => handleApprove(r.id)}
                          className="tag bg-success-500/20 text-success-400 cursor-pointer hover:bg-success-500/30"
                        >
                          <ThumbsUp className="w-3 h-3" /> 通过
                        </button>
                        <button
                          onClick={() => {
                            setRejectReservationId(r.id);
                            setRejectReason("");
                            setShowRejectModal(true);
                          }}
                          className="tag bg-danger-500/20 text-danger-400 cursor-pointer hover:bg-danger-500/30"
                        >
                          <ThumbsDown className="w-3 h-3" /> 驳回
                        </button>
                      </>
                    )}
                    {!showApprovalActions && canShowQr && (
                      <button
                        onClick={() => {
                          const labInfo = labs.find((l) => l.id === r.labId);
                          setLastReservation({
                            qrCode: r.qrCode!,
                            labName: labInfo?.name || "",
                            cost: r.status === "confirmed" ? r.totalCost : undefined,
                            time: `${formatDateTime(r.startTime)} - ${formatDateTime(r.endTime)}`,
                          });
                        }}
                        className="tag bg-primary-500/20 text-primary-400 cursor-pointer hover:bg-primary-500/30"
                      >
                        <CheckCircle className="w-3 h-3" /> 二维码
                      </button>
                    )}
                    {!showApprovalActions && r.status === "pending_training" && currentUser?.cleanRoomCertified && (
                      <button
                        onClick={() => {
                          confirmTrainingPassed(r.id);
                          showToast("已确认预约");
                        }}
                        className="tag bg-success-500/20 text-success-400 cursor-pointer hover:bg-success-500/30"
                      >
                        <CheckCircle className="w-3 h-3" /> 确认预约
                      </button>
                    )}
                    {!showApprovalActions && (r.status === "confirmed" || r.status === "pending" || r.status === "pending_advisor" || r.status === "pending_training") && (
                      <button
                        onClick={() => cancelReservation(r.id)}
                        className="tag bg-danger-500/20 text-danger-400 cursor-pointer hover:bg-danger-500/30"
                      >
                        <Ban className="w-3 h-3" /> 取消
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
          {reservations.length === 0 && (
            <tr>
              <td colSpan={7} className="text-center py-12 text-white/40">
                暂无预约记录
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="实验室预约" />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setTab("browse")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "browse"
                ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            预约实验室
          </button>
          <button
            onClick={() => setTab("my")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "my"
                ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            我的预约 ({myReservations.length})
          </button>
          {currentUser?.role === "advisor" && (
            <button
              onClick={() => setTab("approval")}
              className={cn(
                "px-5 py-2 rounded-xl text-sm font-medium transition-all",
                tab === "approval"
                  ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              )}
            >
              待我审批 ({pendingAdvisorReservations.length})
            </button>
          )}
        </div>

        {tab === "browse" ? (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="flex gap-1 p-1 rounded-xl bg-white/5">
                {labTypes.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setSelectedType(t.value)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm transition-all",
                      selectedType === t.value
                        ? "bg-primary-500 text-white"
                        : "text-white/60 hover:text-white"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  placeholder="搜索实验室名称或位置..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {recommendations.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-primary-400" />
                  <h3 className="text-sm font-medium text-white/80">智能推荐</h3>
                  <span className="text-xs text-white/40">基于当前空闲度与历史数据</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendations.slice(0, 3).map((lab, idx) => (
                    <div
                      key={lab.id}
                      className="glass-card glow-border overflow-hidden cursor-pointer group hover:scale-[1.02] transition-all"
                      onClick={() => {
                        setSelectedLab(lab.id);
                        setShowModal(true);
                      }}
                    >
                      <div className="relative h-32 overflow-hidden">
                        <img src={lab.image} alt={lab.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute top-3 right-3">
                          <span className="tag bg-primary-500/30 text-primary-300 backdrop-blur-sm">
                            推荐 #{idx + 1}
                          </span>
                        </div>
                        <div className="absolute top-3 left-3">
                          <span className={cn("tag border", labTypeColor(lab.type))}>
                            {labTypeLabel(lab.type)}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <h4 className="font-medium text-white mb-2">{lab.name}</h4>
                        <div className="flex items-center gap-4 text-xs text-white/50">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{lab.location}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="font-display text-lg font-bold text-primary-400">
                            {formatMoney(lab.hourlyRate)}<span className="text-xs text-white/40 font-normal">/小时</span>
                          </span>
                          <span className="text-xs text-white/40">
                            空闲度 {Math.round((1 - lab.currentOccupancy / lab.capacity) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayLabs.map((lab) => {
                const occupancyPct = Math.round((lab.currentOccupancy / lab.capacity) * 100);
                return (
                  <div key={lab.id} className="glass-card overflow-hidden hover:glow-border transition-all duration-300 group">
                    <div className="relative h-40 overflow-hidden">
                      <img src={lab.image} alt={lab.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-deep-500 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3">
                        <span className={cn("tag border", labTypeColor(lab.type))}>
                          {labTypeLabel(lab.type)}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h4 className="font-semibold text-white">{lab.name}</h4>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="flex items-center gap-4 text-sm text-white/60">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{lab.location}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-white/60">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{lab.currentOccupancy}/{lab.capacity} 人</span>
                        <span className="font-display text-primary-400 font-semibold">{formatMoney(lab.hourlyRate)}/h</span>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-white/40">占用率</span>
                          <span className="text-white/70">{occupancyPct}%</span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className={cn(
                              "progress-fill",
                              occupancyPct > 80 && "bg-gradient-to-r from-danger-500 to-warning-500",
                              occupancyPct > 60 && occupancyPct <= 80 && "bg-gradient-to-r from-warning-500 to-yellow-400"
                            )}
                            style={{ width: `${occupancyPct}%` }}
                          />
                        </div>
                      </div>
                      <p className="text-xs text-white/40 leading-relaxed">准入：{lab.accessRules}</p>
                      <button
                        onClick={() => {
                          setSelectedLab(lab.id);
                          setShowModal(true);
                        }}
                        className="btn-primary w-full"
                      >
                        立即预约
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : tab === "approval" ? (
          renderReservationTable(pendingAdvisorReservations, true)
        ) : (
          renderReservationTable(myReservations)
        )}
      </main>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 glass-card px-6 py-3 text-white text-sm shadow-lg">
          {toast}
        </div>
      )}

      {showModal && selectedLabInfo && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">预约 {selectedLabInfo.name}</h3>
                <p className="text-white/50 text-sm mt-1">{selectedLabInfo.location}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label-text">开始时间</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">结束时间</label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>
            <div className="mb-6">
              <label className="label-text">实验用途</label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                rows={3}
                placeholder="请简要描述实验用途..."
                className="input-field resize-none"
              />
            </div>
            <div className="glass-card p-4 mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">实验室单价</span>
                <span className="text-white">{formatMoney(selectedLabInfo.hourlyRate)}/小时</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-white/60">使用时长</span>
                <span className="text-white">
                  {startTime && endTime
                    ? `${Math.max(0, (new Date(endTime).getTime() - new Date(startTime).getTime()) / 3600000).toFixed(1)} 小时`
                    : "-- 小时"}
                </span>
              </div>
              <div className="border-t border-white/10 mt-3 pt-3 flex items-center justify-between">
                <span className="text-white/80">预估费用</span>
                <span className="font-display text-2xl font-bold text-primary-400">
                  {formatMoney(
                    startTime && endTime
                      ? Math.max(0, (new Date(endTime).getTime() - new Date(startTime).getTime()) / 3600000) * selectedLabInfo.hourlyRate
                      : 0
                  )}
                </span>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="btn-secondary">
                取消
              </button>
              <button
                onClick={handleReserve}
                disabled={!startTime || !endTime || new Date(endTime) <= new Date(startTime)}
                className="btn-primary"
              >
                确认预约
              </button>
            </div>
          </div>
        </div>
      )}

      {lastReservation && (
        <div className="modal-backdrop" onClick={() => setLastReservation(null)}>
          <div className="modal-content p-8 max-w-sm text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 rounded-full bg-success-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-success-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">预约成功！</h3>
            <p className="text-white/60 text-sm mb-6">{lastReservation.labName}</p>
            <div className="bg-white p-4 rounded-xl inline-block mb-4">
              <QRCodeSVG value={lastReservation.qrCode} size={180} level="H" />
            </div>
            <p className="text-xs text-white/40 mb-2 font-mono">{lastReservation.qrCode}</p>
            <div className="glass-card p-4 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">使用时段</span>
                <span className="text-white text-xs">{lastReservation.time}</span>
              </div>
              {lastReservation.cost !== undefined && (
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">费用</span>
                  <span className="font-display text-primary-400 font-bold">{formatMoney(lastReservation.cost)}</span>
                </div>
              )}
            </div>
            <button onClick={() => setLastReservation(null)} className="btn-primary w-full">
              完成
            </button>
          </div>
        </div>
      )}

      {showRejectModal && (
        <div className="modal-backdrop" onClick={() => { setShowRejectModal(false); setRejectReservationId(null); setRejectReason(""); }}>
          <div className="modal-content p-6 max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">驳回预约</h3>
                <p className="text-white/50 text-sm mt-1">请填写驳回原因</p>
              </div>
              <button onClick={() => { setShowRejectModal(false); setRejectReservationId(null); setRejectReason(""); }} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mb-6">
              <label className="label-text">驳回原因</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                placeholder="请输入驳回原因..."
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => { setShowRejectModal(false); setRejectReservationId(null); setRejectReason(""); }} className="btn-secondary">
                取消
              </button>
              <button
                onClick={handleRejectConfirm}
                disabled={!rejectReason.trim()}
                className="btn-primary bg-danger-500 hover:bg-danger-600"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
