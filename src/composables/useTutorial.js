import { ref, computed } from 'vue';
import router from '@/router';
import { useAuthStore } from '@/stores/auth';
const isTutorialModalOpen = ref(false);
const activePageId = ref('');
const isTourActive = ref(false);
const activeTourSteps = ref([]);
const activeTourPage = ref(null);
const isCatalogLoading = ref(false);
const catalogModule = ref(null);

let _catalogPromise = null;
const loadCatalog = async () => {
  if (catalogModule.value) return catalogModule.value;
  if (!_catalogPromise) {
    isCatalogLoading.value = true;
    _catalogPromise = import('@/constants/pageGuidesCatalog')
      .then((mod) => {
        catalogModule.value = mod;
        return mod;
      })
      .finally(() => {
        isCatalogLoading.value = false;
      });
  }
  return _catalogPromise;
};

/**
 * Global cleanup to remove any lingering pinpoint highlight classes across the DOM
 */
export const cleanupTourHighlights = () => {
  if (typeof document === 'undefined') return;
  const elements = document.querySelectorAll('.tour-pinpoint-target');
  elements.forEach((el) => {
    el.classList.remove('tour-pinpoint-target');
  });
};

export function useTutorial() {
  const authStore = useAuthStore();

  /**
   * Determine the current role strictly from the logged-in session
   */
  const currentRole = computed(() => {
    const rawRole = (authStore.role || authStore.user?.role || '').toLowerCase();
    if (rawRole === 'superadmin') return 'superadmin';
    if (rawRole === 'director') return 'director';
    if (rawRole === 'admin' || rawRole === 'staff') return 'admin';
    if (rawRole === 'worker' || rawRole === 'personnel') return 'worker';
    return 'requestor';
  });

  /**
   * Determine unit code for admin (FGMU, LEAU, SSU)
   */
  const currentUnitCode = computed(() => {
    const currentPath = router.currentRoute?.value?.path || '';
    if (currentPath.includes('/admin/fgmu')) return 'fgmu';
    if (currentPath.includes('/admin/leau')) return 'leau';
    if (currentPath.includes('/admin/ssu')) return 'ssu';
    const u = (authStore.user?.unit_code || '').toLowerCase();
    if (u === 'fgmu' || u === 'leau' || u === 'ssu') return u;
    if (authStore.user?.unit_id === 1) return 'fgmu';
    if (authStore.user?.unit_id === 2) return 'leau';
    if (authStore.user?.unit_id === 3) return 'ssu';
    return 'fgmu';
  });

  /**
   * Active role data with comprehensive page guides from the user manual
   */
  const activeRoleData = computed(() => {
    const roleKey = currentRole.value;
    const mod = catalogModule.value;

    if (!mod) {
      return {
        roleKey,
        roleLabel: 'GSO Portal Guide',
        roleIcon: '📘',
        roleBadge: roleKey.toUpperCase(),
        roleSummary: 'Loading user manual...',
        pages: []
      };
    }

    const {
      pageGuidesCatalog,
      createUnitAdminDashboardGuide,
      createUnitAdminMyRequestsGuide,
      createUnitAdminQueuesGuide,
      createUnitAdminApprovedGuide,
      createUnitAdminDispatchGuide,
      createUnitAdminDispatchedGuide,
      createUnitAdminActiveGuide,
      createUnitAdminPersonnelGuide,
      createUnitAdminInventoryGuide,
      createUnitAdminMaterialsGuide,
      createUnitAdminCollabGuide,
      createUnitAdminArchivesGuide,
      createUnitAdminSettingsGuide
    } = mod;

    if (roleKey === 'admin') {
      const unit = currentUnitCode.value;
      const unitLabels = {
        fgmu: { label: 'Facilities & Grounds Management Unit (FGMU)', icon: '🛠️' },
        leau: { label: 'Landscaping & Environmental Aesthetics Unit (LEAU)', icon: '🌿' },
        ssu: { label: 'Safety & Security Services Unit (SSU)', icon: '🛡️' }
      };
      const info = unitLabels[unit] || unitLabels.fgmu;

      // Construct pages specifically for FGMU, LEAU, or SSU
      let pages = [];
      if (unit === 'ssu') {
        pages = [
          createUnitAdminDashboardGuide('ssu'),
          createUnitAdminMyRequestsGuide('ssu'), // My Service Requests
          createUnitAdminQueuesGuide('ssu'), // Submitted Incidents
          createUnitAdminActiveGuide('ssu'), // Under Investigation
          createUnitAdminCollabGuide('ssu'), // SSU Collab Tickets
          createUnitAdminDispatchGuide('ssu'), // Dispatch Tickets
          createUnitAdminPersonnelGuide('ssu'), // Security Personnel
          createUnitAdminArchivesGuide('ssu'), // Archived Incidents
          createUnitAdminSettingsGuide('ssu') // SSU Settings
        ];
      } else {
        // FGMU & LEAU
        pages = [
          createUnitAdminDashboardGuide(unit),
          createUnitAdminMyRequestsGuide(unit), // My Service Requests
          createUnitAdminQueuesGuide(unit),
          createUnitAdminApprovedGuide(unit),
          createUnitAdminDispatchGuide(unit),
          createUnitAdminDispatchedGuide(unit),
          createUnitAdminActiveGuide(unit),
          createUnitAdminPersonnelGuide(unit),
          createUnitAdminInventoryGuide(unit),
          createUnitAdminMaterialsGuide(unit),
          createUnitAdminArchivesGuide(unit),
          createUnitAdminSettingsGuide(unit)
        ];
      }

      return {
        roleKey: 'admin',
        roleLabel: info.label,
        roleIcon: info.icon,
        roleBadge: `${unit.toUpperCase()} Operations`,
        roleSummary: `Guide for ${unit.toUpperCase()} administrators to manage tickets, staff, and unit operations.`,
        pages
      };
    }

    return pageGuidesCatalog[roleKey] || pageGuidesCatalog.requestor;
  });

  /**
   * Helper to normalize route paths for clean matching
   */
  const normalizeRoutePath = (path) => {
    if (!path) return '';
    return path.toLowerCase().replace(/\/$/, '');
  };

  /**
   * List of all available pages for the current dashboard
   */
  const availablePages = computed(() => {
    return activeRoleData.value.pages || [];
  });

  /**
   * Active page data resolved from user selection or current route
   */
  const activePageData = computed(() => {
    const pages = availablePages.value;
    const currentPath = normalizeRoutePath(router.currentRoute?.value?.path || '');

    if (activePageId.value) {
      const found = pages.find(p => p.id === activePageId.value);
      if (found) return found;
    }

    // Match by longest matching route prefix
    const matched = pages
      .filter(p => {
        const normPage = normalizeRoutePath(p.route);
        return currentPath === normPage || currentPath.startsWith(normPage + '/') || (normPage && currentPath.includes(normPage));
      })
      .sort((a, b) => b.route.length - a.route.length)[0];

    return matched || pages[0] || null;
  });

  /**
   * Explicitly set active page for the guide modal
   */
  const selectPage = (pageId) => {
    activePageId.value = pageId;
  };

  /**
   * Open tutorial confirmation modal, lazily loading the 211 KB catalog on first open.
   */
  const openTutorialModal = async (targetPageId = null) => {
    isTutorialModalOpen.value = true;
    await loadCatalog();

    const pages = availablePages.value;
    const currentPath = normalizeRoutePath(router.currentRoute?.value?.path || '');

    if (targetPageId) {
      activePageId.value = targetPageId;
    } else {
      const matched = pages
        .filter(p => {
          const normPage = normalizeRoutePath(p.route);
          return currentPath === normPage || currentPath.startsWith(normPage + '/') || (normPage && currentPath.includes(normPage));
        })
        .sort((a, b) => b.route.length - a.route.length)[0];

      activePageId.value = matched ? matched.id : (pages[0]?.id || '');
    }
  };

  const closeTutorialModal = () => {
    isTutorialModalOpen.value = false;
  };

  /**
   * End or close the active interactive tour
   */
  const endTour = () => {
    cleanupTourHighlights();
    isTourActive.value = false;
    activeTourSteps.value = [];
    activeTourPage.value = null;
  };

  /**
   * Launch interactive tour with v-onboarding for the active page
   */
  const startPageTour = async (pageId = null) => {
    cleanupTourHighlights();
    await loadCatalog();
    const targetId = pageId || activePageId.value;
    const page = availablePages.value.find(p => p.id === targetId) || activePageData.value;

    closeTutorialModal();

    if (!page) return;

    // If user is not on this page route, navigate first
    const currentPath = normalizeRoutePath(router.currentRoute?.value?.path || '');
    const targetRoute = normalizeRoutePath(page.route);
    if (targetRoute && currentPath !== targetRoute && !currentPath.startsWith(targetRoute)) {
      await router.push(page.route);
      await new Promise(resolve => setTimeout(resolve, 450));
    }

    const rawSteps = page.tourSteps || [
      { element: '#tour-main-workspace', title: page.name, desc: page.summary }
    ];

    // Format steps for v-onboarding with deterministic target pinpointing & content-first resolution
    const formattedSteps = rawSteps.map(s => {
      const targetSelector = s.element || '#tour-page-header';

      return {
        attachTo: {
          element: () => {
            let el = null;
            if (targetSelector) {
              const candidates = targetSelector.split(',').map(sel => sel.trim()).filter(Boolean);

              // 1. First pass: try non-navbar candidates in order
              for (const cand of candidates) {
                if (candidates.length > 1 && (cand === '#tour-page-header' || cand === '[data-tour="admin-page-header"]')) {
                  continue;
                }
                try {
                  const found = document.querySelector(cand);
                  if (found && (found.offsetWidth > 0 || found.offsetHeight > 0 || found.getClientRects().length > 0)) {
                    el = found;
                    break;
                  }
                } catch {
                  // ignore selector parsing issues
                }
              }

              // 2. Second pass: if still not found, try all candidates including navbar anchors
              if (!el) {
                for (const cand of candidates) {
                  try {
                    const found = document.querySelector(cand);
                    if (found && (found.offsetWidth > 0 || found.offsetHeight > 0 || found.getClientRects().length > 0)) {
                      el = found;
                      break;
                    }
                  } catch {
                    // ignore
                  }
                }
              }

              // 3. Third pass: try raw targetSelector directly
              if (!el) {
                try {
                  const found = document.querySelector(targetSelector);
                  if (found && (found.offsetWidth > 0 || found.offsetHeight > 0 || found.getClientRects().length > 0)) {
                    el = found;
                  }
                } catch {
                  // ignore
                }
              }
            }

            // 4. Deterministic match: if element was found and is rendered, return it directly!
            // Never hijack or replace the intended selector with the navbar title.
            if (el && (el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0)) {
              return el;
            }

            // 5. If element was NOT found, look for prominent main content anchors first
            const mainAnchor = document.querySelector(
              'main [data-tour], main h2, main h1, main h3, main .page-heading, main > div'
            );
            if (mainAnchor && (mainAnchor.offsetWidth > 0 || mainAnchor.offsetHeight > 0)) {
              return mainAnchor;
            }

            // 6. Final graceful fallbacks
            return (
              document.querySelector('#tour-page-header') ||
              document.querySelector('header h2, header h1') ||
              document.querySelector('main') ||
              document.body
            );
          },
          classList: ['tour-pinpoint-target']
        },
        content: {
          title: s.title,
          desc: s.desc || s.description || '',
          description: s.desc || s.description || ''
        },
        on: {
          afterStep: () => {
            cleanupTourHighlights();
          }
        }
      };
    });

    activeTourPage.value = page;
    activeTourSteps.value = formattedSteps;
    isTourActive.value = true;
  };

  return {
    isTutorialModalOpen,
    isCatalogLoading,
    activePageId,
    currentRole,
    currentUnitCode,
    activeRoleData,
    availablePages,
    activePageData,
    isTourActive,
    activeTourSteps,
    activeTourPage,
    selectPage,
    openTutorialModal,
    closeTutorialModal,
    endTour,
    startPageTour,
    cleanupTourHighlights
  };
}
