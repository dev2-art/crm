
export const Features = {
  HR: {
    VIEW_EMPLOYEES: 'hr.employees.view',
    ADD_EMPLOYEE: 'hr.employees.add',
    EDIT_EMPLOYEE: 'hr.employees.edit',
    DELETE_EMPLOYEE: 'hr.employees.delete',
    VIEW_DEPARTMENTS: 'hr.departments.view',
    MANAGE_DEPARTMENTS: 'hr.departments.manage',
    VIEW_ROLES: 'hr.roles.view',
    MANAGE_ROLES: 'hr.roles.manage',
    VIEW_LEAVES: 'hr.leaves.view',
    APPLY_LEAVE: 'hr.leaves.apply',
    APPROVE_LEAVE: 'hr.leaves.approve',
    BASIC_ANALYTICS: 'hr.analytics.basic',
    ADVANCED_ANALYTICS: 'hr.analytics.advanced',
    EXPORT: 'hr.export',
  },
  
  HR_PAYROLL: {
    VIEW: 'hr_payroll.view',
    BULK: 'hr_payroll.bulk',
    VIEW_SALARY: 'hr_payroll.salary.view',
    SALARY_REVISION: 'hr_payroll.salary.revision',
  },
  
  LEADS: {
    VIEW: 'leads.view',
    CREATE: 'leads.create',
    EDIT: 'leads.edit',
    DELETE: 'leads.delete',
  },
  
  QUOTES: {
    VIEW: 'quotes.view',
    CREATE: 'quotes.create',
    EDIT: 'quotes.edit',
    DELETE: 'quotes.delete',
  },
  
  VENDORS: {
    VIEW: 'vendors.view',
    CREATE: 'vendors.create',
    EDIT: 'vendors.edit',
    DELETE: 'vendors.delete',
  },
  
  ACTIVITIES: {
    VIEW: 'activities.view',
    CREATE: 'activities.create',
    EDIT: 'activities.edit',
    DELETE: 'activities.delete',
  },
} as const;
