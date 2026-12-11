"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredUser } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      router.replace("/login");
    } else if (user.role === "ANALYST") {
      router.replace("/analytics");
    } else {
      router.replace("/encounters");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center text-slate-500">
      Đang chuyển hướng...
    </div>
  );
}
