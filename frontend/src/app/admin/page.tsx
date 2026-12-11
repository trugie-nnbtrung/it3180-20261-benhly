"use client";

import { useEffect, useState } from "react";
import { Building2, Lock, Plus, ShieldCheck, Unlock, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface DeptRow {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
}

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  department?: { id: string; name: string } | null;
}

interface ICD10Row {
  code: string;
  name_vi: string;
  name_en: string;
  category: string;
}

interface AuditRow {
  id: string;
  user_name?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  created_at: string;
}

export default function AdminPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [departments, setDepartments] = useState<DeptRow[]>([]);
  const [icdList, setIcdList] = useState<ICD10Row[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [userForm, setUserForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "DOCTOR",
    department_id: "",
  });
  const [deptForm, setDeptForm] = useState({ code: "", name: "" });
  const [icdForm, setIcdForm] = useState({
    code: "",
    name_vi: "",
    name_en: "",
    category: "Nội tổng hợp",
  });

  const loadAll = async () => {
    const [u, d, i, l] = await Promise.all([
      apiFetch<UserRow[]>("/admin/users"),
      apiFetch<DeptRow[]>("/departments"),
      apiFetch<ICD10Row[]>("/icd10"),
      apiFetch<AuditRow[]>("/admin/audit-logs?limit=40"),
    ]);
    setUsers(u);
    setDepartments(d);
    setIcdList(i);
    setLogs(l);
  };

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      await apiFetch("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          ...userForm,
          department_id: userForm.department_id || null,
        }),
      });
      setUserForm({ full_name: "", email: "", password: "", role: "DOCTOR", department_id: "" });
      setMsg("Đã tạo tài khoản nhân viên mới.");
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Lỗi tạo tài khoản");
    }
  };

  const toggleUserActive = async (u: UserRow) => {
    await apiFetch(`/admin/users/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !u.is_active }),
    });
    setMsg(`Đã ${u.is_active ? "khóa" : "mở khóa"} tài khoản ${u.email}.`);
    loadAll();
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      await apiFetch("/departments", {
        method: "POST",
        body: JSON.stringify(deptForm),
      });
      setDeptForm({ code: "", name: "" });
      setMsg("Đã thêm khoa/phòng mới.");
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Lỗi tạo khoa");
    }
  };

  const handleCreateICD10 = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      await apiFetch("/icd10", {
        method: "POST",
        body: JSON.stringify(icdForm),
      });
      setIcdForm({ code: "", name_vi: "", name_en: "", category: "Nội tổng hợp" });
      setMsg("Đã thêm mã bệnh ICD-10.");
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Lỗi thêm mã ICD-10");
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Quản trị Hệ thống & Nhật ký Truy cập
        </h1>
        <p className="text-sm text-slate-500">
          Quản lý tài khoản RBAC, danh mục Khoa/Phòng, mã bệnh chuẩn ICD-10 và Audit Log
        </p>
      </div>

      {msg && (
        <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-xs text-red-700">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Users */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Users className="h-4 w-4 text-teal-600" />
            Tài khoản nội bộ ({users.length})
          </h2>

          <form onSubmit={handleCreateUser} className="mb-4 grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Họ tên *"
              value={userForm.full_name}
              onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Email *"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              required
              minLength={6}
              type="password"
              placeholder="Mật khẩu (>=6 ký tự)"
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <select
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="DOCTOR">DOCTOR (Bác sĩ)</option>
              <option value="NURSE">NURSE (Điều dưỡng)</option>
              <option value="ANALYST">ANALYST (Phân tích)</option>
              <option value="ADMIN">ADMIN (Quản trị)</option>
            </select>
            <select
              value={userForm.department_id}
              onChange={(e) => setUserForm({ ...userForm, department_id: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="">Toàn viện (không gắn khoa)</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
            >
              <Plus className="h-3.5 w-3.5" /> Tạo tài khoản
            </button>
          </form>

          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2">Họ tên / Email</th>
                  <th className="py-2">Vai trò</th>
                  <th className="py-2">Trạng thái</th>
                  <th className="py-2 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2">
                      <div className="font-medium text-slate-900">{u.full_name}</div>
                      <div className="text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-2">
                      <span className="rounded bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          u.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {u.is_active ? "Hoạt động" : "Đã khóa"}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <button
                        onClick={() => toggleUserActive(u)}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100"
                      >
                        {u.is_active ? (
                          <>
                            <Lock className="h-3 w-3" /> Khóa
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3" /> Mở
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Audit Logs */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-sky-600" />
            Nhật ký truy cập gần nhất (Audit Log)
          </h2>
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {logs.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-800">{l.user_name}</span>{" "}
                  thực hiện <span className="font-mono text-teal-700">{l.action}</span>{" "}
                  trên <b>{l.resource_type}</b>
                </div>
                <div className="text-[11px] text-slate-400">
                  {new Date(l.created_at).toLocaleString("vi-VN")}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Departments */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Building2 className="h-4 w-4 text-indigo-600" />
            Danh mục Khoa / Phòng ({departments.length})
          </h2>
          <form onSubmit={handleCreateDept} className="mb-3 flex gap-2">
            <input
              required
              placeholder="Mã khoa (vd: NHI)"
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
              className="w-32 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              required
              placeholder="Tên khoa (vd: Khoa Nhi)"
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              + Thêm
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {departments.map((d) => (
              <span
                key={d.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
              >
                <b className="font-mono text-indigo-700">{d.code}</b> — {d.name}
              </span>
            ))}
          </div>
        </section>

        {/* ICD-10 */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-slate-900">
            Danh mục Mã bệnh chuẩn ICD-10 ({icdList.length})
          </h2>
          <form onSubmit={handleCreateICD10} className="mb-3 grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Mã (vd: A09)"
              value={icdForm.code}
              onChange={(e) => setIcdForm({ ...icdForm, code: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              required
              placeholder="Nhóm bệnh (vd: Tiêu hóa)"
              value={icdForm.category}
              onChange={(e) => setIcdForm({ ...icdForm, category: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              required
              placeholder="Tên tiếng Việt *"
              value={icdForm.name_vi}
              onChange={(e) => setIcdForm({ ...icdForm, name_vi: e.target.value })}
              className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <div className="flex gap-1.5">
              <input
                required
                placeholder="Tên tiếng Anh *"
                value={icdForm.name_en}
                onChange={(e) => setIcdForm({ ...icdForm, name_en: e.target.value })}
                className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="rounded bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
              >
                + Thêm
              </button>
            </div>
          </form>
          <div className="max-h-48 space-y-1.5 overflow-y-auto">
            {icdList.map((i) => (
              <div
                key={i.code}
                className="flex items-center justify-between rounded bg-slate-50 px-2.5 py-1.5 text-xs"
              >
                <span>
                  <b className="font-mono text-teal-700">{i.code}</b> — {i.name_vi}
                </span>
                <span className="text-[11px] text-slate-400">{i.category}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
