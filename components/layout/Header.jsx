// "use client";

// import React, { useState, useEffect } from "react";
// import { useSelector, useDispatch } from "react-redux";
// import { useRouter, useSearchParams, useParams, usePathname } from "next/navigation";
// import { LogOut, Building } from "lucide-react";
// import { logout } from "@/features/auth/auth.slice.js";
// import { CompanyApi } from "@/features/companies/api/companies.api.js";

// import { resetNotifications } from "@/features/notification/notification.slice.js";
// import { deleteFCMToken } from "@/shared/firebase/fcm.js";
// import { useDeleteFCMTokenMutation } from "@/features/notification/notification.api.js";
// import useNotifications from "@/shared/hooks/useNotification.js";
// // import NotificationBell from "../notification/notificationBell.jsx";
// import NotificationBell from "../notification/NotificationBell";
// import { useCompanyId } from "@/providers/CompanyProvider.jsx";
// const Header = ({ pageTitle }) => {
//   const dispatch = useDispatch();
//   const router = useRouter();
//   const params = useParams();
//   const searchParams = useSearchParams();
//   const [deleteFcmTokenFromBackend] = useDeleteFCMTokenMutation();

//   const { user } = useSelector((state) => state.auth);

//   // ✅ Initialize notifications (FCM listener)
//   useNotifications();

//   const [company, setCompany] = useState(null);
//   const [loadingCompany, setLoadingCompany] = useState(false);

//   // Get company_id from BOTH sources (params OR searchParams)
//   // const getCompanyId = () => {
//   //   const queryCompanyId = searchParams.get('companyId');

//   //   if (params && queryCompanyId) {
//   //     return queryCompanyId;
//   //   }

//   //   if (params.id) {
//   //     return params.id;
//   //   }

//   //   if (queryCompanyId) {
//   //     return queryCompanyId;
//   //   }

//   //   return null;
//   // };

//   const { companyId } = useCompanyId();
//   // console.log("Company ID in Header:", companyId);
//   // Fetch company information when companyId changes
//   useEffect(() => {
//     if (!companyId || companyId === "null" || companyId === null) {
//       setCompany(null);
//       return;
//     }

//     const fetchCompany = async () => {
//       try {
//         setLoadingCompany(true);
//         const response = await CompanyApi.getCompanyById(companyId);

//         if (response.success) {
//           setCompany(response.data);
//         } else {
//           console.error("❌ Failed to fetch company:", response.error);
//           setCompany(null);
//         }
//       } catch (error) {
//         console.error("❌ Error fetching company:", error);
//         setCompany(null);
//       } finally {
//         setLoadingCompany(false);
//       }
//     };

//     fetchCompany();
//   }, [companyId]);

//   const handleLogout = async () => {
//     try {
//       await deleteFCMToken();

//       if (user?.id) {
//         try {
//           await deleteFcmTokenFromBackend({ userId: user?.id }).unwrap();
//           // console.log('deleted token form backend')
//         } catch (error) {
//           console.log(error, "error");
//         }

//         dispatch(resetNotifications());
//         dispatch(logout());

//         localStorage.removeItem("authToken");
//         localStorage.removeItem("user");

//         if ("serviceWorker" in navigator) {
//           const registrations =
//             await navigator.serviceWorker.getRegistrations();
//           for (const registration of registrations) {
//             if (registration.scope.includes("firebase-cloud-messaging")) {
//               await registration.unregister();
//               console.log("✅ Service worker unregistered");
//             }
//           }
//         }
//       }

//       router.push("/login");
//     } catch (error) {
//       console.error("❌ Error during logout:", error);
//       toast.error("Error logging out. Please try again.");
//     }
//   };

//   // Determine the role text based on user's role_id
//   const getRoleText = () => {
//     if (!user || !user.role_id) {
//       return "User";
//     }
//     switch (user.role_id) {
//       case 1:
//         return "Super Admin";
//       case 2:
//         return "Admin";
//       case 3:
//         return "Supervisor";
//       case 4:
//         return "User";
//       case 5:
//         return "Cleaner";
//       case 6:
//         return "Zonal Admin";
//       case 7:
//         return "Facility Supervisor";
//       case 8:
//         return "Facility Admin";
//       default:
//         return "User";
//     }
//   };

//   const userRole = getRoleText();

//   // ✅ Smart truncation: Show first and last characters for very long names
//   const truncateCompanyName = (name, maxLength = 30) => {
//     if (!name || name.length <= maxLength) return name;

//     const firstPart = name.substring(0, Math.floor(maxLength / 2) - 2);
//     const lastPart = name.substring(
//       name.length - Math.floor(maxLength / 2) + 2,
//     );

//     return `${firstPart}...${lastPart}`;
//   };

//   // ✅ Function to get header title - EITHER company name OR dashboard
//   const getHeaderTitle = () => {
//     if (companyId) {
//       if (loadingCompany) {
//         return (
//           <>
//             <Building className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600 animate-pulse flex-shrink-0" />
//             <span className="truncate">Loading...</span>
//           </>
//         );
//       }

