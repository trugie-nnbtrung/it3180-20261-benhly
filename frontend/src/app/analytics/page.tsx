"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import { API_BASE, apiFetch, getStoredUser, getToken } from "@/lib/api";

interface Overview {
  total_patients: number;
  total_encounters: number;
  severe_rate_pct: number;
  avg_length_of_stay_days: number;
  readmission_30d_rate_pct: number;
  by_department: { department: string; count: number }[];
}

interface TopDisease {
  icd10_code: string;
  disease_name: string;
  category: string;
  count: number;
}

interface TrendPoint {
  month: string;
  total: number;
  severe: number;
}

interface Demographics {
  age_groups: { group: string; count: number }[];
  genders: { gender: string; count: number }[];
}

interface DeptOpt {
  id: string;
  name: string;
}

export default function AnalyticsPage() {
  const user = getStoredUser();
  const [days, setDays] = useState(180);
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState<DeptOpt[]>([]);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [topDiseases, setTopDiseases] = useState<TopDisease[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [demo, setDemo] = useState<Demographics | null>(null);

  const loadAll = async (d = days, dept = departmentId) => {
    const qs = `?days=${d}${dept ? `&department_id=${dept}` : ""}`;
    const [ov, top, tr, dm] = await Promise.all([
      apiFetch<Overview>(`/analytics/overview${qs}`),
      apiFetch<TopDisease[]>(`/analytics/top-diseases${qs}`),
      apiFetch<TrendPoint[]>(`/analytics/trends${qs}`),
      apiFetch<Demographics>(`/analytics/demographics${qs}`),
    ]);
    setOverview(ov);
    setTopDiseases(top);
    setTrends(tr);
    setDemo(dm);
  };

  useEffect(() => {
    apiFetch<DeptOpt[]>("/departments").then(setDepartments).catch(() => {});
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExport = async () => {
    const token = getToken();
    const qs = `?days=${days}${departmentId ? `&department_id=${departmentId}` : ""}`;
    const res = await fetch(`${API_BASE}/analytics/export${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cpas_pathology_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Phân tích Dữ liệu Bệnh lý
          </h1>
          <p className="text-sm text-slate-500">
            Theo dõi xu hướng bệnh lý ICD-10, chất lượng điều trị và phân bố theo khoa
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              loadAll(days, e.target.value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">Toàn bệnh viện</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={days}
            onChange={(e) => {
              const val = Number(e.target.value);
              setDays(val);
              loadAll(val, departmentId);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value={30}>30 ngày gần đây</option>
            <option value={90}>90 ngày gần đây</option>
            <option value={180}>6 tháng gần đây</option>
            <option value={365}>1 năm gần đây</option>
          </select>

          {(user?.role === "ANALYST" || user?.role === "ADMIN") && (
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Download className="h-3.5 w-3.5" />
              Xuất CSV
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {overview && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs text-slate-500">Tổng lượt khám / điều trị</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {overview.total_encounters}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Trên {overview.total_patients} bệnh nhân
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs text-slate-500">Tỷ lệ ca nặng / nguy kịch</div>
            <div className="mt-1 text-2xl font-bold text-rose-600">
              {overview.severe_rate_pct}%
            </div>
            <div className="mt-1 text-xs text-slate-400">SEVERE & CRITICAL</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs text-slate-500">Thời gian nằm viện TB (ALOS)</div>
            <div className="mt-1 text-2xl font-bold text-teal-700">
              {overview.avg_length_of_stay_days} ngày
            </div>
            <div className="mt-1 text-xs text-slate-400">Ca điều trị nội trú</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs text-slate-500">Tỷ lệ tái khám trong 30 ngày</div>
            <div className="mt-1 text-2xl font-bold text-amber-600">
              {overview.readmission_30d_rate_pct}%
            </div>
            <div className="mt-1 text-xs text-slate-400">Chỉ số chất lượng điều trị</div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Xu hướng ca bệnh theo tháng
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Tổng số ca"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="severe"
                  name="Ca nặng/nguy kịch"
                  stroke="#e11d48"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Top mã bệnh ICD-10 phổ biến
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topDiseases} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis
                  dataKey="icd10_code"
                  type="category"
                  width={56}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val: number) => [`${val} ca`, "Số lượng"]}
                  labelFormatter={(code) => {
                    const found = topDiseases.find((d) => d.icd10_code === code);
                    return found ? `${code} - ${found.disease_name}` : String(code);
                  }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Phân bố lượt khám theo Khoa
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.by_department || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="department" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Lượt khám" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Phân bố bệnh nhân theo nhóm tuổi
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demo?.age_groups || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="group" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Số bệnh nhân" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
