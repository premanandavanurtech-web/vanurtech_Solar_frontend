// pages/Dashboard.jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import SolarLoader from "../components/SolarLoader";
import AdminAnalyticsCharts from "../components/dashboard/AdminAnalyticsCharts";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Stack,
  Paper,
  Chip,
  useTheme,
  useMediaQuery,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  alpha,
  Alert,
  AlertTitle,
  LinearProgress,
  SwipeableDrawer,
  BottomNavigation,
  BottomNavigationAction,
} from "@mui/material";
import {
  Visibility,
  PersonAdd,
  AccountBalance,
  Description,
  Payments,
  CheckCircle,
  TrendingUp,
  Mail,
  Phone,
  ArrowUpward,
  ArrowDownward,
  Today,
  CalendarMonth,
  Event,
  Refresh,
  NavigateNext,
  TrendingFlat,
  AccessTime,
  TaskAlt,
  Cancel,
  AssignmentTurnedIn,
  Info,
  Schedule,
  Dashboard as DashboardIcon,
  Group,
  Assessment,
  Star,
  Home,
  Close as CloseIcon,
  FilterList,
  AllInclusive,
  LocationOn,
  RequestQuote,
  ViewInAr,
  Inventory2,
  AddCircleOutline,
  SolarPower,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "../contexts/DashboardContext";
import { useAuth } from "../contexts/AuthContext";

const PRIMARY_COLOR = "#111f4d";
const SUCCESS_COLOR = "#22c55e";
const WARNING_COLOR = "#f59e0b";
const ERROR_COLOR = "#ef4444";
const HEADER_DARK = "#1f2d57";
const HEADER_LIGHT = "#4569ea";
const ACTION_ORANGE = "#ff9b2f";

const getInitials = (name) => {
  if (!name || typeof name !== "string") return "??";
  return name
    .split(" ")
    .map((n) => n?.[0] || "")
    .join("")
    .toUpperCase()
    .substring(0, 2);
};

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

const ADMIN_DASHBOARD_ROLES = ["ADMIN", "PROJECT_HEAD", "MANAGER"];
const TEAM_OVERVIEW_ROLES = ["ADMIN", "PROJECT_HEAD", "MANAGER", "SUPERVISOR"];

const PERIOD_OPTIONS = [
  { value: "today", label: "Today", icon: <Today fontSize="small" /> },
  { value: "weekly", label: "Weekly", icon: <CalendarMonth fontSize="small" /> },
  { value: "monthly", label: "Monthly", icon: <Event fontSize="small" /> },
  { value: "yearly", label: "Yearly", icon: <AccessTime fontSize="small" /> },
  { value: "all", label: "All", icon: <AllInclusive fontSize="small" /> },
];

const QUICK_ACTIONS = [
  { label: "Add Lead", icon: <AddCircleOutline />, path: "/add-lead", color: "#38bdf8" },
  { label: "Team Attendance", icon: <AccessTime />, path: "/team-attendance", color: "#22c55e" },
  { label: "Projects", icon: <SolarPower />, path: "/projects", color: "#818cf8" },
  { label: "Quotations", icon: <RequestQuote />, path: "/all-quotes", color: "#f59e0b" },
  { label: "3D Design", icon: <ViewInAr />, path: "/3d-design", color: "#a855f7" },
  { label: "Live Tracking", icon: <LocationOn />, path: "/team-tracking", color: "#06b6d4" },
  { label: "Inventory", icon: <Inventory2 />, path: "/inventory/items", color: "#fb923c" },
  { label: "Reports", icon: <Assessment />, path: "/reports", color: "#4ade80" },
];

const EmptyStateCard = ({ title, message, icon, action, isMobile }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      sx={{
        textAlign: "center",
        py: { xs: 2.5, sm: 3.5 },
        px: 2,
        bgcolor: isDark ? "rgba(255, 255, 255, 0.02)" : "#f8fafc",
        borderRadius: 2.5,
        border: isDark ? "1px dashed rgba(255, 255, 255, 0.14)" : "1px dashed #cbd5e1",
      }}
    >
      <Box sx={{ color: isDark ? "#64748b" : "#94a3b8", mb: 1.2 }}>{icon}</Box>
      <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ fontSize: isMobile ? "0.85rem" : "0.95rem" }}>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: "block", fontSize: isMobile ? "0.72rem" : "0.78rem" }}>
        {message}
      </Typography>
      {action}
    </Box>
  );
};

