import { useState } from "react";
import { Settings, Save, FlaskConical, Cpu, FlaskRound, ShieldAlert, Wallet, RefreshCw } from "lucide-react";
import Header from "../../components/layout/Header";
import { cn } from "../../utils/helpers";

interface RuleSection {
  id: string;
  icon: React.ElementType;
  title: string;
  rules: { key: string; label: string; value: string | number; type: "text" | "number" | "textarea" }[];
}

const sections: RuleSection[] = [
  {
    id: "lab",
    icon: FlaskConical,
    title: "实验室规则",
    rules: [
      { key: "normalRate", label: "普通实验室每小时费用 (元)", value: 50, type: "number" },
      { key: "precisionRate", label: "精密实验室每小时费用 (元)", value: 200, type: "number" },
      { key: "cleanRate", label: "洁净实验室每小时费用 (元)", value: 500, type: "number" },
      { key: "maxHours", label: "单次预约最长时长 (小时)", value: 8, type: "number" },
      { key: "cancelHours", label: "可免费取消提前 (小时)", value: 2, type: "number" },
    ],
  },
  {
    id: "equipment",
    icon: Cpu,
    title: "设备规则",
    rules: [
      { key: "timeoutMinutes", label: "超时自动释放 (分钟)", value: 15, type: "number" },
      { key: "minHours", label: "最短预约时长 (小时)", value: 0.5, type: "number" },
      { key: "maxQueue", label: "单设备最大排队人数", value: 10, type: "number" },
    ],
  },
  {
    id: "chemical",
    icon: FlaskRound,
    title: "危化品规则",
    rules: [
      { key: "safetyThreshold", label: "默认安全线比例 (%)", value: 30, type: "number" },
      { key: "criticalStock", label: "严重库存预警线比例 (%)", value: 15, type: "number" },
      { key: "approvalLevels", label: "审批级数", value: 2, type: "number" },
    ],
  },
  {
    id: "safety",
    icon: ShieldAlert,
    title: "安全规则",
    rules: [
      { key: "lowDeadline", label: "低危隐患整改期限 (天)", value: 14, type: "number" },
      { key: "mediumDeadline", label: "中危隐患整改期限 (天)", value: 7, type: "number" },
      { key: "highDeadline", label: "高危隐患整改期限 (天)", value: 3, type: "number" },
      { key: "criticalDeadline", label: "严重隐患整改期限 (天)", value: 1, type: "number" },
      { key: "escalateAfter", label: "超期自动升级 (小时)", value: 0, type: "number" },
    ],
  },
  {
    id: "budget",
    icon: Wallet,
    title: "经费规则",
    rules: [
      { key: "warnPercent", label: "超支预警比例 (%)", value: 10, type: "number" },
      { key: "maxSingleExpense", label: "单笔支出上限 (元)", value: 50000, type: "number" },
      { key: "approvalThreshold", label: "强制审批阈值 (元)", value: 10000, type: "number" },
    ],
  },
];

export default function RulesAdmin() {
  const [activeSection, setActiveSection] = useState("lab");
  const [rules, setRules] = useState<Record<string, Record<string, string | number>>>(
    Object.fromEntries(sections.map((s) => [s.id, Object.fromEntries(s.rules.map((r) => [r.key, r.value]))]))
  );
  const [saved, setSaved] = useState(false);

  const currentSection = sections.find((s) => s.id === activeSection);

  const handleChange = (key: string, value: string) => {
    setRules((prev) => ({
      ...prev,
      [activeSection]: {
        ...prev[activeSection],
        [key]: currentSection?.rules.find((r) => r.key === key)?.type === "number" ? parseFloat(value) || 0 : value,
      },
    }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="规则配置" />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex gap-6 h-full">
          <div className="w-56 shrink-0">
            <div className="glass-card p-2 sticky top-6">
              {sections.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all",
                      activeSection === s.id
                        ? "bg-gradient-to-r from-primary-500/20 to-primary-600/10 text-white border-l-2 border-primary-500"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{s.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1">
            {currentSection && (
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                      <currentSection.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{currentSection.title}</h3>
                      <p className="text-xs text-white/50">调整相关参数与阈值</p>
                    </div>
                  </div>
                  <button
                    onClick={handleSave}
                    className={cn(
                      "btn-primary flex items-center gap-2",
                      saved && "!bg-success-500 !shadow-success-500/25"
                    )}
                  >
                    {saved ? (
                      <><RefreshCw className="w-4 h-4" /> 已保存</>
                    ) : (
                      <><Save className="w-4 h-4" /> 保存配置</>
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-5">
                  {currentSection.rules.map((rule) => (
                    <div key={rule.key}>
                      <label className="label-text">{rule.label}</label>
                      {rule.type === "textarea" ? (
                        <textarea
                          rows={3}
                          value={String(rules[activeSection][rule.key])}
                          onChange={(e) => handleChange(rule.key, e.target.value)}
                          className="input-field resize-none"
                        />
                      ) : (
                        <input
                          type={rule.type}
                          value={String(rules[activeSection][rule.key])}
                          onChange={(e) => handleChange(rule.key, e.target.value)}
                          className="input-field"
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-8 p-4 rounded-xl bg-primary-500/5 border border-primary-500/10">
                  <div className="flex items-start gap-3">
                    <Settings className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-white/80">说明</p>
                      <p className="text-xs text-white/50 mt-1 leading-relaxed">
                        修改规则后立即生效，所有后续操作将按照新规则执行。建议在非工作时间调整关键参数，避免影响正常业务流程。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
