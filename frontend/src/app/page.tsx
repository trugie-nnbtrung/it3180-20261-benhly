"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Cpu,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { getStoredUser, UserInfo } from "@/lib/api";

const TEAM_MEMBERS = [
  {
    mssv: "202416528",
    name: "Trần Long Khánh",
    email: "Khanh.TL2416528@sis.hust.edu.vn",
    initials: "TK",
  },
  {
    mssv: "202416381",
    name: "Dương Phương Tú",
    email: "Tu.DP2416381@sis.hust.edu.vn",
    initials: "DT",
  },
  {
    mssv: "202416374",
    name: "Nguyễn Ngọc Bảo Trung",
    email: "Trung.NNB2416374@sis.hust.edu.vn",
    initials: "NT",
  },
  {
    mssv: "202416572",
    name: "Đặng Xuân Nam",
    email: "Nam.dx2416572@sis.hust.edu.vn",
    initials: "ĐN",
  },
  {
    mssv: "202416164",
    name: "Lê Minh Đức",
    email: "Duc.LM2416164@sis.hust.edu.vn",
    initials: "LĐ",
  },
];

const FEATURES = [
  {
    icon: ClipboardList,
    color: "bg-teal-50 text-teal-700",
    title: "Quản lý Hồ sơ Bệnh lý (EMR)",
    desc: "Số hóa đầy đủ hồ sơ hành chính, tiền sử bệnh nền, dị ứng thuốc, chỉ số sinh tồn (tự tính BMI & cảnh báo), xét nghiệm cận lâm sàng, chẩn đoán chuẩn ICD-10 và dòng thời gian bệnh lý.",
  },
  {
    icon: Sparkles,
    color: "bg-sky-50 text-sky-700",
    title: "Trợ lý AI Hỗ trợ Lâm sàng",
    desc: "Tóm tắt nhanh lịch sử nhiều đợt khám, gợi ý chẩn đoán phân biệt theo mã ICD-10, xét nghiệm bổ sung, phác đồ tham khảo và cảnh báo dị ứng thuốc theo nguyên tắc Human-in-the-loop.",
  },
  {
    icon: BarChart3,
    color: "bg-indigo-50 text-indigo-700",
    title: "Phân tích Dữ liệu Bệnh lý",
    desc: "Dashboard trực quan hóa cơ cấu bệnh lý (Top ICD-10), xu hướng ca bệnh theo tháng, thời gian nằm viện trung bình (ALOS), tỷ lệ tái khám 30 ngày và xuất báo cáo CSV.",
  },
  {
    icon: ShieldCheck,
    color: "bg-emerald-50 text-emerald-700",
    title: "Bảo mật & Phân quyền RBAC",
    desc: "Phân quyền chặt chẽ cho 4 vai trò nội bộ (Bác sĩ, Điều dưỡng, Phân tích, Quản trị), tự động ẩn danh PII trước khi gửi LLM và ghi nhật ký truy cập (Audit Log).",
  },
];

const ROLES = [
  {
    role: "Bác sĩ (DOCTOR)",
    desc: "Khám lâm sàng, xem Timeline bệnh án, sử dụng Trợ lý AI, chốt mã ICD-10 & kê phác đồ điều trị.",
  },
  {
    role: "Điều dưỡng (NURSE)",
    desc: "Tiếp đón bệnh nhân, quản lý dị ứng, mở đợt khám, ghi nhận chỉ số sinh tồn & kết quả xét nghiệm.",
  },
  {
    role: "Phân tích (ANALYST)",
    desc: "Theo dõi Dashboard toàn viện theo khoa/thời gian, phân tích xu hướng bệnh lý & xuất báo cáo CSV.",
  },
  {
    role: "Quản trị (ADMIN)",
    desc: "Quản lý tài khoản nhân viên, danh mục khoa/phòng, danh mục mã bệnh ICD-10 & giám sát Audit Log.",
  },
];

