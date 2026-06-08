import { useState } from "react";
import { Users, Shield, Search, Edit2, Check, X } from "lucide-react";
import Header from "../../components/layout/Header";
import { useAuthStore } from "../../store/useAuthStore";
import type { UserRole } from "../../types";
import { cn, roleColor, roleLabel } from "../../utils/helpers";

const roles: UserRole[] = ["student", "advisor", "labAdmin", "safetyOfficer", "dean"];

export default function UserAdmin() {
  const { users, updateUserRole } = useAuthStore();
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<UserRole>("student");

  const filtered = users.filter(
    (u) => !search || u.name.includes(search) || u.account.includes(search) || u.college.includes(search)
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="用户管理" />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text" placeholder="搜索用户姓名、账号、学院..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          {roles.map((r) => {
            const count = users.filter((u) => u.role === r).length;
            return (
              <div key={r} className="stat-card !p-4">
                <p className="text-xs text-white/50 mb-1">{roleLabel(r)}</p>
                <p className="font-display text-2xl font-bold text-white">{count}</p>
              </div>
            );
          })}
        </div>

        <div className="glass-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>用户</th>
                <th>账号</th>
                <th>学院</th>
                <th>角色</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-white">{u.name}</p>
                        <p className="text-xs text-white/40">ID: {u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-white/70 font-mono text-sm">{u.account}</td>
                  <td className="text-white/60">{u.college}</td>
                  <td>
                    {editingId === u.id ? (
                      <div className="flex gap-1.5 flex-wrap">
                        {roles.map((r) => (
                          <button
                            key={r}
                            onClick={() => setEditRole(r)}
                            className={cn(
                              "tag border text-xs transition-all",
                              roleColor(r),
                              editRole === r ? "ring-2 ring-offset-1 ring-offset-deep-500" : "opacity-50"
                            )}
                          >
                            {roleLabel(r)}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className={cn("tag", roleColor(u.role))}>
                        <Shield className="w-3 h-3" /> {roleLabel(u.role)}
                      </span>
                    )}
                  </td>
                  <td>
                    {editingId === u.id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            updateUserRole(u.id, editRole);
                            setEditingId(null);
                          }}
                          className="tag bg-success-500/20 text-success-400 cursor-pointer hover:bg-success-500/30"
                        >
                          <Check className="w-3 h-3" /> 保存
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="tag bg-white/10 text-white/60 cursor-pointer hover:bg-white/20"
                        >
                          <X className="w-3 h-3" /> 取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingId(u.id); setEditRole(u.role); }}
                        className="tag bg-primary-500/20 text-primary-400 cursor-pointer hover:bg-primary-500/30"
                      >
                        <Edit2 className="w-3 h-3" /> 修改角色
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
