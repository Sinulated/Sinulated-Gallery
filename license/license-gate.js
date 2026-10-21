/**
 * Closed-source license gate for Sinulated Gallery.
 * Keep this file private (do not commit to the open-source repo).
 * Official builds bundle it; open-source builds can ship a stub that always returns unlicensed.
 *
 * Validates against Lemon Squeezy License API with local cache + grace period.
 */

const VALIDATE_URL = 'https://api.lemonsqueezy.com/v1/licenses/validate';
const GRACE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000; // recheck every 12 hours when online

let cache = {
  licensed: false,
  lastSuccess: 0,
  lastCheck: 0,
  key: null,
  status: null,
  expiresAt: null,
  error: null,
};

/**
 * Load key from environment or settings store.
 * In your server, call setLicenseKey() after reading from admin settings / env.
 */
export function setLicenseKey(key) {
  const next = (key || '').trim();
  if (next !== cache.key) {
    cache.key = next || null;
    // Force recheck on key change
    cache.lastCheck = 0;
  }
}

export function getLicenseStatus() {
  const now = Date.now();
  const withinGrace = cache.lastSuccess > 0 && (now - cache.lastSuccess) < GRACE_MS;
  const licensed = cache.licensed || (withinGrace && !!cache.key);

  return {
    licensed,
    hasKey: !!cache.key,
    lastSuccess: cache.lastSuccess || null,
    lastCheck: cache.lastCheck || null,
    status: cache.status,
    expiresAt: cache.expiresAt,
    graceActive: withinGrace && !cache.licensed,
    error: cache.error,
  };
}

/**
 * Perform validation. Call on startup, periodically, and after key change.
 */
export async function validateLicense(force = false) {
  const now = Date.now();
  if (!force && cache.lastCheck && (now - cache.lastCheck) < CHECK_INTERVAL_MS) {
    return getLicenseStatus();
  }

  cache.lastCheck = now;

  if (!cache.key) {
    cache.licensed = false;
    cache.error = 'no_key';
    return getLicenseStatus();
  }

  try {
    const body = new URLSearchParams({ license_key: cache.key });
    const res = await fetch(VALIDATE_URL, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.valid === true) {
      const status = data.license_key?.status;
      const expires = data.license_key?.expires_at;

      // Treat active / inactive (unused) as good; reject expired/disabled
      const good = status === 'active' || status === 'inactive';
      const notExpired = !expires || new Date(expires) > new Date();

      if (good && notExpired) {
        cache.licensed = true;
        cache.lastSuccess = now;
        cache.status = status;
        cache.expiresAt = expires || null;
        cache.error = null;
      } else {
        cache.licensed = false;
        cache.error = status || 'invalid';
      }
    } else {
      cache.licensed = false;
      cache.error = data.error || `http_${res.status}`;
    }
  } catch (err) {
    // Network failure — rely on grace if we previously succeeded
    cache.error = 'network';
    // Do not clear licensed flag here; getLicenseStatus() applies grace
  }

  return getLicenseStatus();
}

/**
 * Convenience: start background revalidation.
 * Call once from your server bootstrap.
 */
export function startLicenseWatcher() {
  // Initial check
  validateLicense(true).catch(() => {});

  setInterval(() => {
    validateLicense(false).catch(() => {});
  }, CHECK_INTERVAL_MS);
}
