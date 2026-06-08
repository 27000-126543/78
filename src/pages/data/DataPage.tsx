import { useState } from "react";
import {
  Database,
  Upload,
  Lock,
  Unlock,
  Shield,
  ShieldAlert,
  Globe,
  Search,
  Eye,
  Download,
  FileText,
  Cpu,
  FolderKanban,
  Plus,
  X,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import Header from "../../components/layout/Header";
import { useDataStore } from "../../store/useDataStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useEquipmentStore } from "../../store/useEquipmentStore";
import type { SecurityLevel } from "../../types";
import {
  cn,
  securityLevelColor,
  securityLevelLabel,
  formatDateTime,
  formatFileSize,
} from "../../utils/helpers";

const levelOptions: { value: SecurityLevel; label: string; color: string; icon: React.ElementType }[] = [
  { value: "public", label: "公开", color: "bg-success-500/20 text-success-400 border-success-500/30", icon: Globe },
  { value: "internal", label: "内部", color: "bg-blue-500/20 text-blue-400 border-blue-500/30", icon: Shield },
  { value: "confidential", label: "涉密", color: "bg-warning-500/20 text-warning-400 border-warning-500/30", icon: Lock },
  { value: "secret", label: "绝密", color: "bg-danger-500/20 text-danger-400 border-danger-500/30", icon: ShieldAlert },
];

export default function DataPage() {
  const { currentUser } = useAuthStore();
  const { experimentData, canAccessData, uploadData, getUserProjects } = useDataStore();
  const { equipments } = useEquipmentStore();
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formFile, setFormFile] = useState("");
  const [formLevel, setFormLevel] = useState<SecurityLevel>("internal");
  const [formEquipment, setFormEquipment] = useState("");
  const [formProject, setFormProject] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const myProjects = currentUser ? getUserProjects(currentUser.id, currentUser.role) : [];
  const isDean = currentUser?.role === "dean";

  const visibleData = experimentData.filter((d) => {
    if (isDean) return true;
    if (!currentUser) return false;
    if (!canAccessData(d.id, currentUser.id)) return false;
    if (search && !d.title.includes(search) && !d.fileName.includes(search)) return false;
    return true;
  });

  const handleUpload = () => {
    if (!currentUser || !formTitle) return;
    uploadData({
      title: formTitle,
      fileName: formFile || "experiment_data.dat",
      fileSize: Math.floor(Math.random() * 10000000),
      uploaderId: currentUser.id,
      equipmentId: formEquipment || undefined,
      projectId: formProject || undefined,
      securityLevel: formLevel,
      authorizedUsers: [currentUser.id],
      description: formDesc,
    });
    setMessage({ type: "success", text: "数据上传成功" });
    setShowUpload(false);
    setFormTitle(""); setFormFile(""); setFormLevel("internal");
    setFormEquipment(""); setFormProject(""); setFormDesc("");
    setTimeout(() => setMessage(null), 2500);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="实验数据管理" />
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

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text" placeholder="搜索实验数据..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
            <Upload className="w-4 h-4" /> 上传数据
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          {levelOptions.map((opt) => {
            const Icon = opt.icon;
            const count = visibleData.filter((d) => d.securityLevel === opt.value).length;
            return (
              <div key={opt.value} className="stat-card !p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon className={cn("w-5 h-5", opt.color.split(" ")[1])} />
                  <span className={cn("tag border", opt.color)}>{opt.label}</span>
                </div>
                <p className="font-display text-2xl font-bold text-white">{count}</p>
              </div>
            );
          })}
        </div>

        <div className="glass-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>数据名称</th>
                <th>文件</th>
                <th>密级</th>
                <th>关联仪器</th>
                <th>关联项目</th>
                <th>上传人</th>
                <th>上传时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {visibleData.map((d) => {
                const eq = equipments.find((e) => e.id === d.equipmentId);
                const proj = useDataStore.getState().getProjectById(d.projectId || "");
                const canAccess = currentUser ? canAccessData(d.id, currentUser.id) : false;
                return (
                  <tr key={d.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-400" />
                        <span className="font-medium text-white">{d.title}</span>
                      </div>
                    </td>
                    <td>
                      <div className="text-white/70 text-sm">{d.fileName}</div>
                      <div className="text-xs text-white/40">{formatFileSize(d.fileSize)}</div>
                    </td>
                    <td>
                      <span className={cn("tag border", securityLevelColor(d.securityLevel))}>
                        {d.securityLevel !== "public" ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        {securityLevelLabel(d.securityLevel)}
                      </span>
                    </td>
                    <td className="text-white/60 text-sm">{eq?.name || "--"}</td>
                    <td className="text-white/60 text-sm">{proj?.name || "--"}</td>
                    <td className="text-white/60 text-sm">{d.uploaderId}</td>
                    <td className="text-white/50 text-xs">{formatDateTime(d.uploadedAt)}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          disabled={!canAccess}
                          className={cn(
                            "tag cursor-pointer transition-all",
                            canAccess ? "bg-primary-500/20 text-primary-400 hover:bg-primary-500/30" : "bg-white/5 text-white/30 cursor-not-allowed"
                          )}
                        >
                          <Eye className="w-3 h-3" /> 查看
                        </button>
                        <button
                          disabled={!canAccess}
                          className={cn(
                            "tag cursor-pointer transition-all",
                            canAccess ? "bg-success-500/20 text-success-400 hover:bg-success-500/30" : "bg-white/5 text-white/30 cursor-not-allowed"
                          )}
                        >
                          <Download className="w-3 h-3" /> 下载
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visibleData.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-white/40">
                    {search ? "未找到匹配的数据" : "暂无数据，点击右上角上传"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {showUpload && (
        <div className="modal-backdrop" onClick={() => setShowUpload(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary-400" /> 上传实验数据
              </h3>
              <button onClick={() => setShowUpload(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-text">数据标题</label>
                <input
                  type="text" value={formTitle} onChange={(e) => setFormTitle(e.target.value)}
                  className="input-field" placeholder="如：催化反应动力学实验001"
                />
              </div>
              <div>
                <label className="label-text">文件</label>
                <div
                  onClick={() => setFormFile(`experiment_${Date.now()}.csv`)}
                  className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-primary-500/30 cursor-pointer transition-all"
                >
                  <Database className="w-10 h-10 text-white/30 mx-auto mb-2" />
                  <p className="text-sm text-white/60">{formFile || "点击选择文件"}</p>
                  <p className="text-xs text-white/30 mt-1">支持 CSV, RAW, TIF, FID 等格式</p>
                </div>
              </div>
              <div>
                <label className="label-text">安全等级</label>
                <div className="flex gap-2 flex-wrap">
                  {levelOptions.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value} onClick={() => setFormLevel(opt.value)}
                        className={cn("tag border transition-all flex items-center gap-1.5", opt.color,
                          formLevel === opt.value ? "ring-2 ring-offset-2 ring-offset-deep-500" : "opacity-60"
                        )}
                      >
                        <Icon className="w-3 h-3" /> {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">关联仪器（可选）</label>
                  <div className="relative">
                    <Cpu className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <select value={formEquipment} onChange={(e) => setFormEquipment(e.target.value)} className="input-field pl-10">
                      <option value="">-- 无 --</option>
                      {equipments.map((eq) => (
                        <option key={eq.id} value={eq.id}>{eq.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label-text">关联项目（可选）</label>
                  <div className="relative">
                    <FolderKanban className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <select value={formProject} onChange={(e) => setFormProject(e.target.value)} className="input-field pl-10">
                      <option value="">-- 无 --</option>
                      {myProjects.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div>
                <label className="label-text">数据描述</label>
                <textarea
                  value={formDesc} onChange={(e) => setFormDesc(e.target.value)} rows={3}
                  className="input-field resize-none" placeholder="简要描述实验数据内容..."
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowUpload(false)} className="btn-secondary">取消</button>
              <button onClick={handleUpload} disabled={!formTitle} className="btn-primary">
                <Plus className="w-4 h-4" /> 确认上传
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
