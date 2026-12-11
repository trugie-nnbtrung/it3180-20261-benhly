"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface EncounterSummary {
  id: string;
  encounter_code: string;
  patient_code?: string;
  patient_name?: string;
  department_name?: string;
  doctor_name?: string;
  encounter_type: string;
  status: string;
  severity: string;
  chief_complaint?: string;
  admitted_at: string;
  primary_diagnosis?: string;
}

interface PatientOpt {
  id: string;
  patient_code: string;
  full_name: string;
}

interface DeptOpt {
  id: string;
  name: string;
}

const STATUS_BADGE: Record<string, string> = {
  WAITING: "bg-amber-100 text-amber-800",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  DISCHARGED: "bg-slate-100 text-slate-700",
};

const SEVERITY_BADGE: Record<string, string> = {
  MILD: "bg-slate-100 text-slate-700",
  MODERATE: "bg-amber-100 text-amber-800",
  SEVERE: "bg-orange-100 text-orange-800",
  CRITICAL: "bg-red-100 text-red-700 font-semibold",
};

export default function EncountersPage() {
  const [encounters, setEncounters] = useState<EncounterSummary[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [patients, setPatients] = useState<PatientOpt[]>([]);
  const [departments, setDepartments] = useState<DeptOpt[]>([]);
  const [form, setForm] = useState({
    patient_id: "",
    department_id: "",
    encounter_type: "OUTPATIENT",
    severity: "MODERATE",
    chief_complaint: "",
    symptoms: "",
  });

  const loadData = async (st = statusFilter) => {
    const qs = st ? `?status=${st}` : "";
    const data = await apiFetch<EncounterSummary[]>(`/encounters${qs}`);
    setEncounters(data);
  };

  useEffect(() => {
    loadData();
    apiFetch<PatientOpt[]>("/patients?limit=50").then(setPatients).catch(() => {});
    apiFetch<DeptOpt[]>("/departments").then(setDepartments).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/encounters", {
      method: "POST",
      body: JSON.stringify(form),
    });
    setShowCreate(false);
    setForm({
      patient_id: "",
      department_id: "",
      encounter_type: "OUTPATIENT",
      severity: "MODERATE",
      chief_complaint: "",
      symptoms: "",
    });
    loadData(statusFilter);
  };

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Danh sách Đợt khám & Điều trị
          </h1>
          <p className="text-sm text-slate-500">
            Chọn một đợt khám để nhập sinh hiệu, xét nghiệm, chẩn đoán ICD-10 và sử dụng Trợ lý AI
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Mở đợt khám mới
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2"
        >
          <select
            required
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">-- Chọn bệnh nhân --</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.patient_code} - {p.full_name}
              </option>
            ))}
          </select>

          <select
            required
            value={form.department_id}
            onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">-- Chọn khoa --</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={form.encounter_type}
            onChange={(e) => setForm({ ...form, encounter_type: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="OUTPATIENT">Ngoại trú</option>
            <option value="INPATIENT">Nội trú</option>
          </select>

          <select
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="MILD">Nhẹ (MILD)</option>
            <option value="MODERATE">Trung bình (MODERATE)</option>
            <option value="SEVERE">Nặng (SEVERE)</option>
            <option value="CRITICAL">Nguy kịch (CRITICAL)</option>
          </select>

          <input
            required
            placeholder="Lý do khám chính (ví dụ: Sốt cao, ho có đờm)..."
            value={form.chief_complaint}
            onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2"
          />
          <textarea
            placeholder="Mô tả triệu chứng lâm sàng chi tiết..."
            value={form.symptoms}
            onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            rows={2}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2"
          />
          <div className="flex gap-2 md:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
            >
              Tạo đợt khám
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {["", "WAITING", "IN_PROGRESS", "COMPLETED", "DISCHARGED"].map((st) => (
          <button
            key={st || "ALL"}
            onClick={() => {
              setStatusFilter(st);
              loadData(st);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              statusFilter === st
                ? "bg-teal-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {st || "Tất cả"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã đợt khám</th>
              <th className="px-4 py-3">Bệnh nhân</th>
              <th className="px-4 py-3">Khoa / Lý do khám</th>
              <th className="px-4 py-3">Mức độ</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Chẩn đoán chính</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {encounters.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-teal-700">
                  {e.encounter_code}
                  <div className="text-[11px] font-normal text-slate-400">
                    {new Date(e.admitted_at).toLocaleDateString("vi-VN")}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{e.patient_name}</div>
                  <div className="text-xs text-slate-400">{e.patient_code}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-xs font-medium text-slate-700">
                    {e.department_name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {e.chief_complaint || "-"}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      SEVERITY_BADGE[e.severity] || "bg-slate-100"
                    }`}
                  >
                    {e.severity}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      STATUS_BADGE[e.status] || "bg-slate-100"
                    }`}
                  >
                    {e.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-700">
                  {e.primary_diagnosis || (
                    <span className="italic text-slate-400">Chưa chẩn đoán</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/encounters/${e.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100"
                  >
                    Mở hồ sơ
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