export default function LandingPage() {
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const appEntryHref = user
    ? user.role === "ANALYST"
      ? "/analytics"
      : "/encounters"
    : "/login";

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-slate-900">
                CPAS Hospital
              </div>
              <div className="text-[11px] text-slate-500">
                IT3180 · Lớp 172879 · HK 2026.1 · Nhóm 4
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-teal-700">
              Tính năng
            </a>
            <a href="#ai-security" className="hover:text-teal-700">
              AI & Bảo mật
            </a>
            <a href="#roles" className="hover:text-teal-700">
              Vai trò nội bộ
            </a>
            <a href="#team" className="hover:text-teal-700">
              Thành viên nhóm
            </a>
          </nav>

          <Link
            href={appEntryHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
          >
            {user ? "Vào hệ thống" : "Đăng nhập"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-sky-50 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1 text-xs font-semibold text-teal-700 shadow-sm">
              <GraduationCap className="h-3.5 w-3.5" />
              IT3180 · Mã lớp 172879 · Học kỳ 2026.1 · Nhóm 4 · Đại học Bách khoa Hà Nội
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Hệ thống Quản lý &amp; Phân tích{" "}
              <span className="text-teal-600">Dữ liệu Bệnh lý</span> tích hợp AI
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Giải pháp nội bộ bệnh viện giúp chuẩn hóa hồ sơ bệnh án theo mã ICD-10,
              hỗ trợ bác sĩ tóm tắt bệnh án &amp; gợi ý hướng điều trị tối ưu bằng AI,
              đồng thời cung cấp phân tích dữ liệu bệnh lý trực quan giúp nâng cao chất
              lượng khám chữa bệnh và tối ưu chi phí vận hành.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={appEntryHref}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-teal-700"
              >
                {user ? "Tiếp tục vào hệ thống" : "Trải nghiệm sản phẩm ngay"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#team"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-400 hover:text-teal-700"
              >
                <Users className="h-4 w-4" />
                Thông tin nhóm thực hiện
              </a>
            </div>
          </div>

          {/* Highlight Metrics */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { value: "4 Vai trò", label: "Phân quyền RBAC nội bộ" },
              { value: "13 Bảng", label: "CSDL quan hệ chuẩn hóa" },
              { value: "100% PII", label: "Ẩn danh trước khi gọi AI" },
              { value: "ICD-10", label: "Chuẩn phân loại bệnh lý" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 text-center shadow-sm"
              >
                <div className="text-2xl font-extrabold text-teal-700">{stat.value}</div>
                <div className="mt-1 text-xs font-medium text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Các phân hệ cốt lõi của sản phẩm
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Thiết kế bám sát quy trình khám chữa bệnh thực tế tại bệnh viện
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300"
                >
                  <div
                    className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${f.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI & Security Pipeline */}
      <section id="ai-security" className="border-y border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
                <Cpu className="h-4 w-4" />
                Kiến trúc AI &amp; An toàn Dữ liệu Y tế
              </div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                AI hỗ trợ quyết định lâm sàng an toàn theo chuẩn Human-in-the-loop
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Hệ thống áp dụng kiến trúc 3 tầng tách biệt giữa{" "}
                <b>Next.js (TypeScript)</b>, <b>FastAPI (Python)</b> và{" "}
                <b>PostgreSQL / SQLite</b>. Mọi tương tác AI đều đi qua tầng lọc ẩn danh
                tại Backend trước khi gọi mô hình ngôn ngữ lớn.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                {[
                  "Tự động loại bỏ họ tên, SĐT, CCCD, địa chỉ trước khi gửi dữ liệu sang LLM.",
                  "Bắt buộc nhãn tham khảo — bác sĩ là người trực tiếp kiểm chứng và chốt chẩn đoán.",
                  "Đối chiếu tiền sử dị ứng & chỉ số sinh tồn để phát cảnh báo an toàn nổi bật.",
                  "Hỗ trợ dự phòng (fallback) đảm bảo quy trình khám bệnh không bị gián đoạn.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                <Lock className="h-4 w-4 text-teal-600" />
                Luồng xử lý dữ liệu bệnh lý với AI
              </h3>
              <div className="space-y-3 text-xs">
                {[
                  {
                    step: "01",
                    title: "Thu thập dữ liệu lâm sàng",
                    desc: "Điều dưỡng & bác sĩ ghi nhận sinh hiệu, triệu chứng, kết quả xét nghiệm và dị ứng.",
                  },
                  {
                    step: "02",
                    title: "Ẩn danh thông tin định danh (PII Anonymizer)",
                    desc: "Backend chỉ giữ tuổi, giới tính, bệnh nền, dị ứng, sinh hiệu & xét nghiệm.",
                  },
                  {
                    step: "03",
                    title: "Phân tích & Structured Output (LLM)",
                    desc: "Trả về JSON có cấu trúc: Top chẩn đoán phân biệt ICD-10, xét nghiệm, hướng phác đồ & cảnh báo.",
                  },
                  {
                    step: "04",
                    title: "Bác sĩ xác nhận & Tổng hợp Dashboard",
                    desc: "Bác sĩ kiểm chứng, áp dụng mã ICD-10; dữ liệu tự động cập nhật biểu đồ phân tích toàn viện.",
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-600 font-mono text-xs font-bold text-white">
                      {s.step}
                    </span>
                    <div>
                      <div className="font-bold text-slate-900">{s.title}</div>
                      <div className="mt-0.5 text-slate-600">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Phân quyền theo 4 vai trò nội bộ bệnh viện
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Bạn có thể trải nghiệm nhanh cả 4 vai trò ngay tại màn hình đăng nhập
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map((r) => (
              <div
                key={r.role}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">
                  <Stethoscope className="h-3.5 w-3.5" />
                  {r.role}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-10 text-center">
            <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Users className="h-4 w-4" />
              Nhóm thực hiện đồ án (5 thành viên)
            </div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Đội ngũ phát triển CPAS
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Nhóm 4 · Lớp 172879 · Học kỳ 2026.1 · Học phần Công nghệ phần mềm (IT3180) — Đại học Bách khoa Hà Nội
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((m) => (
              <div
                key={m.mssv}
                className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition hover:border-teal-300"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-sky-600 text-sm font-bold text-white shadow-sm">
                  {m.initials}
                </div>
                <div className="text-sm font-bold text-slate-900">{m.name}</div>
                <div className="mt-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  MSSV: {m.mssv}
                </div>
                <a
                  href={`mailto:${m.email}`}
                  className="mt-3 inline-flex items-center gap-1 break-all text-[11px] text-teal-700 hover:underline"
                >
                  <Mail className="h-3 w-3 shrink-0" />
                  <span>{m.email}</span>
                </a>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-12 rounded-2xl bg-gradient-to-r from-teal-600 to-sky-600 p-8 text-center text-white shadow-md">
            <h3 className="text-xl font-bold sm:text-2xl">
              Sẵn sàng trải nghiệm hệ thống CPAS?
            </h3>
            <p className="mt-2 text-sm text-teal-50">
              Truy cập màn hình đăng nhập để khám phá đầy đủ quy trình khám bệnh, Trợ lý
              AI lâm sàng và Dashboard phân tích bệnh lý.
            </p>
            <Link
              href={appEntryHref}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-teal-700 shadow-sm transition hover:bg-teal-50"
            >
              {user ? "Vào ứng dụng ngay" : "Đi tới trang Đăng nhập"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        CPAS — Hệ thống Quản lý và Phân tích Dữ liệu Bệnh lý tại Bệnh viện · IT3180 (Lớp 172879 · HK 2026.1 · Nhóm 4)
      </footer>
    </div>
  );
}
