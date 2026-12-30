/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/preserve-manual-memoization */

"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { logout } from "@/features/auth/auth.slice";
import Link from "next/link";
import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

import {
  LogOut,
  Menu,
  X,
  Settings,
  ChevronRight,
  ChevronDown,
  Building,
  ChevronLeft,
  User,
  Loader2,
  Download,
} from "lucide-react";
import useLogout from "@/shared/hooks/useLogout";
import usePwaInstall from "@/shared/hooks/usePwaInstall";
import {
  getSuperadminMainMenu,
  getSuperadminCompanyMenu,
  getAdminMenu,
  getFullCompanyMenuTemplate,
} from "@/shared/config/menuConfig";
import { filterMenuByPermissions } from "@/shared/utils/menuFilter";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useCompanySlaConfig } from "@/features/companies/queries/sla.queries";
import { useCompanySlaRulesStatus } from "@/features/slaPenalty/slaPenalty.queries";
import { useCompanyFeatures } from "@/features/featureManagement/featureManagement.queries";
import { useCompany } from "@/features/companies/queries/companies.queries";

const Sidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openDropdowns, setOpenDropdowns] = useState({});
  const [isMobile, setIsMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const sidebarRef = useRef(null);

  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const toggleCollapse = () => setCollapsed(!collapsed);

  const { companyId, hasCompanyContext } = useCompanyId();
  const { data: company, isLoading: loadingCompany } = useCompany(companyId);

  // Query parent company master SLA status (Threshold & Escalation)
  const { data: companySlaData } = useCompanySlaConfig(
    companyId,
    Boolean(companyId)
  );
  const isCompanySlaActive = Boolean(companySlaData?.enabled);

  // Query contractual SLA Rules status (configurations table, key: "sla_rules")
  const { data: slaRulesData } = useCompanySlaRulesStatus(
    companyId,
    Boolean(companyId)
  );

  // Query company feature flags (cleaner_assignment, cleaning_request, sla_rules)
  const { data: companyFeaturesData, isLoading: isLoadingFeatures } =
    useCompanyFeatures(companyId, Boolean(companyId));
  const isSlaRulesActive = Boolean(
    companyFeaturesData?.modules?.sla_penalty ??
      companyFeaturesData?.features?.sla_rules ??
      slaRulesData?.is_active
  );
  const isCleanerAssignmentActive =
    (companyFeaturesData?.modules?.cleaner_assignment ??
      companyFeaturesData?.features?.cleaner_assignment) !== false;
  const isCleaningRequestActive = Boolean(
    companyFeaturesData?.modules?.cleaning_requests ??
      companyFeaturesData?.features?.cleaning_request
  );

  // Map sidebar item keys to catalog module keys in `modules` table
  const getModuleDisabledFlag = (itemKey) => {
    // Fail-closed while company features are still loading for non-SuperAdmin users
    // so disallowed modules never flash in the sidebar on page refresh.
    if (Boolean(companyId) && !companyFeaturesData && user?.role_id !== 1) {
      return true;
    }
    const mods = companyFeaturesData?.modules || {};
    const keyMap = {
      dashboard: "dashboard",
      washrooms: "locations",
      locations: "locations",
      locationTypes: "location_types",
      "location-types": "location_types",
      users: "users",
      userManagement: "users",
      userMapping: "cleaner_assignment",
      "user-mapping": "cleaner_assignment",
      facilityCompanies: "facility_companies",
      "facility-companies": "facility_companies",
      "cleaning-tasks": "cleaning_requests",
      "iot-devices": "iot_devices",
      iotDevices: "iot_devices",
      attendance: "attendance",
      cleaners: "cleaner_reviews",
      "cleaner-activity": "cleaner_reviews",
      userReviews: "user_reviews",
      "sla-management": "sla_threshold",
      "sla-logs": "sla_escalation",
      "sla-rules": "sla_penalty",
      reports: "reports",
      scoreManagement: "score_management",
      roleManagement: "role_management",
    };
    const modKey = keyMap[itemKey];
    if (!modKey) return false;
    if (modKey === "sla_penalty") return !isSlaRulesActive;
    if (modKey === "cleaner_assignment") return !isCleanerAssignmentActive;
    if (modKey === "cleaning_requests") return !isCleaningRequestActive;
    if (modKey in mods) return mods[modKey] === false;
    return false;
  };

  // Memoize menu items to prevent infinite loop
  const menuItems = useMemo(() => {
    if (user?.role_id === 1 && !hasCompanyContext) {
      return getSuperadminMainMenu();
    }
    if (user?.role_id === 1 && hasCompanyContext) {
      let items = getSuperadminCompanyMenu(companyId, isCompanySlaActive);
      if (!isCompanySlaActive) {
        items = items.filter((item) => item.key !== "sla-management");
      }
      items = items
        .filter(
          (item) => item.key !== "review-management" && item.key !== "review-management-company"
        )
        .map((item) => ({
          ...item,
          disabledForClient: getModuleDisabledFlag(item.key),
        }));
      return items;
    }
    if (user?.role_id === 2 && hasCompanyContext) {
      let items = getAdminMenu(companyId, isCompanySlaActive);
      if (!isCompanySlaActive) {
        items = items.filter((item) => item.key !== "sla-management");
      }
      items = items.filter(
        (item) =>
          !getModuleDisabledFlag(item.key) &&
          item.key !== "review-management" &&
          item.key !== "review-management-company"
      );
      return items;
    }
    if (hasCompanyContext && user?.role?.permissions) {
      let menuTemplate = getFullCompanyMenuTemplate(companyId, isCompanySlaActive);
      if (user.role_id === 6) {
        menuTemplate = menuTemplate.filter(
          (item) => item.key !== "locationTypes",
        );
      }
      // If company SLA is not active, strip Threshold & Escalation from menuTemplate
      if (!isCompanySlaActive) {
        menuTemplate = menuTemplate.filter(
          (item) => item.key !== "sla-management"
        );
      }
      menuTemplate = menuTemplate.filter(
        (item) =>
          !getModuleDisabledFlag(item.key) &&
          item.key !== "review-management" &&
          item.key !== "review-management-company"
      );
      const filteredMenu = filterMenuByPermissions(
        menuTemplate,
        user.role.permissions,
      );
      if (
        Number(user.role_id) === 8 &&
        isSlaRulesActive &&
        !filteredMenu.some(
          (item) =>
            item.key === "sla-rules" ||
            item.href?.startsWith("/sla-billing"),
        )
      ) {
        filteredMenu.push({
          label: "SLA Penalty",
          href: `/sla-billing?companyId=${companyId}`,
          hasDropdown: false,
        });
      }
      const dashboardItem = {
        icon: Building,
        label: "Dashboard",
        href: `/clientDashboard/${companyId}`,
        hasDropdown: false,
      };
      const hasDashboard = filteredMenu.some(
        (item) => item.href === `/clientDashboard/${companyId}`,
      );
      if (!hasDashboard) return [dashboardItem, ...filteredMenu];
      return filteredMenu;
    }
    return [];
  }, [
    user?.role_id,
    user?.role?.permissions,
    hasCompanyContext,
    companyId,
    isCompanySlaActive,
    isSlaRulesActive,
    isCleanerAssignmentActive,
    isCleaningRequestActive,
  ]);

  const getRoleText = (roleId) => {
    switch (roleId) {
      case 1:
        return "Super Admin";
      case 2:
        return "Admin";
      case 3:
        return "Supervisor";
      case 4:
        return "User";
      case 5:
        return "Cleaner";
      case 6:
        return "Zonal Admin";
      case 7:
        return "Facility Supervisor";
      case 8:
        return "Facility Admin";
      default:
        return "User";
    }
  };

  const userRole = getRoleText(user?.role_id);

  // Route active check
  // const isRouteActive = (href) => {
  //   if (!href) return false;
  //   if (href === "/dashboard" && pathname === "/dashboard") return true;
  //   if (
  //     href.startsWith("/clientDashboard/") &&
  //     pathname.startsWith("/clientDashboard/")
  //   )
  //     return true;
  //   const [basePath] = href.split("?");
  //   return pathname.startsWith(basePath);
  // };

  // const isRouteActive = (href) => {
  //   if (!href) return false;

  //   // Remove query params for comparison
  //   const [basePath] = href.split("?");

  //   // Superadmin dashboard - exact match only
  //   if (basePath === "/dashboard") {
  //     return pathname === "/dashboard";
  //   }

  //   // Client dashboard - exact match OR nested routes
  //   if (basePath.startsWith("/clientDashboard/")) {
  //     return pathname === basePath || pathname.startsWith(basePath + "/");
  //   }

  //   // Query param routes - match base path only
  //   const currentBasePath = pathname.split("?")[0];
  //   return (
  //     pathname === href ||
  //     currentBasePath === basePath ||
  //     pathname.startsWith(basePath + "/")
  //   );
  // };

  // const isRouteActive = (href) => {
  //   if (!href) return false;

  //   // Exact match FIRST (catches Dashboard perfectly)
  //   if (pathname === href) return true;

  //   const [basePath] = href.split("?");
  //   const [currentBase] = pathname.split("?");
  //   console.log(href, "href");
  //   console.log(pathname, "pathname");
  //   console.log(basePath, "base path");
  //   // Superadmin dashboard
  //   if (basePath === "/dashboard") {
  //     return pathname === "/dashboard";
  //   }

  //   // Client dashboard nested
  //   if (basePath.startsWith("/clientDashboard/")) {
  //     return pathname.startsWith(basePath + "/");
  //   }

  //   // Others
  //   return currentBase === basePath || pathname.startsWith(basePath + "/");
  // };

  const isRouteActive = (href) => {
    if (!href) return false;

    const [basePath] = href.split("?");

    if (basePath === "/cleaners" || basePath === "/slaCleanerActivity") {
      return (
        pathname === "/cleaners" ||
        pathname.startsWith("/cleaners/") ||
        pathname === "/slaCleanerActivity" ||
        pathname.startsWith("/slaCleanerActivity/")
      );
    }

    const active = pathname === basePath || pathname.startsWith(basePath + "/");

    return active;
  };
  // useEffect(() => {
  //   console.log("CURRENT PATH:", pathname);
  // }, [pathname]);

  // Dropdown active check
  const isDropdownActive = (children) => {
    if (!children) return false;
    return children.some((child) => isRouteActive(child.href));
  };

  // Auto-open active dropdowns - Fixed dependency
  useEffect(() => {
    const newOpenDropdowns = {};
    menuItems.forEach((item) => {
      if (item.hasDropdown && item.children) {
        const isActive = isDropdownActive(item.children);
        if (isActive) {
          newOpenDropdowns[item.key] = true;
        }
      }
    });

    // Only update if there are changes
    if (Object.keys(newOpenDropdowns).length > 0) {
      setOpenDropdowns((prev) => {
        const hasChanges = Object.keys(newOpenDropdowns).some(
          (key) => !prev[key],
        );
        return hasChanges ? { ...prev, ...newOpenDropdowns } : prev;
      });
    }
  }, [pathname, companyId]); // Remove menuItems from dependencies

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Click outside handler for mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        isMobile &&
        sidebarOpen
      ) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile, sidebarOpen]);

  // Hover handlers for desktop
  const handleMouseEnter = () => {
    if (!isMobile) {
      setSidebarOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setSidebarOpen(false);
    }
  };

  // Toggle sidebar manually
  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  // Toggle dropdown
  const toggleDropdown = (key) => {
    setOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Centralized logout handler
  const { handleLogout, isLoggingOut } = useLogout();
  const { shouldShowInstall, installApp } = usePwaInstall();

  return (
    <>
      {/* Mobile Toggle Button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          className="fixed top-3 left-3 z-[60] p-2.5 rounded-xl bg-[#EFF1FE] dark:bg-[#0F172A] text-[#4F46E5] dark:text-[#A5B4FC] border border-[#E5E8F8] dark:border-[#1E293B] shadow-sm lg:hidden transition-all duration-200 hover:bg-white cursor-pointer"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      )}

      <aside
        ref={sidebarRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          fontFamily:
            "var(--font-plus-jakarta-sans), 'Segoe UI', system-ui, sans-serif",
        }}
        className={`${plusJakartaSans.variable} fixed lg:static inset-y-0 left-0 z-50 flex flex-col
        ${sidebarOpen ? "w-72" : "w-20"}
          bg-[#F5F6FF] dark:bg-[#020617] text-[#312E81] dark:text-[#F8FAFC]
          border-r border-[#E5E8F8] dark:border-[#1E293B]
        transition-all duration-300
        ${isMobile && !sidebarOpen ? "-translate-x-full" : "translate-x-0"}`}
      >
        {/* HEADER */}
        <div
          className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 px-4 border-b border-[#E5E8F8] dark:border-[#1E293B] bg-[#EFF1FE] dark:bg-[#090F24]"
        >
          {sidebarOpen ? (
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6C5CE7] to-[#00D2D3] text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0">
                S
              </div>
              <p className="text-[20px] font-extrabold tracking-[-0.02em] truncate leading-none text-[#2D3436] dark:text-[#F8FAFC]">
                Saaf
                <span className="bg-gradient-to-r from-[#6C5CE7] to-[#00D2D3] bg-clip-text text-transparent">
                  AI
                </span>
              </p>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6C5CE7] to-[#00D2D3] text-white font-extrabold text-sm flex items-center justify-center shadow-sm mx-auto">
              S
            </div>
          )}

          {!isMobile && (
            <button
              onClick={toggleSidebar}
              className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center transition-transform duration-300 border"
              style={{
                borderColor: "var(--sidebar-border)",
                color: "var(--sidebar-muted)",
              }}
            >
              {sidebarOpen ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* ORG SWITCHER PILL (Moved from Header for clean responsive layout) */}
        {companyId && companyId !== "null" && (
          <div className="px-3 py-2 border-b border-[#E5E8F8] dark:border-[#1E293B] bg-[#EFF1FE]/70 dark:bg-[#090F24]/70">
            {sidebarOpen ? (
              user?.role_id === 1 || user?.role_id === 2 ? (
                <Link
                  href={`/organization/${companyId}`}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  title={company?.name || "Organization"}
                  className="flex items-center justify-between gap-2 w-full rounded-full bg-white dark:bg-[#0F172A] px-3 py-1.5 text-[11.5px] font-bold text-[#4F46E5] dark:text-[#A5B4FC] border border-[#4F46E5]/15 dark:border-[#1E293B] shadow-xs hover:border-[#4F46E5]/40 transition-all"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Building className="w-3.5 h-3.5 shrink-0 text-[#5B4BD6] dark:text-[#00D2D3]" />
                    <span className="truncate">
                      {loadingCompany ? "Loading..." : company?.name || "Organization"}
                    </span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </Link>
              ) : (
                <div
                  title={company?.name || "Organization"}
                  className="flex items-center gap-1.5 w-full rounded-full bg-white dark:bg-[#0F172A] px-3 py-1.5 text-[11.5px] font-bold text-[#4F46E5] dark:text-[#A5B4FC] border border-[#4F46E5]/15 dark:border-[#1E293B] shadow-xs"
                >
                  <Building className="w-3.5 h-3.5 shrink-0 text-[#5B4BD6] dark:text-[#00D2D3]" />
                  <span className="truncate">
                    {loadingCompany ? "Loading..." : company?.name || "Organization"}
                  </span>
                </div>
              )
            ) : (
              <div
                title={company?.name || "Organization"}
                className="w-8 h-8 mx-auto rounded-full bg-white dark:bg-[#0F172A] border border-[#4F46E5]/15 dark:border-[#1E293B] flex items-center justify-center text-[#5B4BD6] dark:text-[#00D2D3]"
              >
                <Building className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        )}

        {/* NAV SECTION */}
        <div className="flex-1 px-3 py-4 space-y-4 overflow-y-auto scrollbar-hide dark:scrollbar-hide">
          {hasCompanyContext &&
          isLoadingFeatures &&
          !companyFeaturesData &&
          user?.role_id !== 1 ? (
            <div className="space-y-2.5 px-1 py-1">
              {[...Array(7)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-9 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : (
            menuItems.map((item, index) => {
            const Icon = item.icon;
            const hasActiveChild = item.children?.some((child) =>
              isRouteActive(child.href),
            );
            const isDropdownOpen = openDropdowns[item.key];

            // Dropdown menu items
            if (item.hasDropdown && item.children) {
              return (
                <div key={item.key || index} className="space-y-1">
                  <button
                    onClick={() => toggleDropdown(item.key)}
                    className={`flex w-full items-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] nav-item ${hasActiveChild ? "nav-item-active" : ""} ${!sidebarOpen ? "justify-center" : ""}`}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {sidebarOpen && (
                      <>
                        <span className="flex-1 text-left truncate ml-3 font-black">
                          {item.label}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 flex-shrink-0 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                        />
                      </>
                    )}
                  </button>
                  {sidebarOpen && isDropdownOpen && (
                    <div className="ml-9 space-y-1 border-l-2 border-[#d0e8e6] dark:border-slate-700 pl-4 animate-in slide-in-from-top-1 duration-200">
                      {item.children.map((child, childIndex) => {
                        const ChildIcon = child.icon;
                        return (
                          <Link
                            key={child.href || childIndex}
                            href={child.href}
                            onClick={() => isMobile && setSidebarOpen(false)}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.98] ${isRouteActive(child.href) ? "nav-item-active" : "text-[#475569] dark:text-[#94A3B8] hover:text-[#5B4BD6] hover:bg-[#EEF2FF]/60 dark:hover:bg-white/5 hover:translate-x-1"}`}
                          >
                            {ChildIcon && (
                              <ChildIcon size={14} className="flex-shrink-0" />
                            )}
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            // Regular menu items
            return (
              <Link
                key={item.href || index}
                href={item.href}
                onClick={() => isMobile && setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] nav-item ${isRouteActive(item.href) ? "nav-item-active" : ""} ${!sidebarOpen ? "justify-center" : ""}`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {sidebarOpen && (
                  <>
                    <span className="truncate flex-1">{item.label}</span>
                    {item.disabledForClient && (
                      <span
                        className="ml-auto shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        title="Disabled for client organization (Super Admin bypass)"
                      >
                        Off
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })
          )}
        </div>

        {/* FOOTER */}
        <div
          className="sticky bottom-0 p-4 border-t border-[#E5E8F8] dark:border-[#1E293B] bg-[#EFF1FE]/90 dark:bg-[#090F24]/90 backdrop-blur-md space-y-3"
        >
          {/* User Card */}
          <div
            className="rounded-[20px] p-3 border transition-colors"
            style={{
              background: "color-mix(in srgb, var(--surface) 60%, transparent)",
              borderColor: "var(--border)",
            }}
          >
            <Link
              href={`/settings/${user?.id}`}
              onClick={() => isMobile && setSidebarOpen(false)}
              className="flex items-center gap-3 group"
            >
              {/* Avatar */}
              <div
                className={`flex-shrink-0 rounded-xl flex items-center justify-center font-black shadow-sm
        ${!sidebarOpen ? "h-8 w-8 text-[10px]" : "h-9 w-9 text-xs"}`}
                style={{
                  background: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                <User />
              </div>

              {/* User Info */}
              {sidebarOpen && user && (
                <div className="flex-1 min-w-0 overflow-hidden">
                  <p
                    className="text-sm font-black truncate"
                    style={{ color: "var(--foreground)" }}
                    title={user.name}
                  >
                    {user.name || "Guest"}
                  </p>

                  <p
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--primary)" }}
                  >
                    {userRole}
                  </p>
                </div>
              )}

              {sidebarOpen && (
                <Settings
                  className="h-4 w-4 transition-transform group-hover:rotate-90"
                  style={{ color: "var(--muted-foreground)" }}
                />
              )}
            </Link>
          </div>

          {/* Install App Button (Mobile only, hidden on desktop and when already installed) */}
          {shouldShowInstall && (
            <button
              type="button"
              onClick={installApp}
              className={`md:hidden flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold border transition-all cursor-pointer ${
                sidebarOpen ? "px-4" : "px-0"
              }`}
              style={{
                background: "color-mix(in srgb, var(--primary) 12%, transparent)",
                color: "var(--primary)",
                borderColor: "color-mix(in srgb, var(--primary) 25%, transparent)",
              }}
              title="Install SaafAI Dashboard"
            >
              <Download className="h-4 w-4 flex-shrink-0" />
              {sidebarOpen && <span>Install App</span>}
            </button>
          )}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-black border transition-all group disabled:opacity-70 disabled:cursor-not-allowed"
            style={{
              background: "color-mix(in srgb, #dc2626 12%, transparent)",
              color: "#dc2626",
              borderColor: "color-mix(in srgb, #dc2626 30%, transparent)",
            }}
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" />
                {sidebarOpen && <span>Logging out...</span>}
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4 group-hover:-translate-x-1 transition-transform flex-shrink-0" />
                {sidebarOpen && <span>Logout</span>}
              </>
            )}
          </button>
        </div>

        {/* STYLES */}
        {/* <style jsx>{`
          .nav-item {
            color: #475569;
          }
          .nav-item:hover {
            background-color: rgba(255, 255, 255, 0.5);
            transform: translateX(2px);
          }
          .nav-item-active {  
            background: linear-gradient(135deg, #ffffff, #e8f5f4) !important;
            color: #000000 !important;
            border-left: 4px solid #06b6d4;
            border-right: 1px solid #d0e8e6;
            border-top: 1px solid #d0e8e6;
            border-bottom: 1px solid #d0e8e6;
            box-shadow: 2px 2px 8px rgba(6, 182, 212, 0.15);
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style> */}
        <style jsx global>{`
          @keyframes navSelectSlide {
            0% {
              opacity: 0.72;
              transform: translateX(-8px) scale(0.96);
            }
            60% {
              opacity: 1;
              transform: translateX(2px) scale(1.015);
            }
            100% {
              opacity: 1;
              transform: translateX(0) scale(1);
            }
          }
          @keyframes navIndicatorGrow {
            0% {
              transform: translateY(-50%) scaleY(0.15);
              opacity: 0;
            }
            100% {
              transform: translateY(-50%) scaleY(1);
              opacity: 1;
            }
          }
          @keyframes navIconPop {
            0% {
              transform: scale(0.82) rotate(-6deg);
            }
            55% {
              transform: scale(1.16) rotate(3deg);
            }
            100% {
              transform: scale(1) rotate(0deg);
            }
          }
          @keyframes navSheen {
            0% {
              transform: translateX(-110%);
              opacity: 0.7;
            }
            100% {
              transform: translateX(120%);
              opacity: 0;
            }
          }
          .nav-item {
            position: relative;
            overflow: hidden;
            color: #334155;
            border-radius: 10px;
            transition: background-color 200ms cubic-bezier(0.22, 1, 0.36, 1),
              color 200ms cubic-bezier(0.22, 1, 0.36, 1),
              transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .dark .nav-item {
            color: #94a3b8;
          }
          .nav-item:hover {
            background-color: rgba(255, 255, 255, 0.65) !important;
            color: #312e81 !important;
            transform: translateX(4px) !important;
          }
          .dark .nav-item:hover {
            background-color: rgba(255, 255, 255, 0.08) !important;
            color: #f8fafc !important;
          }
          .nav-item-active {
            position: relative;
            overflow: hidden;
            background: #ffffff !important;
            color: #4f46e5 !important;
            font-weight: 700 !important;
            border: none !important;
            box-shadow: 0 2px 10px rgba(79, 70, 229, 0.08),
              inset 0 0 0 1px rgba(79, 70, 229, 0.14) !important;
            border-radius: 11px !important;
            animation: navSelectSlide 300ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .nav-item-active::before {
            content: "";
            position: absolute;
            left: 5px;
            top: 50%;
            width: 3px;
            height: 52%;
            border-radius: 9999px;
            background: linear-gradient(180deg, #6c5ce7, #00d2d3);
            transform: translateY(-50%);
            animation: navIndicatorGrow 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .nav-item-active::after {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(99, 102, 241, 0.14),
              transparent
            );
            pointer-events: none;
            animation: navSheen 520ms ease-out both;
          }
          .nav-item-active svg {
            animation: navIconPop 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .dark .nav-item-active {
            background: rgba(79, 70, 229, 0.24) !important;
            color: #a5b4fc !important;
            box-shadow: inset 0 0 0 1px rgba(165, 180, 252, 0.22) !important;
          }
          .dark .nav-item-active::before {
            background: #a5b4fc;
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
