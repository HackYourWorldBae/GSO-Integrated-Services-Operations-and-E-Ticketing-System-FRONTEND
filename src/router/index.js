import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { cancelPendingRequests } from '@/api/client';

const showSwal = async (options) => {
  const { default: Swal } = await import('sweetalert2');
  return Swal.fire(options);
};
const LandingView = () => import('../views/LandingView.vue');
const LoginView = () => import('../views/auth/LoginView.vue');
const RegisterView = () => import('../views/auth/RegisterView.vue');
const ForgotPasswordView = () => import('../views/auth/ForgotPasswordView.vue');
const ResetPasswordView = () => import('../views/auth/ResetPasswordView.vue');

// Lazy-loaded route components for performance optimization & code splitting
const ServicesListView = () => import('../views/ServicesListView.vue');
const User_Dashboard = () => import('../views/dashboards/user/User_Dashboard.vue');
const FGMU_Dashboard = () => import('../views/dashboards/admin/fgmu/FGMU_Dashboard.vue');
const LEAU_Dashboard = () => import('../views/dashboards/admin/leau/LEAU_Dashboard.vue');

const SSU_Dashboard = () => import('../views/dashboards/admin/ssu/SSU_Dashboard.vue');
const SSU_SubmittedTickets = () => import('../views/dashboards/admin/ssu/SSU_SubmittedTickets.vue');
const SSU_InvestigatingTickets = () => import('../views/dashboards/admin/ssu/SSU_InvestigatingTickets.vue');
const SSU_IncidentTicketQueues = () => import('../views/dashboards/admin/ssu/SSU_IncidentTicketQueues.vue');
const SSU_CollabTickets = () => import('../views/dashboards/admin/ssu/SSU_CollabTickets.vue');
const SSU_TicketDispatch = () => import('../views/dashboards/admin/ssu/SSU_TicketDispatch.vue');
const Director_Dashboard = () => import('../views/dashboards/director/Director_Dashboard.vue');
const Director_Materials = () => import('../views/dashboards/director/Director_Materials.vue');
const Director_FGMU_TicketQueues = () => import('../views/dashboards/director/Director_FGMU_TicketQueues.vue');
const Director_LEAU_TicketQueues = () => import('../views/dashboards/director/Director_LEAU_TicketQueues.vue');
const Director_FGMU = () => import('../views/dashboards/director/Director_FGMU.vue');
const Director_LEAU = () => import('../views/dashboards/director/Director_LEAU.vue');
const Director_SSU = () => import('../views/dashboards/director/Director_SSU.vue');
const FormsView = () => import('../views/FormsView.vue');
const Main_Dashboard_Layout = () => import('../layouts/Main_Dashboard_Layout.vue');

const FGMU_DispatchedTickets = () => import('../views/dashboards/admin/fgmu/FGMU_DispatchedTickets.vue');
const LEAU_DispatchedTickets = () => import('../views/dashboards/admin/leau/LEAU_DispatchedTickets.vue');
const FGMU_TicketDispatch = () => import('../views/dashboards/admin/fgmu/FGMU_TicketDispatch.vue');
const LEAU_TicketDispatch = () => import('../views/dashboards/admin/leau/LEAU_TicketDispatch.vue');
const FGMU_ApprovedTickets = () => import('../views/dashboards/admin/fgmu/FGMU_ApprovedTickets.vue');
const LEAU_ApprovedTickets = () => import('../views/dashboards/admin/leau/LEAU_ApprovedTickets.vue');
const FGMU_ActiveTickets = () => import('../views/dashboards/admin/fgmu/FGMU_ActiveTickets.vue');
const LEAU_ActiveTickets = () => import('../views/dashboards/admin/leau/LEAU_ActiveTickets.vue');
const User_Tickets = () => import('../views/dashboards/user/User_Tickets.vue');
const User_Settings = () => import('../views/dashboards/user/User_Settings.vue');
const FGMU_Personnel = () => import('../views/dashboards/admin/fgmu/FGMU_Personnel.vue');
const LEAU_Personnel = () => import('../views/dashboards/admin/leau/LEAU_Personnel.vue');
const SSU_Personnel = () => import('../views/dashboards/admin/ssu/SSU_Personnel.vue');
const FGMU_InventoryManagement = () => import('../views/dashboards/admin/fgmu/FGMU_InventoryManagement.vue');
const LEAU_InventoryManagement = () => import('../views/dashboards/admin/leau/LEAU_InventoryManagement.vue');
const FGMU_Archives = () => import('../views/dashboards/admin/fgmu/FGMU_Archives.vue');
const LEAU_Archives = () => import('../views/dashboards/admin/leau/LEAU_Archives.vue');
const SSU_Archives = () => import('../views/dashboards/admin/ssu/SSU_Archives.vue');
const User_CompletedTickets = () => import('../views/dashboards/user/User_CompletedTickets.vue');
const Superadmin_Users = () => import('../views/dashboards/superadmin/Superadmin_Users.vue');
const Superadmin_VerificationQueue = () => import('../views/dashboards/superadmin/Superadmin_VerificationQueue.vue');
const Superadmin_AuditLogs = () => import('../views/dashboards/superadmin/Superadmin_AuditLogs.vue');
const Superadmin_AccountLogs = () => import('../views/dashboards/superadmin/Superadmin_AccountLogs.vue');
const Superadmin_Settings = () => import('../views/dashboards/superadmin/Superadmin_Settings.vue');
const Superadmin_SystemConfig = () => import('../views/dashboards/superadmin/Superadmin_SystemConfig.vue');
const Superadmin_Backup = () => import('../views/dashboards/superadmin/Superadmin_Backup.vue');
const Director_Settings = () => import('../views/dashboards/director/Director_Settings.vue');
const Admin_Settings = () => import('../views/dashboards/admin/Admin_Settings.vue');
const Admin_MyRequests = () => import('../views/dashboards/admin/Admin_MyRequests.vue');
const Personnel_Dashboard = () => import('../views/dashboards/personnel/Personnel_Dashboard.vue');
const Personnel_History = () => import('../views/dashboards/personnel/Personnel_History.vue');
const FGMU_MaterialsLibrary = () => import('../views/dashboards/admin/fgmu/FGMU_MaterialsLibrary.vue');
const LEAU_MaterialsLibrary = () => import('../views/dashboards/admin/leau/LEAU_MaterialsLibrary.vue');
const Director_SpecialHolidays = () => import('../views/dashboards/director/Director_SpecialHolidays.vue');

