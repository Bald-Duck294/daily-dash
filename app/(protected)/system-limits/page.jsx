"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import LimitsDashboard from "@/features/systemLimits/components/LimitsDashboard";

const emptySubscribe = () => () => {};

export default function SystemLimitsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useSelector((state) => state.auth) || {};
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isSuperAdmin = Number(user?.role_id) === 1;

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }
    if (!isSuperAdmin) {
      const target = user?.company_id
        ? `/clientDashboard/${user.company_id}`
        : "/dashboard";
      router.replace(target);
    }
  }, [hydrated, isAuthenticated, user, isSuperAdmin, router]);

  if (!hydrated || !user || !isSuperAdmin) {
    return (
      <div className="w-full min-h-[60vh] flex items-center justify-center bg-slate-50">
        <div className="text-slate-600 font-semibold text-sm animate-pulse">
          Verifying permissions...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <LimitsDashboard />
    </div>
  );
}
