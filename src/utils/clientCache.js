// Tenant-scoped in-memory Stale-While-Revalidate (SWR) cache for list/overview pages

const cacheStore = new Map();
const MAX_CACHE_ENTRIES = 120;
export const DEFAULT_STALE_TIME_MS = 60 * 1000;

export function getCacheTenantScope() {
  if (typeof window === "undefined") return "anon";
  try {
    const raw = window.localStorage.getItem("user");
    if (!raw) return "anon";
    const parsed = JSON.parse(raw);
    const scope = parsed?.company || parsed?._id || parsed?.id;
    return scope ? String(scope) : "anon";
  } catch {
    return "anon";
  }
}

const buildScopedKey = (key, scope = getCacheTenantScope()) => `${scope}::${key}`;

export function getCachedEntry(key, staleTimeMs = DEFAULT_STALE_TIME_MS, scope = getCacheTenantScope()) {
  const fullKey = buildScopedKey(key, scope);
  const entry = cacheStore.get(fullKey);
  if (!entry) return null;

  const age = Date.now() - entry.updatedAt;
  const isStale = Boolean(entry.dirty) || age > staleTimeMs;
  return {
    data: entry.data,
    updatedAt: entry.updatedAt,
    dirty: Boolean(entry.dirty),
    isStale,
  };
}

export function setCachedEntry(key, data, scope = getCacheTenantScope()) {
  const fullKey = buildScopedKey(key, scope);
  if (cacheStore.has(fullKey)) {
    cacheStore.delete(fullKey);
  }
  cacheStore.set(fullKey, {
    data,
    updatedAt: Date.now(),
    dirty: false,
  });

  while (cacheStore.size > MAX_CACHE_ENTRIES) {
    const oldestKey = cacheStore.keys().next().value;
    if (oldestKey === undefined) break;
    cacheStore.delete(oldestKey);
  }
}

export function invalidateCachePrefix(prefix, scope = null) {
  const targetScope = scope ? String(scope) : null;
  for (const [fullKey, entry] of cacheStore.entries()) {
    const sepIdx = fullKey.indexOf("::");
    const entryScope = sepIdx >= 0 ? fullKey.slice(0, sepIdx) : "";
    const entryKey = sepIdx >= 0 ? fullKey.slice(sepIdx + 2) : fullKey;
    if (targetScope && entryScope !== targetScope) continue;
    if (entryKey.startsWith(prefix)) {
      // Soft-invalidate (SWR): keep last known data for instant UI while triggering background sync
      entry.dirty = true;
    }
  }
}

export function invalidateCacheForEndpoint(endpoint = "") {
  const path = String(endpoint || "").toLowerCase();
  if (!path) return;

  if (path.includes("/lead")) {
    invalidateCachePrefix("leads:");
    invalidateCachePrefix("projects:");
    invalidateCachePrefix("visits:");
    invalidateCachePrefix("missed:");
  }
  if (path.includes("/visit")) {
    invalidateCachePrefix("visits:");
    invalidateCachePrefix("leads:");
  }
  if (path.includes("/installer-worksheet")) {
    invalidateCachePrefix("projects:");
  }
  if (path.includes("/user")) {
    invalidateCachePrefix("users:");
    invalidateCachePrefix("leads:");
  }
  if (path.includes("/quotation")) {
    invalidateCachePrefix("quotes:");
  }
  if (path.includes("/leave")) {
    invalidateCachePrefix("leaves:");
  }
  if (path.includes("/attendance")) {
    invalidateCachePrefix("visits:");
    invalidateCachePrefix("attendance:");
  }
}

export function clearClientCache() {
  cacheStore.clear();
}
