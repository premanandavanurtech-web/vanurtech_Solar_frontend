import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { buildApiUrl } from "../utils/apiConfig";
import { clearSuperAdminBackup, getSuperAdminBackup } from "../utils/superAdminSession";
import { clearClientCache, invalidateCacheForEndpoint } from "../utils/clientCache";

const AuthContext = createContext({});

const normalizeRole = (role) => {
  const value = String(role || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  const map = {
    super_admin: "SUPER_ADMIN",
    superadmin: "SUPER_ADMIN",
    head_office: "ADMIN",
    admin_panel: "ADMIN",
    admin: "ADMIN",
    project_head: "PROJECT_HEAD",
    manager: "MANAGER",
    supervisor: "SUPERVISOR",
    installer: "INSTALLER",
    team: "INSTALLER",
    zsm: "PROJECT_HEAD",
    incharge: "SUPERVISOR",
  };
  return map[value] || role;
};

const normalizeLegacyRole = (role) => {
  const canonicalRole = normalizeRole(role);
  const map = {
    SUPER_ADMIN: "SUPER_ADMIN",
    ADMIN: "Admin_panel",
    PROJECT_HEAD: "ZSM",
    MANAGER: "ZSM",
    SUPERVISOR: "Incharge",
    INSTALLER: "TEAM",
  };
  return map[canonicalRole] || canonicalRole || null;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);


  const isAuthenticated = useCallback(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) return false;

    try {
      const parsedUser = JSON.parse(savedUser);
      return !!(parsedUser && parsedUser.email && normalizeRole(parsedUser.role));
    } catch {
      return false;
    }
  }, []);

  /* ===============================
     INIT AUTH FROM LOCAL STORAGE
  =============================== */

  useEffect(() => {
    const initAuth = () => {
      try {
        if (typeof window !== "undefined" && window.location.pathname.startsWith("/super-admin")) {
          const backup = getSuperAdminBackup();
          if (backup?.token && backup?.user) {
            localStorage.setItem("token", backup.token);
            if (backup.refreshToken) {
              localStorage.setItem("refreshToken", backup.refreshToken);
            }
            localStorage.setItem("user", JSON.stringify(backup.user));
            clearSuperAdminBackup();
          }
        }

        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        if (token && savedUser && isAuthenticated()) {
          const parsedUser = JSON.parse(savedUser);
          const normalizedUser = {
            ...parsedUser,
            role: normalizeRole(parsedUser.role),
          };
          setUser(normalizedUser);
          localStorage.setItem("user", JSON.stringify(normalizedUser));
        }
      } catch (error) {
        console.error("Init error:", error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [isAuthenticated]);

  /* ===============================
     API HELPER
  =============================== */

  const fetchAPI = useCallback(async (endpoint, options = {}) => {
    const token = localStorage.getItem("token");
    const { timeoutMs, signal: externalSignal, ...fetchOptions } = options;
    const effectiveTimeoutMs =
      timeoutMs ?? (fetchOptions.body instanceof FormData ? 30000 : 15000);
    const controller =
      !externalSignal && effectiveTimeoutMs > 0 ? new AbortController() : null;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), effectiveTimeoutMs)
      : null;

    const config = {
      ...fetchOptions,
      ...(controller ? { signal: controller.signal } : {}),
      ...(externalSignal ? { signal: externalSignal } : {}),
      headers: {
        ...(fetchOptions.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...fetchOptions.headers,
      },
    };

    try {
      let response;
      try {
        response = await fetch(buildApiUrl(endpoint), config);
      } catch (networkErr) {
        const isTimeout = networkErr?.name === "AbortError";
        const netError = new Error(
          isTimeout
            ? "Login/request timed out. Backend server is not responding or unreachable."
            : "Backend server is not running or unreachable. Please start the backend server and try again.",
        );
        netError.isNetworkError = true;
        netError.isTimeout = isTimeout;
        netError.cause = networkErr;
        throw netError;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }

      const rawText = await response.text();
      let data = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = { message: rawText };
        }
      }

      if (!response.ok) {
        if (response.status === 401 && !endpoint.includes("/auth/login")) {
          if (token && window.location.pathname !== "/login") {
            console.warn(`[AuthContext] 401 received on ${endpoint}, redirecting to login`);
            localStorage.clear();
            setUser(null);
            window.location.href = "/login";
          }
        }
        const isGatewayDown = [502, 503, 504].includes(response.status);
        const apiError = new Error(
          data?.message ||
            (isGatewayDown
              ? "Backend server is currently unavailable. Please start the backend server and try again."
              : "Request failed"),
        );
        apiError.status = response.status;
        apiError.isNetworkError = isGatewayDown;
        throw apiError;
      }

      const method = String(config.method || "GET").toUpperCase();
      if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
        invalidateCacheForEndpoint(endpoint);
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }, []);

  /* ===============================
     SAFE API HELPER
  =============================== */

  const safeFetchAPI = useCallback(
    async (endpoint, options = {}) => {
      try {
        const result = await fetchAPI(endpoint, options);
        return { success: true, ...result };
      } catch (error) {
        return {
          success: false,
          error: error.message || "Request failed",
        };
      }
    },
    [fetchAPI],
  );

  /* ===============================
     LOGIN
  =============================== */

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchAPI("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        timeoutMs: 12000,
      });

      const token = response.result?.token || response.token;
      const refreshToken = response.result?.refreshToken || response.refreshToken;
      const userData = response.result?.user || response.result || response;
      const normalizedUserData = {
        ...userData,
        role: normalizeRole(userData?.role),
      };
      delete normalizedUserData.impersonatedBySuperAdmin;

      if (!token) throw new Error("No token received");

      clearSuperAdminBackup();
      clearClientCache();
      localStorage.setItem("token", token);
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      localStorage.setItem("user", JSON.stringify(normalizedUserData));

      setUser(normalizedUserData);
      setSuccess("Login successful");

      return { success: true, user: normalizedUserData, token };
    } catch (err) {
      const message = err?.message || "Failed to login. Please try again.";
      setError(message);
      return {
        success: false,
        error: message,
        status: err?.status,
        isNetworkError: Boolean(err?.isNetworkError),
      };
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     LOGOUT
  =============================== */

  const logout = useCallback(() => {
    clearSuperAdminBackup();
    clearClientCache();
    localStorage.clear();
    setUser(null);
  }, []);

  const updateLocalUser = useCallback((nextUser) => {
    setUser((prev) => {
      let base = prev;
      if (!base) {
        try {
          base = JSON.parse(localStorage.getItem("user") || "null");
        } catch {
          base = null;
        }
      }
      const merged = {
        ...(base || {}),
        ...(nextUser || {}),
      };
      merged.role = normalizeRole(merged.role);
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  /* ===============================
     ROLE HELPERS
  =============================== */

  // ✅ FIX: Define punchIn and punchOut as proper functions
  const punchIn = useCallback(
    async (locationData) => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetchAPI("/attendance/punch-in", {
          method: "POST",
          body: JSON.stringify(locationData),
        });

        if (response.success) {
          // Update user or do any other necessary state updates
          setUser((prev) => ({
            ...prev,
            lastPunchIn: new Date().toISOString(),
          }));
        }

        return response;
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      } finally {
        setLoading(false);
      }
    },
    [fetchAPI],
  );

  const punchOut = useCallback(
    async (locationData) => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetchAPI("/attendance/punch-out", {
          method: "POST",
          body: JSON.stringify(locationData),
        });

        if (response.success) {
          // Update user or do any other necessary state updates
          setUser((prev) => ({
            ...prev,
            lastPunchOut: new Date().toISOString(),
          }));
        }

        return response;
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      } finally {
        setLoading(false);
      }
    },
    [fetchAPI],
  );

  const getUserRole = useCallback(() => {
    if (user?.role) return normalizeLegacyRole(user.role);
    try {
      const saved = localStorage.getItem("user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.role) return normalizeLegacyRole(parsed.role);
      }
    } catch { }
    return null;
  }, [user]);

  const getCanonicalUserRole = useCallback(() => {
    if (user?.role) return normalizeRole(user.role);
    try {
      const saved = localStorage.getItem("user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.role) return normalizeRole(parsed.role);
      }
    } catch { }
    return null;
  }, [user]);
  const isTeamMember = useCallback(() => normalizeRole(user?.role) === "INSTALLER", [user]);
  const isManager = useCallback(
    () => ["ADMIN", "PROJECT_HEAD", "MANAGER", "SUPERVISOR"].includes(normalizeRole(user?.role)),
    [user],
  );

  const value = {
    user,
    loading,
    error,
    success,
    login,
    logout,
    fetchAPI,
    punchIn, // ✅ Make sure these are included
    punchOut,
    safeFetchAPI,
    isAuthenticated,
    getUserRole,
    getCanonicalUserRole,
    isTeamMember,
    isManager,
    updateLocalUser,
    setError,
    setSuccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
