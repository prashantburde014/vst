const PERMISSION_MAP = {
  'Super Admin': {
    attendance_admin: ['view', 'create', 'edit', 'approve'], attendance_self: ['view', 'create', 'edit'],
    dashboard: ['view', 'create', 'edit', 'approve'], leads: ['view', 'create', 'edit', 'approve', 'delete'],
    quotations: ['view', 'create', 'edit', 'approve'], projects: ['view', 'create', 'edit', 'approve'],
    amc: ['view', 'create', 'edit', 'approve'], breakdowns: ['view', 'create', 'edit', 'approve'],
    inventory: ['view', 'create', 'edit', 'approve'], attendance: ['view', 'create', 'edit', 'approve'],
    reports: ['view', 'create', 'edit', 'approve'], settings: ['view', 'create', 'edit', 'approve'],
    technician_app: ['view', 'create', 'edit', 'approve']
  },
  Admin: {
    attendance_admin: ['view', 'create', 'edit', 'approve'], attendance_self: ['view', 'create', 'edit'],
    dashboard: ['view', 'create', 'edit', 'approve'], leads: ['view', 'create', 'edit', 'approve', 'delete'],
    quotations: ['view', 'create', 'edit', 'approve'], projects: ['view', 'create', 'edit', 'approve'],
    amc: ['view', 'create', 'edit', 'approve'], breakdowns: ['view', 'create', 'edit', 'approve'],
    inventory: ['view', 'create', 'edit', 'approve'], attendance: ['view', 'create', 'edit', 'approve'],
    reports: ['view', 'create', 'edit', 'approve'], settings: ['view', 'create', 'edit', 'approve'],
    technician_app: ['view', 'create', 'edit', 'approve']
  },
  'Sales Executive': {
    dashboard: ['view'], attendance_self: ['view', 'create', 'edit'], leads: ['view', 'create', 'edit', 'delete'], quotations: ['view', 'create', 'edit']
  },
  Accounts: { dashboard: ['view'], attendance_self: ['view', 'create', 'edit'], projects: ['view'], reports: ['view'] },
  'Purchase Manager': { dashboard: ['view'], attendance_self: ['view', 'create', 'edit'], inventory: ['view', 'create'] },
  'Store Manager': { dashboard: ['view'], attendance_self: ['view', 'create', 'edit'], inventory: ['view', 'create', 'edit', 'approve'] },
  'Project Manager': {
    dashboard: ['view'], attendance_admin: ['view', 'approve'], attendance_self: ['view', 'create', 'edit'], quotations: ['view'], projects: ['view', 'create', 'edit', 'approve'], reports: ['view']
  },
  'Site Supervisor': { dashboard: ['view'], attendance_self: ['view', 'create', 'edit'], projects: ['view', 'edit'] },
  'Service Manager': {
    attendance_admin: ['view', 'approve'], attendance_self: ['view', 'create', 'edit'],
    dashboard: ['view'], amc: ['view', 'create', 'edit', 'approve'],
    breakdowns: ['view', 'create', 'edit', 'approve'], reports: ['view']
  },
  Technician: { attendance_self: ['view', 'create', 'edit'], technician_app: ['view', 'create', 'edit'], breakdowns: ['view'] },
  HR: { dashboard: ['view'], attendance_admin: ['view', 'create', 'edit', 'approve'], attendance_self: ['view', 'create', 'edit'] }
};
