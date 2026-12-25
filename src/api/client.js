import axios from 'axios';
import { getSecurityHeaders } from '@/utils/security';
import { recordNetworkActivity } from '@/utils/networkMonitor';

// ============================================================================
// API Client — GSO Integrated Services Operations & E-Ticketing System
//
// This is the single Axios instance used by all api/* module files.
// It automatically:
//   1. Manages secure in-memory JWT Bearer tokens and HttpOnly cookie sessions.
//   2. Adds security headers (X-Requested-With, X-Content-Type-Options).
//   3. Cancels stale in-flight GET/HEAD requests on route change without
//      aborting mutations (POST/PUT/PATCH/DELETE).
//   4. Dispatches a global 'auth:unauthorized' event on 401 so the router
//      can cleanly redirect to login without circular dependencies.
// ============================================================================

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

let inMemoryAuthToken = null;

export const setClientAuthToken = (token) => {
  inMemoryAuthToken = token || null;
};

export const getClientAuthToken = () => inMemoryAuthToken;

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Automatically send and receive HttpOnly cookies for secure session authentication
  withCredentials: true,
  timeout: 12000, // 12 second request timeout to quickly detect dead sockets
});

// ----------------------------------------------------------------------------
// Pending-request registry — prevents pile-ups when switching sidebar tabs fast.
// Every outgoing request gets its own AbortController (unless caller supplied
// one). On route change we abort stale in-flight GETs so late responses never
// mutate an unmounted view or trigger Chart/computed re-renders.
// ----------------------------------------------------------------------------
const pendingControllers = new Set();

export const cancelPendingRequests = (reason = 'Route changed — cancelling stale requests') => {
  if (pendingControllers.size === 0) return;
  const controllers = Array.from(pendingControllers);
  pendingControllers.clear();
  controllers.forEach((controller) => {
    try {
      controller.abort(reason);
    } catch {
      // Ignore — controller may already be settled
    }
  });
};

export const isCancelError = (error) => {
  return (
    error?.code === 'ERR_CANCELED' ||
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError' ||
    axios.isCancel?.(error)
  );
};

// ----------------------------------------------------------------------------
// Request Interceptor
// ----------------------------------------------------------------------------
apiClient.interceptors.request.use(
  (config) => {
    // 0. Attach an AbortController ONLY for idempotent GET/HEAD reads so fast
    //    tab switches never abort in-flight mutations (POST/PUT/PATCH/DELETE).
    const method = (config.method || 'get').toLowerCase();
    const isReadOnly = method === 'get' || method === 'head';
    if (isReadOnly && config.cancelable !== false && !config.signal) {
      const controller = new AbortController();
      config.signal = controller.signal;
      config.__abortController = controller;
      pendingControllers.add(controller);
    } else if (isReadOnly && config.__abortController) {
      pendingControllers.add(config.__abortController);
    }

    // 1. Attach security headers
    const securityHeaders = getSecurityHeaders?.() ?? {};
    Object.assign(config.headers, securityHeaders);

    // 2. Attach Authorization header if an in-memory Bearer token is provided
    if (inMemoryAuthToken) {
      if (typeof config.headers.set === 'function') {
        config.headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
      } else {
        config.headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
      }
    }

    // 3. Let browser set multipart boundary for FormData uploads (never mutate
    //    JSON payloads like passwords or API keys client-side).
    if (config.data instanceof FormData) {
      if (config.headers && typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
        config.headers.delete('content-type');
      } else if (config.headers) {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ----------------------------------------------------------------------------
// Response Interceptor with Fault Tolerance & Auto-Retry
// ----------------------------------------------------------------------------
apiClient.interceptors.response.use(
  (response) => {
    recordNetworkActivity(true);
    if (response.config?.__abortController) {
      pendingControllers.delete(response.config.__abortController);
    }
    return response;
  },
  async (error) => {
    const config = error.config;
    if (config?.__abortController) {
      pendingControllers.delete(config.__abortController);
    }

    // Silently swallow cancellations from fast tab switches — callers treat
    // these as no-ops instead of errors.
    if (isCancelError(error) || config?.signal?.aborted) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const errorCode = error.response?.data?.code;

    // 1. Detect Network Disconnections / Timeouts
    const isNetworkError = !error.response || error.code === 'ECONNABORTED' || error.message?.includes('Network Error');

    if (isNetworkError && typeof window !== 'undefined') {
      // Fault tolerance: Auto-retry idempotent GET requests up to 2 times
      // before reporting a suspected network drop to the monitor.
      const isGet = (config?.method || 'get').toLowerCase() === 'get';
      const retryCount = config?.__retryCount || 0;
      const MAX_RETRIES = 2;

      if (isGet && config && retryCount < MAX_RETRIES) {
        // Never retry a request that was cancelled by a tab switch.
        if (config.signal?.aborted) {
          return Promise.reject(error);
        }
        config.__retryCount = retryCount + 1;
        const delayMs = config.__retryCount === 1 ? 1200 : 2500;
        
        console.warn(`[API Client] Network interruption detected for ${config.url}. Auto-retrying (attempt ${config.__retryCount}/${MAX_RETRIES}) in ${delayMs}ms...`);
        
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, delayMs);
          // Abort the pending retry wait if the user navigated away.
          config.signal?.addEventListener?.('abort', () => {
            clearTimeout(timer);
            reject(error);
          }, { once: true });
        });
        if (config.signal?.aborted) {
          return Promise.reject(error);
        }
        return apiClient(config);
      }

      // Retries exhausted (or non-GET request failed) — now notify networkMonitor
      window.dispatchEvent(new CustomEvent('network:suspected-drop', { detail: error }));
    }

    // 2. Authentication & Authorization Lifecycle Handling
    if (typeof window !== 'undefined') {
      if (status === 401) {
        if (errorCode === 'SESSION_SUPERSEDED') {
          window.__gso_session_superseded = true;
          // Dispatch dedicated event when session was invalidated by another device login
          window.dispatchEvent(new CustomEvent('auth:session-superseded', { detail: error }));
        } else {
          // Dispatch generic unauthorized event only if a superseded session modal is not already active
          if (!window.__gso_session_superseded) {
            window.dispatchEvent(new CustomEvent('auth:unauthorized', { detail: error }));
          }
        }
      } else if (status === 403) {
        // Dispatch global event for permission / role violations
        window.dispatchEvent(new CustomEvent('auth:forbidden', { detail: error }));
      } else if (status === 429) {
        // Dispatch global event when API throttling / rate limit is hit
        window.dispatchEvent(new CustomEvent('api:rate-limited', { detail: error }));
      } else if (status === 503 && (errorCode === 'MAINTENANCE_MODE_ACTIVE' || error.response?.data?.maintenance_mode)) {
        // Dispatch global event when site enters emergency maintenance mode
        window.dispatchEvent(new CustomEvent('auth:maintenance-mode', { detail: error.response?.data }));
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
