export type UserRole = 'admin' | 'manager' | 'executive' | 'seller' | 'telecaller';

export interface ModulePermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface RolePermissions {
  modules: {
    leads: ModulePermission;
    quotes: ModulePermission;
    vendors: ModulePermission;
    activities: ModulePermission;
    team: ModulePermission;
    marketing: ModulePermission;
    hr: ModulePermission;
    operations: ModulePermission;
    customer: ModulePermission;
    finance: ModulePermission;
    analytics: ModulePermission;
    documents: ModulePermission;
    communication: ModulePermission;
    system: ModulePermission;
  };
  dashboard: {
    kpis: string[];
    smartActivities: boolean;
    aiInsights: boolean;
    charts: string[];
  };
}

const defaultPermission: ModulePermission = {
  view: false,
  create: false,
  edit: false,
  delete: false,
};

const fullPermission: ModulePermission = {
  view: true,
  create: true,
  edit: true,
  delete: true,
};

const viewOnlyPermission: ModulePermission = {
  view: true,
  create: false,
  edit: false,
  delete: false,
};

const viewEditPermission: ModulePermission = {
  view: true,
  create: true,
  edit: true,
  delete: false,
};

export const rolePermissions: Record<UserRole, RolePermissions> = {
  admin: {
    modules: {
      leads: fullPermission,
      quotes: fullPermission,
      vendors: fullPermission,
      activities: fullPermission,
      team: fullPermission,
      marketing: fullPermission,
      hr: fullPermission,
      operations: fullPermission,
      customer: fullPermission,
      finance: fullPermission,
      analytics: fullPermission,
      documents: fullPermission,
      communication: fullPermission,
      system: fullPermission,
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes', 'revenue'],
      smartActivities: true,
      aiInsights: true,
      charts: ['revenue', 'conversion', 'journey'],
    },
  },
  manager: {
    modules: {
      leads: fullPermission,
      quotes: fullPermission,
      vendors: viewEditPermission,
      activities: viewEditPermission,
      team: viewOnlyPermission,
      marketing: viewEditPermission,
      hr: fullPermission,
      operations: viewOnlyPermission,
      customer: fullPermission,
      finance: viewOnlyPermission,
      analytics: viewOnlyPermission,
      documents: viewEditPermission,
      communication: viewEditPermission,
      system: defaultPermission,
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes', 'revenue'],
      smartActivities: true,
      aiInsights: true,
      charts: ['revenue', 'conversion', 'journey'],
    },
  },
  executive: {
    modules: {
      leads: viewEditPermission,
      quotes: viewEditPermission,
      vendors: viewOnlyPermission,
      activities: viewOnlyPermission,
      team: defaultPermission,
      marketing: viewOnlyPermission,
      hr: defaultPermission,
      operations: defaultPermission,
      customer: viewEditPermission,
      finance: defaultPermission,
      analytics: viewOnlyPermission,
      documents: viewOnlyPermission,
      communication: viewEditPermission,
      system: defaultPermission,
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes'],
      smartActivities: true,
      aiInsights: true,
      charts: ['conversion', 'journey'],
    },
  },
  seller: {
    modules: {
      leads: fullPermission,
      quotes: fullPermission,
      vendors: viewOnlyPermission,
      activities: viewOnlyPermission,
      team: defaultPermission,
      marketing: defaultPermission,
      hr: defaultPermission,
      operations: defaultPermission,
      customer: viewEditPermission,
      finance: defaultPermission,
      analytics: viewOnlyPermission,
      documents: viewOnlyPermission,
      communication: viewEditPermission,
      system: defaultPermission,
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes'],
      smartActivities: true,
      aiInsights: true,
      charts: ['conversion'],
    },
  },
  telecaller: {
    modules: {
      leads: fullPermission,
      quotes: viewEditPermission,
      vendors: defaultPermission,
      activities: defaultPermission,
      team: defaultPermission,
      marketing: defaultPermission,
      hr: defaultPermission,
      operations: defaultPermission,
      customer: viewOnlyPermission,
      finance: defaultPermission,
      analytics: defaultPermission,
      documents: defaultPermission,
      communication: viewOnlyPermission,
      system: defaultPermission,
    },
    dashboard: {
      kpis: ['leads', 'conversion'],
      smartActivities: true,
      aiInsights: true,
      charts: [],
    },
  },
};

export function hasModuleAccess(role: string, module: keyof RolePermissions['modules']): boolean {
  const normalizedRole = role.toLowerCase() as UserRole;
  const permissions = rolePermissions[normalizedRole];
  if (!permissions) return false;
  return permissions.modules[module]?.view || false;
}

export function canCreateInModule(role: string, module: keyof RolePermissions['modules']): boolean {
  const normalizedRole = role.toLowerCase() as UserRole;
  const permissions = rolePermissions[normalizedRole];
  if (!permissions) return false;
  return permissions.modules[module]?.create || false;
}

export function canEditInModule(role: string, module: keyof RolePermissions['modules']): boolean {
  const normalizedRole = role.toLowerCase() as UserRole;
  const permissions = rolePermissions[normalizedRole];
  if (!permissions) return false;
  return permissions.modules[module]?.edit || false;
}

export function canDeleteInModule(role: string, module: keyof RolePermissions['modules']): boolean {
  const normalizedRole = role.toLowerCase() as UserRole;
  const permissions = rolePermissions[normalizedRole];
  if (!permissions) return false;
  return permissions.modules[module]?.delete || false;
}

export function getDashboardPermissions(role: string) {
  const normalizedRole = role.toLowerCase() as UserRole;
  const permissions = rolePermissions[normalizedRole];
  if (!permissions) {
    return {
      kpis: [],
      smartActivities: false,
      aiInsights: false,
      charts: [],
    };
  }
  return permissions.dashboard;
}