const router = createRouter({
  history: typeof window !== 'undefined' && typeof window.history !== 'undefined'
    ? createWebHistory(import.meta.env.BASE_URL)
    : createMemoryHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingView
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPasswordView
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: ResetPasswordView
    },
    {
      path: '/projects',
      redirect: '/'
    },
    {
      path: '/projects/archives',
      redirect: '/'
    },

    {
      path: '/services',
      name: 'services-list',
      component: ServicesListView,
      meta: { requiresAuth: true, permission: 'tickets.create', roles: ['student', 'employee', 'admin', 'director'] }
    },
    // Persistent Authenticated Dashboard Shell (F1: prevents remounting sidebar/header/modals on navigation)
    {
      path: '/_portal',
      component: Main_Dashboard_Layout,
      meta: { requiresAuth: true },
      children: [
    {
      path: '/user/dashboard',
      name: 'user-dashboard',
      component: User_Dashboard,
      meta: { requiresAuth: true, roles: ['student', 'employee', 'worker'] }
    },
    {
      path: '/user/tickets',
      name: 'user-tickets',
      component: User_Tickets,
      meta: { requiresAuth: true, roles: ['student', 'employee', 'worker'] }
    },
    {
      path: '/user/edit-profile',
      alias: ['/user/settings'],
      name: 'user-settings',
      component: User_Settings,
      meta: { requiresAuth: true, roles: ['student', 'employee', 'worker'] }
    },
    {
      path: '/user/completed-tickets',
      name: 'user-completed-tickets',
      component: User_CompletedTickets,
      meta: { requiresAuth: true, roles: ['student', 'employee', 'worker'] }
    },
    {
      path: '/personnel/dashboard',
      name: 'personnel-dashboard',
      component: Personnel_Dashboard,
      meta: { requiresAuth: true, roles: ['worker', 'admin', 'director', 'superadmin'] }
    },
    {
      path: '/personnel/history',
      alias: ['/personnel/completed-jobs', '/worker/history'],
      name: 'personnel-history',
      component: Personnel_History,
      meta: { requiresAuth: true, roles: ['worker', 'admin', 'director', 'superadmin'] }
    },
    {
      path: '/worker/dashboard',
      redirect: '/personnel/dashboard'
    },

    // Sub-unit Dashboards — FGMU Admin
    {
      path: '/admin/fgmu',
      name: 'fgmu-dashboard',
      component: FGMU_Dashboard,
      meta: { requiresAuth: true, roles: ['admin', 'staff'], unit: 'FGMU' }
    },
    {
      path: '/admin/fgmu/materials',
      alias: ['/admin/fgmu/common-materials', '/admin/fgmu/materials-library'],
      name: 'fgmu-admin-materials',
      component: FGMU_MaterialsLibrary,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'director', 'superadmin'], unit: 'FGMU' }
    },
    {
      path: '/admin/fgmu/queues',
      alias: ['/admin/fgmu/pending', '/admin/fgmu/pending-approvals'],
      name: 'fgmu-admin-queues',
      component: Director_FGMU_TicketQueues,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'director', 'superadmin'], unit: 'FGMU' }
    },
    {
      path: '/admin/fgmu/approved-tickets',
      name: 'fgmu-approved-tickets',
      component: FGMU_ApprovedTickets,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/fgmu/assign-workers',
      alias: ['/admin/fgmu/dispatch'],
      name: 'fgmu-assign-workers',
      component: FGMU_TicketDispatch,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/fgmu/dispatched',
      alias: ['/admin/fgmu/scheduled', '/admin/fgmu/scheduled-tickets'],
      name: 'fgmu-admin-dispatched',
      component: FGMU_DispatchedTickets,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/fgmu/active-tickets',
      alias: ['/admin/fgmu/active', '/admin/fgmu/active-dispatches'],
      name: 'fgmu-admin-active-tickets',
      component: FGMU_ActiveTickets,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/fgmu/personnel',
      name: 'fgmu-admin-personnel',
      component: FGMU_Personnel,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'personnel.manage' }
    },
    {
      path: '/admin/fgmu/inventory',
      name: 'fgmu-admin-inventory',
      component: FGMU_InventoryManagement,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'personnel.manage' }
    },
    {
      path: '/admin/fgmu/borrowing-dispatch',
      name: 'fgmu-borrowing-dispatch',
      redirect: to => ({ path: '/admin/fgmu/assign-workers', query: to.query }),
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/fgmu/borrowing',
      name: 'fgmu-borrowing-queue',
      redirect: to => {
        const tab = String(to.query?.tab || '').toLowerCase();
        if (tab === 'borrowed' || tab === 'overdue') {
          return { path: '/admin/fgmu/active-tickets', query: { tab: 'borrowed' } };
        }
        return { path: '/admin/fgmu/dispatched', query: { tab: 'borrowing' } };
      },
      meta: { requiresAuth: true, roles: ['admin'], unit: 'FGMU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/fgmu/my-requests',
      name: 'fgmu-my-requests',
      component: Admin_MyRequests,
      meta: { requiresAuth: true, roles: ['admin', 'staff'], unit: 'FGMU', permission: 'tickets.create' }
    },
    {
      path: '/admin/fgmu/archives',
      name: 'fgmu-admin-archives',
      component: FGMU_Archives,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'FGMU' }
    },
    {
      path: '/admin/fgmu/settings',
      name: 'fgmu-admin-settings',
      component: Admin_Settings,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'superadmin'], unit: 'FGMU' }
    },
    {
      path: '/admin/fgmu/announcements',
      redirect: '/admin/fgmu'
    },
    {
      path: '/admin/fgmu/project-archives',
      redirect: '/admin/fgmu/archives'
    },

    // Sub-unit Dashboards — LEAU Admin
    {
      path: '/admin/leau',
      name: 'leau-dashboard',
      component: LEAU_Dashboard,
      meta: { requiresAuth: true, roles: ['admin', 'staff'], unit: 'LEAU' }
    },
    {
      path: '/admin/leau/materials',
      alias: ['/admin/leau/common-materials', '/admin/leau/materials-library'],
      name: 'leau-admin-materials',
      component: LEAU_MaterialsLibrary,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'director', 'superadmin'], unit: 'LEAU' }
    },
    {
      path: '/admin/leau/queues',
      alias: ['/admin/leau/pending', '/admin/leau/pending-approvals'],
      name: 'leau-admin-queues',
      component: Director_LEAU_TicketQueues,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'director', 'superadmin'], unit: 'LEAU' }
    },
    {
      path: '/admin/leau/approved-tickets',
      name: 'leau-approved-tickets',
      component: LEAU_ApprovedTickets,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/leau/assign-workers',
      alias: ['/admin/leau/dispatch'],
      name: 'leau-assign-workers',
      component: LEAU_TicketDispatch,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/leau/dispatched',
      alias: ['/admin/leau/scheduled', '/admin/leau/scheduled-tickets'],
      name: 'leau-admin-dispatched',
      component: LEAU_DispatchedTickets,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/leau/active-tickets',
      alias: ['/admin/leau/active', '/admin/leau/active-dispatches'],
      name: 'leau-admin-active-tickets',
      component: LEAU_ActiveTickets,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/leau/personnel',
      name: 'leau-admin-personnel',
      component: LEAU_Personnel,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'personnel.manage' }
    },
    {
      path: '/admin/leau/inventory',
      name: 'leau-admin-inventory',
      component: LEAU_InventoryManagement,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'personnel.manage' }
    },
    {
      // Legacy URL — borrowing dispatch is unified into the Dispatch tickets page,
      // which switches to inventory assignment for borrowing requests.
      path: '/admin/leau/borrowing-dispatch',
      name: 'leau-borrowing-dispatch',
      redirect: to => ({ path: '/admin/leau/assign-workers', query: to.query }),
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'tickets.dispatch' }
    },
    {
      // Legacy URL — the Borrowing Queue page was folded into Scheduled Tickets
      // (awaiting pickup) and Active Tickets (borrowed / overdue).
      path: '/admin/leau/borrowing',
      name: 'leau-borrowing-queue',
      redirect: to => {
        const tab = String(to.query?.tab || '').toLowerCase();
        if (tab === 'borrowed' || tab === 'overdue') {
          return { path: '/admin/leau/active-tickets', query: { tab: 'borrowed' } };
        }
        return { path: '/admin/leau/dispatched', query: { tab: 'borrowing' } };
      },
      meta: { requiresAuth: true, roles: ['admin'], unit: 'LEAU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/leau/my-requests',
      name: 'leau-my-requests',
      component: Admin_MyRequests,
      meta: { requiresAuth: true, roles: ['admin', 'staff'], unit: 'LEAU', permission: 'tickets.create' }
    },
    {
      path: '/admin/leau/archives',
      name: 'leau-admin-archives',
      component: LEAU_Archives,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'LEAU' }
    },
    {
      path: '/admin/leau/settings',
      name: 'leau-admin-settings',
      component: Admin_Settings,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'superadmin'], unit: 'LEAU' }
    },
    {
      path: '/admin/leau/announcements',
      redirect: '/admin/leau'
    },
    {
      path: '/admin/leau/project-archives',
      redirect: '/admin/leau/archives'
    },

    // Sub-unit Dashboards — SSU Admin
    {
      path: '/admin/ssu',
      name: 'ssu-dashboard',
      component: SSU_Dashboard,
      meta: { requiresAuth: true, roles: ['admin', 'staff'], unit: 'SSU' }
    },
    {
      path: '/admin/ssu/submitted-tickets',
      alias: ['/admin/ssu/queues/submitted'],
      name: 'ssu-submitted-tickets',
      component: SSU_SubmittedTickets,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'SSU', permission: 'tickets.view_all' }
    },
    {
      path: '/admin/ssu/investigating-tickets',
      alias: ['/admin/ssu/queues/investigating'],
      name: 'ssu-investigating-tickets',
      component: SSU_InvestigatingTickets,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'SSU', permission: 'tickets.view_all' }
    },
    {
      path: '/admin/ssu/collab-tickets',
      alias: ['/admin/ssu/collaborations', '/admin/ssu/collab'],
      name: 'ssu-collab-tickets',
      component: SSU_CollabTickets,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'SSU', permission: 'tickets.view_all' }
    },
    {
      path: '/admin/ssu/assign-workers',
      alias: ['/admin/ssu/dispatch'],
      name: 'ssu-assign-workers',
      component: SSU_TicketDispatch,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'SSU', permission: 'tickets.dispatch' }
    },
    {
      path: '/admin/ssu/dispatched',
      redirect: to => ({ path: '/admin/ssu/collab-tickets', query: { tab: 'dispatched', ...to.query } })
    },
    {
      path: '/admin/ssu/approved-tickets',
      alias: ['/admin/ssu/approved'],
      redirect: to => ({ path: '/admin/ssu/collab-tickets', query: { tab: 'approved', ...to.query } })
    },
    {
      path: '/admin/ssu/queues',
      redirect: '/admin/ssu/submitted-tickets'
    },
    {
      path: '/admin/ssu/queues/incidents',
      alias: ['/admin/ssu/incident-queues'],
      name: 'ssu-incident-queues',
      component: SSU_IncidentTicketQueues,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'SSU', permission: 'tickets.view_all' }
    },
    {
      path: '/admin/ssu/personnel',
      name: 'ssu-admin-personnel',
      component: SSU_Personnel,
      meta: { requiresAuth: true, roles: ['admin'], unit: 'SSU', permission: 'personnel.manage' }
    },
    {
      path: '/admin/ssu/my-requests',
      name: 'ssu-my-requests',
      component: Admin_MyRequests,
      meta: { requiresAuth: true, roles: ['admin', 'staff'], unit: 'SSU', permission: 'tickets.create' }
    },
    {
      path: '/admin/ssu/archives',
      name: 'ssu-admin-archives',
      component: SSU_Archives,
      meta: { requiresAuth: true, roles: ['admin', 'director', 'superadmin'], unit: 'SSU' }
    },
    {
      path: '/admin/ssu/settings',
      name: 'ssu-admin-settings',
      component: Admin_Settings,
      meta: { requiresAuth: true, roles: ['admin', 'staff', 'superadmin'], unit: 'SSU' }
    },
    {
      path: '/admin/my-requests',
      redirect: to => {
        let unit = 'fgmu';
        try {
          const raw = (typeof localStorage !== 'undefined' ? localStorage.getItem('auth') : null) ||
                      (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('auth') : null);
          if (raw) {
            const parsed = JSON.parse(raw);
            const user = parsed.user || parsed;
            const u = (user.unit_code || '').toLowerCase();
            if (['fgmu', 'leau', 'ssu'].includes(u)) unit = u;
          }
        } catch { /* noop */ }
        return { path: `/admin/${unit}/my-requests`, query: to.query };
      }
    },
    {
      path: '/admin/settings',
      redirect: _to => {
        let unit = 'fgmu';
        try {
          const raw = (typeof localStorage !== 'undefined' ? localStorage.getItem('auth') : null) ||
                      (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('auth') : null);
          if (raw) {
            const parsed = JSON.parse(raw);
            const user = parsed.user || parsed;
            const uId = Number(user.unit_id || 0);
            if (uId === 2) unit = 'leau';
            else if (uId === 3) unit = 'ssu';
            else if (user.unit_code) unit = String(user.unit_code).toLowerCase();
          }
        } catch { /* storage unavailable or malformed */ }
        return `/admin/${unit}/settings`;
      }
    },

    // Superadmin Portal
    {
      path: '/superadmin',
      redirect: '/superadmin/users'
    },
    {
      path: '/superadmin/dashboard',
      redirect: '/superadmin/users'
    },
    {
      path: '/superadmin/users',
      name: 'superadmin-users',
      component: Superadmin_Users,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/queues',
      alias: ['/superadmin/verification', '/superadmin/verification-queue', '/superadmin/user-queues'],
      name: 'superadmin-user-queues',
      component: Superadmin_VerificationQueue,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/logs',
      name: 'superadmin-logs',
      component: Superadmin_AuditLogs,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/account-logs',
      name: 'superadmin-account-logs',
      component: Superadmin_AccountLogs,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/settings',
      name: 'superadmin-settings',
      component: Superadmin_Settings,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/system-config',
      name: 'superadmin-system-config',
      component: Superadmin_SystemConfig,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/backups',
      name: 'superadmin-backups',
      component: Superadmin_Backup,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },

    // Director Dashboards & Unit Ticket Overview
    {
      path: '/director',
      redirect: '/director/dashboard'
    },
    {
      path: '/director/dashboard',
      name: 'director-dashboard',
      component: Director_Dashboard,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'] }
    },
    {
      path: '/director/holidays',
      alias: ['/director/special-holidays', '/director/calendar-holidays', '/director/non-working-days'],
      name: 'director-special-holidays',
      component: Director_SpecialHolidays,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'] }
    },
    {
      path: '/director/materials',
      name: 'director-materials',
      component: Director_Materials,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], permission: 'reports.view' }
    },
    {
      path: '/director/my-requests',
      name: 'director-my-requests',
      component: Admin_MyRequests,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], permission: 'tickets.create' }
    },
    {
      path: '/director/fgmu/queues',
      alias: ['/director/queues/fgmu'],
      name: 'director-fgmu-ticket-queues',
      component: Director_FGMU_TicketQueues,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], unit: 'FGMU', permission: 'tickets.view_all' }
    },
    {
      path: '/director/leau/queues',
      alias: ['/director/queues/leau'],
      name: 'director-leau-ticket-queues',
      component: Director_LEAU_TicketQueues,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], unit: 'LEAU', permission: 'tickets.view_all' }
    },
    {
      path: '/director/ssu/queues',
      alias: ['/director/queues/ssu'],
      name: 'director-ssu-ticket-queues',
      component: SSU_IncidentTicketQueues,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], unit: 'SSU', permission: 'tickets.view_all' }
    },
    {
      path: '/director/fgmu',
      name: 'director-fgmu',
      component: Director_FGMU,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], permission: 'reports.view' }
    },
    {
      path: '/director/leau',
      name: 'director-leau',
      component: Director_LEAU,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], permission: 'reports.view' }
    },
    {
      path: '/director/ssu',
      name: 'director-ssu',
      component: Director_SSU,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'], permission: 'reports.view' }
    },
    {
      path: '/director/queues',
      redirect: '/director/fgmu/queues'
    },
    {
      path: '/director/organizational-chart',
      redirect: '/director/dashboard'
    },
    {
      path: '/director/org-chart',
      redirect: '/director/dashboard'
    },
    {
      path: '/director/settings',
      name: 'director-settings',
      component: Director_Settings,
      meta: { requiresAuth: true, roles: ['director', 'superadmin'] }
    },
    {
      path: '/director/operations',
      redirect: '/director/dashboard'
    },

    // Dispatcher Dashboards — Redirect to unified Admin & Operations portal
    {
      path: '/dispatcher/fgmu',
      redirect: '/admin/fgmu'
    },
    {
      path: '/dispatcher/fgmu/dispatch',
      redirect: to => ({ path: '/admin/fgmu/dispatch', query: to.query })
    },
    {
      path: '/dispatcher/fgmu/workers',
      redirect: to => ({ path: '/admin/fgmu/personnel', query: to.query })
    },
    {
      path: '/dispatcher/fgmu/dispatched',
      redirect: to => ({ path: '/admin/fgmu/dispatched', query: to.query })
    },
    {
      path: '/dispatcher/fgmu/active-tickets',
      redirect: to => ({ path: '/admin/fgmu/active-tickets', query: to.query })
    },
    {
      path: '/dispatcher/fgmu/archives',
      redirect: '/admin/fgmu/archives'
    },
    {
      path: '/dispatcher/fgmu/project-archives',
      redirect: '/admin/fgmu/archives'
    },

    // Dispatcher Dashboards — LEAU Redirects
    {
      path: '/dispatcher/leau',
      redirect: '/admin/leau'
    },
    {
      path: '/dispatcher/leau/dispatch',
      redirect: to => ({ path: '/admin/leau/dispatch', query: to.query })
    },
    {
      path: '/dispatcher/leau/workers',
      redirect: to => ({ path: '/admin/leau/personnel', query: to.query })
    },
    {
      path: '/dispatcher/leau/dispatched',
      redirect: to => ({ path: '/admin/leau/dispatched', query: to.query })
    },
    {
      path: '/dispatcher/leau/active-tickets',
      redirect: to => ({ path: '/admin/leau/active-tickets', query: to.query })
    },
    {
      path: '/dispatcher/leau/archives',
      redirect: '/admin/leau/archives'
    },
    {
      path: '/dispatcher/leau/project-archives',
      redirect: '/admin/leau/archives'
    },
      ]
    },

    // Service Intake Forms
    {
      path: '/services/forms',
      name: 'services-forms',
      component: FormsView,
      meta: { requiresAuth: true, permission: 'tickets.create', roles: ['student', 'employee', 'admin', 'director'] }
    }
  ]
});