const StatCard = ({ stat, onClick }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const accentColor = stat.accent || (isDark ? "#38bdf8" : PRIMARY_COLOR);

  return (
    <Card
      onClick={onClick}
      sx={{
        borderRadius: { xs: 2, sm: 2.5, md: 3 },
        boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.4)" : "0 14px 34px rgba(39,76,167,0.09)",
        height: "100%",
        width: "100%",
        transition: "all 0.25s ease",
        cursor: "pointer",
        bgcolor: isDark ? "#0d1527" : "white",
        border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid #e2e8f0",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          bgcolor: accentColor,
        },
        "&:hover": {
          transform: { xs: "none", sm: "translateY(-4px)" },
          boxShadow: isDark
            ? `0 12px 30px ${alpha(accentColor, 0.25)}`
            : `0 18px 40px ${alpha(accentColor, 0.18)}`,
          borderColor: alpha(accentColor, 0.4),
        },
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.25 }}>
          <Box sx={{ minWidth: 0, pr: 1 }}>
            <Typography
              variant="h4"
              fontWeight={800}
              color={isDark ? "#ffffff" : PRIMARY_COLOR}
              noWrap
              sx={{ fontSize: { xs: "1.1rem", sm: "1.35rem", md: "1.65rem" } }}
            >
              {stat.value}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              fontWeight={600}
              sx={{ mt: 0.35, fontSize: { xs: "0.72rem", sm: "0.82rem" } }}
            >
              {stat.title}
            </Typography>
          </Box>
          <Box
            sx={{
              p: { xs: 0.9, sm: 1.15 },
              borderRadius: 999,
              bgcolor: alpha(accentColor, isDark ? 0.18 : 0.12),
              color: accentColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `inset 0 0 0 1px ${alpha(accentColor, 0.25)}`,
              flexShrink: 0,
            }}
          >
            {React.cloneElement(stat.icon, { sx: { fontSize: { xs: 18, sm: 22 } } })}
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.5, mt: 0.75 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.35 }}>
            {stat.trend === "up" ? (
              <ArrowUpward sx={{ fontSize: 13, color: SUCCESS_COLOR }} />
            ) : stat.trend === "down" ? (
              <ArrowDownward sx={{ fontSize: 13, color: ERROR_COLOR }} />
            ) : (
              <TrendingFlat sx={{ fontSize: 13, color: isDark ? "#94a3b8" : "#64748b" }} />
            )}
            <Typography
              variant="caption"
              fontWeight={700}
              color={stat.trend === "up" ? SUCCESS_COLOR : stat.trend === "down" ? ERROR_COLOR : "text.secondary"}
              sx={{ fontSize: "0.7rem" }}
            >
              {stat.change || "—"}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize: "0.7rem" }}>
            {stat.subtitle}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

const MobileStatCard = ({ stat, onClick }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const accentColor = stat.accent || "#38bdf8";

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        bgcolor: isDark ? "#0d1527" : "white",
        border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid #e2e8f0",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        cursor: "pointer",
        minWidth: 168,
        flexShrink: 0,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
        <Box
          sx={{
            p: 1,
            borderRadius: 999,
            bgcolor: alpha(accentColor, isDark ? 0.2 : 0.14),
            color: accentColor,
            display: "flex",
          }}
        >
          {React.cloneElement(stat.icon, { sx: { fontSize: 18 } })}
        </Box>
        <Box>
          <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: "0.9rem" }}>
            {stat.value}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.66rem" }}>
            {stat.title}
          </Typography>
        </Box>
      </Box>
      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ fontSize: "0.64rem", ml: 1 }}>
        {stat.change || stat.subtitle}
      </Typography>
    </Paper>
  );
};

const ActivityCard = ({ activity }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        borderRadius: 2,
        border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid #e2e8f0",
        bgcolor: isDark ? "#121b2d" : "#f8fafc",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Avatar
          sx={{
            bgcolor: isDark ? "rgba(56, 189, 248, 0.18)" : alpha(PRIMARY_COLOR, 0.1),
            color: isDark ? "#38bdf8" : PRIMARY_COLOR,
            width: 36,
            height: 36,
            fontSize: "0.82rem",
            fontWeight: 700,
          }}
        >
          {getInitials(activity.leadName)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.5 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ fontSize: "0.85rem" }}>
              {activity.leadName || "Lead"}
            </Typography>
            <Chip
              label={activity.status || "Updated"}
              size="small"
              sx={{
                height: 20,
                fontSize: "0.65rem",
                fontWeight: 700,
                bgcolor: isDark ? "rgba(56, 189, 248, 0.16)" : alpha(PRIMARY_COLOR, 0.1),
                color: isDark ? "#38bdf8" : PRIMARY_COLOR,
              }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            Assigned: {activity.assignedTo || "Unassigned"} •{" "}
            {activity.updatedAt ? new Date(activity.updatedAt).toLocaleString("en-IN") : "Recently"}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

const TeamMemberCard = ({ member, onClick }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        p: 2,
        borderRadius: 2.5,
        border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid #e2e8f0",
        bgcolor: isDark ? "#121b2d" : "#f8fafc",
        cursor: onClick ? "pointer" : "default",
        height: "100%",
        transition: "all 0.2s ease",
        "&:hover": onClick
          ? {
              borderColor: isDark ? "#38bdf8" : PRIMARY_COLOR,
              transform: "translateY(-2px)",
            }
          : {},
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
        <Avatar
          sx={{
            bgcolor: isDark ? "rgba(56, 189, 248, 0.2)" : alpha(PRIMARY_COLOR, 0.1),
            color: isDark ? "#38bdf8" : PRIMARY_COLOR,
            width: 42,
            height: 42,
            fontSize: "0.95rem",
            fontWeight: 700,
          }}
        >
          {getInitials(`${member.firstName || member.name || ""} ${member.lastName || ""}`)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ fontSize: "0.9rem" }}>
            {member.firstName ? `${member.firstName} ${member.lastName || ""}`.trim() : member.name || "Team Member"}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {member.role || "TEAM"}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
        <Chip
          label={member.status === "inactive" ? "Inactive" : "Active"}
          size="small"
          sx={{
            fontSize: "0.68rem",
            fontWeight: 700,
            height: 22,
            bgcolor: member.status === "inactive" ? alpha(ERROR_COLOR, 0.15) : alpha(SUCCESS_COLOR, 0.15),
            color: member.status === "inactive" ? ERROR_COLOR : SUCCESS_COLOR,
          }}
        />
        {member.performance !== undefined && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.35 }}>
            <Star sx={{ fontSize: 14, color: WARNING_COLOR }} />
            <Typography variant="caption" fontWeight={700}>
              {member.performance}%
            </Typography>
          </Box>
        )}
      </Box>

      {member.email && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}>
          <Mail sx={{ fontSize: 13, color: isDark ? "#38bdf8" : "text.secondary" }} />
          <Typography variant="caption" color="text.secondary" noWrap>
            {member.email}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

