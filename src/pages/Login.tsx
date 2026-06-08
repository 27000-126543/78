import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FlaskConical, Eye, EyeOff, User, Lock } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { cn, roleLabel } from "../utils/helpers";

const testAccounts = [
  { account: "zhangming", role: "student" },
  { account: "wangprof", role: "advisor" },
  { account: "liulab", role: "labAdmin" },
  { account: "chensafe", role: "safetyOfficer" },
  { account: "zhaodean", role: "dean" },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [account, setAccount] = useState("zhaodean");
  const [password, setPassword] = useState("123456");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      const result = login(account, password);
      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message || "登录失败");
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-gradient-to-br from-deep-500 via-deep-600 to-deep-700" />
      <div className="absolute inset-0 bg-grid-pattern bg-[40px_40px] opacity-30" />
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary-500/20 blur-3xl animate-float" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-primary-600/15 blur-3xl animate-float" style={{ animationDelay: "1.5s" }} />

      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-2 gap-12 items-center">
        <div className="hidden lg:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-2xl shadow-primary-500/30">
              <FlaskConical className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-3xl text-white">LabOS</h1>
              <p className="text-white/60 text-sm">智慧科研实验室综合管理平台</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
            智能调度 · 安全管控
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">
              一站式科研管理
            </span>
          </h2>
          <p className="text-white/60 text-lg mb-8 leading-relaxed">
            整合实验室预约、设备管理、危化品管控、安全巡检、数据管理、经费监控六大核心模块，
            为高校科研提供全流程数字化解决方案。
          </p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "实验室", value: "200+" },
              { label: "设备", value: "500+" },
              { label: "用户", value: "5000+" },
            ].map((item) => (
              <div key={item.label} className="glass-card glow-border p-4 text-center">
                <p className="font-display text-2xl font-bold text-primary-400">
                  {item.value}
                </p>
                <p className="text-white/50 text-xs mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card glow-border p-8 w-full max-w-md mx-auto">
          <div className="lg:hidden flex items-center gap-3 mb-6 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-display font-bold text-xl text-white">LabOS</h1>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">欢迎回来</h2>
          <p className="text-white/50 text-sm mb-6">请登录您的账号继续</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text">账号</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  className="input-field pl-10"
                  placeholder="请输入账号"
                />
              </div>
            </div>
            <div>
              <label className="label-text">密码</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10"
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-danger-500/10 border border-danger-500/30 text-danger-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full !py-3 text-base"
            >
              {loading ? "登录中..." : "登 录"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-xs text-white/40 mb-3">测试账号（密码均为 123456）：</p>
            <div className="flex flex-wrap gap-2">
              {testAccounts.map((acc) => (
                <button
                  key={acc.account}
                  onClick={() => setAccount(acc.account)}
                  className={cn(
                    "tag border cursor-pointer transition-all",
                    account === acc.account
                      ? "bg-primary-500/30 border-primary-500/50 text-primary-300"
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                  )}
                >
                  {roleLabel(acc.role)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
