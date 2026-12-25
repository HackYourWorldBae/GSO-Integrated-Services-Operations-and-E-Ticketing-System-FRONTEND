/**
 * E2E configuration — GSO E-Ticketing test run.
 *
 * All URLs and credentials MUST be provided via environment variables.
 * NEVER commit real credentials or production origins here.
 *
 * Required env vars:
 *   E2E_BASE_URL, E2E_PASSWORD,
 *   E2E_REQUESTER, E2E_SUPERADMIN, E2E_DIRECTOR,
 *   E2E_FGMU_ADMIN, E2E_LEAU_ADMIN, E2E_SSU_ADMIN
 */
const d = new Date();
const pad = (n) => String(n).padStart(2, '0');
export const RUN_TAG = `E2E-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required E2E environment variable: ${name}`);
  }
  return value;
};

export const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:8080/api/v1';

const PASSWORD = requireEnv('E2E_PASSWORD');

export const ACCOUNTS = {
  requester:  { identifier: requireEnv('E2E_REQUESTER'),  password: PASSWORD },
  superadmin: { identifier: requireEnv('E2E_SUPERADMIN'), password: PASSWORD },
  director:   { identifier: requireEnv('E2E_DIRECTOR'),   password: PASSWORD },
  fgmuAdmin:  { identifier: requireEnv('E2E_FGMU_ADMIN'), password: PASSWORD },
  leauAdmin:  { identifier: requireEnv('E2E_LEAU_ADMIN'), password: PASSWORD },
  ssuAdmin:   { identifier: requireEnv('E2E_SSU_ADMIN'),  password: PASSWORD },
};

export const EXPECTED_ROLES = {
  requester:  ['student', 'employee'],
  superadmin: ['superadmin'],
  director:   ['director'],
  fgmuAdmin:  ['admin'],
  leauAdmin:  ['admin'],
  ssuAdmin:   ['admin'],
};