const QuickActionsDrawer = ({ open, onClose, navigate }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      onOpen={() => {}}
      PaperProps={{
        sx: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          maxHeight: "70vh",
          bgcolor: isDark ? "#0d1527" : "#f8fafc",
        },
      }}
    >
      <Box sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            Quick Actions
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        <Grid container spacing={1.5}>
          {QUICK_ACTIONS.map((action) => (
            <Grid item xs={6} key={action.path}>
              <Paper
                elevation={0}
                onClick={() => {
                  navigate(action.path);
                  onClose();
                }}
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  bgcolor: isDark ? "#121b2d" : "#ffffff",
                  border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0.75,
                  cursor: "pointer",
                }}
              >
                <Box sx={{ color: action.color }}>{action.icon}</Box>
                <Typography variant="caption" fontWeight={700}>
                  {action.label}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </SwipeableDrawer>
  );
};

const FilterDrawer = ({ open, onClose, timeFilter, onFilterChange }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      onOpen={() => {}}
      PaperProps={{
        sx: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          bgcolor: isDark ? "#0d1527" : "#f8fafc",
        },
      }}
    >
      <Box sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            Select Time Period
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        <Stack spacing={1}>
          {PERIOD_OPTIONS.map((option) => (
            <Paper
              key={option.value}
              elevation={0}
              onClick={() => {
                onFilterChange(null, option.value);
                onClose();
              }}
              sx={{
                p: 1.75,
                borderRadius: 2.5,
                bgcolor: timeFilter === option.value ? alpha("#3b82f6", 0.16) : isDark ? "#121b2d" : "#ffffff",
                border: `1px solid ${timeFilter === option.value ? "#3b82f6" : isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0"}`,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                cursor: "pointer",
              }}
            >
              <Box sx={{ color: timeFilter === option.value ? "#3b82f6" : "text.secondary" }}>{option.icon}</Box>
              <Typography fontWeight={timeFilter === option.value ? 700 : 500}>{option.label}</Typography>
            </Paper>
          ))}
        </Stack>
      </Box>
    </SwipeableDrawer>
  );
};

const MobileBottomNav = ({ value, onChange }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  return (
    <Paper
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        display: { xs: "block", sm: "none" },
        borderTop: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e2e8f0",
        bgcolor: isDark ? "#0d1527" : "#ffffff",
      }}
      elevation={3}
    >
      <BottomNavigation value={value} onChange={onChange} showLabels sx={{ height: 64, bgcolor: "transparent" }}>
        <BottomNavigationAction label="Home" icon={<Home />} />
        <BottomNavigationAction label="Stats" icon={<Assessment />} />
        <BottomNavigationAction label="Actions" icon={<AddCircleOutline />} />
        <BottomNavigationAction label="Team" icon={<Group />} />
      </BottomNavigation>
    </Paper>
  );
};

