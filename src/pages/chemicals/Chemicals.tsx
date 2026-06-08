import { useState } from "react";
import {
  FlaskRound,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  CheckCircle,
  X,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import Header from "../../components/layout/Header";
import { useChemicalStore } from "../../store/useChemicalStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useDataStore } from "../../store/useDataStore";
import { cn, hazardLevelColor, hazardLevelLabel, formatDateTime, formatMoney } from "../../utils/helpers";
import { mockUsers } from "../../mock/data";

export default function Chemicals() {
  const { currentUser } = useAuthStore();
  const {
    chemicals,
    purchaseRequests,
    getLowStockChemicals,
    getVisibleRecords,
    stockIn,
    stockOut,
    createPurchaseRequest,
    approvePurchase,
    rejectPurchase,
    getPendingAdvisorPurchase,
    getAllPendingAdvisorPurchase,
    getPendingDirectorPurchase,
  } = useChemicalStore();
  const [purchaseTab, setPurchaseTab] = useState<"advisor" | "director">("advisor");
  const { getUserProjects } = useDataStore();
  const [tab, setTab] = useState<"stock" | "records" | "purchase">("stock");
  const [showStockIn, setShowStockIn] = useState<string | null>(null);
  const [showStockOut, setShowStockOut] = useState<string | null>(null);
  const [formQty, setFormQty] = useState("");
  const [formProject, setFormProject] = useState("");
  const [formRemark, setFormRemark] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const lowStock = getLowStockChemicals();
  const myProjects = currentUser ? getUserProjects(currentUser.id, currentUser.role) : [];
  const visibleRecords = currentUser ? getVisibleRecords(currentUser) : [];

  const resetForm = () => {
    setFormQty("");
    setFormProject("");
    setFormRemark("");
  };

  const handleStockIn = () => {
    if (!showStockIn || !formQty || !currentUser) return;
    stockIn(showStockIn, parseFloat(formQty), currentUser.id, formRemark);
    setMessage({ type: "success", text: "入库成功" });
    setShowStockIn(null);
    resetForm();
    setTimeout(() => setMessage(null), 2500);
  };

  const handleStockOut = () => {
    if (!showStockOut || !formQty || !currentUser) return;
    const result = stockOut(
      showStockOut,
      parseFloat(formQty),
      currentUser.id,
      formProject || undefined,
      formRemark
    );
    if (!result.success) {
      setMessage({ type: "error", text: result.message || "出库失败" });
      return;
    }
    setMessage({ type: "success", text: "出库成功" });
    setShowStockOut(null);
    resetForm();
    setTimeout(() => setMessage(null), 2500);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="危化品管理" />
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

        {lowStock.length > 0 && tab === "stock" && (
          <div className="glass-card glow-border p-4 mb-6 border-warning-500/30">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-warning-400 animate-pulse" />
              <span className="font-medium text-warning-400">库存预警</span>
              <span className="text-xs text-white/40">共 {lowStock.length} 种化学品低于安全线</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {lowStock.map((c) => (
                <button
                  key={c.id}
                  onClick={() => currentUser && createPurchaseRequest(c.id, c.safetyThreshold * 2, currentUser.id)}
                  className="tag bg-danger-500/10 border border-danger-500/30 text-danger-400 cursor-pointer hover:bg-danger-500/20"
                >
                  {c.name}：{c.currentStock}{c.unit}/{c.safetyThreshold}{c.unit}
                  <Plus className="w-3 h-3 ml-1" /> 申请采购
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setTab("stock")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "stock" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            库存台账
          </button>
          <button
            onClick={() => setTab("records")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "records" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            出入库记录
          </button>
          {currentUser && ["advisor", "labAdmin", "dean"].includes(currentUser.role) && (
            <button
              onClick={() => setTab("purchase")}
              className={cn(
                "px-5 py-2 rounded-xl text-sm font-medium transition-all",
                tab === "purchase" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
              )}
            >
              采购审批
              {(() => {
                let pendingCount = 0;
                if (currentUser?.role === "advisor") {
                  pendingCount = currentUser ? getPendingAdvisorPurchase(currentUser.id).length : 0;
                } else if (currentUser?.role === "labAdmin") {
                  pendingCount = getPendingDirectorPurchase().length;
                } else if (currentUser?.role === "dean") {
                  pendingCount = getAllPendingAdvisorPurchase().length + getPendingDirectorPurchase().length;
                }
                return pendingCount > 0 ? (
                  <span className="ml-2 px-1.5 py-0.5 rounded-full bg-danger-500 text-[10px] font-bold">
                    {pendingCount}
                  </span>
                ) : null;
              })()}
            </button>
          )}
        </div>

        {tab === "stock" && (
          <div className="glass-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>CAS号</th>
                  <th>类别</th>
                  <th>危害等级</th>
                  <th>当前库存</th>
                  <th>存放位置</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {chemicals.map((c) => {
                  const low = c.currentStock < c.safetyThreshold;
                  const pct = Math.min(100, Math.round((c.currentStock / c.safetyThreshold) * 100));
                  return (
                    <tr key={c.id}>
                      <td className="font-medium text-white">{c.name}</td>
                      <td className="text-white/60 font-mono text-xs">{c.casNumber}</td>
                      <td className="text-white/60">{c.category}</td>
                      <td>
                        <span className={cn("tag border", hazardLevelColor(c.hazardLevel))}>
                          {hazardLevelLabel(c.hazardLevel)}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className={cn("font-display font-bold", low ? "text-danger-400 animate-pulse" : "text-white")}>
                            {c.currentStock}{c.unit}
                          </span>
                          <div className="w-20">
                            <div className="progress-bar h-1.5">
                              <div
                                className={cn("progress-fill", low && "bg-gradient-to-r from-danger-500 to-warning-500")}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-xs text-white/40">/ {c.safetyThreshold}{c.unit}</span>
                        </div>
                      </td>
                      <td className="text-white/60">{c.location}</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setShowStockIn(c.id); resetForm(); }}
                            className="tag bg-success-500/20 text-success-400 cursor-pointer hover:bg-success-500/30"
                          >
                            <ArrowDownToLine className="w-3 h-3" /> 入库
                          </button>
                          <button
                            onClick={() => { setShowStockOut(c.id); resetForm(); }}
                            className="tag bg-primary-500/20 text-primary-400 cursor-pointer hover:bg-primary-500/30"
                          >
                            <ArrowUpFromLine className="w-3 h-3" /> 出库
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === "records" && (
          <div className="glass-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>时间</th>
                  <th>类型</th>
                  <th>化学品</th>
                  <th>数量</th>
                  <th>操作人</th>
                  <th>关联项目</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                {[...visibleRecords].reverse().map((r) => {
                  const chem = chemicals.find((c) => c.id === r.chemicalId);
                  const proj = useDataStore.getState().getProjectById(r.projectId || "");
                  return (
                    <tr key={r.id}>
                      <td className="text-white/60">{formatDateTime(r.timestamp)}</td>
                      <td>
                        <span className={cn("tag",
                          r.type === "in" ? "bg-success-500/20 text-success-400" : "bg-primary-500/20 text-primary-400"
                        )}>
                          {r.type === "in" ? <ArrowDownToLine className="w-3 h-3" /> : <ArrowUpFromLine className="w-3 h-3" />}
                          {r.type === "in" ? "入库" : "出库"}
                        </span>
                      </td>
                      <td className="font-medium text-white">{chem?.name}</td>
                      <td className="text-white/70">{r.quantity}{chem?.unit}</td>
                      <td className="text-white/60">{r.userId}</td>
                      <td className="text-white/60">{proj?.name || "--"}</td>
                      <td className="text-white/40 text-xs">{r.remark || "--"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === "purchase" && currentUser && (
          <div className="space-y-4">
            {currentUser.role === "dean" && (
              <div className="flex items-center gap-2 mb-2">
                <button
                  onClick={() => setPurchaseTab("advisor")}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                    purchaseTab === "advisor" ? "bg-warning-500 text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
                  )}
                >
                  待导师审批
                  {getAllPendingAdvisorPurchase().length > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 rounded-full bg-danger-500 text-[10px] font-bold">
                      {getAllPendingAdvisorPurchase().length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setPurchaseTab("director")}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                    purchaseTab === "director" ? "bg-primary-500 text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
                  )}
                >
                  待主任审批
                  {getPendingDirectorPurchase().length > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 rounded-full bg-danger-500 text-[10px] font-bold">
                      {getPendingDirectorPurchase().length}
                    </span>
                  )}
                </button>
              </div>
            )}

            {(() => {
              let displayList: typeof purchaseRequests = [];
              if (currentUser.role === "advisor") {
                displayList = getPendingAdvisorPurchase(currentUser.id);
              } else if (currentUser.role === "labAdmin") {
                displayList = getPendingDirectorPurchase();
              } else if (currentUser.role === "dean") {
                displayList = purchaseTab === "advisor"
                  ? getAllPendingAdvisorPurchase()
                  : getPendingDirectorPurchase();
              }

              if (displayList.length === 0) {
                return (
                  <div className="glass-card p-10 text-center text-white/40">
                    暂无待审批的采购申请
                  </div>
                );
              }

              return displayList.map((pr) => {
                const chem = chemicals.find((c) => c.id === pr.chemicalId);
                const proj = useDataStore.getState().getProjectById(pr.projectId || "");
                const proposer = mockUsers.find((u) => u.id === pr.proposerId);
                const canApproveAdvisor = currentUser && ["advisor", "dean"].includes(currentUser.role) && pr.status === "pending_advisor";
                const canApproveDirector = currentUser && ["labAdmin", "dean"].includes(currentUser.role) && pr.status === "pending_director";
                return (
                  <div key={pr.id} className="glass-card p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-white text-lg">{chem?.name}</h4>
                        <p className="text-white/50 text-sm">
                          采购数量：{pr.quantity}{chem?.unit} · 预估费用：{formatMoney(pr.estimatedCost)}
                          {proj && <span className="ml-2">· 关联项目：{proj.name}</span>}
                        </p>
                      </div>
                      <span className={cn("tag",
                        pr.status === "pending_advisor" ? "bg-warning-500/20 text-warning-400 border border-warning-500/30" :
                        pr.status === "pending_director" ? "bg-primary-500/20 text-primary-400 border border-primary-500/30" :
                        pr.status === "approved" ? "bg-success-500/20 text-success-400 border border-success-500/30" :
                        "bg-danger-500/20 text-danger-400 border border-danger-500/30"
                      )}>
                        {pr.status === "pending_advisor" ? "待导师审批" :
                         pr.status === "pending_director" ? "待主任审批" :
                         pr.status === "approved" ? "已通过" : "已驳回"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-white/50 mb-4 flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        申请人：{proposer?.name || pr.proposerId}
                      </span>
                      <span>申请时间：{formatDateTime(pr.createdAt)}</span>
                    </div>
                    {pr.status === "rejected" && pr.rejectReason && (
                      <div className="mb-4 p-3 rounded-lg bg-danger-500/10 border border-danger-500/30 text-danger-400 text-sm">
                        驳回原因：{pr.rejectReason}
                      </div>
                    )}
                    <div className="glass-card p-3">
                      <div className="flex items-center gap-6 flex-wrap">
                        <div className={cn(
                          "flex items-center gap-2",
                          pr.advisorApproval ? "text-success-400" : pr.status === "rejected" && !pr.advisorApproval ? "text-danger-400" : "text-white/40"
                        )}>
                          {pr.advisorApproval ? <CheckCircle className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          导师审批 {pr.advisorApprovalTime && `· ${formatDateTime(pr.advisorApprovalTime)}`}
                        </div>
                        <div className={cn(
                          "flex items-center gap-2",
                          pr.directorApproval ? "text-success-400" : pr.status === "rejected" && !pr.directorApproval && pr.advisorApproval ? "text-danger-400" : "text-white/40"
                        )}>
                          {pr.directorApproval ? <CheckCircle className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          主任审批 {pr.directorApprovalTime && `· ${formatDateTime(pr.directorApprovalTime)}`}
                        </div>
                      </div>
                    </div>
                    {(canApproveAdvisor || canApproveDirector) && (
                      <div className="flex gap-2 mt-4 justify-end">
                        <button
                          onClick={() => rejectPurchase(pr.id, canApproveAdvisor ? "advisor" : "director", "不符合要求")}
                          className="btn-danger !py-2 !px-4 text-sm"
                        >
                          驳回
                        </button>
                        <button
                          onClick={() => approvePurchase(pr.id, canApproveAdvisor ? "advisor" : "director")}
                          className="btn-primary !py-2 !px-4 text-sm"
                        >
                          通过
                        </button>
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        )}
      </main>

      {(showStockIn || showStockOut) && (() => {
        const id = showStockIn || showStockOut || "";
        const chem = chemicals.find((c) => c.id === id);
        const isIn = !!showStockIn;
        return (
          <div className="modal-backdrop" onClick={() => { setShowStockIn(null); setShowStockOut(null); }}>
            <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  {isIn ? <ArrowDownToLine className="w-5 h-5 text-success-400" /> : <ArrowUpFromLine className="w-5 h-5 text-primary-400" />}
                  {isIn ? "入库登记" : "出库登记"} - {chem?.name}
                </h3>
                <button onClick={() => { setShowStockIn(null); setShowStockOut(null); }} className="text-white/50 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="label-text">数量 ({chem?.unit})</label>
                  <input
                    type="number"
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    className="input-field"
                    placeholder={`请输入${isIn ? "入库" : "出库"}数量`}
                  />
                  {!isIn && chem && (
                    <p className="text-xs text-white/40 mt-1">当前库存：{chem.currentStock}{chem.unit}</p>
                  )}
                </div>
                {!isIn && myProjects.length > 0 && (
                  <div>
                    <label className="label-text">关联项目</label>
                    <select value={formProject} onChange={(e) => setFormProject(e.target.value)} className="input-field">
                      <option value="">请选择项目（可选）</option>
                      {myProjects.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="label-text">备注</label>
                  <textarea
                    value={formRemark}
                    onChange={(e) => setFormRemark(e.target.value)}
                    rows={3}
                    placeholder="请输入备注信息..."
                    className="input-field resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 justify-end mt-6">
                <button onClick={() => { setShowStockIn(null); setShowStockOut(null); }} className="btn-secondary">
                  取消
                </button>
                <button onClick={isIn ? handleStockIn : handleStockOut} disabled={!formQty} className="btn-primary">
                  确认{isIn ? "入库" : "出库"}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
