"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  ClipboardList,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { clearAuth, getStoredUser, UserInfo } from "@/lib/api";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Quản trị viên",
  NURSE: "Điều dưỡng",
  DOCTOR: "Bác sĩ",
  ANALYST: "Phân tích dữ liệu",
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      router.replace("/login");
    } else {
      setUser(u);
    }
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Đang tải phiên làm việc...
      </div>
    );
  }

  const navItems = [
    {
      href: "/encounters",
      label: "Đợt khám & Bệnh lý",
      icon: ClipboardList,
      roles: ["DOCTOR", "NURSE", "ADMIN"],
    },
    {
      href: "/patients",
      label: "Hồ sơ Bệnh nhân",
      icon: Users,
      roles: ["DOCTOR", "NURSE", "ADMIN"],
    },
    {
      href: "/analytics",
      label: "Phân tích Dữ liệu",
      icon: BarChart3,
      roles: ["ANALYST", "ADMIN", "DOCTOR"],
    },
    {
      href: "/admin",
      label: "Quản trị & Audit Log",
      icon: ShieldCheck,
      roles: ["ADMIN"],
    },
  ].filter((item) => item.roles.includes(user.role));

  const handleLogout = () => {
    clearAuth();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">CPAS Hospital</div>
            <div className="text-xs text-slate-500">Bệnh lý & AI Lâm sàng</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <div className="text-sm font-semibold text-slate-900">{user.full_name}</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="rounded bg-teal-100 px-1.5 py-0.5 font-medium text-teal-800">
                {ROLE_LABELS[user.role] || user.role}
              </span>
              {user.department && <span>· {user.department.name}</span>}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
