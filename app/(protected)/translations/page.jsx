"use client";

import React, { Suspense, useEffect, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import TranslationsDashboard from "@/features/translations/components/TranslationsDashboard";
import Loader from "@/components/ui/Loader";

const emptySubscribe = () => () => {};

export default function TranslationsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useSelector((state) => state.auth) || {};
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const roleId = Number(user?.role_id);
  const isAuthorized = roleId === 1;

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }
    if (!isAuthorized) {
      const target = user?.company_id
        ? `/clientDashboard/${user.company_id}`
        : "/dashboard";
      router.replace(target);
    }
  }, [hydrated, isAuthenticated, user, isAuthorized, router]);

  if (!hydrated || !user || !isAuthorized) {
    return (
      <div className="w-full min-h-[60vh] flex items-center justify-center bg-slate-50">
        <div className="text-slate-600 font-semibold text-sm animate-pulse">
          Verifying permissions...
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[60vh] flex items-center justify-center">
          <Loader />
        </div>
      }
    >
      <TranslationsDashboard />
    </Suspense>
  );
}