//       if (company) {
//         return (
//           <>
//             <Building className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
//             <span
//               className="truncate mr-[1rem] text-[12px] sm:text-[1.2rem]"
//               title={company.name}
//             >
//               {company.name}
//             </span>
//           </>
//         );
//       }

//       return (
//         <>
//           <Building className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600 flex-shrink-0" />
//           <span className="truncate">Loading...</span>
//         </>
//       );
//     }

//     return <span className="truncate">Dashboard</span>;
//   };

//   return (
//     <header className="h-16 bg-white shrink-0 border-b border-slate-200 flex items-center justify-between px-4 md:px-6 lg:px-8">
//       {/* Header Title - Centered on mobile, Left-aligned on desktop */}
//       <div className="flex-1 flex items-center justify-center md:justify-start min-w-0 md:pr-4">
//         <h2 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-slate-800 flex items-center gap-2 max-w-full">
//           {getHeaderTitle()}
//         </h2>
//       </div>

//       {/* User Info, Notification Bell, and Logout Section - Right aligned */}
//       <div className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-shrink-0 absolute right-4 md:right-6 lg:right-8 md:relative md:right-0">
//         {/* User Name and Role */}
//         <div className="text-right hidden md:block">
//           <span className="font-semibold text-xs md:text-sm text-slate-700 block  truncate max-w-[120px] lg:max-w-[180px]">
//             {user?.name || "Guest"}
//           </span>
//           <span className="block text-[10px] md:text-xs text-red-600 font-bold uppercase tracking-wider">
//             {userRole}
//           </span>
//         </div>

//         {user?.role_id === 1 ? <NotificationBell className="ml-8" /> : ""}
//         {/* Logout Button */}
//         <button
//           onClick={handleLogout}
//           className="px-2 py-1.5 sm:px-3 sm:py-2 md:px-4 md:py-2 text-xs sm:text-sm font-medium text-white bg-slate-800
//           rounded-lg hover:bg-slate-900
//           transition-colors flex items-center justify-center gap-1 sm:gap-2 whitespace-nowrap"
//         >
//           <LogOut className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
//           <span className="hidden sm:inline">Logout</span>
//         </button>
//       </div>
//     </header>
//   );
// };

// export default Header;

"use client";

import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter, useSearchParams, useParams, usePathname } from "next/navigation";
import Link from "next/link"; // ✅ Import Link for navigation
import { Plus_Jakarta_Sans } from "next/font/google";
import { LogOut, Building, Sun, Moon, Loader2, Download } from "lucide-react";
import usePwaInstall from "@/shared/hooks/usePwaInstall.js";
import useLogout from "@/shared/hooks/useLogout.js";
import useNotifications from "@/shared/hooks/useNotification.js";
import NotificationBell from "../notification/NotificationBell";
import { useCompanyId } from "@/providers/CompanyProvider.jsx";
import { toast } from "sonner";

