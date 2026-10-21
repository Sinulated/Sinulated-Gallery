/**
 * Open-source stub for license-gate.
 * Use this in public builds so the app still runs and shows the badge.
 * Official private builds replace this with the real license-gate.js.
 */

export function setLicenseKey() {}
export function getLicenseStatus() {
  return {
    licensed: false,
    hasKey: false,
    lastSuccess: null,
    lastCheck: null,
    status: null,
    expiresAt: null,
    graceActive: false,
    error: 'open_core_stub',
  };
}
export async function validateLicense() {
  return getLicenseStatus();
}
export function startLicenseWatcher() {}
