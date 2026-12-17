"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Lock,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  X,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch, getStoredUser } from "@/lib/api";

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
  department_id?: string | null;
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
  const currentUser = getStoredUser();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [departments, setDepartments] = useState<DeptRow[]>([]);
  const [icdList, setIcdList] = useState<ICD10Row[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // Create forms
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

  // Compact Filters (Users, Departments, ICD-10)
  const [userFilter, setUserFilter] = useState({ q: "", role: "", status: "" });
  const [deptFilter, setDeptFilter] = useState("");
  const [icdFilter, setIcdFilter] = useState({ q: "", category: "" });

  // Inline Editing states
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserDraft, setEditUserDraft] = useState({
    full_name: "",
    role: "DOCTOR",
    department_id: "",
  });

  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editDeptDraft, setEditDeptDraft] = useState({ code: "", name: "" });

  const [editingIcdCode, setEditingIcdCode] = useState<string | null>(null);
  const [editIcdDraft, setEditIcdDraft] = useState({
    name_vi: "",
    name_en: "",
    category: "",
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
    if (currentUser?.role !== "ADMIN") return;
    loadAll().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtered lists
  const filteredUsers = useMemo(() => {
    const q = userFilter.q.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !u.full_name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) {
        return false;
      }
      if (userFilter.role && u.role !== userFilter.role) return false;
      if (userFilter.status === "active" && !u.is_active) return false;
      if (userFilter.status === "locked" && u.is_active) return false;
      return true;
    });
  }, [users, userFilter]);

  const filteredDepts = useMemo(() => {
    const q = deptFilter.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) => d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q)
    );
  }, [departments, deptFilter]);

  const icdCategories = useMemo(
    () => Array.from(new Set(icdList.map((i) => i.category))).sort(),
    [icdList]
  );

  const filteredIcd = useMemo(() => {
    const q = icdFilter.q.trim().toLowerCase();
    return icdList.filter((i) => {
      if (
        q &&
        !i.code.toLowerCase().includes(q) &&
        !i.name_vi.toLowerCase().includes(q) &&
        !i.name_en.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (icdFilter.category && i.category !== icdFilter.category) return false;
      return true;
    });
  }, [icdList, icdFilter]);

  // --- User handlers ---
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

  const startEditUser = (u: UserRow) => {
    setEditingUserId(u.id);
    setEditUserDraft({
      full_name: u.full_name,
      role: u.role,
      department_id: u.department?.id || u.department_id || "",
    });
  };

  const saveEditUser = async (userId: string) => {
    setErr("");
    try {
      await apiFetch(`/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({
          full_name: editUserDraft.full_name,
          role: editUserDraft.role,
          department_id: editUserDraft.department_id || null,
        }),
      });
      setEditingUserId(null);
      setMsg("Đã cập nhật thông tin tài khoản.");
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Lỗi cập nhật tài khoản");
    }
  };

  const toggleUserActive = async (u: UserRow) => {
    setErr("");
    await apiFetch(`/admin/users/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !u.is_active }),
    });
    setMsg(`Đã ${u.is_active ? "khóa" : "mở khóa"} tài khoản ${u.email}.`);
    loadAll();
  };

  const handleDeleteUser = async (u: UserRow) => {
    if (!window.confirm(`Xác nhận xóa tài khoản ${u.full_name} (${u.email})?`)) return;
    setErr("");
    setMsg("");
    try {
      await apiFetch(`/admin/users/${u.id}`, { method: "DELETE" });
      setMsg(`Đã xóa tài khoản ${u.email}.`);
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Không thể xóa tài khoản");
    }
  };

  // --- Department handlers ---
  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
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

  const startEditDept = (d: DeptRow) => {
    setEditingDeptId(d.id);
    setEditDeptDraft({ code: d.code, name: d.name });
  };

  const saveEditDept = async (deptId: string) => {
    setErr("");
    try {
      await apiFetch(`/departments/${deptId}`, {
        method: "PATCH",
        body: JSON.stringify(editDeptDraft),
      });
      setEditingDeptId(null);
      setMsg("Đã cập nhật khoa/phòng.");
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Lỗi cập nhật khoa");
    }
  };

  const handleDeleteDept = async (d: DeptRow) => {
    if (!window.confirm(`Xác nhận xóa ${d.code} — ${d.name}?`)) return;
    setErr("");
    setMsg("");
    try {
      await apiFetch(`/departments/${d.id}`, { method: "DELETE" });
      setMsg(`Đã xóa khoa ${d.name}.`);
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Không thể xóa khoa");
    }
  };

  // --- ICD-10 handlers ---
  const handleCreateICD10 = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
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

  const startEditIcd = (i: ICD10Row) => {
    setEditingIcdCode(i.code);
    setEditIcdDraft({ name_vi: i.name_vi, name_en: i.name_en, category: i.category });
  };

  const saveEditIcd = async (code: string) => {
    setErr("");
    try {
      await apiFetch(`/icd10/${encodeURIComponent(code)}`, {
        method: "PATCH",
        body: JSON.stringify(editIcdDraft),
      });
      setEditingIcdCode(null);
      setMsg(`Đã cập nhật mã ICD-10 ${code}.`);
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Lỗi cập nhật mã ICD-10");
    }
  };

  const handleDeleteIcd = async (i: ICD10Row) => {
    if (!window.confirm(`Xác nhận xóa mã bệnh ${i.code} — ${i.name_vi}?`)) return;
    setErr("");
    setMsg("");
    try {
      await apiFetch(`/icd10/${encodeURIComponent(i.code)}`, { method: "DELETE" });
      setMsg(`Đã xóa mã ICD-10 ${i.code}.`);
      loadAll();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Không thể xóa mã ICD-10");
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Quản trị Hệ thống &amp; Nhật ký Truy cập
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
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Users className="h-4 w-4 text-teal-600" />
              Tài khoản nội bộ ({filteredUsers.length}/{users.length})
            </h2>
          </div>

          {/* Mini filter for Users */}
          <div className="mb-3 grid grid-cols-1 gap-1.5 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={userFilter.q}
                onChange={(e) => setUserFilter({ ...userFilter, q: e.target.value })}
                placeholder="Lọc tên, email..."
                className="w-full rounded border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs focus:border-teal-500 focus:bg-white focus:outline-none"
              />
            </div>
            <select
              value={userFilter.role}
              onChange={(e) => setUserFilter({ ...userFilter, role: e.target.value })}
              className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs"
            >
              <option value="">Tất cả vai trò</option>
              <option value="DOCTOR">DOCTOR</option>
              <option value="NURSE">NURSE</option>
              <option value="ANALYST">ANALYST</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <select
              value={userFilter.status}
              onChange={(e) => setUserFilter({ ...userFilter, status: e.target.value })}
              className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs"
            >
              <option value="">Trạng thái</option>
              <option value="active">Hoạt động</option>
              <option value="locked">Đã khóa</option>
            </select>
          </div>

          <form onSubmit={handleCreateUser} className="mb-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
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
                {filteredUsers.map((u) => {
                  const isEditing = editingUserId === u.id;
                  return (
                    <tr key={u.id}>
                      <td className="py-2 pr-2">
                        {isEditing ? (
                          <div className="space-y-1">
                            <input
                              value={editUserDraft.full_name}
                              onChange={(e) =>
                                setEditUserDraft({ ...editUserDraft, full_name: e.target.value })
                              }
                              className="w-full rounded border border-teal-400 px-2 py-1 text-xs"
                            />
                            <select
                              value={editUserDraft.department_id}
                              onChange={(e) =>
                                setEditUserDraft({
                                  ...editUserDraft,
                                  department_id: e.target.value,
                                })
                              }
                              className="w-full rounded border border-slate-300 px-1.5 py-0.5 text-[11px]"
                            >
                              <option value="">Toàn viện</option>
                              {departments.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <>
                            <div className="font-medium text-slate-900">{u.full_name}</div>
                            <div className="text-[11px] text-slate-400">
                              {u.email}
                              {u.department ? ` · ${u.department.name}` : ""}
                            </div>
                          </>
                        )}
                      </td>
                      <td className="py-2 pr-2">
                        {isEditing ? (
                          <select
                            value={editUserDraft.role}
                            onChange={(e) =>
                              setEditUserDraft({ ...editUserDraft, role: e.target.value })
                            }
                            className="rounded border border-slate-300 px-1.5 py-1 text-xs"
                          >
                            <option value="DOCTOR">DOCTOR</option>
                            <option value="NURSE">NURSE</option>
                            <option value="ANALYST">ANALYST</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        ) : (
                          <span className="rounded bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                            {u.role}
                          </span>
                        )}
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
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => saveEditUser(u.id)}
                              className="rounded bg-teal-600 p-1 text-white hover:bg-teal-700"
                              title="Lưu"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingUserId(null)}
                              className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-100"
                              title="Hủy"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => startEditUser(u)}
                              className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                              title="Chỉnh sửa"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => toggleUserActive(u)}
                              className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                              title={u.is_active ? "Khóa tài khoản" : "Mở khóa"}
                            >
                              {u.is_active ? (
                                <Lock className="h-3 w-3" />
                              ) : (
                                <Unlock className="h-3 w-3" />
                              )}
                            </button>
                            {currentUser?.id !== u.id && (
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="rounded border border-slate-200 p-1 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Xóa tài khoản"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Audit Logs (no filter as requested) */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-sky-600" />
            Nhật ký truy cập gần nhất (Audit Log)
          </h2>
          <div className="max-h-[420px] space-y-2 overflow-y-auto">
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
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-indigo-600" />
              Danh mục Khoa / Phòng ({filteredDepts.length}/{departments.length})
            </h2>
            <div className="relative w-44">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                placeholder="Lọc mã, tên khoa..."
                className="w-full rounded border border-slate-200 bg-slate-50 py-1 pl-8 pr-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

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

          <div className="max-h-56 space-y-1.5 overflow-y-auto">
            {filteredDepts.map((d) => {
              const isEditing = editingDeptId === d.id;
              return (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {isEditing ? (
                    <div className="flex flex-1 gap-1.5">
                      <input
                        value={editDeptDraft.code}
                        onChange={(e) =>
                          setEditDeptDraft({ ...editDeptDraft, code: e.target.value })
                        }
                        className="w-24 rounded border border-indigo-400 bg-white px-2 py-1 font-mono text-xs"
                      />
                      <input
                        value={editDeptDraft.name}
                        onChange={(e) =>
                          setEditDeptDraft({ ...editDeptDraft, name: e.target.value })
                        }
                        className="flex-1 rounded border border-indigo-400 bg-white px-2 py-1 text-xs"
                      />
                      <button
                        onClick={() => saveEditDept(d.id)}
                        className="rounded bg-indigo-600 p-1 text-white"
                        title="Lưu"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingDeptId(null)}
                        className="rounded border border-slate-300 bg-white p-1 text-slate-500"
                        title="Hủy"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-slate-700">
                        <b className="font-mono text-indigo-700">{d.code}</b> — {d.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditDept(d)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Chỉnh sửa khoa"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteDept(d)}
                          className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Xóa khoa"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ICD-10 */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Danh mục Mã bệnh chuẩn ICD-10 ({filteredIcd.length}/{icdList.length})
            </h2>
            <div className="flex gap-1.5">
              <div className="relative w-36">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={icdFilter.q}
                  onChange={(e) => setIcdFilter({ ...icdFilter, q: e.target.value })}
                  placeholder="Lọc mã, tên..."
                  className="w-full rounded border border-slate-200 bg-slate-50 py-1 pl-7 pr-2 text-xs focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={icdFilter.category}
                onChange={(e) => setIcdFilter({ ...icdFilter, category: e.target.value })}
                className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
              >
                <option value="">Tất cả nhóm</option>
                {icdCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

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

          <div className="max-h-56 space-y-1.5 overflow-y-auto">
            {filteredIcd.map((i) => {
              const isEditing = editingIcdCode === i.code;
              return (
                <div
                  key={i.code}
                  className="flex items-center justify-between gap-2 rounded bg-slate-50 px-2.5 py-1.5 text-xs"
                >
                  {isEditing ? (
                    <div className="flex flex-1 flex-wrap items-center gap-1.5">
                      <span className="font-mono font-bold text-teal-700">{i.code}</span>
                      <input
                        value={editIcdDraft.name_vi}
                        onChange={(e) =>
                          setEditIcdDraft({ ...editIcdDraft, name_vi: e.target.value })
                        }
                        className="flex-1 rounded border border-teal-400 bg-white px-2 py-0.5 text-xs"
                      />
                      <input
                        value={editIcdDraft.category}
                        onChange={(e) =>
                          setEditIcdDraft({ ...editIcdDraft, category: e.target.value })
                        }
                        className="w-24 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs"
                      />
                      <button
                        onClick={() => saveEditIcd(i.code)}
                        className="rounded bg-teal-600 p-1 text-white"
                        title="Lưu"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingIcdCode(null)}
                        className="rounded border border-slate-300 bg-white p-1 text-slate-500"
                        title="Hủy"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="truncate">
                        <b className="font-mono text-teal-700">{i.code}</b> — {i.name_vi}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="text-[11px] text-slate-400">{i.category}</span>
                        <button
                          onClick={() => startEditIcd(i)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Chỉnh sửa ICD-10"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteIcd(i)}
                          className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Xóa ICD-10"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
