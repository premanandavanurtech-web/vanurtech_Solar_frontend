// contexts/DashboardContext.js
import React, { createContext, useState, useContext, useCallback, useRef, useEffect } from "react";
import { useAuth } from "./AuthContext";

const DashboardContext = createContext({});
const normalizeRole = (role) => {
  const value = String(role || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  const map = {
    head_office: "ADMIN",
    admin_panel: "ADMIN",
    admin: "ADMIN",
    super_admin: "ADMIN",
    zsm: "PROJECT_HEAD",
    project_head: "PROJECT_HEAD",
    manager: "MANAGER",
    incharge: "SUPERVISOR",
    supervisor: "SUPERVISOR",
    team: "INSTALLER",
    installer: "INSTALLER",
  };
  return map[value] || role;
};

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children }) => {
  const { fetchAPI, user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activePeriod, setActivePeriod] = useState("all");
  const loadedKeyRef = useRef("");
  const prevUserIdRef = useRef(user?._id || null);

  /** 🔹 Fetch dashboard data based on user role & period */
  const fetchDashboardData = useCallback(async (forceOrOptions = false, periodArg = null) => {
    try {
      const opts =
        forceOrOptions && typeof forceOrOptions === "object"
          ? forceOrOptions
          : { forceRefresh: Boolean(forceOrOptions), period: periodArg };
      const forceRefresh = Boolean(opts.forceRefresh);
      const targetPeriod = String(opts.period || activePeriod || "all").toLowerCase();
      const cacheKey = `${user?._id || "anon"}:${targetPeriod}`;

      if (!forceRefresh && dashboardData && loadedKeyRef.current === cacheKey) {
        return { success: true, data: dashboardData };
      }

      setActivePeriod(targetPeriod);
      setLoading(true);
      setError(null);

      const userRole = normalizeRole(user?.role);

      let endpoint;

      switch (userRole) {
        case "ADMIN":
        case "SUPER_ADMIN":
        case "PROJECT_HEAD":
        case "MANAGER":
          endpoint = `/lead/HeadOfficeDashboard?period=${encodeURIComponent(targetPeriod)}`;
          break;
        case "SUPERVISOR":
          endpoint = `/lead/InchargeDashboard?period=${encodeURIComponent(targetPeriod)}`;
          break;
        case "INSTALLER":
          endpoint = `/lead/TeamDashboard?period=${encodeURIComponent(targetPeriod)}`;
          break;
        default:
          endpoint = `/lead/HeadOfficeDashboard?period=${encodeURIComponent(targetPeriod)}`;
          break;
      }

      const response = await fetchAPI(endpoint, {
        method: "GET"
      });

      if (response?.success) {
        const dashboardResult = response.result;
        loadedKeyRef.current = cacheKey;
        setDashboardData(dashboardResult);
        setLastUpdated(new Date());
        return { success: true, data: dashboardResult };
      } else {
        throw new Error(response?.message || "Failed to fetch dashboard data");
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, [fetchAPI, user?._id, user?.role, dashboardData, activePeriod]);

  /** 🔹 Refresh dashboard data */
  const refreshDashboard = useCallback(async (periodOverride = null) => {
    return await fetchDashboardData({ forceRefresh: true, period: periodOverride || activePeriod });
  }, [fetchDashboardData, activePeriod]);

  /** 🔹 Clear dashboard data */
  const clearDashboardData = useCallback(() => {
    loadedKeyRef.current = "";
    setDashboardData(null);
    setError(null);
    setLastUpdated(null);
  }, []);

  useEffect(() => {
    const currentUserId = user?._id || null;
    if (prevUserIdRef.current !== currentUserId || !currentUserId) {
      prevUserIdRef.current = currentUserId;
      loadedKeyRef.current = "";
      setDashboardData(null);
      setError(null);
      setLastUpdated(null);
    }
  }, [user?._id]);

  /** 🔹 Format date/time */
  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  /** 🔹 Get user role display name */
  const getRoleDisplayName = () => {
    switch (normalizeRole(user?.role)) {
      case "ADMIN": return "Admin";
      case "PROJECT_HEAD": return "Project Head";
      case "MANAGER": return "Manager";
      case "SUPERVISOR": return "Supervisor";
      case "INSTALLER": return "Installer";
      default: return "User";
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        dashboardData,
        loading,
        error,
        lastUpdated,
        activePeriod,
        fetchDashboardData,
        refreshDashboard,
        clearDashboardData,
        formatDateTime,
        getRoleDisplayName,
        setError
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};
