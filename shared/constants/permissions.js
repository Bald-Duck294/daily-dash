// src/lib/constants/permissions.js

export const MODULES = {
  DASHBOARD: "dashboard",
  LOCATIONS: "locations",
  LOCATION_TYPES: "location_types",
  USERS: "users",
  ASSIGNMENTS: "assignments",
  FACILITY_COMPANIES: "facility_companies",
  REPORTS: "reports",
  CLEANER_REVIEWS: "cleaner_reviews",
  SCORE_MANAGEMENT: "score_management",
  ROLE_MANAGEMENT: "role_management",
  SLA_MANAGEMENT: "sla_management",
  SLA_THRESHOLD: "sla_threshold",
  SLA_ESCALATION: "sla_escalation",
  SLA_PENALTY: "sla_penalty",
};

export const ACTIONS = {
  VIEW: "view",
  ADD: "add",
  UPDATE: "update",
  DELETE: "delete",
};

// Helper to create permission key
export const createPermissionKey = (module, action) => {
  return `${module}.${action}`;
};

// Module configurations for UI
export const MODULE_CONFIG = [
  {
    key: MODULES.DASHBOARD,
    label: "Dashboard",
    description: "Main dashboard and analytics",
  },
  {
    key: MODULES.LOCATIONS,
    label: "Washrooms/Locations",
    description: "Manage washroom locations",
  },
  {
    key: MODULES.LOCATION_TYPES,
    label: "Location Hierarchy",
    description: "Manage location types and zones",
  },
  {
    key: MODULES.USERS,
    label: "User Management",
    description: "Manage users (cleaners, supervisors)",
  },
  {
    key: MODULES.ASSIGNMENTS,
    label: "User Mapping",
    description: "Assign users to locations",
  },
  {
    key: MODULES.FACILITY_COMPANIES,
    label: "Facility Companies",
    description: "Manage facility companies",
  },
  {
    key: MODULES.REPORTS,
    label: "Reports",
    description: "View and export reports",
  },
  {
    key: MODULES.CLEANER_REVIEWS,
    label: "Reviews & Activity",
    description: "Cleaner activity and  reviews",
  },
  {
    key: MODULES.SCORE_MANAGEMENT,
    label: "Score Management",
    description: "Manage scoring system",
  },
  {
    key: MODULES.ROLE_MANAGEMENT,
    label: "Role Management",
    description: "Manage roles and permissions",
  },
  {
    key: MODULES.SLA_THRESHOLD,
    label: "Threshold Configuration",
    description: "Configure company & washroom SLA thresholds (Admin / Super Admin only)",
    permissions: [
      "sla_threshold.view",
      "sla_threshold.add",
      "sla_threshold.update",
      "sla_threshold.delete",
    ],
  },
  {
    key: MODULES.SLA_ESCALATION,
    label: "Escalation Logs",
    description: "View and monitor SLA escalation incidents and audit logs",
    permissions: [
      "sla_escalation.view",
      "sla_escalation.add",
      "sla_escalation.update",
      "sla_escalation.delete",
    ],
  },
  {
    key: MODULES.SLA_PENALTY,
    label: "SLA Penalty",
    description: "Manage facility SLA billing, shadow bills, and penalty disputes",
    permissions: [
      "sla_penalty.view",
      "sla_penalty.add",
      "sla_penalty.update",
      "sla_penalty.delete",
    ],
  },
];

export const normalizeRoleModules = (rawModules = [], { includeThreshold = true } = {}) => {
  const slaModules = MODULE_CONFIG.filter((m) =>
    [MODULES.SLA_THRESHOLD, MODULES.SLA_ESCALATION, MODULES.SLA_PENALTY].includes(m.key),
  );
  const withoutLegacySla = (rawModules || []).filter(
    (m) =>
      m.key !== MODULES.SLA_MANAGEMENT &&
      m.key !== MODULES.SLA_THRESHOLD &&
      m.key !== MODULES.SLA_ESCALATION &&
      m.key !== MODULES.SLA_PENALTY,
  );
  const combined = [...withoutLegacySla, ...slaModules];
  return includeThreshold
    ? combined
    : combined.filter((m) => m.key !== MODULES.SLA_THRESHOLD);
};