export default function UnifiedDashboard() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const navigate = useNavigate();

  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const { user } = useAuth();
  const {
    dashboardData,
    loading,
    error,
    lastUpdated,
    activePeriod,
    fetchDashboardData,
    refreshDashboard,
    formatDateTime,
    getRoleDisplayName,
  } = useDashboard();

  const [timeFilter, setTimeFilter] = useState(activePeriod || "all");
  const [refreshing, setRefreshing] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileNavValue, setMobileNavValue] = useState(0);

  useEffect(() => {
    fetchDashboardData({ period: timeFilter });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTimeFilterChange = useCallback(
    async (_, newFilter) => {
      if (!newFilter || newFilter === timeFilter) return;
      setTimeFilter(newFilter);
      await fetchDashboardData({ forceRefresh: true, period: newFilter });
    },
    [timeFilter, fetchDashboardData]
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshDashboard(timeFilter);
    setRefreshing(false);
  };

  const getTimeSubtitle = useCallback(() => {
    switch (timeFilter) {
      case "today":
        return "Today";
      case "weekly":
        return "Last 7 days";
      case "monthly":
        return "This month";
      case "yearly":
        return "This year";
      case "all":
      default:
        return "All time";
    }
  }, [timeFilter]);

  const userRole = normalizeRole(user?.role);
  const isAdminLevel = ADMIN_DASHBOARD_ROLES.includes(userRole);

  const stats = useMemo(() => {
    if (!dashboardData?.overview) return [];
    const { overview, trends = {} } = dashboardData;
    const subtitle = getTimeSubtitle();
    const resolveTrend = (key) => {
      const tr = trends[key];
      if (!tr || tr.change === null || tr.change === undefined) {
        return { change: subtitle === "All time" ? "All time" : "0%", trend: "flat" };
      }
      return tr;
    };

    if (isAdminLevel) {
      return [
        {
          title: "Total Leads",
          value: Number(overview.totalLeads || 0).toLocaleString("en-IN"),
          ...resolveTrend("totalLeads"),
          icon: <AssignmentTurnedIn />,
          accent: "#38bdf8",
          subtitle,
          navigateTo: "/all-leads",
        },
        {
          title: "Total Visits",
          value: Number(overview.totalVisits || 0).toLocaleString("en-IN"),
          ...resolveTrend("totalVisits"),
          icon: <Visibility />,
          accent: "#60a5fa",
          subtitle,
          navigateTo: "/total-visits",
        },
        {
          title: "Active Projects",
          value: Number(overview.activeProjectsCount ?? overview.totalRegistrations ?? 0).toLocaleString("en-IN"),
          ...resolveTrend("totalRegistrations"),
          icon: <SolarPower />,
          accent: "#818cf8",
          subtitle: `${overview.commissionedOrHandoverCount || 0} commissioned+`,
          navigateTo: "/projects",
        },
        {
          title: "Bank & Loan Stage",
          value: Number(overview.totalBankLoanApply || 0).toLocaleString("en-IN"),
          ...resolveTrend("totalBankLoanApply"),
          icon: <AccountBalance />,
          accent: "#a855f7",
          subtitle: "Loan / payment active",
          navigateTo: "/projects",
        },
        {
          title: "Documents Verified",
          value: Number(overview.totalDocumentSubmission || 0).toLocaleString("en-IN"),
          ...resolveTrend("totalDocumentSubmission"),
          icon: <Description />,
          accent: "#14b8a6",
          subtitle: "Docs submitted",
          navigateTo: "/projects",
        },
        {
          title: "Disbursement",
          value: `₹${Number(overview.totalDisbursement || 0).toLocaleString("en-IN")}`,
          ...resolveTrend("totalDisbursementAmount"),
          icon: <Payments />,
          accent: "#f59e0b",
          subtitle: `${overview.totalDisbursementCount || 0} projects disbursed`,
          navigateTo: "/projects",
        },
        {
          title: "Installations & Beyond",
          value: Number(overview.totalInstallations || 0).toLocaleString("en-IN"),
          ...resolveTrend("totalInstallations"),
          icon: <CheckCircle />,
          accent: "#22c55e",
          subtitle: `${overview.commissionedOrHandoverCount || 0} commissioned/handover`,
          navigateTo: "/projects",
        },
        {
          title: "Team Members",
          value: Number(overview.totalTeamMembers || 0).toLocaleString("en-IN"),
          change: `${dashboardData?.operations?.attendanceToday?.presentCount || 0} today`,
          trend: "up",
          icon: <Group />,
          accent: "#ec4899",
          subtitle: `${dashboardData?.team?.activeCount ?? overview.totalTeamMembers ?? 0} active`,
          navigateTo: "/user-management",
        },
      ];
    }

    const baseStats = [
      {
        title: "Total Visits",
        value: (overview.totalVisits || 0).toLocaleString("en-IN"),
        change: "0%",
        trend: "flat",
        icon: <Visibility />,
        accent: "#38bdf8",
        subtitle,
        navigateTo: "/total-visits",
      },
      {
        title: "Registrations",
        value: (overview.totalRegistrations || 0).toLocaleString("en-IN"),
        change: "0%",
        trend: "flat",
        icon: <PersonAdd />,
        accent: "#818cf8",
        subtitle,
        navigateTo: "/lead-funnel",
      },
      {
        title: "Missed Leads",
        value: (overview.totalMissedLeads || 0).toLocaleString("en-IN"),
        change: "0%",
        trend: "flat",
        icon: <Cancel />,
        accent: "#f59e0b",
        subtitle,
        navigateTo: "/missed-leads",
      },
    ];

    if (userRole === "SUPERVISOR") {
      return [
        ...baseStats,
        {
          title: "My Team",
          value: (overview.totalTeamMembers || 0).toLocaleString("en-IN"),
          change: "Active",
          trend: "flat",
          icon: <Group />,
          accent: "#22c55e",
          subtitle: "Under management",
          navigateTo: "/team-attendance",
        },
        {
          title: "Total Leads",
          value: (overview.totalLeads || 0).toLocaleString("en-IN"),
          change: "0%",
          trend: "flat",
          icon: <AssignmentTurnedIn />,
          accent: "#60a5fa",
          subtitle,
          navigateTo: "/all-leads",
        },
        {
          title: "Conversion",
          value: overview.conversionRate ? `${overview.conversionRate}%` : "0%",
          change: "Ratio",
          trend: "flat",
          icon: <TrendingUp />,
          accent: "#a855f7",
          subtitle: "Visit to Registration",
          navigateTo: "/reports",
        },
      ];
    }

    return [
      ...baseStats,
      {
        title: "My Leads",
        value: (overview.totalLeads || 0).toLocaleString("en-IN"),
        change: "0%",
        trend: "flat",
        icon: <AssignmentTurnedIn />,
        accent: "#22c55e",
        subtitle,
        navigateTo: "/all-leads",
      },
      {
        title: "Today's Target",
        value: overview.todaysTarget?.toString() || "0/5",
        change: "Daily",
        trend: "flat",
        icon: <TaskAlt />,
        accent: "#f59e0b",
        subtitle: "Visits completed",
        navigateTo: "/add-visit",
      },
      {
        title: "My Performance",
        value: overview.conversionRate ? `${overview.conversionRate}%` : "0%",
        change: "Conversion",
        trend: "flat",
        icon: <Assessment />,
        accent: "#a855f7",
        subtitle: "This month",
        navigateTo: "/reports",
      },
    ];
  }, [dashboardData, isAdminLevel, userRole, getTimeSubtitle]);

  const getRecentVisits = useMemo(() => dashboardData?.recentData?.visits?.slice(0, isMobile ? 3 : 5) || [], [dashboardData, isMobile]);
  const getRecentRegistrations = useMemo(() => dashboardData?.recentData?.registrations?.slice(0, isMobile ? 3 : 5) || [], [dashboardData, isMobile]);
  const getRecentMissedLeads = useMemo(() => dashboardData?.recentData?.missedLeads?.slice(0, isMobile ? 3 : 5) || [], [dashboardData, isMobile]);
  const getRecentActivities = useMemo(() => dashboardData?.activities?.slice(0, isMobile ? 3 : 5) || [], [dashboardData, isMobile]);
  const getTeamMembers = useMemo(() => dashboardData?.team?.members?.slice(0, isMobile ? 4 : 8) || [], [dashboardData, isMobile]);

  const getGridSpacing = () => (isMobile ? 1.5 : isTablet ? 2 : 2.5);

  const handleMobileNavChange = (_, newValue) => {
    setMobileNavValue(newValue);
    if (newValue === 0) setActiveSection("home");
    else if (newValue === 1) setActiveSection("stats");
    else if (newValue === 2) setQuickActionsOpen(true);
    else if (newValue === 3) setActiveSection("team");
  };

  if (loading && !dashboardData) {
    return <SolarLoader variant="page" />;
  }

  if (error && !dashboardData) {
    return (
      <Box sx={{ width: "100%", maxWidth: "1600px", mx: "auto", px: { xs: 1, sm: 2, md: 3, lg: 4 } }}>
        <Alert
          severity="error"
          sx={{ borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Retry
            </Button>
          }
        >
          <AlertTitle>Error Loading Dashboard</AlertTitle>
          {error}
        </Alert>
      </Box>
    );
  }

  if (!dashboardData && !loading) {
    return (
      <Box sx={{ width: "100%", maxWidth: "1600px", mx: "auto", px: { xs: 1, sm: 2, md: 3, lg: 4 }, textAlign: "center", py: 8 }}>
        <Info sx={{ fontSize: 56, color: "#38bdf8", mb: 2 }} />
        <Typography variant="h5" color="text.secondary" gutterBottom fontWeight={700}>
          No Data Available
        </Typography>
        <Button variant="contained" onClick={handleRefresh} startIcon={<Refresh />} sx={{ mt: 1, borderRadius: 2 }}>
          Refresh Dashboard
        </Button>
      </Box>
    );
  }

  const cardSurfaceSx = {
    borderRadius: 3,
    boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.4)" : "0 12px 28px rgba(39,76,167,0.08)",
    bgcolor: isDark ? "#0d1527" : "#ffffff",
    border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid #e2e8f0",
    height: "100%",
  };

  if (isMobile) {
    return (
      <>
        <Box sx={{ width: "100%", pb: 9 }}>
          <Card
            sx={{
              mb: 2,
              borderRadius: 3,
              background: isDark ? "linear-gradient(135deg, #0d172a 0%, #1e3a8a 100%)" : `linear-gradient(135deg, ${HEADER_DARK} 0%, ${HEADER_LIGHT} 100%)`,
              color: "white",
            }}
          >
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Box sx={{ display: "flex", gap: 1.25, alignItems: "center" }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: "rgba(255,255,255,0.14)" }}>
                    <DashboardIcon sx={{ fontSize: 20 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={800} sx={{ fontSize: "1.02rem" }}>
                      {getRoleDisplayName()} Dashboard
                    </Typography>
                    <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.8)" }}>
                      {getTimeSubtitle()} • {user?.firstName || "User"}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: "flex", gap: 0.75 }}>
                  <IconButton size="small" onClick={() => setFilterDrawerOpen(true)} sx={{ bgcolor: "rgba(255,255,255,0.14)", color: "white" }}>
                    <FilterList fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={handleRefresh} disabled={refreshing} sx={{ bgcolor: ACTION_ORANGE, color: "white" }}>
                    <Refresh fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
              {loading && <LinearProgress sx={{ borderRadius: 1, mt: 1 }} />}
            </CardContent>
          </Card>

          <Box sx={{ mb: 2, overflowX: "auto", pb: 1 }}>
            <Box sx={{ display: "flex", gap: 1.25, minWidth: "min-content" }}>
              {stats.slice(0, 6).map((stat) => (
                <MobileStatCard key={stat.title} stat={stat} onClick={() => stat.navigateTo && navigate(stat.navigateTo)} />
              ))}
            </Box>
          </Box>

          {(activeSection === "home" || activeSection === "stats") && (
            <Stack spacing={2}>
              {isAdminLevel && dashboardData?.charts && <AdminAnalyticsCharts charts={dashboardData.charts} onNavigate={navigate} />}

              <Card sx={cardSurfaceSx}>
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Recent Visits
                    </Typography>
                    <Button size="small" onClick={() => navigate("/total-visits")} endIcon={<NavigateNext />}>
                      View All
                    </Button>
                  </Box>
                  {getRecentVisits.length === 0 ? (
                    <EmptyStateCard title="No Recent Visits" message="Create a visit to start tracking." icon={<Visibility />} isMobile />
                  ) : (
                    <Stack spacing={1}>
                      {getRecentVisits.map((visit, idx) => (
                        <Paper key={visit._id || idx} elevation={0} sx={{ p: 1.25, borderRadius: 2, bgcolor: isDark ? "#121b2d" : "#f8fafc" }}>
                          <Typography variant="body2" fontWeight={700}>
                            {visit.firstName} {visit.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {visit.phone || "N/A"} • {visit.visitStatus || "Pending"}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            </Stack>
          )}

          {activeSection === "team" && TEAM_OVERVIEW_ROLES.includes(userRole) && (
            <Grid container spacing={1.5}>
              {getTeamMembers.map((member, idx) => (
                <Grid item xs={12} key={member._id || idx}>
                  <TeamMemberCard member={member} onClick={() => member._id && navigate(`/user-details/${member._id}`)} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        <MobileBottomNav value={mobileNavValue} onChange={handleMobileNavChange} />
        <QuickActionsDrawer open={quickActionsOpen} onClose={() => setQuickActionsOpen(false)} navigate={navigate} />
        <FilterDrawer open={filterDrawerOpen} onClose={() => setFilterDrawerOpen(false)} timeFilter={timeFilter} onFilterChange={handleTimeFilterChange} />
      </>
    );
  }

  return (
    <Box sx={{ width: "100%", maxWidth: "1600px", mx: "auto", px: { xs: 1, sm: 2, md: 3, lg: 4 } }}>
      {/* Header Banner */}
      <Card
        sx={{
          mb: 2.5,
          borderRadius: 3.5,
          background: isDark ? "linear-gradient(135deg, #0d172a 0%, #1e3a8a 100%)" : `linear-gradient(135deg, ${HEADER_DARK} 0%, ${HEADER_LIGHT} 100%)`,
          color: "white",
          boxShadow: isDark ? "0 24px 48px rgba(0,0,0,0.5)" : "0 24px 48px rgba(42,83,189,0.18)",
          border: isDark ? "1px solid rgba(255,255,255,0.1)" : "none",
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 2.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: "rgba(255,255,255,0.14)",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                <DashboardIcon sx={{ fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography variant={isTablet ? "h5" : "h4"} fontWeight={800} sx={{ mb: 0.4 }}>
                  {getRoleDisplayName()} Dashboard
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.85)", fontSize: "0.92rem" }}>
                  Welcome back, {user?.firstName || "User"}! Live solar sales, team & project operations ({getTimeSubtitle()})
                </Typography>
                {lastUpdated && (
                  <Typography variant="caption" sx={{ display: "block", mt: 0.6, color: "rgba(255,255,255,0.72)" }}>
                    Last synced: {formatDateTime(lastUpdated)}
                  </Typography>
                )}
              </Box>
            </Box>

            <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { xs: "stretch", sm: "center" }, gap: 1 }}>
              <ToggleButtonGroup
                value={timeFilter}
                exclusive
                onChange={handleTimeFilterChange}
                size="small"
                sx={{
                  bgcolor: "rgba(255,255,255,0.12)",
                  borderRadius: 2.5,
                  p: 0.5,
                  "& .MuiToggleButton-root": {
                    border: "none",
                    borderRadius: 2,
                    px: 1.6,
                    py: 0.75,
                    color: "rgba(255,255,255,0.8)",
                    fontSize: "0.8rem",
                    textTransform: "none",
                    "&.Mui-selected": {
                      bgcolor: "white",
                      color: PRIMARY_COLOR,
                      fontWeight: 700,
                      "&:hover": { bgcolor: "white" },
                    },
                  },
                }}
              >
                {PERIOD_OPTIONS.map((option) => (
                  <ToggleButton key={option.value} value={option.value}>
                    {option.icon}
                    <Box component="span" sx={{ ml: 0.6 }}>
                      {option.label}
                    </Box>
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

              <Button
                variant="contained"
                startIcon={<Refresh />}
                onClick={handleRefresh}
                disabled={refreshing || loading}
                sx={{
                  bgcolor: ACTION_ORANGE,
                  color: "white",
                  borderRadius: 2.5,
                  px: 2.25,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#f08b17", boxShadow: "none" },
                }}
              >
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
            </Box>
          </Box>
        </CardContent>
        {loading && <LinearProgress sx={{ height: 3 }} />}
      </Card>

      {/* Desktop Quick Actions Bar */}
      {isAdminLevel && (
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            mb: 3,
            borderRadius: 3,
            bgcolor: isDark ? "#0d1527" : "#ffffff",
            border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography variant="caption" fontWeight={800} sx={{ px: 1, color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Quick Shortcuts
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {QUICK_ACTIONS.map((action) => (
              <Button
                key={action.path}
                size="small"
                startIcon={React.cloneElement(action.icon, { sx: { color: action.color, fontSize: 17 } })}
                onClick={() => navigate(action.path)}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.8rem",
                  borderRadius: 2,
                  px: 1.4,
                  py: 0.65,
                  color: isDark ? "#e2e8f0" : "#1e293b",
                  bgcolor: isDark ? "rgba(255,255,255,0.04)" : "#f8fafc",
                  border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
                  "&:hover": {
                    borderColor: action.color,
                    bgcolor: alpha(action.color, 0.12),
                  },
                }}
              >
                {action.label}
              </Button>
            ))}
          </Stack>
        </Paper>
      )}

      {/* KPI Cards */}
      <Grid container spacing={getGridSpacing()} sx={{ mb: { xs: 2.5, md: 3.5 } }}>
        {stats.map((stat) => (
          <Grid item xs={6} sm={6} md={4} lg={3} key={stat.title}>
            <StatCard stat={stat} onClick={() => stat.navigateTo && navigate(stat.navigateTo)} />
          </Grid>
        ))}
      </Grid>

      {/* Interactive Analytics Charts */}
      {isAdminLevel && dashboardData?.charts && <AdminAnalyticsCharts charts={dashboardData.charts} onNavigate={navigate} />}

      {/* Pipeline Lists & Activity Feed */}
      <Grid container spacing={getGridSpacing()} sx={{ mb: { xs: 2.5, md: 3.5 } }}>
        {/* Recent Visits */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={cardSurfaceSx}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700} color={isDark ? "#60a5fa" : PRIMARY_COLOR}>
                  Recent Visits
                </Typography>
                <Button size="small" onClick={() => navigate("/total-visits")} endIcon={<NavigateNext />} sx={{ textTransform: "none" }}>
                  View All
                </Button>
              </Box>
              {getRecentVisits.length === 0 ? (
                <EmptyStateCard
                  title="No Recent Visits"
                  message="Schedule a field visit to get started."
                  icon={<Visibility sx={{ fontSize: 36 }} />}
                  action={
                    <Button size="small" variant="contained" onClick={() => navigate("/add-visit")} sx={{ textTransform: "none" }}>
                      Add Visit
                    </Button>
                  }
                />
              ) : (
                <Stack spacing={1.25}>
                  {getRecentVisits.map((visit, idx) => (
                    <Paper
                      key={visit._id || idx}
                      elevation={0}
                      onClick={() => visit._id && navigate(`/all-leads/${visit._id}`)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: visit._id ? "pointer" : "default",
                        bgcolor: isDark ? "#121b2d" : "#f8fafc",
                        border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #e2e8f0",
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.4 }}>
                        <Typography fontWeight={700} variant="body2" noWrap>
                          {visit.firstName} {visit.lastName}
                        </Typography>
                        <Chip label={visit.visitStatus || "Scheduled"} size="small" sx={{ height: 20, fontSize: "0.65rem", fontWeight: 700 }} />
                      </Box>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Phone sx={{ fontSize: 13, color: "text.secondary" }} />
                        <Typography variant="caption" color="text.secondary">
                          {visit.phone || "N/A"}
                        </Typography>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Registrations */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={cardSurfaceSx}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700} color={isDark ? "#818cf8" : PRIMARY_COLOR}>
                  Recent Registrations
                </Typography>
                <Button size="small" onClick={() => navigate("/lead-funnel")} endIcon={<NavigateNext />} sx={{ textTransform: "none" }}>
                  View All
                </Button>
              </Box>
              {getRecentRegistrations.length === 0 ? (
                <EmptyStateCard
                  title="No Registrations"
                  message="Converted registrations will show here."
                  icon={<PersonAdd sx={{ fontSize: 36 }} />}
                  action={
                    <Button size="small" variant="contained" onClick={() => navigate("/all-leads")} sx={{ textTransform: "none" }}>
                      Open Leads
                    </Button>
                  }
                />
              ) : (
                <Stack spacing={1.25}>
                  {getRecentRegistrations.map((reg, idx) => (
                    <Paper
                      key={reg._id || idx}
                      elevation={0}
                      onClick={() => reg._id && navigate(`/all-leads/${reg._id}`)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: reg._id ? "pointer" : "default",
                        bgcolor: isDark ? "#121b2d" : "#f8fafc",
                        border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #e2e8f0",
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.4 }}>
                        <Typography fontWeight={700} variant="body2" noWrap>
                          {reg.firstName} {reg.lastName}
                        </Typography>
                        <Chip
                          label={reg.solarRequirement || "Registered"}
                          size="small"
                          sx={{ height: 20, fontSize: "0.65rem", fontWeight: 700, bgcolor: alpha(SUCCESS_COLOR, 0.16), color: SUCCESS_COLOR }}
                        />
                      </Box>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Phone sx={{ fontSize: 13, color: "text.secondary" }} />
                        <Typography variant="caption" color="text.secondary">
                          {reg.phone || "N/A"}
                        </Typography>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Missed Leads */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={cardSurfaceSx}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700} color="#ef4444">
                  Missed Leads
                </Typography>
                <Button size="small" onClick={() => navigate("/missed-leads")} endIcon={<NavigateNext />} sx={{ textTransform: "none" }}>
                  View All
                </Button>
              </Box>
              {getRecentMissedLeads.length === 0 ? (
                <EmptyStateCard
                  title="Zero Missed Leads"
                  message="No missed leads in this period."
                  icon={<CheckCircle sx={{ fontSize: 36, color: SUCCESS_COLOR }} />}
                />
              ) : (
                <Stack spacing={1.25}>
                  {getRecentMissedLeads.map((lead, idx) => (
                    <Paper
                      key={lead._id || idx}
                      elevation={0}
                      onClick={() => lead._id && navigate(`/all-leads/${lead._id}`)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: lead._id ? "pointer" : "default",
                        bgcolor: alpha(ERROR_COLOR, 0.08),
                        border: `1px solid ${alpha(ERROR_COLOR, 0.22)}`,
                      }}
                    >
                      <Typography fontWeight={700} color={isDark ? "#fca5a5" : ERROR_COLOR} variant="body2" noWrap>
                        {lead.firstName} {lead.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {lead.notes || lead.reason || lead.phone || "Follow-up needed"}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity Feed */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={cardSurfaceSx}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700} color={isDark ? "#38bdf8" : PRIMARY_COLOR}>
                  Recent Activity
                </Typography>
                <Button size="small" onClick={() => navigate("/all-leads")} endIcon={<NavigateNext />} sx={{ textTransform: "none" }}>
                  All Leads
                </Button>
              </Box>
              {getRecentActivities.length === 0 ? (
                <EmptyStateCard
                  title="No Activity Yet"
                  message="Recent lead updates will stream here."
                  icon={<Schedule sx={{ fontSize: 36 }} />}
                />
              ) : (
                <Stack spacing={1.25}>
                  {getRecentActivities.map((activity, idx) => (
                    <ActivityCard key={activity._id || idx} activity={activity} />
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Team Directory */}
      <Grid container spacing={getGridSpacing()}>
        {TEAM_OVERVIEW_ROLES.includes(userRole) && getTeamMembers.length > 0 && (
          <Grid item xs={12}>
            <Card sx={cardSurfaceSx}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="h6" fontWeight={700} color={isDark ? "#60a5fa" : PRIMARY_COLOR}>
                    Team Overview ({dashboardData?.team?.activeCount ?? getTeamMembers.length} active)
                  </Typography>
                  <Button size="small" onClick={() => navigate("/user-management")} endIcon={<NavigateNext />} sx={{ textTransform: "none" }}>
                    View All Team
                  </Button>
                </Box>
                <Grid container spacing={2}>
                  {getTeamMembers.map((member, idx) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={member._id || idx}>
                      <TeamMemberCard member={member} onClick={() => member._id && navigate(`/user-details/${member._id}`)} />
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
