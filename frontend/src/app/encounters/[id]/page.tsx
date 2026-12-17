"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  FlaskConical,
  HeartPulse,
  Pill,
  Sparkles,
  Stethoscope,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch, getStoredUser } from "@/lib/api";

interface Allergy {
  id: string;
  allergen_name: string;
  severity: string;
  reaction?: string;
}

interface VitalSign {
  id: string;
  heart_rate?: number;
  temperature?: number;
  systolic_bp?: number;
  diastolic_bp?: number;
  respiratory_rate?: number;
  spo2?: number;
  bmi?: number;
  alerts: string[];
  recorded_at: string;
}

interface LabResult {
  id: string;
  test_code: string;
  test_name: string;
  value_text: string;
  unit?: string;
  reference_range?: string;
  abnormal_flag: string;
}

interface Diagnosis {
  id: string;
  icd10_code: string;
  icd10?: { code: string; name_vi: string };
  is_primary: boolean;
  notes?: string;
}

interface TreatmentPlan {
  id: string;
  plan_summary: string;
  non_drug_instructions?: string;
  follow_up_date?: string;
  items: {
    id: string;
    drug_name: string;
    dosage: string;
    frequency: string;
    duration_days: number;
  }[];
}

interface EncounterDetail {
  id: string;
  encounter_code: string;
  patient_id: string;
  department_name?: string;
  doctor_name?: string;
  encounter_type: string;
  status: string;
  severity: string;
  chief_complaint?: string;
  symptoms?: string;
  clinical_notes?: string;
  admitted_at: string;
  patient: {
    id: string;
    patient_code: string;
    full_name: string;
    date_of_birth: string;
    gender: string;
    blood_type?: string;
    chronic_conditions: string[];
    allergies: Allergy[];
  };
  vital_signs: VitalSign[];
  lab_results: LabResult[];
  diagnoses: Diagnosis[];
  treatment_plans: TreatmentPlan[];
}

interface AIInteraction {
  id: string;
  interaction_type: string;
  model_name: string;
  latency_ms: number;
  feedback_rating?: string | null;
  ai_output: Record<string, unknown>;
  created_at: string;
}

interface ICD10Opt {
  code: string;
  name_vi: string;
}