import { useCompany } from "@/features/companies/queries/companies.queries.js";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const Header = ({ pageTitle }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const searchParams = useSearchParams();
  const { handleLogout, isLoggingOut } = useLogout();
  const { shouldShowInstall, installApp } = usePwaInstall();

  const { user } = useSelector((state) => state.auth);
  const { fcmToken } = useSelector((state) => state.notifications);

  useNotifications();

  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const { companyId } = useCompanyId();
  const { data: company, isLoading: loadingCompany } = useCompany(companyId);

  const getRoleText = () => {
    if (!user || !user.role_id) {
      return "User";
    }
    switch (user.role_id) {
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

  const userRole = getRoleText();

  const getHeaderTitle = () => {
    if (pageTitle) return pageTitle;
    if (!pathname) return "Dashboard";
    const routeTitles = [
      ["/clientDashboard", "Client Dashboard"],
      ["/washrooms/add-location", "Add Washroom"],
      ["/washrooms", "Washrooms"],
      ["/location-types", "Location Hierarchy"],
      ["/locate-on-map", "Locate On Map"],
      ["/userMapping", "User Mapping"],
      ["/users/review", "User Reviews"],
      ["/users", "User Management"],
      ["/facility-companies", "Facility Companies"],
      ["/cleaning-tasks", "Cleaning Tasks"],
      ["/cleaners", "Cleaner Activity"],
      ["/attendance", "Attendance"],
      ["/sla-management", "SLA Management"],
      ["/sla-logs", "SLA Logs"],
      ["/sla-billing", "SLA Billing"],
      ["/reports", "Reports"],
      ["/score-management", "Score Management"],
      ["/role-management", "Role Management"],
      ["/companies", "Organizations"],
      ["/organization", "Organization"],
      ["/settings", "Settings"],
      ["/dashboard", "Dashboard"],
    ];
    const match = routeTitles.find(([prefix]) => pathname.startsWith(prefix));
    return match ? match[1] : "Dashboard";
  };

  return (
    <header
      className={`${plusJakartaSans.variable} relative shrink-0 border-b border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] dark:border-[#1E293B] dark:bg-[#020617] dark:text-[#F8FAFC]`}
      style={{
        fontFamily:
          "var(--font-plus-jakarta-sans), 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* Row 1: Mobile shows SaafAI brand + actions; Desktop (lg+) shows Module Title + User Info + actions */}
      <div className="flex h-16 items-center justify-between gap-2 pl-14 pr-3 md:pr-6 lg:px-8">
        {/* Left: Mobile Brand Wordmark */}
        <div className="flex min-w-0 items-center gap-2 lg:hidden">
          <span className="truncate text-[18px] font-extrabold tracking-[-0.02em] text-[#2D3436] dark:text-[#F8FAFC]">
            Saaf
            <span className="bg-gradient-to-r from-[#6C5CE7] to-[#00D2D3] bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </div>

        {/* Left: Desktop Organization Name (or Module Title when no org context) */}
        <div className="hidden min-w-0 flex-1 items-center justify-start gap-2 pr-2 lg:flex">
          {companyId && companyId !== "null" ? (
            loadingCompany || !company ? (
              <div className="flex items-center gap-2">
                <Building className="h-5 w-5 shrink-0 animate-pulse text-slate-300 dark:text-slate-600" />
                <div className="h-5 w-44 animate-pulse rounded bg-slate-200 dark:bg-slate-700/50" />
              </div>
            ) : user?.role_id === 1 || user?.role_id === 2 ? (
              <Link
                href={`/organization/${companyId}`}
                className="flex min-w-0 items-center gap-2 text-lg font-bold tracking-[-0.02em] text-[#0F172A] transition-colors hover:text-[#5B4BD6] dark:text-[#F8FAFC] dark:hover:text-[#A29BFE]"
                title={
                  user?.role_id === 1
                    ? "Manage Client Company"
                    : "View Company Profile"
                }
              >
                <Building
                  className="h-5 w-5 shrink-0 text-[#5B4BD6] dark:text-[#A29BFE]"
                  strokeWidth={1.75}
                />
                <span className="truncate">{company.name}</span>
              </Link>
            ) : (
              <div className="flex min-w-0 items-center gap-2 text-lg font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
                <Building
                  className="h-5 w-5 shrink-0 text-[#5B4BD6] dark:text-[#A29BFE]"
                  strokeWidth={1.75}
                />
                <span className="truncate" title={company.name}>
                  {company.name}
                </span>
              </div>
            )
          ) : (
            <h2 className="truncate text-lg font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
              {getHeaderTitle()}
            </h2>
          )}
        </div>

        {/* User Info & Actions */}
        <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden text-right md:block">
          <span className="block max-w-[120px] truncate text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] md:text-sm lg:max-w-[180px]">
            {user?.name || "Guest"}
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#00797A] dark:text-[#00D2D3]">
            {userRole}
          </span>
        </div>

        {[1, 2, 3, 6, 7, 8].includes(user?.role_id) ? (
          <NotificationBell className="ml-0 sm:ml-2" />
        ) : null}

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] transition hover:bg-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#5B4BD6] dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B] dark:focus:ring-[#00D2D3]"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun size={17} strokeWidth={1.75} />
          ) : (
            <Moon size={17} strokeWidth={1.75} />
          )}
        </button>

        {/* PWA Install Button (Mobile only, hidden on desktop and when already installed) */}
        {shouldShowInstall && (
          <button
            type="button"
            onClick={installApp}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC] sm:text-sm md:hidden"
            title="Install SaafAI Dashboard App"
          >
            <Download className="h-4 w-4 flex-shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Install app</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3 sm:px-4 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#5B4BD6] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B] dark:focus:ring-[#00D2D3] sm:text-sm"
          title="Logout"
        >
          {isLoggingOut ? (
            <>
              <Loader2
                className="h-4 w-4 flex-shrink-0 animate-spin"
                strokeWidth={1.75}
              />
              <span>Logging out...</span>
            </>
          ) : (
            <>
              <LogOut className="hidden h-4 w-4 flex-shrink-0 sm:inline" strokeWidth={1.75} />
              <span>Logout</span>
            </>
          )}
        </button>
      </div>
      </div>

      {/* Row 2 (Mobile/Tablet < lg): Full Organization Name Strip */}
      {companyId && companyId !== "null" && (
        <div className="flex items-center gap-2 border-t border-[#E5E8F8] bg-[#F5F6FF] px-4 py-2 text-xs font-bold text-[#312E81] dark:border-[#1E293B] dark:bg-[#090F24] dark:text-[#A5B4FC] lg:hidden">
          <Building className="h-3.5 w-3.5 shrink-0 text-[#5B4BD6] dark:text-[#00D2D3]" />
          {loadingCompany || !company ? (
            <div className="h-3.5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          ) : user?.role_id === 1 || user?.role_id === 2 ? (
            <Link
              href={`/organization/${companyId}`}
              className="truncate hover:underline"
              title={company.name}
            >
              {company.name}
            </Link>
          ) : (
            <span className="truncate" title={company.name}>
              {company.name}
            </span>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
