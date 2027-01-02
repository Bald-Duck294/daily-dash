"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";
import LiveFlowchart from "@/features/stepper/components/ui/LiveFlowchart";
import StepHelpDrawer from "@/features/stepper/components/ui/StepHelpDrawer";
import CustomDialog from "@/features/stepper/components/ui/CustomDialog";
import { generateTempId, buildTreeData } from "../../utils/hierarchyUtils";

export default function UsersStep({
  onNext,
  onBack,
  users = [],
  nodes = [],
  washrooms = [],
  limits = [],
  userRoleId,
}) {
  const [localUsers, setLocalUsers] = useState(users);
  const [prevUsers, setPrevUsers] = useState(users);
  const [editingId, setEditingId] = useState(null);
  if (users !== prevUsers) {
    setPrevUsers(users);
    if (users.length > 0) setLocalUsers(users);
  }

  const getQuota = (key) => limits.find((l) => l.limit_key === key);
  const maxUsersQ = getQuota("MAX_USERS");
  const maxAdminsQ = getQuota("MAX_ADMINS");
  const maxCleanersQ = getQuota("MAX_CLEANERS");
  const maxSupervisorsQ = getQuota("MAX_SUPERVISORS");
  const maxPerCleanerQ = getQuota("MAX_WASHROOMS_PER_CLEANER");
  const maxPerWashroomQ = getQuota("MAX_CLEANERS_PER_WASHROOM");

  const adminOffset = Number(userRoleId) === 1 ? 0 : 1;
  // Include all non-super-admin accounts (admins, cleaners, supervisors, etc.) to match backend MAX_USERS 1:1
  const totalUsersCount = adminOffset + localUsers.length;
  const adminsCount =
    adminOffset +
    localUsers.filter((u) =>
      ["admin", "manager"].includes(u.role?.toLowerCase()),
    ).length;
  const cleanersCount = localUsers.filter((u) => u.role === "cleaner").length;
  const supervisorsCount = localUsers.filter(
    (u) => u.role === "supervisor",
  ).length;

  const isTotalUsersFull =
    Boolean(maxUsersQ?.is_enabled) &&
    totalUsersCount >= Number(maxUsersQ?.limit_value ?? 0);

  const isUsersOver =
    Boolean(maxUsersQ?.is_enabled) &&
    totalUsersCount > Number(maxUsersQ?.limit_value ?? 0);
  const isAdminsOver =
    Boolean(maxAdminsQ?.is_enabled) &&
    adminsCount > Number(maxAdminsQ?.limit_value ?? 0);
  const isCleanersOver =
    Boolean(maxCleanersQ?.is_enabled) &&
    cleanersCount > Number(maxCleanersQ?.limit_value ?? 0);
  const isSupervisorsOver =
    Boolean(maxSupervisorsQ?.is_enabled) &&
    supervisorsCount > Number(maxSupervisorsQ?.limit_value ?? 0);

  // Per-washroom cleaner counts across existing draft users (excluding editingId)
  const washroomCleanerCounts = {};
  let anyCleanerOver = false;
  let anyWashroomOver = false;

  for (const u of localUsers) {
    if (u.role !== "cleaner") continue;
    const assigned = u.assigned_washrooms || [];
    if (
      maxPerCleanerQ?.is_enabled &&
      assigned.length > Number(maxPerCleanerQ.limit_value ?? 0)
    ) {
      anyCleanerOver = true;
    }
    if (u.temp_id !== editingId) {
      for (const wId of assigned) {
        washroomCleanerCounts[wId] = (washroomCleanerCounts[wId] || 0) + 1;
      }
    }
  }

  // Check total washroom assignments across all users for Continue gate
  const allWashroomCounts = {};
  for (const u of localUsers) {
    if (u.role !== "cleaner") continue;
    for (const wId of u.assigned_washrooms || []) {
      allWashroomCounts[wId] = (allWashroomCounts[wId] || 0) + 1;
      if (
        maxPerWashroomQ?.is_enabled &&
        allWashroomCounts[wId] > Number(maxPerWashroomQ.limit_value ?? 0)
      ) {
        anyWashroomOver = true;
      }
    }
  }

  const hasAnyQuotaBreach =
    isUsersOver ||
    isAdminsOver ||
    isCleanersOver ||
    isSupervisorsOver ||
    anyCleanerOver ||
    anyWashroomOver;

  // Live remaining slots (disabled limit === Infinity)
  const remTotal = maxUsersQ?.is_enabled
    ? Math.max(0, Number(maxUsersQ.limit_value ?? 0) - totalUsersCount)
    : Infinity;
  const remAdmins = Math.min(
    remTotal,
    maxAdminsQ?.is_enabled
      ? Math.max(0, Number(maxAdminsQ.limit_value ?? 0) - adminsCount)
      : Infinity,
  );
  const remCleaners = Math.min(
    remTotal,
    maxCleanersQ?.is_enabled
      ? Math.max(0, Number(maxCleanersQ.limit_value ?? 0) - cleanersCount)
      : Infinity,
  );
  const remSupervisors = Math.min(
    remTotal,
    maxSupervisorsQ?.is_enabled
      ? Math.max(0, Number(maxSupervisorsQ.limit_value ?? 0) - supervisorsCount)
      : Infinity,
  );

  const canAddRole = (role) => {
    const r = role?.toLowerCase();
    if (r === "cleaner") return remCleaners > 0;
    if (r === "supervisor") return remSupervisors > 0;
    if (r === "admin" || r === "manager") return remAdmins > 0;
    return true;
  };

  const pickAvailableWashroomsForCleaner = (currentUsers) => {
    const maxWPerC = maxPerCleanerQ?.is_enabled
      ? Number(maxPerCleanerQ.limit_value ?? 0)
      : Infinity;
    const maxCPerW = maxPerWashroomQ?.is_enabled
      ? Number(maxPerWashroomQ.limit_value ?? 0)
      : Infinity;

    const takeCount = Math.min(1, maxWPerC);
    if (takeCount <= 0 || maxCPerW <= 0 || washrooms.length === 0) {
      return [];
    }

    const counts = {};
    for (const u of currentUsers) {
      if (u.role !== "cleaner") continue;
      for (const wId of u.assigned_washrooms || []) {
        counts[wId] = (counts[wId] || 0) + 1;
      }
    }

    const available = washrooms.filter((w) => (counts[w.temp_id] || 0) < maxCPerW);
    return available.slice(0, takeCount).map((w) => w.temp_id);
  };

  const [activeTab, setActiveTab] = useState("manual");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAssignmentHelpOpen, setIsAssignmentHelpOpen] = useState(false);

  const [dialogConfig, setDialogConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "warning",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const inviteLink = "https://daily-dash-alpha.vercel.app/login";

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    role: "cleaner",
    assigned_zone_temp_id: "",
    assigned_washrooms: [],
  });

  const showDialog = (title, message, type = "warning") => {
    setDialogConfig({ isOpen: true, title, message, type });
  };

  const handleWashroomToggle = (washId) => {
    setFormData((prev) => {
      const current = prev.assigned_washrooms;
      if (current.includes(washId)) {
        return {
          ...prev,
          assigned_washrooms: current.filter((id) => id !== washId),
        };
      } else {
        return { ...prev, assigned_washrooms: [...current, washId] };
      }
    });
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 10);
    setFormData({ ...formData, phone: val });
  };

  const isAddingNewBlocked =
    !editingId &&
    (isTotalUsersFull ||
      (["admin", "manager"].includes(formData.role?.toLowerCase()) &&
        remAdmins <= 0) ||
      (formData.role === "cleaner" &&
        Boolean(maxCleanersQ?.is_enabled) &&
        cleanersCount >= Number(maxCleanersQ?.limit_value ?? 0)) ||
      (formData.role === "supervisor" &&
        Boolean(maxSupervisorsQ?.is_enabled) &&
        supervisorsCount >= Number(maxSupervisorsQ?.limit_value ?? 0)));

  const formCleanerAssignOver =
    formData.role === "cleaner" &&
    Boolean(maxPerCleanerQ?.is_enabled) &&
    formData.assigned_washrooms.length > Number(maxPerCleanerQ?.limit_value ?? 0);

  const formWashroomAssignOver =
    formData.role === "cleaner" &&
    Boolean(maxPerWashroomQ?.is_enabled) &&
    formData.assigned_washrooms.some(
      (wId) =>
        (washroomCleanerCounts[wId] || 0) + 1 >
        Number(maxPerWashroomQ?.limit_value ?? 0),
    );

  const handleAddOrUpdateUser = () => {
    if (isAddingNewBlocked) {
      return showDialog(
        "Quota Reached",
        "You have reached the maximum allowed user/role quota. Remove an existing entry or upgrade your plan limits.",
      );
    }
    if (formCleanerAssignOver) {
      return showDialog(
        "Cleaner Assignment Limit",
        `A cleaner can be assigned at most ${maxPerCleanerQ?.limit_value} washroom(s).`,
      );
    }
    if (formWashroomAssignOver) {
      return showDialog(
        "Washroom Assignment Limit",
        `One or more selected washrooms already have the maximum of ${maxPerWashroomQ?.limit_value} cleaner(s) assigned.`,
      );
    }
    const cleanPhone = formData.phone.trim().replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length !== 10) {
      return showDialog(
        "Invalid Phone Number",
        "Please enter a valid 10-digit mobile number. This is required as it acts as their login ID.",
      );
    }

    const duplicateUser = localUsers.find(
      (u) =>
        u.phone.trim().replace(/\D/g, "") === cleanPhone &&
        u.temp_id !== editingId,
    );
    if (duplicateUser) {
      return showDialog(
        "Duplicate Phone Number",
        `Phone number ${cleanPhone} is already assigned to '${duplicateUser.name}'. Each user must have a unique 10-digit mobile number.`,
        "warning",
      );
    }

    if (
      formData.role === "cleaner" &&
      formData.assigned_washrooms.length === 0
    ) {
      return showDialog(
        "Assignment Required",
        "You must assign at least one washroom to this cleaner. Without a location, the cleaner will not be able to perform any cleaning tasks on the mobile app.",
      );
    }

    let finalName = formData.name.trim();
    if (!finalName) {
      finalName = generateRealisticName(formData.role, localUsers);
    }

    

    const userRecord = {
      temp_id: editingId || generateTempId("user"),
      name: finalName,
      phone: formData.phone,
      role: formData.role,
      assigned_zone_temp_id:
        formData.role === "supervisor"
          ? formData.assigned_zone_temp_id || null
          : null,
      assigned_washrooms:
        formData.role === "cleaner"
          ? formData.assigned_washrooms
          : formData.assigned_washrooms.length > 0
            ? [formData.assigned_washrooms[0]]
            : [],
    };

    if (editingId) {
      setLocalUsers(
        localUsers.map((u) => (u.temp_id === editingId ? userRecord : u)),
      );
      setEditingId(null);
    } else {
      setLocalUsers([userRecord, ...localUsers]);
    }

    setFormData({
      name: "",
      phone: "",
      role: "cleaner",
      assigned_zone_temp_id: "",
      assigned_washrooms: [],
    });
  };

  const handleEdit = (u) => {
    setFormData({
      name: u.name,
      phone: u.phone,
      role: u.role,
      assigned_zone_temp_id: u.assigned_zone_temp_id || "",
      assigned_washrooms: u.assigned_washrooms || [],
    });
    setEditingId(u.temp_id);
    setActiveTab("manual");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: "",
      phone: "",
      role: "cleaner",
      assigned_zone_temp_id: "",
      assigned_washrooms: [],
    });
  };

  const handleDelete = (id) => {
    setLocalUsers(localUsers.filter((u) => u.temp_id !== id));
    if (editingId === id) handleCancelEdit();
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) { }
  };

  const getDefaultWashroom = () =>
    washrooms.length > 0 ? [washrooms[0].temp_id] : [];

  // Helper: Generate realistic 10-digit mobile numbers with standard prefixes
  const generateUniquePhone = (existingList = []) => {
    const usedPhones = new Set(
      existingList.map((u) =>
        u.phone ? String(u.phone).trim().replace(/\D/g, "") : "",
      ),
    );
    const prefixes = ["9876", "9812", "9711", "9650", "9910", "8800", "7011", "9820"];

    for (let attempt = 0; attempt < 500; attempt++) {
      const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
      const randomDigits = Math.floor(
        100000 + Math.random() * 900000,
      ).toString();
      const candidate = `${prefix}${randomDigits}`;
      if (!usedPhones.has(candidate)) {
        return candidate;
      }
    }
    return `98${Math.floor(10000000 + Math.random() * 90000000)}`;
  };

  // Helper: Generate realistic Indian full names
  const generateRealisticName = (role, existingList = []) => {
    const existingNames = new Set(
      existingList.map((u) => u.name?.trim().toLowerCase()),
    );
    const supervisorFirst = [
      "Rajesh", "Anjali", "Vikram", "Pooja", "Sanjay",
      "Kavita", "Rakesh", "Aarti", "Manish", "Deepa",
      "Suresh", "Anita", "Sunil", "Priya", "Rahul"
    ];
    const cleanerFirst = [
      "Suresh", "Meena", "Ramu", "Sunita", "Gopal",
      "Lata", "Raju", "Kamla", "Mohan", "Sarita",
      "Ramesh", "Geeta", "Dinesh", "Radha", "Karan"
    ];
    const lastNames = [
      "Kumar", "Devi", "Sharma", "Verma", "Patel",
      "Singh", "Yadav", "Gupta", "Rao", "Joshi", "Das"
    ];

    const firstList = role === "supervisor" ? supervisorFirst : cleanerFirst;

    for (let i = 0; i < 100; i++) {
      const first = firstList[Math.floor(Math.random() * firstList.length)];
      const last = lastNames[Math.floor(Math.random() * lastNames.length)];
      const fullName = `${first} ${last}`;
      if (!existingNames.has(fullName.toLowerCase())) {
        return fullName;
      }
    }

    const baseFirst = firstList[Math.floor(Math.random() * firstList.length)];
    const baseLast = lastNames[Math.floor(Math.random() * lastNames.length)];
    return `${baseFirst} ${baseLast}`;
  };

  const handleAutoFill = () => {
    if (!canAddRole("cleaner")) {
      return showDialog(
        "Cleaner Limit Reached",
        "You have reached the maximum number of cleaners allowed on your plan.",
      );
    }
    const randomName = generateRealisticName("cleaner", localUsers);
    const randomPhone = generateUniquePhone(localUsers);
    const assigned = pickAvailableWashroomsForCleaner(localUsers);
    if (washrooms.length > 0 && assigned.length === 0) {
      toast.error("All washrooms are at cleaner capacity; cleaner added without assignment.");
    }
    setLocalUsers([
      {
        temp_id: generateTempId("user"),
        name: randomName,
        phone: randomPhone,
        role: "cleaner",
        assigned_zone_temp_id: null,
        assigned_washrooms: assigned,
      },
      ...localUsers,
    ]);
  };

  const handleAddFullTeam = () => {
    if (remTotal <= 0 || (remCleaners <= 0 && remSupervisors <= 0)) {
      return showDialog(
        "Team Quota Reached",
        "No remaining slots available for cleaners or supervisors on your plan.",
      );
    }

    const currentList = [...localUsers];
    const added = [];
    let remainingTotalBudget = remTotal;
    let remainingSupBudget = remSupervisors;
    let remainingClnBudget = remCleaners;

    const supToAdd = Math.min(1, remainingSupBudget, remainingTotalBudget);
    if (supToAdd > 0) {
      const supName = generateRealisticName("supervisor", currentList);
      const supPhone = generateUniquePhone(currentList);
      const supervisor = {
        temp_id: generateTempId("user"),
        name: supName,
        phone: supPhone,
        role: "supervisor",
        assigned_zone_temp_id: null,
        assigned_washrooms: [],
      };
      currentList.push(supervisor);
      added.push(supervisor);
      remainingTotalBudget -= 1;
      remainingSupBudget -= 1;
    }

    const cleanersToAdd = Math.min(2, remainingClnBudget, remainingTotalBudget);
    for (let i = 0; i < cleanersToAdd; i++) {
      const cName = generateRealisticName("cleaner", currentList);
      const cPhone = generateUniquePhone(currentList);
      const assigned = pickAvailableWashroomsForCleaner(currentList);
      const cleaner = {
        temp_id: generateTempId("user"),
        name: cName,
        phone: cPhone,
        role: "cleaner",
        assigned_zone_temp_id: null,
        assigned_washrooms: assigned,
      };
      currentList.push(cleaner);
      added.push(cleaner);
      remainingTotalBudget -= 1;
      remainingClnBudget -= 1;
    }

    if (added.length < 3) {
      toast.error(
        `Demo team capped to ${added.length} user(s) due to your plan limits.`,
      );
    }

    if (added.length > 0) {
      setLocalUsers([...added, ...localUsers]);
    }
  };

  const handleQuickAdd = (role) => {
    if (!canAddRole(role)) {
      return showDialog(
        "Quota Reached",
        `You have reached the maximum allowed ${role}s on your plan.`,
      );
    }
    const name = generateRealisticName(role, localUsers);
    const phone = generateUniquePhone(localUsers);
    const assigned =
      role === "cleaner" ? pickAvailableWashroomsForCleaner(localUsers) : [];
    setLocalUsers([
      {
        temp_id: generateTempId("user"),
        name,
        phone,
        role,
        assigned_zone_temp_id: null,
        assigned_washrooms: assigned,
      },
      ...localUsers,
    ]);
  };

  const handleContinue = () => {
    // 1. Check for duplicate phone numbers in local list
    const phoneMap = new Map();
    const duplicates = [];

    for (const u of localUsers) {
      const cleanP = u.phone ? String(u.phone).trim().replace(/\D/g, "") : "";
      if (cleanP) {
        if (phoneMap.has(cleanP)) {
          duplicates.push(`• '${cleanP}' (${phoneMap.get(cleanP)} & ${u.name})`);
        } else {
          phoneMap.set(cleanP, u.name);
        }
      }
    }

    if (duplicates.length > 0) {
      return showDialog(
        "Duplicate Phone Numbers Detected",
        `Multiple users share the same phone number:\n\n${duplicates.join("\n")}\n\nPlease edit them so every user has a unique 10-digit mobile number before continuing.`,
        "warning",
      );
    }

    const cleaners = localUsers.filter((u) => u.role === "cleaner");

    if (cleaners.length === 0) {
      return showDialog(
        "Setup Incomplete",
        "You must add at least 1 Cleaner to continue. Cleaners are essential for the SaafAI system to function.",
        "warning",
      );
    }

    const assignedCleaners = cleaners.filter(
      (c) => c.assigned_washrooms && c.assigned_washrooms.length > 0,
    );
    if (assignedCleaners.length === 0) {
      return showDialog(
        "Missing Assignments",
        "You have added cleaners, but none of them are assigned to a washroom. Please assign at least one location so they have tasks to perform.",
        "warning",
      );
    }

    onNext(localUsers);
  };

  const roleDisplay = {
    cleaner: {
      label: "Cleaner",
      icon: "🧹",
      color: "text-emerald-700 bg-emerald-50 border-emerald-200",
      bar: "#10b981",
    },
    supervisor: {
      label: "Supervisor",
      icon: "👁️",
      color: "text-amber-700 bg-amber-50 border-amber-200",
      bar: "#F59E0B",
    },
    admin: {
      label: "Admin",
      icon: "⚙️",
      color: "text-slate-700 bg-slate-100 border-slate-200",
      bar: "#64748b",
    },
  };

  const totalUsers = localUsers.length || 1;
  const counts = {
    cleaner: localUsers.filter((u) => u.role === "cleaner").length,
    supervisor: localUsers.filter((u) => u.role === "supervisor").length,
    admin: localUsers.filter((u) => u.role === "admin").length,
  };

  const filteredUsers = localUsers.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone.includes(searchQuery);
    const matchesRole = roleFilter === "" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300 pb-16 w-full relative">
      <CustomDialog
        isOpen={dialogConfig.isOpen}
        onClose={() => setDialogConfig({ ...dialogConfig, isOpen: false })}
        title={dialogConfig.title}
        message={dialogConfig.message}
        type={dialogConfig.type}
      />

      <StepHelpDrawer
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        title="Team Management Guide"
      >
        <div className="space-y-6">
          <p className="text-slate-600 font-medium leading-relaxed">
            Welcome to the User Directory. Here you will define who uses the
            SaafAI system and what locations they are responsible for. It is
            crucial to set this up correctly so tasks generate properly.
          </p>
          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
            <h3 className="font-bold text-[#1F4E79] mb-1 text-base">
              Phone Numbers are Logins
            </h3>
            <p>
              We designed SaafAI to be easy for field staff. They do not need an
              email or a complex password. Their{" "}
              <strong>10-digit mobile number</strong> is their unique ID to log
              into the mobile app.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base mb-2 border-b pb-2">
              Understanding Roles
            </h3>
            <ul className="space-y-4 text-slate-600">
              <li className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                <span className="font-bold text-emerald-700 block mb-1">
                  🧹 Cleaner (Mandatory)
                </span>
                The core of your operations. Cleaners use the mobile app to view
                their checklists, perform cleaning, and upload before/after
                photos. They must be assigned to at least one washroom.
              </li>
              <li className="bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                <span className="font-bold text-amber-700 block mb-1">
                  👁️ Supervisor
                </span>
                Team leaders who monitor specific zones. They can view cleaning
                scores, track attendance, and oversee the cleaners in their
                assigned area.
              </li>
              <li className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-700 block mb-1">
                  ⚙️ Admin
                </span>
                Highest level access. Admins can view the entire dashboard and
                manage the system. They do not require any location assignment.
              </li>
            </ul>
          </div>
        </div>
      </StepHelpDrawer>

      <StepHelpDrawer
        isOpen={isAssignmentHelpOpen}
        onClose={() => setIsAssignmentHelpOpen(false)}
        title="How Assignments Work"
      >
        <div className="space-y-5">
          <p className="font-medium text-slate-600">
            Assignments dictate what a user sees when they open their app.
          </p>
          <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
            <h3 className="font-bold text-emerald-700 mb-2">
              Assigning Cleaners
            </h3>
            <p className="mb-2 text-slate-700">
              Cleaners work at the{" "}
              <strong className="text-slate-900">Washroom Level</strong>.
            </p>
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              <li>You can select multiple washrooms for a single cleaner.</li>
              <li>
                If you do not assign a washroom, the cleaner will see an empty
                screen when they log in.
              </li>
            </ul>
          </div>
          <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100">
            <h3 className="font-bold text-amber-700 mb-2">
              Assigning Supervisors
            </h3>
            <p className="mb-2 text-slate-700">
              Supervisors monitor broader areas.
            </p>
            <ul className="list-disc pl-4 space-y-2 text-slate-600">
              <li>
                <strong>Option A (Recommended):</strong> Assign them to a{" "}
                <strong>Zone</strong> or <strong>Floor</strong>. This
                automatically grants them oversight of <em>every</em> washroom
                inside that area.
              </li>
              <li>
                <strong>Option B:</strong> Assign them to a single, specific
                Washroom.
              </li>
            </ul>
            <p className="mt-2 text-xs italic text-amber-800">
              Note: You cannot assign a supervisor to both a zone and a washroom
              simultaneously.
            </p>
          </div>
        </div>
      </StepHelpDrawer>

      {/* ── COMPACT INLINE HEADER ── */}
      <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-[22px] font-black text-slate-900 tracking-tight leading-tight">
            Users & Assignments
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Register your workforce and assign them to locations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            onClick={onBack}
            className="flex-1 md:flex-none bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold shadow-sm hover:bg-slate-200 hover:text-slate-900 transition-colors"
          >
            ← Back
          </button>
          {/* Removed Instructions Button from Header */}
          <button
            onClick={handleContinue}
            disabled={hasAnyQuotaBreach}
            className="flex-1 md:flex-none bg-[#22c55e] text-white px-5 py-2 rounded-lg text-xs font-bold shadow-sm hover:bg-[#16a34a] transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue ➔
          </button>
        </div>
      </div>

      {/* ── LIVE QUOTA METERS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          {
            label: "Total Users",
            count: totalUsersCount,
            q: maxUsersQ,
            over: isUsersOver,
          },
          {
            label: "Admins",
            count: adminsCount,
            q: maxAdminsQ,
            over: isAdminsOver,
            locked: isTotalUsersFull && !isAdminsOver,
          },
          {
            label: "Cleaners",
            count: cleanersCount,
            q: maxCleanersQ,
            over: isCleanersOver,
            locked: isTotalUsersFull && !isCleanersOver,
          },
          {
            label: "Supervisors",
            count: supervisorsCount,
            q: maxSupervisorsQ,
            over: isSupervisorsOver,
            locked: isTotalUsersFull && !isSupervisorsOver,
          },
          {
            label: "Max Washrooms / Cleaner",
            count: null,
            q: maxPerCleanerQ,
            over: anyCleanerOver || formCleanerAssignOver,
          },
          {
            label: "Max Cleaners / Washroom",
            count: null,
            q: maxPerWashroomQ,
            over: anyWashroomOver || formWashroomAssignOver,
          },
        ].map((m) => (
          <div
            key={m.label}
            className={`px-3 py-2 rounded-lg border text-xs font-bold ${
              m.over
                ? "bg-red-50 border-red-300 text-red-800"
                : m.locked
                  ? "bg-slate-100 border-slate-300 text-slate-500 opacity-75"
                  : "bg-white border-slate-200 text-slate-700"
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center justify-between gap-1">
              <span>{m.label}</span>
              {m.locked && (
                <span className="text-[9px] font-bold text-slate-500">
                  (Cap reached)
                </span>
              )}
            </div>
            <div className="mt-0.5 text-sm font-black">
              {m.count !== null ? `${m.count} / ` : "Limit: "}
              {m.q?.is_enabled ? m.q.limit_value : "Unlimited"}
            </div>
          </div>
        ))}
      </div>

      {hasAnyQuotaBreach && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs font-bold space-y-1">
          <div>Plan quota exceeded — resolve the following to continue:</div>
          <ul className="list-disc pl-5 font-semibold">
            {isUsersOver && (
              <li>
                Total operational users ({totalUsersCount}) exceeds limit (
                {maxUsersQ?.limit_value}).
              </li>
            )}
            {isAdminsOver && (
              <li>
                Admins ({adminsCount}) exceeds limit (
                {maxAdminsQ?.limit_value}).
              </li>
            )}
            {isCleanersOver && (
              <li>
                Cleaners ({cleanersCount}) exceeds limit (
                {maxCleanersQ?.limit_value}).
              </li>
            )}
            {isSupervisorsOver && (
              <li>
                Supervisors ({supervisorsCount}) exceeds limit (
                {maxSupervisorsQ?.limit_value}).
              </li>
            )}
            {anyCleanerOver && (
              <li>
                One or more cleaners exceed max {maxPerCleanerQ?.limit_value}{" "}
                washroom(s) per cleaner.
              </li>
            )}
            {anyWashroomOver && (
              <li>
                One or more washrooms exceed max {maxPerWashroomQ?.limit_value}{" "}
                cleaner(s) per washroom.
              </li>
            )}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start mt-2">
        {/* ── LEFT COLUMN ── */}
        <div className="lg:col-span-4 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full">
            {[
              { id: "manual", icon: "✏️", label: "Manual" },
              { id: "autofill", icon: "🤖", label: "Auto-Fill" },
              { id: "quickadd", icon: "⚡", label: "Quick" },
              { id: "invite", icon: "🔗", label: "Invite" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id);
                  if (t.id !== "manual") handleCancelEdit();
                }}
                className={`w-full py-2 px-1 rounded-lg text-[10px] md:text-[11px] font-bold border-[1.5px] transition-colors flex flex-col items-center justify-center gap-1 shadow-sm min-h-[50px] md:min-h-[56px]
                  ${activeTab === t.id ? "bg-[#1F4E79] border-[#1F4E79] text-white" : "bg-white border-slate-200 text-slate-500 hover:border-[#1F4E79]"}`}
              >
                <span className="text-sm md:text-base mb-0.5 leading-none">
                  {t.icon}
                </span>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "manual" && (
            <div
              className={`bg-white border-[2px] ${editingId ? "border-amber-400 shadow-md" : "border-slate-200 shadow-sm"} rounded-xl p-4 space-y-4 transition-all animate-in fade-in`}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3
                  className={`font-bold text-xs ${editingId ? "text-amber-600" : "text-slate-800"}`}
                >
                  {editingId ? "✏️ Edit User" : "👤 Add New User"}
                </h3>
                {editingId && (
                  <span className="bg-amber-100 text-amber-700 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest">
                    Editing Mode
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold mb-1 uppercase tracking-wider text-slate-500">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full min-h-[40px] border-[1.5px] border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1F4E79]"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold mb-1 uppercase tracking-wider text-slate-500">
                  Phone Number *
                </label>
                <div className="flex gap-2">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-sm font-semibold text-slate-500 flex items-center shrink-0 min-h-[40px]">
                    🇮🇳 +91
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    className="w-full min-h-[40px] border-[1.5px] border-slate-200 rounded-lg px-3 text-sm outline-none focus:border-[#1F4E79] font-medium tracking-wide"
                    placeholder="10-digit mobile"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold mb-1 uppercase tracking-wider text-slate-500">
                  Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role: e.target.value,
                      assigned_washrooms: [],
                      assigned_zone_temp_id: "",
                    })
                  }
                  className="w-full min-h-[40px] border-[1.5px] border-slate-200 rounded-lg px-3 text-sm outline-none focus:border-[#1F4E79] bg-white font-medium"
                >
                  <option value="cleaner">🧹 Cleaner</option>
                  <option value="supervisor">👁️ Supervisor</option>
                  <option value="admin">⚙️ Admin</option>
                </select>
              </div>

              {formData.role !== "admin" && (
                <div className="pt-2 border-t border-slate-100 space-y-3 mt-2 relative">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1F4E79]">
                      Assignment Details
                    </p>
                    <button
                      onClick={() => setIsAssignmentHelpOpen(true)}
                      className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold hover:bg-blue-100 transition-colors shadow-sm"
                    >
                      ?
                    </button>
                  </div>

                  {formData.role === "supervisor" && (
                    <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                      <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider text-amber-700">
                        Assign to Entire Location
                      </label>
                      <select
                        value={formData.assigned_zone_temp_id}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            assigned_zone_temp_id: e.target.value,
                            assigned_washrooms: [],
                          })
                        }
                        disabled={formData.assigned_washrooms.length > 0}
                        className="w-full min-h-[40px] border-[1.5px] border-amber-200 rounded-md px-2 text-xs outline-none focus:border-amber-400 bg-white disabled:opacity-50 font-medium truncate"
                      >
                        <option value="">— None / Select —</option>
                        {nodes.map((n) => (
                          <option key={n.temp_id} value={n.temp_id}>
                            {n.name} ({n.type})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div
                    className={`${formData.role === "cleaner" ? "bg-emerald-50/50 border-emerald-100" : "bg-slate-50 border-slate-100"} p-3 rounded-lg border`}
                  >
                    <label
                      className={`block text-[10px] font-bold mb-2 uppercase tracking-wider ${formData.role === "cleaner" ? "text-emerald-700" : "text-slate-600"}`}
                    >
                      {formData.role === "cleaner"
                        ? "Assign Washrooms (Multiple) *"
                        : "OR Assign Single Washroom"}
                    </label>

                    {formData.role === "cleaner" ? (
                      <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1">
                        {washrooms.map((w) => (
                          <label
                            key={w.temp_id}
                            className="flex items-start gap-3 cursor-pointer bg-white border border-slate-200 p-2 rounded-lg hover:border-emerald-300 min-h-[38px]"
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                              checked={formData.assigned_washrooms.includes(
                                w.temp_id,
                              )}
                              onChange={() => handleWashroomToggle(w.temp_id)}
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-bold text-slate-800 leading-tight truncate">
                                {w.name}
                              </span>
                              <span className="text-[9px] text-slate-400 font-medium truncate mt-0.5">
                                Location:{" "}
                                {nodes.find((n) => n.temp_id === w.zone_temp_id)
                                  ?.name || "Unknown"}
                              </span>
                            </div>
                          </label>
                        ))}
                        {washrooms.length === 0 && (
                          <p className="text-xs text-slate-400 italic font-medium p-2 bg-white rounded border border-slate-100">
                            ⚠️ Create washrooms in Step 2 first.
                          </p>
                        )}
                      </div>
                    ) : (
                      <select
                        value={formData.assigned_washrooms[0] || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            assigned_washrooms: e.target.value
                              ? [e.target.value]
                              : [],
                            assigned_zone_temp_id: "",
                          })
                        }
                        disabled={!!formData.assigned_zone_temp_id}
                        className="w-full min-h-[40px] border-[1.5px] border-slate-200 rounded-md px-2 text-xs outline-none focus:border-[#1F4E79] bg-white disabled:opacity-50 font-medium truncate"
                      >
                        <option value="">— None —</option>
                        {washrooms.map((w) => (
                          <option key={w.temp_id} value={w.temp_id}>
                            {w.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              )}

              {(formCleanerAssignOver || formWashroomAssignOver) && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-[11px] font-bold text-red-700">
                  {formCleanerAssignOver &&
                    `Exceeds max ${maxPerCleanerQ?.limit_value} washroom(s) per cleaner. `}
                  {formWashroomAssignOver &&
                    `Exceeds max ${maxPerWashroomQ?.limit_value} cleaner(s) per washroom.`}
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={handleAddOrUpdateUser}
                  disabled={
                    isAddingNewBlocked ||
                    formCleanerAssignOver ||
                    formWashroomAssignOver
                  }
                  className={`w-full min-h-[44px] text-white rounded-lg font-bold text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${editingId ? "bg-amber-500 hover:bg-amber-600" : "bg-[#1F4E79] hover:bg-[#163a5a]"}`}
                >
                  {editingId ? "✓ Save Changes" : "+ Add User"}
                </button>
                {editingId && (
                  <button
                    onClick={handleCancelEdit}
                    className="w-full min-h-[44px] bg-white border border-slate-300 text-slate-600 rounded-lg font-bold text-sm hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === "autofill" && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5 shadow-sm space-y-4 animate-in fade-in">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[#1F4E79] text-xl">🤖</span>
                <h3 className="font-bold text-sm text-slate-900">
                  AI Auto-Fill
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Automatically generate realistic team members. Cleaners will be
                auto-assigned to available washrooms.
              </p>
              <div className="flex flex-col gap-3 mt-4">
                <button
                  onClick={handleAutoFill}
                  disabled={remCleaners <= 0}
                  className="w-full bg-[#1F4E79] text-white py-3 min-h-[44px] rounded-lg font-bold text-sm hover:bg-[#163a5a] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  🤖 Add 1 Demo Cleaner
                </button>
                <button
                  onClick={handleAddFullTeam}
                  disabled={remTotal <= 0 || (remCleaners <= 0 && remSupervisors <= 0)}
                  className="w-full bg-white border border-slate-200 text-slate-700 py-3 min-h-[44px] rounded-lg font-bold text-xs hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  👥 Add Full Demo Team
                </button>
              </div>
            </div>
          )}

          {activeTab === "quickadd" && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5 shadow-sm animate-in fade-in">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-amber-500 text-xl">⚡</span>
                <h3 className="font-bold text-sm text-slate-900">
                  Quick Role Add
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!canAddRole("cleaner")}
                  onClick={() => handleQuickAdd("cleaner")}
                  className="border border-slate-200 rounded-xl p-3 text-center cursor-pointer hover:border-[#1F4E79] hover:bg-[#f8fafc] transition-all min-h-[70px] flex flex-col justify-center items-center group disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    🧹
                  </div>
                  <p className="text-[11px] font-bold text-slate-900">
                    Cleaner
                  </p>
                </button>
                <button
                  type="button"
                  disabled={!canAddRole("supervisor")}
                  onClick={() => handleQuickAdd("supervisor")}
                  className="border border-slate-200 rounded-xl p-3 text-center cursor-pointer hover:border-[#1F4E79] hover:bg-[#f8fafc] transition-all min-h-[70px] flex flex-col justify-center items-center group disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    👁️
                  </div>
                  <p className="text-[11px] font-bold text-slate-900">
                    Supervisor
                  </p>
                </button>
                <button
                  type="button"
                  disabled={!canAddRole("admin")}
                  onClick={() => handleQuickAdd("admin")}
                  className="col-span-2 border border-slate-200 rounded-xl p-3 text-center cursor-pointer hover:border-[#1F4E79] hover:bg-[#f8fafc] flex items-center justify-center gap-2 transition-all min-h-[50px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <div className="text-xl">⚙️</div>
                  <p className="text-[11px] font-bold text-slate-900">
                    System Admin
                  </p>
                </button>
              </div>
            </div>
          )}

          {activeTab === "invite" && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5 shadow-sm space-y-4 animate-in fade-in">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[#2E7D32] text-xl">🔗</span>
                <h3 className="font-bold text-sm text-slate-900">
                  Invite Link
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Share this link with your team to join automatically.
              </p>
              <div className="flex flex-col gap-2 mt-4">
                <input
                  readOnly
                  value={inviteLink}
                  className="w-full min-h-[44px] border-[1.5px] border-slate-200 bg-slate-50 rounded-lg px-3 text-xs font-medium text-slate-600 outline-none select-all"
                />
                <button
                  onClick={handleCopyInvite}
                  disabled={remTotal <= 0}
                  className={`text-white w-full min-h-[44px] flex items-center justify-center rounded-lg transition-colors font-bold text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${isCopied ? "bg-[#2E7D32]" : "bg-[#1F4E79]"}`}
                >
                  {isCopied ? "✓ Link Copied!" : "📋 Copy Link"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN: USER DIRECTORY ── */}
        <div className="lg:col-span-8 flex flex-col h-full w-full">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col flex-1 h-[500px] lg:h-[650px]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3 border-b border-slate-100 pb-3">
              <div className="flex items-center justify-between w-full sm:w-auto">
                <h3 className="font-bold text-sm text-slate-900">Directory</h3>
                <span className="bg-[#e8f0f9] text-[#1F4E79] border border-[#bfdbfe] px-2 py-0.5 rounded-md text-[10px] font-bold ml-2">
                  {localUsers.length} users
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-[140px]">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                    🔍
                  </span>
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-7 border-[1.5px] border-slate-200 rounded-md pr-2 py-1.5 text-xs outline-none focus:border-[#1F4E79] w-full min-h-[38px]"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-[100px] border-[1.5px] border-slate-200 rounded-md px-2 py-1.5 text-xs outline-none focus:border-[#1F4E79] bg-white font-medium min-h-[38px]"
                >
                  <option value="">All Roles</option>
                  <option value="cleaner">Cleaners</option>
                  <option value="supervisor">Supervisors</option>
                  <option value="admin">Admins</option>
                </select>
              </div>
            </div>

            {localUsers.length > 0 && (
              <div className="mb-3 animate-in fade-in">
                <div className="flex h-2 rounded-full overflow-hidden gap-0.5 bg-slate-100">
                  <div
                    style={{
                      width: `${(counts.cleaner / totalUsers) * 100}%`,
                      backgroundColor: roleDisplay.cleaner.bar,
                      transition: "width 0.4s",
                    }}
                  />
                  <div
                    style={{
                      width: `${(counts.supervisor / totalUsers) * 100}%`,
                      backgroundColor: roleDisplay.supervisor.bar,
                      transition: "width 0.4s",
                    }}
                  />
                  <div
                    style={{
                      width: `${(counts.admin / totalUsers) * 100}%`,
                      backgroundColor: roleDisplay.admin.bar,
                      transition: "width 0.4s",
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-400 h-full flex flex-col justify-center">
                  <span className="text-3xl block mb-2 opacity-30">👥</span>
                  {localUsers.length === 0
                    ? "No users added yet."
                    : "No users match filter."}
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const roleData = roleDisplay[u.role] || roleDisplay.cleaner;

                  let assignmentText = (
                    <span className="text-slate-400 italic text-[9px]">
                      No assignment
                    </span>
                  );
                  if (u.role === "admin") {
                    assignmentText = (
                      <span className="text-slate-600 font-bold text-[9px]">
                        System Administrator
                      </span>
                    );
                  } else if (
                    u.role === "supervisor" &&
                    u.assigned_zone_temp_id
                  ) {
                    const zName =
                      nodes.find((n) => n.temp_id === u.assigned_zone_temp_id)
                        ?.name || "Unknown Location";
                    assignmentText = (
                      <span className="text-amber-700 text-[9px] font-bold">
                        Location:{" "}
                        <span className="text-slate-800">{zName}</span>
                      </span>
                    );
                  } else if (u.assigned_washrooms?.length > 0) {
                    const wNames = u.assigned_washrooms.map(
                      (wid) =>
                        washrooms.find((w) => w.temp_id === wid)?.name ||
                        "Unknown",
                    );
                    assignmentText = (
                      <span className="text-emerald-700 text-[9px] font-bold truncate block">
                        Assigned:{" "}
                        <span className="text-slate-800">
                          {wNames.join(", ")}
                        </span>
                      </span>
                    );
                  }

                  return (
                    <div
                      key={u.temp_id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-xl bg-white transition-colors animate-in slide-in-from-bottom-2 gap-3
                        ${editingId === u.temp_id ? "border-amber-400 bg-amber-50/20" : "border-slate-200 hover:border-[#1F4E79]"}`}
                    >
                      <div className="flex items-center gap-3 w-full sm:w-auto overflow-hidden flex-1">
                        <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-xl shrink-0 shadow-sm">
                          {roleData.icon}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-sm text-slate-900 truncate">
                              {u.name}
                            </p>
                            <span
                              className={`hidden sm:inline-block text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${roleData.color}`}
                            >
                              {roleData.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium font-mono mt-0.5">
                            +91 {u.phone}
                          </p>
                          <div
                            className={`mt-1.5 inline-block px-2 py-0.5 rounded border text-[9px] w-fit max-w-full truncate ${u.role === "cleaner" ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 border-slate-200"}`}
                          >
                            {assignmentText}
                          </div>
                        </div>
                      </div>

                      <div className="sm:hidden w-full flex justify-start mb-1">
                        <span
                          className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${roleData.color}`}
                        >
                          {roleData.label}
                        </span>
                      </div>

                      <div className="flex sm:flex-col gap-2 w-full sm:w-auto mt-2 sm:mt-0 shrink-0">
                        <button
                          onClick={() => handleEdit(u)}
                          disabled={editingId === u.temp_id}
                          className="flex-1 sm:flex-none text-[#1F4E79] bg-[#e8f0f9] hover:bg-[#d1e3f8] font-bold text-xs px-3 py-1.5 rounded-lg transition-colors min-h-[36px] sm:min-h-0 border border-[#bfdbfe] disabled:opacity-50"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(u.temp_id)}
                          className="flex-1 sm:flex-none text-red-500 bg-red-50 hover:bg-red-100 font-bold text-xs px-3 py-1.5 rounded-lg transition-colors min-h-[36px] sm:min-h-0 border border-red-100 hover:border-red-200"
                        >
                          ✕ Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden shadow-sm h-[300px]">
        <LiveFlowchart
          title="TEAM MAP"
          treeData={buildTreeData(nodes, washrooms, localUsers)}
        />
      </div>

      {/* Floating Help Button */}
      <button
        onClick={() => setIsHelpOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-tr from-[#1F4E79] to-[#3a7ca5] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg animate-pulse"
        title="Need Help?"
      >
        <span className="text-2xl">❓</span>
      </button>
    </div>
  );
}