export default function EncounterDetailPage() {
  const params = useParams();
  const encounterId = params.id as string;
  const user = getStoredUser();
  const isDoctor = user?.role === "DOCTOR";

  const [data, setData] = useState<EncounterDetail | null>(null);
  const [icdList, setIcdList] = useState<ICD10Opt[]>([]);
  const [aiResult, setAiResult] = useState<AIInteraction | null>(null);
  const [aiHistory, setAiHistory] = useState<AIInteraction[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  // Quick forms
  const [vitalForm, setVitalForm] = useState({
    temperature: "37.0",
    heart_rate: "80",
    systolic_bp: "120",
    diastolic_bp: "80",
    spo2: "98",
  });
  const [labForm, setLabForm] = useState({
    test_code: "",
    test_name: "",
    value_text: "",
    unit: "",
    reference_range: "",
    abnormal_flag: "NORMAL",
  });
  const [diagForm, setDiagForm] = useState({ icd10_code: "", notes: "" });
  const [planForm, setPlanForm] = useState({
    plan_summary: "",
    drug_name: "",
    dosage: "1 viên",
    frequency: "2 lần/ngày",
    duration_days: "7",
  });

  const loadEncounter = async () => {
    try {
      const detail = await apiFetch<EncounterDetail>(`/encounters/${encounterId}`);
      setData(detail);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Không tải được đợt khám");
    }
  };

  useEffect(() => {
    loadEncounter();
    apiFetch<ICD10Opt[]>("/icd10").then(setIcdList).catch(() => {});
    if (user?.role === "DOCTOR" || user?.role === "ADMIN") {
      apiFetch<AIInteraction[]>(`/ai/encounters/${encounterId}/history`)
        .then((list) => {
          setAiHistory(list);
          if (list.length > 0 && !aiResult) setAiResult(list[0]);
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounterId]);

  const handleAddLab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!labForm.test_name.trim() || !labForm.value_text.trim()) return;
    await apiFetch(`/encounters/${encounterId}/labs`, {
      method: "POST",
      body: JSON.stringify({
        test_code: (labForm.test_code || "LAB").toUpperCase(),
        test_name: labForm.test_name,
        value_text: labForm.value_text,
        unit: labForm.unit || null,
        reference_range: labForm.reference_range || null,
        abnormal_flag: labForm.abnormal_flag,
      }),
    });
    setLabForm({
      test_code: "",
      test_name: "",
      value_text: "",
      unit: "",
      reference_range: "",
      abnormal_flag: "NORMAL",
    });
    setMsg("Đã thêm kết quả cận lâm sàng.");
    loadEncounter();
  };

  const handleAddVital = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/encounters/${encounterId}/vitals`, {
      method: "POST",
      body: JSON.stringify({
        temperature: parseFloat(vitalForm.temperature),
        heart_rate: parseInt(vitalForm.heart_rate, 10),
        systolic_bp: parseInt(vitalForm.systolic_bp, 10),
        diastolic_bp: parseInt(vitalForm.diastolic_bp, 10),
        spo2: parseFloat(vitalForm.spo2),
      }),
    });
    setMsg("Đã ghi nhận chỉ số sinh tồn.");
    loadEncounter();
  };

  const handleAddDiagnosis = async (codeOverride?: string) => {
    const code = codeOverride || diagForm.icd10_code;
    if (!code) return;
    await apiFetch(`/encounters/${encounterId}/diagnoses`, {
      method: "POST",
      body: JSON.stringify({
        icd10_code: code,
        is_primary: (data?.diagnoses.length || 0) === 0,
        notes: diagForm.notes || "Bác sĩ xác nhận sau đánh giá lâm sàng",
      }),
    });
    setDiagForm({ icd10_code: "", notes: "" });
    setMsg(`Đã thêm chẩn đoán ${code}.`);
    loadEncounter();
  };

  const handleDeleteDiagnosis = async (diagnosisId: string, code: string) => {
    try {
      await apiFetch(`/encounters/${encounterId}/diagnoses/${diagnosisId}`, {
        method: "DELETE",
      });
      setMsg(`Đã xóa chẩn đoán ${code}.`);
      loadEncounter();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Không thể xóa chẩn đoán");
    }
  };

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.plan_summary.trim()) return;
    await apiFetch(`/encounters/${encounterId}/treatment-plan`, {
      method: "POST",
      body: JSON.stringify({
        plan_summary: planForm.plan_summary,
        items: planForm.drug_name.trim()
          ? [
              {
                drug_name: planForm.drug_name,
                dosage: planForm.dosage,
                frequency: planForm.frequency,
                duration_days: parseInt(planForm.duration_days, 10) || 7,
              },
            ]
          : [],
      }),
    });
    setPlanForm({
      plan_summary: "",
      drug_name: "",
      dosage: "1 viên",
      frequency: "2 lần/ngày",
      duration_days: "7",
    });
    setMsg("Đã lưu phác đồ điều trị.");
    loadEncounter();
  };

  const handleMarkCompleted = async () => {
    await apiFetch(`/encounters/${encounterId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    setMsg("Đã hoàn tất đợt khám.");
    loadEncounter();
  };

  const callAI = async (mode: "summary" | "suggest") => {
    if (!data) return;
    setAiLoading(true);
    setError("");
    try {
      const endpoint =
        mode === "summary"
          ? `/ai/patients/${data.patient_id}/summary`
          : `/ai/encounters/${data.id}/suggest`;
      const res = await apiFetch<AIInteraction>(endpoint, { method: "POST" });
      setAiResult(res);
      setAiHistory((prev) => [res, ...prev]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lỗi khi gọi Trợ lý AI");
    } finally {
      setAiLoading(false);
    }
  };

  const sendFeedback = async (rating: "HELPFUL" | "NOT_HELPFUL") => {
    if (!aiResult) return;
    const updated = await apiFetch<AIInteraction>(
      `/ai/interactions/${aiResult.id}/feedback`,
      {
        method: "PATCH",
        body: JSON.stringify({ feedback_rating: rating }),
      }
    );
    setAiResult(updated);
  };

  if (!data) {
    return (
      <AppShell>
        <div className="text-sm text-slate-500">
          {error || "Đang tải hồ sơ đợt khám..."}
        </div>
      </AppShell>
    );
  }

  const out = aiResult?.ai_output as Record<string, unknown> | undefined;

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/encounters"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {data.patient.full_name}
              </h1>
              <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-xs font-semibold text-teal-700">
                {data.encounter_code}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                {data.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {data.patient.patient_code} · Sinh {data.patient.date_of_birth} · Nhóm máu{" "}
              {data.patient.blood_type || "-"} · {data.department_name}
            </p>
          </div>
        </div>

        {isDoctor && data.status !== "COMPLETED" && data.status !== "DISCHARGED" && (
          <button
            onClick={handleMarkCompleted}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Hoàn tất đợt khám
          </button>
        )}
      </div>

      {/* Allergy banner */}
      {data.patient.allergies.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
          <span className="font-bold">CẢNH BÁO DỊ ỨNG:</span>
          {data.patient.allergies.map((a) => (
            <span
              key={a.id}
              className="rounded-full bg-red-100 px-2.5 py-0.5 font-medium"
            >
              {a.allergen_name} ({a.severity})
              {a.reaction ? ` — ${a.reaction}` : ""}
            </span>
          ))}
        </div>
      )}

      {msg && (
        <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
          {msg}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Clinical EMR */}
        <div className="space-y-5 lg:col-span-7">
          {/* Chief complaint & symptoms */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileText className="h-4 w-4 text-teal-600" />
              Thông tin lâm sàng & Bệnh nền
            </h2>
            <p className="text-sm font-medium text-slate-800">
              Lý do khám: {data.chief_complaint || "-"}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Triệu chứng: {data.symptoms || "Chưa ghi nhận"}
            </p>
            {data.patient.chronic_conditions.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-medium text-slate-500">Bệnh nền:</span>
                {data.patient.chronic_conditions.map((c, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-800"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Vital signs */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <HeartPulse className="h-4 w-4 text-rose-500" />
              Chỉ số sinh tồn (Vital Signs)
            </h2>
            {data.vital_signs.length > 0 && (
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {(() => {
                  const v = data.vital_signs[0];
                  return (
                    <>
                      <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                        <div className="text-[11px] text-slate-500">Nhiệt độ</div>
                        <div className="text-sm font-bold">{v.temperature ?? "-"}°C</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                        <div className="text-[11px] text-slate-500">Mạch</div>
                        <div className="text-sm font-bold">{v.heart_rate ?? "-"} bpm</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                        <div className="text-[11px] text-slate-500">Huyết áp</div>
                        <div className="text-sm font-bold">
                          {v.systolic_bp ?? "-"}/{v.diastolic_bp ?? "-"}
                        </div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                        <div className="text-[11px] text-slate-500">SpO2</div>
                        <div className="text-sm font-bold">{v.spo2 ?? "-"}%</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                        <div className="text-[11px] text-slate-500">BMI</div>
                        <div className="text-sm font-bold">{v.bmi ?? "-"}</div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
            {data.vital_signs[0]?.alerts?.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {data.vital_signs[0].alerts.map((a, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700"
                  >
                    {a}
                  </span>
                ))}
              </div>
            )}
            <form onSubmit={handleAddVital} className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              <input
                value={vitalForm.temperature}
                onChange={(e) => setVitalForm({ ...vitalForm, temperature: e.target.value })}
                placeholder="°C"
                className="rounded border border-slate-300 px-2 py-1 text-xs"
              />
              <input
                value={vitalForm.heart_rate}
                onChange={(e) => setVitalForm({ ...vitalForm, heart_rate: e.target.value })}
                placeholder="Mạch"
                className="rounded border border-slate-300 px-2 py-1 text-xs"
              />
              <input
                value={vitalForm.systolic_bp}
                onChange={(e) => setVitalForm({ ...vitalForm, systolic_bp: e.target.value })}
                placeholder="HA tâm thu"
                className="rounded border border-slate-300 px-2 py-1 text-xs"
              />
              <input
                value={vitalForm.diastolic_bp}
                onChange={(e) => setVitalForm({ ...vitalForm, diastolic_bp: e.target.value })}
                placeholder="HA tâm trương"
                className="rounded border border-slate-300 px-2 py-1 text-xs"
              />
              <input
                value={vitalForm.spo2}
                onChange={(e) => setVitalForm({ ...vitalForm, spo2: e.target.value })}
                placeholder="SpO2"
                className="rounded border border-slate-300 px-2 py-1 text-xs"
              />
              <button
                type="submit"
                className="rounded bg-slate-800 px-2 py-1 text-xs font-medium text-white hover:bg-slate-900"
              >
                + Lưu
              </button>
            </form>
          </section>

          {/* Lab results */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <FlaskConical className="h-4 w-4 text-sky-600" />
              Kết quả cận lâm sàng ({data.lab_results.length})
            </h2>
            <div className="mb-3 space-y-2">
              {data.lab_results.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{l.test_name}</span>
                    {l.reference_range && (
                      <span className="ml-2 text-slate-400">
                        (Tham chiếu: {l.reference_range})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {l.value_text} {l.unit}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        l.abnormal_flag === "NORMAL"
                          ? "bg-emerald-100 text-emerald-700"
                          : l.abnormal_flag === "CRITICAL"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {l.abnormal_flag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {(user?.role === "NURSE" || user?.role === "DOCTOR") && (
              <form onSubmit={handleAddLab} className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                <input
                  required
                  placeholder="Tên XN (vd: CRP)"
                  value={labForm.test_name}
                  onChange={(e) => setLabForm({ ...labForm, test_name: e.target.value })}
                  className="col-span-2 rounded border border-slate-300 px-2 py-1 text-xs"
                />
                <input
                  required
                  placeholder="Kết quả"
                  value={labForm.value_text}
                  onChange={(e) => setLabForm({ ...labForm, value_text: e.target.value })}
                  className="rounded border border-slate-300 px-2 py-1 text-xs"
                />
                <input
                  placeholder="Đơn vị"
                  value={labForm.unit}
                  onChange={(e) => setLabForm({ ...labForm, unit: e.target.value })}
                  className="rounded border border-slate-300 px-2 py-1 text-xs"
                />
                <select
                  value={labForm.abnormal_flag}
                  onChange={(e) => setLabForm({ ...labForm, abnormal_flag: e.target.value })}
                  className="rounded border border-slate-300 px-2 py-1 text-xs"
                >
                  <option value="NORMAL">NORMAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="LOW">LOW</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
                <button
                  type="submit"
                  className="rounded bg-sky-600 px-2 py-1 text-xs font-medium text-white hover:bg-sky-700"
                >
                  + Thêm XN
                </button>
              </form>
            )}
          </section>

          {/* Diagnoses */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              Chẩn đoán ICD-10 ({data.diagnoses.length})
            </h2>
            <div className="mb-3 space-y-2">
              {data.diagnoses.map((d) => (
                <div
                  key={d.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-teal-100 bg-teal-50/50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-teal-800">{d.icd10_code}</span>{" "}
                    — {d.icd10?.name_vi}
                    {d.notes && <div className="mt-0.5 text-slate-500">{d.notes}</div>}
                  </div>
                  {isDoctor && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDiagnosis(d.id, d.icd10_code)}
                      className="shrink-0 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Xóa chẩn đoán"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {isDoctor && (
              <div className="flex flex-wrap gap-2">
                <select
                  value={diagForm.icd10_code}
                  onChange={(e) => setDiagForm({ ...diagForm, icd10_code: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                >
                  <option value="">-- Chọn mã ICD-10 --</option>
                  {icdList.map((i) => (
                    <option key={i.code} value={i.code}>
                      {i.code} - {i.name_vi}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleAddDiagnosis()}
                  className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
                >
                  + Thêm chẩn đoán
                </button>
              </div>
            )}
          </section>

          {/* Treatment plan */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Pill className="h-4 w-4 text-indigo-600" />
              Phác đồ điều trị & Đơn thuốc
            </h2>
            <div className="mb-3 space-y-3">
              {data.treatment_plans.map((tp) => (
                <div key={tp.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                  <div className="font-semibold text-slate-800">{tp.plan_summary}</div>
                  {tp.items.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-600">
                      {tp.items.map((it) => (
                        <li key={it.id}>
                          <span className="font-medium text-slate-800">{it.drug_name}</span> —{" "}
                          {it.dosage}, {it.frequency} ({it.duration_days} ngày)
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            {isDoctor && (
              <form onSubmit={handleAddPlan} className="space-y-2">
                <input
                  required
                  placeholder="Tóm tắt phác đồ điều trị..."
                  value={planForm.plan_summary}
                  onChange={(e) => setPlanForm({ ...planForm, plan_summary: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <div className="grid grid-cols-4 gap-2">
                  <input
                    placeholder="Tên thuốc (tùy chọn)"
                    value={planForm.drug_name}
                    onChange={(e) => setPlanForm({ ...planForm, drug_name: e.target.value })}
                    className="col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="Liều dùng"
                    value={planForm.dosage}
                    onChange={(e) => setPlanForm({ ...planForm, dosage: e.target.value })}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    + Lưu phác đồ
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* Right 5 cols: AI Clinical Assistant */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Trợ lý AI Hỗ trợ Lâm sàng
                </h2>
                <p className="text-[11px] text-slate-500">
                  Dữ liệu định danh (PII) được ẩn danh tự động trước khi phân tích
                </p>
              </div>
            </div>

            {isDoctor ? (
              <div className="mb-4 grid grid-cols-2 gap-2">
                <button
                  disabled={aiLoading}
                  onClick={() => callAI("summary")}
                  className="rounded-lg border border-teal-600 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50 disabled:opacity-50"
                >
                  {aiLoading ? "Đang xử lý..." : "Tóm tắt bệnh án (AI)"}
                </button>
                <button
                  disabled={aiLoading}
                  onClick={() => callAI("suggest")}
                  className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {aiLoading ? "Đang phân tích..." : "Gợi ý chẩn đoán & phác đồ"}
                </button>
              </div>
            ) : (
              <div className="mb-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                Tính năng Trợ lý AI chỉ dành cho tài khoản <b>Bác sĩ (DOCTOR)</b>.
              </div>
            )}

            {aiResult && out && (
              <div className="space-y-3 text-xs">
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                  {String(out.disclaimer || "")}
                </div>

                {/* Patient Summary Output */}
                {aiResult.interaction_type === "PATIENT_SUMMARY" && (
                  <>
                    <div>
                      <div className="font-bold text-slate-800">Tổng quan bệnh nhân</div>
                      <p className="mt-1 text-slate-600">{String(out.patient_overview || "")}</p>
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">Vấn đề bệnh lý chính</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600">
                        {((out.key_problems as string[]) || []).map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">Xét nghiệm đáng chú ý</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600">
                        {((out.notable_lab_trends as string[]) || []).map((l, i) => (
                          <li key={i}>{l}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {/* Clinical Suggestion Output */}
                {aiResult.interaction_type === "CLINICAL_SUGGESTION" && (
                  <>
                    <div>
                      <div className="mb-1.5 font-bold text-slate-800">
                        Chẩn đoán phân biệt gợi ý
                      </div>
                      <div className="space-y-2">
                        {(
                          (out.differential_diagnoses as {
                            icd10_code: string;
                            disease_name: string;
                            confidence: string;
                            reasoning: string;
                          }[]) || []
                        ).map((d, i) => (
                          <div
                            key={i}
                            className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-teal-800">
                                {d.icd10_code} — {d.disease_name}
                              </span>
                              {isDoctor && (
                                <button
                                  onClick={() => handleAddDiagnosis(d.icd10_code)}
                                  className="shrink-0 rounded bg-teal-600 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-teal-700"
                                >
                                  Áp dụng
                                </button>
                              )}
                            </div>
                            <p className="mt-1 text-[11px] text-slate-600">{d.reasoning}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-bold text-slate-800">Xét nghiệm nên chỉ định thêm</div>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                        {(
                          (out.recommended_labs as { test_name: string; reason: string }[]) || []
                        ).map((l, i) => (
                          <li key={i}>
                            <b>{l.test_name}:</b> {l.reason}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="font-bold text-slate-800">Hướng phác đồ tham khảo</div>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                        {((out.treatment_suggestions as string[]) || []).map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {/* Safety Alerts */}
                {Array.isArray(out.safety_alerts) && out.safety_alerts.length > 0 && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-red-800">
                    <div className="font-bold">Cảnh báo an toàn & dị ứng</div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {(out.safety_alerts as string[]).map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Metadata & Doctor feedback */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                  <span>
                    Model: <b>{aiResult.model_name}</b> ({aiResult.latency_ms}ms)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => sendFeedback("HELPFUL")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 ${
                        aiResult.feedback_rating === "HELPFUL"
                          ? "bg-emerald-100 text-emerald-700"
                          : "hover:bg-slate-100"
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" /> Hữu ích
                    </button>
                    <button
                      onClick={() => sendFeedback("NOT_HELPFUL")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 ${
                        aiResult.feedback_rating === "NOT_HELPFUL"
                          ? "bg-rose-100 text-rose-700"
                          : "hover:bg-slate-100"
                      }`}
                    >
                      <ThumbsDown className="h-3 w-3" /> Chưa ổn
                    </button>
                  </div>
                </div>
              </div>
            )}

            {aiHistory.length > 1 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
                  Lịch sử tương tác AI ({aiHistory.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {aiHistory.slice(0, 5).map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setAiResult(h)}
                      className={`rounded px-2 py-1 text-[10px] font-medium ${
                        aiResult?.id === h.id
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {h.interaction_type === "PATIENT_SUMMARY" ? "Tóm tắt" : "Gợi ý"} ·{" "}
                      {new Date(h.created_at).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