// Canonical home route for each role and unit association
export const getCanonicalHomeRoute = (userRole, userUnit) => {
  const r = String(userRole || '').toLowerCase();
  if (r === 'superadmin') {
    return '/superadmin/users';
  }
  if (r === 'director') {
    return '/director/dashboard';
  }
  if (r === 'worker') {
    return '/personnel/dashboard';
  }
  if (r === 'admin' || r === 'staff') {
    const u = String(userUnit || 'fgmu').toLowerCase();
    if (['fgmu', 'leau', 'ssu'].includes(u)) {
      return `/admin/${u}`;
    }
    return '/admin/fgmu';
  }
  // student, employee, or any other authenticated user
  return '/user/dashboard';
};

// Global Navigation Guard — enforce authentication, strict role-based authorization, and sub-unit scoping
export const checkRouteAccess = (to, from, next) => {
  // Performance: abort stale in-flight GETs from the previous tab so rapid
  // sidebar switching never piles up overlapping requests/retries.
  // Skip on the very first load (from.name == null) to avoid cancelling boot fetches.
  if (from?.name && to.path !== from.path) {
    try {
      cancelPendingRequests();
    } catch {
      // Non-fatal — navigation must never be blocked by cancellation
    }
  }

  const authStore = useAuthStore();
  let user = null;
  let role = null;
  let unit = '';
  const unitMap = { 1: 'FGMU', 2: 'LEAU', 3: 'SSU' };

  if (authStore.sessionVerified) {
    user = authStore.user || null;
    role = authStore.role || user?.role || null;
    unit = String(user?.unit_code || user?.unit || unitMap[user?.unit_id] || '').toUpperCase();
  } else {
    try {
      const raw = (typeof localStorage !== 'undefined' ? localStorage.getItem('auth') : null) ||
                  (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('auth') : null);
      if (raw) {
        const stored = JSON.parse(raw);
        user  = stored?.user  || stored?.state?.user  || null;
        role  = stored?.role  || stored?.state?.role  || user?.role || null;
        unit  = String(user?.unit_code || user?.unit || unitMap[user?.unit_id] || '').toUpperCase();
      }
    } catch {
      if (typeof localStorage !== 'undefined') localStorage.removeItem('auth');
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('auth');
    }

    if (!user) {
      user = authStore.user || null;
      role = authStore.role || user?.role || null;
      unit = String(user?.unit_code || user?.unit || unitMap[user?.unit_id] || '').toUpperCase();
    }
  }

  // Safe redirect helper that avoids infinite loops
  const redirectToHome = () => {
    const home = getCanonicalHomeRoute(role, unit);
    if (to.path === home) {
      return next();
    }
    return next(home);
  };

  // 1. Prevent already-authenticated users from re-visiting login, register, or recovery pages
  const authRoutes = ['login', 'register', 'forgot-password', 'reset-password'];
  if (authRoutes.includes(to.name) && user && role) {
    return redirectToHome();
  }

  // 2. Identify whether target route is protected
  const normalizedPath = to.path.toLowerCase().replace(/\/+$/, '') || '/';
  const isProtectedPath =
    normalizedPath.startsWith('/admin') ||
    normalizedPath.startsWith('/director') ||
    normalizedPath.startsWith('/superadmin') ||
    normalizedPath.startsWith('/user') ||
    normalizedPath.startsWith('/services') ||
    normalizedPath.startsWith('/dispatcher') ||
    normalizedPath.startsWith('/personnel') ||
    normalizedPath.startsWith('/worker');

  const requiresAuth = Boolean(to.meta?.requiresAuth || isProtectedPath);

  if (requiresAuth) {
    if (typeof window !== 'undefined' && window.__gso_session_superseded) {
      return next({ name: 'login' });
    }

    if (!user || !role) {
      return next({ name: 'login', query: { redirect: to.fullPath } });
    }

    const authStore = useAuthStore();
    if (!authStore.user && user) {
      authStore.user = user;
    }
    if (!authStore.role && role) {
      authStore.role = role;
    }
    if ((!authStore.permissions || authStore.permissions.length === 0) && user?.permissions) {
      authStore.permissions = user.permissions;
    }
    const normalizedRole = String(role).toLowerCase();

    // 2.1 Identity Verification Gate for Ticket Intake
    // Unverified users can browse their dashboard/settings, but cannot create tickets
    if (normalizedPath === '/services' || normalizedPath.startsWith('/services/forms')) {
      const isVerified = user.is_verified === 1 || user.is_verified === true || user.is_verified === '1';
      if (!isVerified) {
        showSwal({
          icon: 'warning',
          title: 'Account Verification Pending',
          text: 'Your uploaded ID is currently being reviewed by the System Administrator. You will be able to submit service requests once verified.',
          confirmButtonColor: '#059669',
        });
        return redirectToHome();
      }
    }

    // 2.2 System Admin Domain Guard (/superadmin/*)
    // ONLY System Admin is allowed to access any system admin portal views
    if (normalizedPath.startsWith('/superadmin')) {
      if (normalizedRole !== 'superadmin') {
        console.warn(`[Router Guard] Access denied to ${to.path}. Role '${role}' lacks system admin authority.`);
        return redirectToHome();
      }
    }

    // 2.3 Director Domain Guard (/director/*)
    // ONLY Director and Superadmin (or Director in Acting Unit Head mode) are allowed to access director portal views
    if (normalizedPath.startsWith('/director')) {
      const isDirectorAuthority =
        normalizedRole === 'director' ||
        normalizedRole === 'superadmin' ||
        Boolean(user?.is_acting_head) ||
        user?.original_role === 'director';

      if (!isDirectorAuthority) {
        console.warn(`[Router Guard] Access denied to ${to.path}. Role '${role}' lacks executive director privileges.`);
        return redirectToHome();
      }
    }

    // 2.4 Sub-Unit Admin Domain Guard (/admin/*)
    if (normalizedPath.startsWith('/admin')) {
      // End-users (students, employees, workers) cannot access any admin pages
      if (['student', 'employee', 'worker'].includes(normalizedRole)) {
        console.warn(`[Router Guard] Access denied to ${to.path}. End-user role '${role}' cannot access admin views.`);
        return redirectToHome();
      }

      // Director access within /admin: Director only allowed on specific oversight views
      if (normalizedRole === 'director') {
        const isDirectorAllowedAdminRoute =
          Boolean(to.meta?.roles?.includes('director')) ||
          normalizedPath.endsWith('/archives') ||
          normalizedPath.startsWith('/admin/ssu/submitted') ||
          normalizedPath.startsWith('/admin/ssu/investigating') ||
          normalizedPath.startsWith('/admin/ssu/collab') ||
          normalizedPath.startsWith('/admin/ssu/queues');

        if (!isDirectorAllowedAdminRoute) {
          console.warn(`[Router Guard] Access denied to ${to.path}. Director cannot access sub-unit operational dispatch/personnel tools.`);
          return redirectToHome();
        }
      }

      // Unit Admin / Staff: strictly enforce unit association (FGMU, LEAU, SSU)
      if (normalizedRole === 'admin' || normalizedRole === 'staff') {
        let routeUnit = '';
        if (normalizedPath.startsWith('/admin/fgmu')) routeUnit = 'FGMU';
        else if (normalizedPath.startsWith('/admin/leau')) routeUnit = 'LEAU';
        else if (normalizedPath.startsWith('/admin/ssu')) routeUnit = 'SSU';
        else if (to.meta?.unit) routeUnit = String(to.meta.unit).toUpperCase();

        if (routeUnit && unit !== routeUnit) {
          console.warn(`[Router Guard] Jurisdiction mismatch for ${to.path}. Admin unit is '${unit}', but route requires '${routeUnit}'.`);
          return redirectToHome();
        }
      }
    }

    // 2.5 End-User Domain Guard (/user/*)
    // Client personal pages are for students, employees, and workers (and superadmin)
    if (normalizedPath.startsWith('/user')) {
      if (normalizedRole === 'admin' || normalizedRole === 'staff' || normalizedRole === 'director') {
        console.warn(`[Router Guard] Redirecting administrative role '${role}' from end-user portal to respective workspace.`);
        return redirectToHome();
      }
    }

    // 3. Route Meta Roles Check (if route specifies explicit roles)
    if (to.meta?.roles && Array.isArray(to.meta.roles)) {
      const isRoleAllowed =
        to.meta.roles.includes(normalizedRole) ||
        (Boolean(user?.is_acting_head) && to.meta.roles.includes('director'));

      if (normalizedRole !== 'superadmin' && !isRoleAllowed) {
        console.warn(`[Router Guard] Access denied to ${to.path}. Required roles: ${to.meta.roles.join(', ')}. Current role: ${role}`);
        return redirectToHome();
      }
    }

    // 4. Route Meta Unit Check (if route specifies explicit unit)
    if (to.meta?.unit && normalizedRole !== 'superadmin') {
      const targetUnit = String(to.meta.unit).toUpperCase();
      const isDirectorPermitted = normalizedRole === 'director' && to.meta?.roles?.includes('director');
      if (!isDirectorPermitted && unit !== targetUnit) {
        console.warn(`[Router Guard] Unit mismatch for ${to.path}. Required unit: ${targetUnit}. Current unit: ${unit}`);
        return redirectToHome();
      }
    }

    // 5. Capability Permission Check (if route specifies explicit permission)
    if (to.meta?.permission && normalizedRole !== 'superadmin') {
      if (!authStore.hasPermission(to.meta.permission)) {
        console.warn(`[Router Guard] Access denied to ${to.path}. Missing required capability: ${to.meta.permission}`);
        return redirectToHome();
      }
    }
  }

  next();
};

