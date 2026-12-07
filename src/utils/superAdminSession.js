import { clearClientCache } from "./clientCache";

const SUPER_ADMIN_BACKUP_KEY = "superAdminBackup";

const normalizeSessionRole = (role) =>
  String(role || "").trim().toUpperCase().replace(/[\s-]+/g, "_");

export const isSuperAdminRoleValue = (role) => {
  const norm = normalizeSessionRole(role);
  return norm === "SUPER_ADMIN" || norm === "SUPERADMIN";
};

const parseValidSuperAdminBackup = (raw) => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user || !isSuperAdminRoleValue(parsed.user.role)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const getSuperAdminBackup = () => {
  if (typeof window === "undefined") return null;
  try {
    const fromSession = parseValidSuperAdminBackup(
      window.sessionStorage.getItem(SUPER_ADMIN_BACKUP_KEY),
    );
    if (fromSession) return fromSession;
  } catch {}

  try {
    return parseValidSuperAdminBackup(
      window.localStorage.getItem(SUPER_ADMIN_BACKUP_KEY),
    );
  } catch {
    return null;
  }
};

export const saveSuperAdminBackup = (backupPayload, targetWindow = null) => {
  if (typeof window === "undefined") return;
  const parsed = parseValidSuperAdminBackup(
    typeof backupPayload === "string" ? backupPayload : JSON.stringify(backupPayload),
  );
  if (!parsed) return;

  const serialized = JSON.stringify(parsed);
  window.localStorage.setItem(SUPER_ADMIN_BACKUP_KEY, serialized);

  if (targetWindow && !targetWindow.closed) {
    try {
      targetWindow.sessionStorage.setItem(SUPER_ADMIN_BACKUP_KEY, serialized);
      return;
    } catch {}
  }

  try {
    window.sessionStorage.setItem(SUPER_ADMIN_BACKUP_KEY, serialized);
  } catch {}
};

export const clearSuperAdminBackup = () => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SUPER_ADMIN_BACKUP_KEY);
  } catch {}
  try {
    window.localStorage.removeItem(SUPER_ADMIN_BACKUP_KEY);
  } catch {}
};

export const canReturnToSuperAdmin = (currentUser) => {
  if (!currentUser || isSuperAdminRoleValue(currentUser.role)) return false;
  if (!currentUser.impersonatedBySuperAdmin) return false;
  return Boolean(getSuperAdminBackup());
};

export const returnToSuperAdmin = () => {
  if (typeof window === "undefined") return;
  const backup = getSuperAdminBackup();
  if (backup) {
    window.localStorage.setItem("token", backup.token);
    if (backup.refreshToken) {
      window.localStorage.setItem("refreshToken", backup.refreshToken);
    } else {
      window.localStorage.removeItem("refreshToken");
    }
    window.localStorage.setItem("user", JSON.stringify(backup.user));
  }
  clearSuperAdminBackup();
  clearClientCache();
  window.location.href = "/super-admin";
};
