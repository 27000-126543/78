import { useState } from "react";
import {
  Wallet,
  AlertTriangle,
  FolderKanban,
  CheckCircle,
  X,
  Plus,
  Clock,
  User,
} from "lucide-react";
import Header from "../../components/layout/Header";
import { useDataStore } from "../../store/useDataStore";
import { useAuthStore } from "../../store/useAuthStore";
import type { ExpenseStatus } from "../../types";
import {
  cn,
  formatDateTime,
  formatMoney,
  roleLabel,
} from "../../utils/helpers";

export default function Budget() {
  const { currentUser } = useAuthStore();
  const {
    projects,
    expenses,
    getUserProjects,
    createExpense,
    approveExpense,
    rejectExpense,
    checkBudgetWarning,
  } = useDataStore();
  const [tab, setTab] = useState<"projects" | "expenses">("projects");
  const [showAdd, setShowAdd] = useState(false);
  const [formProject, setFormProject] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formCategory, setFormCategory] = useState("耗材采购");
  const [formDesc, setFormDesc] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const myProjects = currentUser ? getUserProjects(currentUser.id, currentUser.role) : [];
  const isDean = currentUser?.role === "dean";
  const isAdvisor = currentUser?.role === "advisor";

  const pendingExpenses = expenses.filter((e) =>
    (e.status === "pending" || e.status === "warning") &&
    (isDean || (isAdvisor && myProjects.some((p) => p.id === e.projectId)))
  );

  const handleCreate = () => {
    if (!currentUser || !formProject || !formAmount) return;
    createExpense({
      projectId: formProject,
      amount: parseFloat(formAmount),
      category: formCategory,
      description: formDesc,
      requesterId: currentUser.id,
    });
    setMessage({ type: "success", text: "支出申请已提交" });
    setShowAdd(false);
    setFormProject(""); setFormAmount(""); setFormCategory("耗材采购"); setFormDesc("");
    setTimeout(() => setMessage(null), 2500);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="经费管理" />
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
            onClick={() => setTab("projects")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "projects" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            项目预算
          </button>
          <button
            onClick={() => setTab("expenses")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium transition-all",
              tab === "expenses" ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25" : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            支出审批
            {pendingExpenses.length > 0 && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full bg-danger-500 text-[10px] font-bold">
                {pendingExpenses.length}
              </span>
            )}
          </button>
          {!isDean && (
            <button onClick={() => setShowAdd(true)} className="btn-primary !py-2 ml-auto flex items-center gap-2">
              <Plus className="w-4 h-4" /> 申请支出
            </button>
          )}
        </div>

        {tab === "projects" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(isDean ? projects : myProjects).map((p) => {
              const pct = Math.min(100, Math.round((p.spent / p.budget) * 100));
              const over10 = p.spent / p.budget > 1.1;
              const projExpenses = expenses.filter((e) => e.projectId === p.id && e.status === "approved");
              return (
                <div key={p.id} className={cn(
                  "glass-card p-5 transition-all",
                  over10 && "ring-2 ring-warning-500/50"
                )}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-white text-lg">{p.name}</h4>
                        {over10 && (
                          <span className="tag bg-warning-500/20 text-warning-400 animate-pulse">
                            <AlertTriangle className="w-3 h-3" /> 超支预警
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/50">{p.description}</p>
                    </div>
                    <span className={cn("tag",
                      p.status === "active" ? "bg-primary-500/20 text-primary-400" :
                      p.status === "completed" ? "bg-success-500/20 text-success-400" :
                      "bg-white/10 text-white/60"
                    )}>
                      {p.status === "active" ? "进行中" : p.status === "completed" ? "已完成" : "待启动"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="glass-card p-3">
                      <p className="text-xs text-white/40 mb-1">总预算</p>
                      <p className="font-display text-lg font-bold text-white">{formatMoney(p.budget)}</p>
                    </div>
                    <div className="glass-card p-3">
                      <p className="text-xs text-white/40 mb-1">已支出</p>
                      <p className={cn("font-display text-lg font-bold", over10 ? "text-warning-400" : "text-primary-400")}>
                        {formatMoney(p.spent)}
                      </p>
                    </div>
                    <div className="glass-card p-3">
                      <p className="text-xs text-white/40 mb-1">剩余</p>
                      <p className="font-display text-lg font-bold text-white">{formatMoney(Math.max(0, p.budget - p.spent))}</p>
                    </div>
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-white/50">执行进度</span>
                      <span className={cn("font-semibold", over10 ? "text-warning-400" : "text-white/70")}>{pct}%</span>
                    </div>
                    <div className="progress-bar h-2.5">
                      <div
                        className={cn(
                          "progress-fill",
                          over10 && "bg-gradient-to-r from-warning-500 to-danger-500"
                        )}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/40">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{p.advisorId}</span>
                    <span>{p.startDate} ~ {p.endDate}</span>
                  </div>
                  {projExpenses.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <p className="text-xs text-white/50 mb-2">最近支出</p>
                      <div className="space-y-1.5">
                        {projExpenses.slice(0, 2).map((ex) => (
                          <div key={ex.id} className="flex items-center justify-between text-sm">
                            <span className="text-white/60">{ex.category} · {ex.description.slice(0, 12)}</span>
                            <span className="font-display text-primary-400 font-semibold">{formatMoney(ex.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {pendingExpenses.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-white/80 mb-3">待审批</h3>
                <div className="space-y-3">
                  {pendingExpenses.map((ex) => {
                    const proj = projects.find((p) => p.id === ex.projectId);
                    const warning = checkBudgetWarning(ex.projectId);
                    return (
                      <div key={ex.id} className={cn(
                        "glass-card p-5",
                        ex.status === "warning" && "ring-2 ring-warning-500/50"
                      )}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h4 className="font-semibold text-white">{ex.category}</h4>
                              <span className="tag bg-white/10 text-white/60">{ex.description}</span>
                              {ex.status === "warning" && (
                                <span className="tag bg-warning-500/20 text-warning-400 animate-pulse">
                                  <AlertTriangle className="w-3 h-3" /> 超支10%预警
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-white/50 mb-3">
                              关联项目：{proj?.name} · 申请人：{ex.requesterId} · 申请时间：{formatDateTime(ex.createdAt)}
                            </p>
                            {warning && (
                              <div className="glass-card p-3 bg-warning-500/5 border-warning-500/20 text-warning-400 text-xs flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                该支出将导致项目超支超过10%，请谨慎审批
                              </div>
                            )}
                          </div>
                          <div className="text-right ml-4">
                            <p className="font-display text-2xl font-bold text-primary-400">{formatMoney(ex.amount)}</p>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => rejectExpense(ex.id, "不符合预算要求")}
                                className="btn-danger !py-1.5 !px-3 text-xs"
                              >
                                驳回
                              </button>
                              <button
                                onClick={() => currentUser && approveExpense(ex.id, currentUser.id)}
                                className="btn-primary !py-1.5 !px-3 text-xs"
                              >
                                通过
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div>
              <h3 className="text-sm font-medium text-white/80 mb-3">全部支出记录</h3>
              <div className="glass-card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>项目</th>
                      <th>类别</th>
                      <th>描述</th>
                      <th>金额</th>
                      <th>申请人</th>
                      <th>申请时间</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...expenses].reverse().map((ex) => {
                      const proj = projects.find((p) => p.id === ex.projectId);
                      return (
                        <tr key={ex.id}>
                          <td className="font-medium text-white text-sm">{proj?.name}</td>
                          <td className="text-white/70">{ex.category}</td>
                          <td className="text-white/50 text-sm">{ex.description}</td>
                          <td className="font-display text-primary-400 font-semibold">{formatMoney(ex.amount)}</td>
                          <td className="text-white/60 text-sm">{ex.requesterId}</td>
                          <td className="text-white/50 text-xs">{formatDateTime(ex.createdAt)}</td>
                          <td>
                            <span className={cn("tag flex items-center gap-1",
                              ex.status === "approved" ? "bg-success-500/20 text-success-400" :
                              ex.status === "rejected" ? "bg-danger-500/20 text-danger-400" :
                              ex.status === "warning" ? "bg-warning-500/20 text-warning-400" :
                              "bg-white/10 text-white/60"
                            )}>
                              {ex.status === "approved" ? <CheckCircle className="w-3 h-3" /> :
                               ex.status === "pending" || ex.status === "warning" ? <Clock className="w-3 h-3" /> :
                               <X className="w-3 h-3" />}
                              {ex.status === "approved" ? "已通过" :
                               ex.status === "rejected" ? "已驳回" :
                               ex.status === "warning" ? "超支待审" : "待审批"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-primary-400" /> 申请经费支出
              </h3>
              <button onClick={() => setShowAdd(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-text">关联项目</label>
                <div className="relative">
                  <FolderKanban className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <select value={formProject} onChange={(e) => setFormProject(e.target.value)} className="input-field pl-10">
                    <option value="">请选择项目</option>
                    {myProjects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}（剩余 {formatMoney(Math.max(0, p.budget - p.spent))}）</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">支出类别</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="input-field">
                    <option>耗材采购</option>
                    <option>试剂采购</option>
                    <option>设备测试费</option>
                    <option>差旅会议</option>
                    <option>论文版面费</option>
                    <option>其他</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">金额 (元)</label>
                  <input
                    type="number" value={formAmount} onChange={(e) => setFormAmount(e.target.value)}
                    className="input-field" placeholder="请输入金额"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">支出说明</label>
                <textarea
                  value={formDesc} onChange={(e) => setFormDesc(e.target.value)} rows={3}
                  className="input-field resize-none" placeholder="请简要说明支出用途..."
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowAdd(false)} className="btn-secondary">取消</button>
              <button onClick={handleCreate} disabled={!formProject || !formAmount} className="btn-primary">
                提交申请
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
