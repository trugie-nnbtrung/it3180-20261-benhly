"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Clock, Filter, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch, getStoredUser } from "@/lib/api";

interface Allergy {
  id: string;
  allergen_name: string;
  allergen_type: string;
  severity: string;
  reaction?: string;
}

interface Patient {
  id: string;
  patient_code: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  phone?: string;
  blood_type?: string;
  chronic_conditions: string[];
  allergies: Allergy[];
}

interface TimelineData {
  patient: Patient;
  encounters: {
    id: string;
    encounter_code: string;
    encounter_type: string;
    status: string;
    severity: string;
    department_name?: string;
    doctor_name?: string;
    chief_complaint?: string;
    admitted_at: string;
    diagnoses: { icd10_code: string; name_vi: string; is_primary: boolean }[];
    abnormal_lab_count: number;
    prescription_count: number;
  }[];
}

export default function PatientsPage() {
  const user = getStoredUser();
  const canEdit = user?.role === "NURSE" || user?.role === "DOCTOR";

  const [patients, setPatients] = useState<Patient[]>([]);
  const [filters, setFilters] = useState({
    q: "",
    gender: "",
    blood_type: "",
    age_group: "",
    has_chronic: "",
    chronic: "",
    has_allergy: "",
    allergen: "",
  });
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTimeline, setSelectedTimeline] = useState<TimelineData | null>(null);
  const [allergyForm, setAllergyForm] = useState({
    allergen_name: "",
    allergen_type: "DRUG",
    severity: "MODERATE",
    reaction: "",
  });
  const [form, setForm] = useState({
    full_name: "",
    date_of_birth: "1980-01-01",
    gender: "MALE",
    phone: "",
    blood_type: "O+",
    chronic_text: "",
  });
  const [error, setError] = useState("");

  const loadPatients = async (f = filters) => {
    try {
      const params = new URLSearchParams();
      if (f.q.trim()) params.set("q", f.q.trim());
      if (f.gender) params.set("gender", f.gender);
      if (f.blood_type) params.set("blood_type", f.blood_type);
      if (f.age_group === "0-17") {
        params.set("min_age", "0");
        params.set("max_age", "17");
      } else if (f.age_group === "18-35") {
        params.set("min_age", "18");
        params.set("max_age", "35");
      } else if (f.age_group === "36-55") {
        params.set("min_age", "36");
        params.set("max_age", "55");
      } else if (f.age_group === "56-70") {
        params.set("min_age", "56");
        params.set("max_age", "70");
      } else if (f.age_group === "71+") {
        params.set("min_age", "71");
      }
      if (f.has_chronic) params.set("has_chronic", f.has_chronic);
      if (f.chronic.trim()) params.set("chronic", f.chronic.trim());
      if (f.has_allergy) params.set("has_allergy", f.has_allergy);
      if (f.allergen.trim()) params.set("allergen", f.allergen.trim());

      const qs = params.toString();
      const data = await apiFetch<Patient[]>(`/patients${qs ? `?${qs}` : ""}`);
      setPatients(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Không thể tải danh sách bệnh nhân");
    }
  };

  const updateFilter = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    loadPatients(next);
  };

  const resetFilters = () => {
    const empty = {
      q: "",
      gender: "",
      blood_type: "",
      age_group: "",
      has_chronic: "",
      chronic: "",
      has_allergy: "",
      allergen: "",
    };
    setFilters(empty);
    loadPatients(empty);
  };

  const hasActiveFilter = Object.values(filters).some((v) => v !== "");

  const openTimeline = async (patientId: string) => {
    try {
      const data = await apiFetch<TimelineData>(`/patients/${patientId}/timeline`);
      setSelectedTimeline(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Không tải được dòng thời gian");
    }
  };

  useEffect(() => {
    loadPatients(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/patients", {
        method: "POST",
        body: JSON.stringify({
          full_name: form.full_name,
          date_of_birth: form.date_of_birth,
          gender: form.gender,
          phone: form.phone || null,
          blood_type: form.blood_type || null,
          chronic_conditions: form.chronic_text
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      setShowCreate(false);
      setForm({
        full_name: "",
        date_of_birth: "1980-01-01",
        gender: "MALE",
        phone: "",
        blood_type: "O+",
        chronic_text: "",
      });
      loadPatients(filters);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi tạo bệnh nhân");
    }
  };

  const handleAddAllergy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTimeline || !allergyForm.allergen_name.trim()) return;
    await apiFetch(`/patients/${selectedTimeline.patient.id}/allergies`, {
      method: "POST",
      body: JSON.stringify(allergyForm),
    });
    setAllergyForm({
      allergen_name: "",
      allergen_type: "DRUG",
      severity: "MODERATE",
      reaction: "",
    });
    await openTimeline(selectedTimeline.patient.id);
    loadPatients(filters);
  };

  const handleDeleteAllergy = async (allergyId: string) => {
    if (!selectedTimeline) return;
    await apiFetch(
      `/patients/${selectedTimeline.patient.id}/allergies/${allergyId}`,
      { method: "DELETE" }
    );
    await openTimeline(selectedTimeline.patient.id);
    loadPatients(filters);
  };

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hồ sơ Bệnh nhân</h1>
          <p className="text-sm text-slate-500">
            Quản lý thông tin hành chính, bệnh nền mãn tính, dị ứng và dòng thời gian bệnh lý
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Thêm bệnh nhân
          </button>
        )}
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-3"
        >
          <input
            required
            placeholder="Họ và tên *"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            required
            value={form.date_of_birth}
            onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="MALE">Nam</option>
            <option value="FEMALE">Nữ</option>
            <option value="OTHER">Khác</option>
          </select>
          <input
            placeholder="Số điện thoại"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Nhóm máu (O+, A+, ...)"
            value={form.blood_type}
            onChange={(e) => setForm({ ...form, blood_type: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Bệnh nền (ngăn cách dấu phẩy)"
            value={form.chronic_text}
            onChange={(e) => setForm({ ...form, chronic_text: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2 md:col-span-3">
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
            >
              Lưu hồ sơ
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {/* Multi-criteria Filter Bar */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Filter className="h-3.5 w-3.5 text-teal-600" />
            Bộ lọc hồ sơ bệnh nhân
            <span className="rounded-full bg-teal-50 px-2 py-0.5 font-semibold normal-case text-teal-700">
              {patients.length} kết quả
            </span>
          </div>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3 w-3" />
              Đặt lại bộ lọc
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={filters.q}
              onChange={(e) => updateFilter({ q: e.target.value })}
              placeholder="Tìm theo mã BN, họ tên, SĐT, CCCD..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-500 focus:outline-none"
            />
          </div>

          <select
            value={filters.gender}
            onChange={(e) => updateFilter({ gender: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
          >
            <option value="">Tất cả giới tính</option>
            <option value="MALE">Nam</option>
            <option value="FEMALE">Nữ</option>
            <option value="OTHER">Khác</option>
          </select>

          <select
            value={filters.blood_type}
            onChange={(e) => updateFilter({ blood_type: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
          >
            <option value="">Tất cả nhóm máu</option>
            {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bt) => (
              <option key={bt} value={bt}>
                Nhóm máu {bt}
              </option>
            ))}
          </select>

          <select
            value={filters.age_group}
            onChange={(e) => updateFilter({ age_group: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
          >
            <option value="">Tất cả độ tuổi</option>
            <option value="0-17">Dưới 18 tuổi</option>
            <option value="18-35">18 – 35 tuổi</option>
            <option value="36-55">36 – 55 tuổi</option>
            <option value="56-70">56 – 70 tuổi</option>
            <option value="71+">Trên 70 tuổi</option>
          </select>

          <select
            value={filters.has_chronic}
            onChange={(e) => updateFilter({ has_chronic: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
          >
            <option value="">Bệnh nền: Tất cả</option>
            <option value="true">Có bệnh nền</option>
            <option value="false">Không có bệnh nền</option>
          </select>

          <input
            value={filters.chronic}
            onChange={(e) => updateFilter({ chronic: e.target.value })}
            placeholder="Lọc tên bệnh nền (vd: Tăng huyết áp)..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
          />

          <div className="flex gap-2">
            <select
              value={filters.has_allergy}
              onChange={(e) => updateFilter({ has_allergy: e.target.value })}
              className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs focus:border-teal-500 focus:outline-none"
            >
              <option value="">Dị ứng: Tất cả</option>
              <option value="true">Có dị ứng</option>
              <option value="false">Không dị ứng</option>
            </select>
            <input
              value={filters.allergen}
              onChange={(e) => updateFilter({ allergen: e.target.value })}
              placeholder="Tác nhân (Penicillin)..."
              className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã BN</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Ngày sinh / Giới</th>
              <th className="px-4 py-3">Nhóm máu</th>
              <th className="px-4 py-3">Bệnh nền</th>
              <th className="px-4 py-3">Cảnh báo dị ứng</th>
              {canEdit && <th className="px-4 py-3 text-right">Lịch sử</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {patients.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-teal-700">
                  {p.patient_code}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {p.full_name}
                  {p.phone && (
                    <div className="text-xs text-slate-400">{p.phone}</div>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {p.date_of_birth} ·{" "}
                  {p.gender === "MALE" ? "Nam" : p.gender === "FEMALE" ? "Nữ" : "Khác"}
                </td>
                <td className="px-4 py-3 text-slate-600">{p.blood_type || "-"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.chronic_conditions.length > 0 ? (
                      p.chronic_conditions.map((c, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800"
                        >
                          {c}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">Không</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {p.allergies.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {p.allergies.map((a) => (
                        <span
                          key={a.id}
                          className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700"
                        >
                          <AlertTriangle className="h-3 w-3" />
                          {a.allergen_name} ({a.severity})
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Không</span>
                  )}
                </td>
                {canEdit && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openTimeline(p.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Timeline & Dị ứng
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Patient Timeline & Allergies Drawer/Modal */}
      {selectedTimeline && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {selectedTimeline.patient.full_name} ({selectedTimeline.patient.patient_code})
                </h2>
                <p className="text-xs text-slate-500">
                  Dòng thời gian bệnh lý & Quản lý dị ứng
                </p>
              </div>
              <button
                onClick={() => setSelectedTimeline(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {/* Allergies section */}
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-red-700">
                  Danh sách dị ứng ({selectedTimeline.patient.allergies.length})
                </h3>
                <div className="mb-3 space-y-1.5">
                  {selectedTimeline.patient.allergies.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50/70 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-red-800">
                          {a.allergen_name}
                        </span>{" "}
                        <span className="text-red-600">({a.allergen_type} · {a.severity})</span>
                        {a.reaction && (
                          <div className="text-slate-600">Phản ứng: {a.reaction}</div>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteAllergy(a.id)}
                        className="rounded p-1 text-red-500 hover:bg-red-100"
                        title="Xóa dị ứng"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {selectedTimeline.patient.allergies.length === 0 && (
                    <div className="text-xs text-slate-400">Chưa ghi nhận dị ứng nào.</div>
                  )}
                </div>

                <form onSubmit={handleAddAllergy} className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Tên tác nhân (vd: Penicillin)"
                    value={allergyForm.allergen_name}
                    onChange={(e) =>
                      setAllergyForm({ ...allergyForm, allergen_name: e.target.value })
                    }
                    className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={allergyForm.severity}
                    onChange={(e) =>
                      setAllergyForm({ ...allergyForm, severity: e.target.value })
                    }
                    className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    <option value="MILD">Mức độ nhẹ (MILD)</option>
                    <option value="MODERATE">Trung bình (MODERATE)</option>
                    <option value="SEVERE">Nặng (SEVERE)</option>
                  </select>
                  <input
                    placeholder="Phản ứng (vd: Phát ban, khó thở)"
                    value={allergyForm.reaction}
                    onChange={(e) =>
                      setAllergyForm({ ...allergyForm, reaction: e.target.value })
                    }
                    className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                  >
                    + Thêm dị ứng
                  </button>
                </form>
              </div>

              {/* Medical Timeline */}
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-600">
                  Lịch sử các đợt khám ({selectedTimeline.encounters.length})
                </h3>
                <div className="space-y-3 border-l-2 border-teal-200 pl-4">
                  {selectedTimeline.encounters.map((enc) => (
                    <div
                      key={enc.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-teal-700">
                          {enc.encounter_code}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(enc.admitted_at).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-slate-800">
                        {enc.department_name} · {enc.chief_complaint || "Khám bệnh"}
                      </div>
                      {enc.diagnoses.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {enc.diagnoses.map((d, i) => (
                            <span
                              key={i}
                              className="rounded bg-teal-100 px-1.5 py-0.5 text-[11px] text-teal-800"
                            >
                              {d.icd10_code} - {d.name_vi}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          XN bất thường: <b>{enc.abnormal_lab_count}</b> · Thuốc:{" "}
                          <b>{enc.prescription_count}</b>
                        </span>
                        <Link
                          href={`/encounters/${enc.id}`}
                          className="font-semibold text-teal-700 hover:underline"
                        >
                          Xem chi tiết →
                        </Link>
                      </div>
                    </div>
                  ))}
                  {selectedTimeline.encounters.length === 0 && (
                    <div className="text-xs text-slate-400">Bệnh nhân chưa có đợt khám nào.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
