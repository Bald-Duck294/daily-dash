"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { ShieldOff } from "lucide-react";
import Header from "./Header";
import dynamic from "next/dynamic";
import AuthChecker from "./AuthChecker";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useCompanyFeatures } from "@/features/featureManagement/featureManagement.queries";

const Sidebar = dynamic(() => import("./Sidebar"), { ssr: false });

const ROUTE_TO_MODULE_KEY = [
  { prefix: "/washrooms", moduleKey: "locations" },
  { prefix: "/locations", moduleKey: "locations" },
  { prefix: "/location-types", moduleKey: "location_types" },
  { prefix: "/userMapping", moduleKey: "cleaner_assignment" },
  { prefix: "/users/review", moduleKey: "user_reviews" },
  { prefix: "/users", moduleKey: "users" },
  { prefix: "/facility-companies", moduleKey: "facility_companies" },
  { prefix: "/cleaning-tasks", moduleKey: "cleaning_requests" },
  { prefix: "/iot-devices", moduleKey: "iot_devices" },
  { prefix: "/attendance", moduleKey: "attendance" },
  { prefix: "/cleaners", moduleKey: "cleaner_reviews" },
  { prefix: "/sla-management", moduleKey: "sla_threshold" },
  { prefix: "/sla-logs", moduleKey: "sla_escalation" },
  { prefix: "/sla-billing", moduleKey: "sla_penalty" },
  { prefix: "/reports", moduleKey: "reports" },
  { prefix: "/score-management", moduleKey: "score_management" },
  { prefix: "/role-management", moduleKey: "role_management" },
];

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const mainRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleMainScroll = useCallback(() => {
    const el = mainRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    const progress = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
    setScrollProgress(progress);
  }, []);
  const { user } = useSelector((state) => state.auth);
  const { companyId, hasCompanyContext } = useCompanyId();
  const { data: companyFeaturesData } = useCompanyFeatures(
    companyId,
    Boolean(companyId && user?.role_id !== 1),
  );

  // Routes that get full-screen layout (no sidebar/header)
  const hideLayoutFor = ["/", "/login", "/register", "/stepper" , "/company-setup"];
  const shouldHideLayout = hideLayoutFor.includes(pathname);

  if (shouldHideLayout) {
    return <AuthChecker>{children}</AuthChecker>;
  }

  const matchedRoute = ROUTE_TO_MODULE_KEY.find((r) =>
    pathname?.startsWith(r.prefix),
  );
  const isModuleBlocked = (() => {
    if (!matchedRoute || !hasCompanyContext || user?.role_id === 1) {
      return false;
    }
    const mods = companyFeaturesData?.modules;
    if (!mods) return false;
    const key = matchedRoute.moduleKey;
    if (key in mods) return mods[key] === false;
    if (key === "sla_penalty") {
      return (
        (companyFeaturesData?.modules?.sla_penalty ??
          companyFeaturesData?.features?.sla_rules) === false
      );
    }
    if (key === "cleaning_requests") {
      return (
        (companyFeaturesData?.modules?.cleaning_requests ??
          companyFeaturesData?.features?.cleaning_request) === false
      );
    }
    return false;
  })();

  return (
    <AuthChecker>
      <div className="flex flex-col h-screen w-full bg-[var(--background)]">
        {/* Full-width thin 2px SaafAI gradient bar spanning Sidebar + Header with scroll animation */}
        <div
          className="relative h-[2px] w-full shrink-0 overflow-hidden bg-gradient-to-r from-[#6C5CE7]/35 via-[#3B82F6]/30 to-[#00D2D3]/45"
          aria-hidden="true"
        >
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[#6C5CE7] via-[#00D2D3] to-[#6C5CE7] transition-transform duration-150 ease-out"
            style={{
              transform: `scaleX(${scrollProgress})`,
              boxShadow:
                scrollProgress > 0
                  ? "0 0 8px rgba(0, 210, 211, 0.55)"
                  : "none",
            }}
          />
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Sidebar */}
          <Sidebar />

          {/* Main area */}
          <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
            <Header />

            <main
              ref={mainRef}
              onScroll={handleMainScroll}
              className="flex-1 overflow-y-auto p-4 sm:p-6"
            >
              {isModuleBlocked ? (
              <div className="max-w-lg mx-auto mt-16 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <ShieldOff className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Module Not Enabled
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  This module is not enabled for your organization. Contact your
                  administrator if you need access.
                </p>
                <Link
                  href={
                    companyId
                      ? `/clientDashboard/${companyId}`
                      : "/clientDashboard"
                  }
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Back to Dashboard
                </Link>
              </div>
            ) : (
              children
            )}
            </main>
          </div>
        </div>
      </div>
    </AuthChecker>
  );
}