router.beforeEach(async (to, from, next) => {
  // M3: Verify persisted auth state with backend ONCE on boot before trusting localStorage
  if (typeof window !== 'undefined' && !window.__gso_session_superseded) {
    const authStore = useAuthStore();
    if (!authStore.sessionVerified) {
      let hasPersistedSession = Boolean(authStore.user && authStore.role);
      if (!hasPersistedSession) {
        try {
          const raw = (typeof localStorage !== 'undefined' ? localStorage.getItem('auth') : null) ||
                      (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('auth') : null);
          if (raw) {
            const parsed = JSON.parse(raw);
            hasPersistedSession = Boolean(parsed?.user || parsed?.state?.user);
          }
        } catch {
          hasPersistedSession = false;
        }
      }

      const isProtectedAttempt =
        Boolean(to.meta?.requiresAuth) ||
        ['admin', 'director', 'superadmin', 'user', 'services', 'dispatcher', 'personnel', 'worker'].some((seg) =>
          to.path.toLowerCase().startsWith(`/${seg}`)
        );

      if (hasPersistedSession || isProtectedAttempt) {
        await authStore.checkAuth();
      }
    }
  }

  return checkRouteAccess(to, from, next);
});

// Listen for Session Superseded (Single Session Per User Enforcement)
if (typeof window !== 'undefined') {
  let isNotifyingSuperseded = false;

  window.addEventListener('auth:session-superseded', () => {
    window.__gso_session_superseded = true;

    // Clear client-side session cache immediately
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
      localStorage.removeItem('permissions');
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('auth');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('permissions');
    }

    // Cleanly reset Pinia auth store state and stop heartbeat
    try {
      const authStore = useAuthStore();
      authStore.user  = null;
      authStore.role  = null;
      authStore.token = null;
      if (typeof authStore.stopSessionHeartbeat === 'function') {
        authStore.stopSessionHeartbeat();
      }
    } catch {
      // Pinia might not be ready in edge cases
    }

    if (!isNotifyingSuperseded) {
      isNotifyingSuperseded = true;
      showSwal({
        icon: 'warning',
        title: 'Session Ended',
        html: `
          <div style="text-align: center; color: #1e293b; font-size: 15px; line-height: 1.5; padding: 6px 0;">
            <p style="margin: 0; font-weight: 600;">
              You were signed out because your account logged in from another device.
            </p>
          </div>
        `,
        confirmButtonColor: '#059669',
        confirmButtonText: 'Log In Again',
        allowOutsideClick: false,
        allowEscapeKey: false,
        backdrop: 'rgba(15, 23, 42, 0.75)',
        customClass: {
          popup: 'rounded-3xl shadow-2xl p-6 border border-slate-100',
          confirmButton: 'px-6 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-emerald-600/20 transition-all hover:brightness-105',
        }
      }).then(() => {
        isNotifyingSuperseded = false;
        window.__gso_session_superseded = false;
        if (router.currentRoute.value && router.currentRoute.value.name !== 'login') {
          router.push({ name: 'login' });
        }
      });
    }
  });

  // Listen for generic 401 Unauthorized API interceptor events
  window.addEventListener('auth:unauthorized', (event) => {
    // If a session-superseded notice is already active, suppress generic unauthorized redirects
    if (window.__gso_session_superseded || isNotifyingSuperseded) return;

    // Ignore 401s that originate from the login or 2FA setup verification endpoints
    const requestUrl = event.detail?.config?.url || '';
    if (requestUrl.includes('auth/login') || requestUrl.includes('auth/2fa')) return;

    // Only clear and redirect if a session state actually existed
    const hadUser = (() => {
      try {
        const raw = JSON.parse(
          (typeof localStorage !== 'undefined' ? localStorage.getItem('auth') : null) ||
          (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('auth') : null) ||
          '{}'
        );
        return !!(raw?.user || raw?.state?.user);
      } catch { return false; }
    })();

    if (!hadUser) return;

    // Clear session and redirect to login
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
      localStorage.removeItem('permissions');
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('auth');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('permissions');
    }

    try {
      const authStore = useAuthStore();
      authStore.user  = null;
      authStore.role  = null;
      authStore.token = null;
      if (typeof authStore.stopSessionHeartbeat === 'function') {
        authStore.stopSessionHeartbeat();
      }
    } catch { /* Pinia store may not be ready during early logout */ }

    if (router.currentRoute.value && router.currentRoute.value.name !== 'login') {
      router.push({ name: 'login' });
    }
  });

  // Listen for Cross-Tab Logout Event (Single Active Identity per Browser Profile)
  window.addEventListener('auth:cross-tab-logout', () => {
    if (window.__gso_session_superseded || isNotifyingSuperseded) return;

    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
      localStorage.removeItem('permissions');
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('auth');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('permissions');
    }

    if (router.currentRoute.value && router.currentRoute.value.name !== 'login') {
      router.push({ name: 'login' });
      showSwal({
        icon: 'info',
        title: 'Signed Out',
        text: 'You have been signed out because your session was logged out in another tab.',
        confirmButtonColor: '#059669',
        confirmButtonText: 'OK',
        timer: 4000,
        timerProgressBar: true,
      });
    }
  });

  // Listen for Cross-Tab Session Changed Event (Multi-tab role / identity synchronization)
  window.addEventListener('auth:session-changed', (event) => {
    const detail = event?.detail || {};
    const newRole = detail.newRole || '';
    const newUser = detail.newUser || detail.user;
    const unitMap = { 1: 'FGMU', 2: 'LEAU', 3: 'SSU' };
    const unit = String(newUser?.unit_code || newUser?.unit || unitMap[newUser?.unit_id] || '').toUpperCase();

    const homeRoute = getCanonicalHomeRoute(newRole, unit);
    const currentRoute = router.currentRoute.value;
    const currentPath = currentRoute?.path || '/';

    // If currently on an unauthenticated route, navigate to dashboard
    const authRoutes = ['login', 'register', 'forgot-password', 'reset-password'];
    if (authRoutes.includes(currentRoute?.name)) {
      router.push(homeRoute);
      return;
    }

    // Check if the route is valid for the new role
    const isStillAuthorized = (() => {
      if (newRole === 'superadmin') return true;
      if (currentPath.startsWith('/superadmin') && newRole !== 'superadmin') return false;
      if (currentPath.startsWith('/director') && !['director', 'superadmin'].includes(newRole) && !newUser?.is_acting_head) return false;
      if (currentPath.startsWith('/admin') && ['student', 'employee', 'worker'].includes(newRole)) return false;
      if (currentPath.startsWith('/user') && ['admin', 'staff', 'director'].includes(newRole)) return false;
      return true;
    })();

    if (!isStillAuthorized) {
      showSwal({
        icon: 'info',
        title: 'Account Switched',
        text: `Your active account was changed in another tab. Redirecting to your ${newRole} dashboard...`,
        confirmButtonColor: '#059669',
        timer: 3500,
        timerProgressBar: true,
      });
      router.push(homeRoute);
    } else {
      router.replace({ path: currentPath, query: { ...currentRoute.query, _sync: Date.now() } });
    }
  });
}

// Auto-recover from dynamic import chunk failures when a new deployment invalidates old chunk hashes
router.onError((error, to) => {
  const isDynamicImportError =
    error?.message?.includes('Failed to fetch dynamically imported module') ||
    error?.message?.includes('Importing a module script failed') ||
    error?.message?.includes('Expected a JavaScript-or-Wasm module script');

  if (isDynamicImportError) {
    console.warn('New deployment detected, reloading page to fetch latest code bundle...', error);
    if (to?.fullPath) {
      window.location.href = to.fullPath;
    } else {
      window.location.reload();
    }
  }
});

export default router;