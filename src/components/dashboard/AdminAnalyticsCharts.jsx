import React, { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Stack,
  useTheme,
  alpha,
} from "@mui/material";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  NavigateNext,
  BarChart as BarChartIcon,
  ShowChart,
  AccountTree,
  SolarPower,
  AddCircleOutline,
} from "@mui/icons-material";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STAGE_ORDER = [
  { key: "New", label: "New Leads", color: "#38bdf8" },
  { key: "Visit", label: "Field Visits", color: "#60a5fa" },
  { key: "Registration", label: "Registration", color: "#818cf8" },
  { key: "Bank Loan Apply", label: "Bank Loan", color: "#a855f7" },
  { key: "Document Submission", label: "Documents", color: "#14b8a6" },
  { key: "Bank at Pending", label: "Bank Pending", color: "#f59e0b" },
  { key: "Disbursement", label: "Disbursed", color: "#f97316" },
  { key: "Installation Completion", label: "Installed", color: "#22c55e" },
  { key: "Missed Leads", label: "Missed", color: "#ef4444" },
];

const SERIES_META = [
  { key: "totalLeads", label: "Total Leads", color: "#38bdf8", gradientId: "barLeadsGrad" },
  { key: "totalVisits", label: "Field Visits", color: "#818cf8", gradientId: "barVisitsGrad" },
  { key: "totalRegistrations", label: "Registrations", color: "#22c55e", gradientId: "barRegsGrad" },
];

const getStageColor = (order) => {
  if (order >= 16) return "#22c55e";
  if (order >= 7) return "#38bdf8";
  if (order >= 5) return "#f59e0b";
  return "#818cf8";
};

const CustomMonthlyTooltip = ({ active, payload, label, isDark }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  const leads = Number(row.totalLeads || 0);
  const regs = Number(row.totalRegistrations || 0);
  const convRate = leads > 0 ? Math.round((regs / leads) * 100) : 0;

  return (
    <Box
      sx={{
        p: 1.5,
        minWidth: 184,
        borderRadius: 2.5,
        bgcolor: isDark ? "rgba(15, 23, 42, 0.94)" : "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(12px)",
        border: `1px solid ${isDark ? "rgba(148,163,184,0.22)" : "#cbd5e1"}`,
        boxShadow: isDark ? "0 16px 36px rgba(0,0,0,0.55)" : "0 12px 28px rgba(15,23,42,0.12)",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="caption" fontWeight={800} sx={{ fontSize: "0.78rem", color: isDark ? "#f8fafc" : "#0f172a" }}>
          {label} Summary
        </Typography>
        <Typography
          variant="caption"
          fontWeight={700}
          sx={{
            px: 0.75,
            py: 0.2,
            borderRadius: 1,
            fontSize: "0.66rem",
            bgcolor: alpha("#22c55e", 0.14),
            color: "#22c55e",
          }}
        >
          {convRate}% conv
        </Typography>
      </Box>
      <Stack spacing={0.65}>
        {payload.map((entry) => (
          <Box key={entry.dataKey} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: entry.color }} />
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.72rem" }}>
                {entry.name}
              </Typography>
            </Stack>
            <Typography variant="caption" fontWeight={800} sx={{ fontSize: "0.76rem", color: isDark ? "#f8fafc" : "#0f172a" }}>
              {Number(entry.value || 0).toLocaleString("en-IN")}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

const CustomPieTooltip = ({ active, payload, isDark }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload || {};
  return (
    <Box
      sx={{
        px: 1.4,
        py: 0.9,
        borderRadius: 2,
        bgcolor: isDark ? "rgba(15, 23, 42, 0.95)" : "#ffffff",
        border: `1px solid ${isDark ? "rgba(148,163,184,0.22)" : "#cbd5e1"}`,
        boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center">
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
        <Typography variant="caption" fontWeight={700}>
          {item.name}: {item.count}
        </Typography>
      </Stack>
    </Box>
  );
};

export default function AdminAnalyticsCharts({ charts, onNavigate }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [funnelTab, setFunnelTab] = useState(0);
  const [chartType, setChartType] = useState("bar");
  const [rangeMode, setRangeMode] = useState("6m");
  const [visibleSeries, setVisibleSeries] = useState({
    totalLeads: true,
    totalVisits: true,
    totalRegistrations: true,
  });

  const fullMonthlySeries = useMemo(() => {
    const rawMonthly = Array.isArray(charts?.monthly) ? charts.monthly : [];
    const byMonth = new Map(rawMonthly.map((item) => [Number(item.month), item]));
    return MONTH_NAMES.map((name, idx) => {
      const m = byMonth.get(idx + 1);
      return {
        monthNum: idx + 1,
        name,
        totalLeads: Number(m?.totalLeads || 0),
        totalVisits: Number(m?.totalVisits || 0),
        totalRegistrations: Number(m?.totalRegistrations || 0),
      };
    });
  }, [charts?.monthly]);

  const monthlySeries = useMemo(() => {
    if (rangeMode === "12m") return fullMonthlySeries;

    const nonZeroIndices = fullMonthlySeries
      .map((item, idx) =>
        item.totalLeads > 0 || item.totalVisits > 0 || item.totalRegistrations > 0 ? idx : -1
      )
      .filter((idx) => idx >= 0);

    if (nonZeroIndices.length === 0) return fullMonthlySeries.slice(-6);

    const lastActive = nonZeroIndices[nonZeroIndices.length - 1];
    const startIdx = Math.max(0, Math.min(lastActive - 5, 6));
    return fullMonthlySeries.slice(startIdx, startIdx + 6);
  }, [fullMonthlySeries, rangeMode]);

  const monthlyTotals = useMemo(() => {
    return fullMonthlySeries.reduce(
      (acc, item) => {
        acc.totalLeads += item.totalLeads;
        acc.totalVisits += item.totalVisits;
        acc.totalRegistrations += item.totalRegistrations;
        return acc;
      },
      { totalLeads: 0, totalVisits: 0, totalRegistrations: 0 }
    );
  }, [fullMonthlySeries]);

  const hasMonthlyActivity =
    monthlyTotals.totalLeads > 0 || monthlyTotals.totalVisits > 0 || monthlyTotals.totalRegistrations > 0;

  const stageSeries = useMemo(() => {
    const rawStatus = Array.isArray(charts?.statusDistribution) ? charts.statusDistribution : [];
    const statusMap = new Map(rawStatus.map((s) => [String(s.status || "").trim(), Number(s.count || 0)]));
    return STAGE_ORDER.map((stage) => ({
      name: stage.label,
      fullStatus: stage.key,
      count: statusMap.get(stage.key) || 0,
      color: stage.color,
    })).filter((item) => item.count > 0);
  }, [charts?.statusDistribution]);

  const projectStageSeries = useMemo(() => {
    const rawStages = Array.isArray(charts?.projectStages) ? charts.projectStages : [];
    const activeOnly = rawStages.filter((s) => Number(s.count || 0) > 0);
    return activeOnly.map((s) => ({
      key: s.key || s.label,
      order: Number(s.order || 0),
      orderLabel: `#${String(s.order || 0).padStart(2, "0")}`,
      label: s.label,
      count: Number(s.count || 0),
      color: getStageColor(Number(s.order || 0)),
    }));
  }, [charts?.projectStages]);

  const phaseBreakdown = useMemo(() => {
    const totals = projectStageSeries.reduce(
      (acc, stage) => {
        if (stage.order <= 6) acc.preInstall += stage.count;
        else if (stage.order <= 15) acc.execution += stage.count;
        else acc.commissioning += stage.count;
        acc.total += stage.count;
        return acc;
      },
      { preInstall: 0, execution: 0, commissioning: 0, total: 0 }
    );
    return totals;
  }, [projectStageSeries]);

  const maxProjectStageCount = useMemo(
    () => Math.max(1, ...projectStageSeries.map((s) => s.count)),
    [projectStageSeries]
  );

  const totalLeadStatusCount = useMemo(
    () => stageSeries.reduce((sum, s) => sum + s.count, 0),
    [stageSeries]
  );

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.totalLeads && !next.totalVisits && !next.totalRegistrations) return prev;
      return next;
    });
  };

  const cardSx = {
    borderRadius: 3,
    bgcolor: isDark ? "#0d1527" : "#ffffff",
    border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
    boxShadow: isDark ? "0 12px 32px rgba(0,0,0,0.42)" : "0 12px 28px rgba(15,23,42,0.06)",
    height: "100%",
  };

  const surfaceSubtle = isDark ? "rgba(255,255,255,0.035)" : "#f8fafc";
  const borderSubtle = isDark ? "rgba(255,255,255,0.07)" : "#e2e8f0";
  const axisColor = isDark ? "#64748b" : "#64748b";
  const gridColor = isDark ? "rgba(148,163,184,0.1)" : "#e2e8f0";

  return (
    <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 2.5, md: 3.5 } }}>
      {/* Monthly Solar Performance Analytics */}
      <Grid item xs={12} lg={7}>
        <Card sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 }, display: "flex", flexDirection: "column", height: "100%" }}>
            {/* Top Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2, flexWrap: "wrap", gap: 1.5 }}>
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Box
                  sx={{
                    p: 1.05,
                    borderRadius: 2.25,
                    background: "linear-gradient(135deg, rgba(56,189,248,0.22), rgba(59,130,246,0.1))",
                    border: `1px solid ${alpha("#38bdf8", 0.28)}`,
                    color: "#38bdf8",
                    display: "flex",
                  }}
                >
                  <ShowChart fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800} sx={{ fontSize: { xs: "0.95rem", sm: "1.06rem" }, lineHeight: 1.25 }}>
                    Monthly Solar Lead & Conversion Trend
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Monthly inflow vs field visits & registrations ({rangeMode === "6m" ? "Active 6M" : "12M View"})
                  </Typography>
                </Box>
              </Stack>

              {/* Controls Row */}
              <Stack direction="row" spacing={1} alignItems="center">
                <Box
                  sx={{
                    display: "inline-flex",
                    p: 0.35,
                    borderRadius: 2,
                    bgcolor: surfaceSubtle,
                    border: `1px solid ${borderSubtle}`,
                  }}
                >
                  {[
                    { id: "6m", label: "6M" },
                    { id: "12m", label: "1Y" },
                  ].map((opt) => (
                    <Box
                      key={opt.id}
                      onClick={() => setRangeMode(opt.id)}
                      sx={{
                        px: 1.1,
                        py: 0.35,
                        borderRadius: 1.5,
                        cursor: "pointer",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        bgcolor: rangeMode === opt.id ? alpha("#38bdf8", 0.18) : "transparent",
                        color: rangeMode === opt.id ? "#38bdf8" : "text.secondary",
                        transition: "all 0.18s ease",
                      }}
                    >
                      {opt.label}
                    </Box>
                  ))}
                </Box>

                <Box
                  sx={{
                    display: "inline-flex",
                    p: 0.35,
                    borderRadius: 2,
                    bgcolor: surfaceSubtle,
                    border: `1px solid ${borderSubtle}`,
                  }}
                >
                  {[
                    { id: "bar", icon: <BarChartIcon sx={{ fontSize: 15 }} />, title: "Bar View" },
                    { id: "area", icon: <ShowChart sx={{ fontSize: 15 }} />, title: "Trend View" },
                  ].map((mode) => (
                    <Box
                      key={mode.id}
                      title={mode.title}
                      onClick={() => setChartType(mode.id)}
                      sx={{
                        px: 0.9,
                        py: 0.35,
                        borderRadius: 1.5,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        bgcolor: chartType === mode.id ? alpha("#38bdf8", 0.18) : "transparent",
                        color: chartType === mode.id ? "#38bdf8" : "text.secondary",
                        transition: "all 0.18s ease",
                      }}
                    >
                      {mode.icon}
                    </Box>
                  ))}
                </Box>

                <Button
                  size="small"
                  endIcon={<NavigateNext />}
                  onClick={() => onNavigate("/reports")}
                  sx={{ textTransform: "none", fontWeight: 700, fontSize: "0.78rem" }}
                >
                  Reports
                </Button>
              </Stack>
            </Box>

            {/* Interactive Metric Summary Strip */}
            <Grid container spacing={1.25} sx={{ mb: 2 }}>
              {SERIES_META.map((meta) => {
                const val = monthlyTotals[meta.key] || 0;
                const active = visibleSeries[meta.key];
                const rate =
                  meta.key === "totalLeads"
                    ? "Yearly"
                    : monthlyTotals.totalLeads > 0
                      ? `${Math.round((val / monthlyTotals.totalLeads) * 100)}% of leads`
                      : "0%";

                return (
                  <Grid item xs={4} key={meta.key}>
                    <Box
                      onClick={() => toggleSeries(meta.key)}
                      sx={{
                        px: 1.35,
                        py: 1,
                        borderRadius: 2.25,
                        cursor: "pointer",
                        bgcolor: active ? alpha(meta.color, isDark ? 0.1 : 0.08) : surfaceSubtle,
                        border: `1px solid ${active ? alpha(meta.color, 0.35) : borderSubtle}`,
                        opacity: active ? 1 : 0.52,
                        transition: "all 0.18s ease",
                        "&:hover": { borderColor: alpha(meta.color, 0.6) },
                      }}
                    >
                      <Stack direction="row" spacing={0.7} alignItems="center" sx={{ mb: 0.2 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: meta.color }} />
                        <Typography variant="caption" fontWeight={700} color="text.secondary" noWrap sx={{ fontSize: "0.7rem" }}>
                          {meta.label}
                        </Typography>
                      </Stack>
                      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 0.5 }}>
                        <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.2, fontSize: { xs: "0.95rem", sm: "1.1rem" } }}>
                          {val.toLocaleString("en-IN")}
                        </Typography>
                        <Typography variant="caption" fontWeight={700} sx={{ fontSize: "0.66rem", color: meta.color, display: { xs: "none", sm: "inline" } }}>
                          {rate}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>

            {/* Chart Area or Clean Empty State */}
            {!hasMonthlyActivity ? (
              <Box
                sx={{
                  flex: 1,
                  minHeight: 248,
                  borderRadius: 2.5,
                  bgcolor: surfaceSubtle,
                  border: `1px dashed ${borderSubtle}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  px: 3,
                }}
              >
                <ShowChart sx={{ fontSize: 38, color: "#38bdf8", opacity: 0.7, mb: 1 }} />
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  No Monthly Trend Data Yet
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 320, mb: 2 }}>
                  Leads created, field visits, and solar registrations for this year will visualize here automatically.
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<AddCircleOutline />}
                  onClick={() => onNavigate("/add-lead")}
                  sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700 }}
                >
                  Add First Lead
                </Button>
              </Box>
            ) : (
              <Box sx={{ width: "100%", height: 248 }}>
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === "bar" ? (
                    <ComposedChart data={monthlySeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={4} barCategoryGap="26%">
                      <defs>
                        <linearGradient id="barLeadsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.95} />
                          <stop offset="100%" stopColor="#0284c7" stopOpacity={0.55} />
                        </linearGradient>
                        <linearGradient id="barVisitsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#818cf8" stopOpacity={0.95} />
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.55} />
                        </linearGradient>
                        <linearGradient id="barRegsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22c55e" stopOpacity={0.95} />
                          <stop offset="100%" stopColor="#15803d" stopOpacity={0.55} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="name" stroke={axisColor} tick={{ fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                      <YAxis stroke={axisColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip cursor={{ fill: isDark ? "rgba(255,255,255,0.035)" : "rgba(15,23,42,0.04)", radius: 6 }} content={<CustomMonthlyTooltip isDark={isDark} />} />
                      {visibleSeries.totalLeads && (
                        <Bar dataKey="totalLeads" name="Total Leads" fill="url(#barLeadsGrad)" radius={[6, 6, 0, 0]} maxBarSize={22} />
                      )}
                      {visibleSeries.totalVisits && (
                        <Bar dataKey="totalVisits" name="Field Visits" fill="url(#barVisitsGrad)" radius={[6, 6, 0, 0]} maxBarSize={22} />
                      )}
                      {visibleSeries.totalRegistrations && (
                        <Line
                          type="monotone"
                          dataKey="totalRegistrations"
                          name="Registrations"
                          stroke="#22c55e"
                          strokeWidth={2.6}
                          dot={{ r: 3.5, fill: "#22c55e", strokeWidth: 2, stroke: isDark ? "#0d1527" : "#ffffff" }}
                          activeDot={{ r: 5.5, fill: "#22c55e" }}
                        />
                      )}
                    </ComposedChart>
                  ) : (
                    <AreaChart data={monthlySeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="areaLeadFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="areaVisitFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#818cf8" stopOpacity={0.24} />
                          <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="areaRegFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="name" stroke={axisColor} tick={{ fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                      <YAxis stroke={axisColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip content={<CustomMonthlyTooltip isDark={isDark} />} />
                      {visibleSeries.totalLeads && (
                        <Area
                          type="monotone"
                          dataKey="totalLeads"
                          name="Total Leads"
                          stroke="#38bdf8"
                          strokeWidth={2.4}
                          fill="url(#areaLeadFill)"
                          dot={{ r: 3, fill: "#38bdf8", strokeWidth: 0 }}
                          activeDot={{ r: 5 }}
                        />
                      )}
                      {visibleSeries.totalVisits && (
                        <Area
                          type="monotone"
                          dataKey="totalVisits"
                          name="Field Visits"
                          stroke="#818cf8"
                          strokeWidth={2.2}
                          fill="url(#areaVisitFill)"
                          dot={{ r: 3, fill: "#818cf8", strokeWidth: 0 }}
                          activeDot={{ r: 5 }}
                        />
                      )}
                      {visibleSeries.totalRegistrations && (
                        <Area
                          type="monotone"
                          dataKey="totalRegistrations"
                          name="Registrations"
                          stroke="#22c55e"
                          strokeWidth={2.4}
                          fill="url(#areaRegFill)"
                          dot={{ r: 3, fill: "#22c55e", strokeWidth: 0 }}
                          activeDot={{ r: 5 }}
                        />
                      )}
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Pipeline & Stage Breakdown */}
      <Grid item xs={12} lg={5}>
        <Card sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 }, display: "flex", flexDirection: "column", height: "100%" }}>
            {/* Top Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.75, gap: 1 }}>
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Box
                  sx={{
                    p: 1.05,
                    borderRadius: 2.25,
                    background: "linear-gradient(135deg, rgba(168,85,247,0.22), rgba(129,140,248,0.1))",
                    border: `1px solid ${alpha("#a855f7", 0.28)}`,
                    color: "#a855f7",
                    display: "flex",
                  }}
                >
                  <AccountTree fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800} sx={{ fontSize: { xs: "0.95rem", sm: "1.06rem" }, lineHeight: 1.25 }}>
                    {funnelTab === 0 ? "Project Stage Distribution" : "Lead Status Breakdown"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {funnelTab === 0
                      ? `${phaseBreakdown.total} active across 19 solar stages`
                      : `${totalLeadStatusCount} total pipeline leads`}
                  </Typography>
                </Box>
              </Stack>

              <Button
                size="small"
                endIcon={<NavigateNext />}
                onClick={() => onNavigate(funnelTab === 0 ? "/projects" : "/lead-funnel")}
                sx={{ textTransform: "none", fontWeight: 700, fontSize: "0.78rem", flexShrink: 0 }}
              >
                {funnelTab === 0 ? "Projects" : "Funnel"}
              </Button>
            </Box>

            {/* Segmented Pill Switcher */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                p: 0.45,
                mb: 2,
                borderRadius: 2.25,
                bgcolor: surfaceSubtle,
                border: `1px solid ${borderSubtle}`,
                gap: 0.5,
              }}
            >
              {[
                { idx: 0, label: `Project Workflow (${phaseBreakdown.total})` },
                { idx: 1, label: `Lead Status (${totalLeadStatusCount})` },
              ].map((tab) => {
                const selected = funnelTab === tab.idx;
                return (
                  <Box
                    key={tab.idx}
                    onClick={() => setFunnelTab(tab.idx)}
                    sx={{
                      py: 0.65,
                      px: 1.25,
                      borderRadius: 1.75,
                      textAlign: "center",
                      cursor: "pointer",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      bgcolor: selected ? (isDark ? "#1a2744" : "#ffffff") : "transparent",
                      color: selected ? (isDark ? "#f8fafc" : "#0f172a") : "text.secondary",
                      boxShadow: selected ? (isDark ? "0 2px 8px rgba(0,0,0,0.35)" : "0 2px 6px rgba(15,23,42,0.08)") : "none",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {tab.label}
                  </Box>
                );
              })}
            </Box>

            {funnelTab === 0 ? (
              projectStageSeries.length === 0 ? (
                <Box
                  sx={{
                    flex: 1,
                    minHeight: 248,
                    borderRadius: 2.5,
                    bgcolor: surfaceSubtle,
                    border: `1px dashed ${borderSubtle}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    px: 3,
                  }}
                >
                  <SolarPower sx={{ fontSize: 36, color: "#818cf8", opacity: 0.75, mb: 1 }} />
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    No Active Projects Yet
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 280 }}>
                    Converted solar projects and their execution milestones will appear here.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  {/* 3-Phase Distribution Bar */}
                  <Box sx={{ mb: 1.75 }}>
                    <Box sx={{ display: "flex", height: 8, borderRadius: 99, overflow: "hidden", bgcolor: surfaceSubtle, gap: 0.35 }}>
                      {[
                        { count: phaseBreakdown.preInstall, color: "#818cf8" },
                        { count: phaseBreakdown.execution, color: "#38bdf8" },
                        { count: phaseBreakdown.commissioning, color: "#22c55e" },
                      ].map((seg, idx) =>
                        seg.count > 0 ? (
                          <Box
                            key={idx}
                            sx={{
                              width: `${(seg.count / Math.max(1, phaseBreakdown.total)) * 100}%`,
                              bgcolor: seg.color,
                              borderRadius: 99,
                              transition: "width 0.35s ease",
                            }}
                          />
                        ) : null
                      )}
                    </Box>
                    <Stack direction="row" spacing={1.5} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
                      {[
                        { label: "Pre-Install", count: phaseBreakdown.preInstall, color: "#818cf8" },
                        { label: "Execution", count: phaseBreakdown.execution, color: "#38bdf8" },
                        { label: "Commissioned+", count: phaseBreakdown.commissioning, color: "#22c55e" },
                      ].map((p) => (
                        <Stack key={p.label} direction="row" spacing={0.5} alignItems="center">
                          <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: p.color }} />
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem", fontWeight: 600 }}>
                            {p.label}: <strong style={{ color: isDark ? "#f8fafc" : "#0f172a" }}>{p.count}</strong>
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  {/* Clean Interactive Single-Line Stage Rows */}
                  <Stack
                    spacing={1.1}
                    sx={{
                      maxHeight: 218,
                      overflowY: "auto",
                      pr: 0.5,
                      "&::-webkit-scrollbar": { width: 5 },
                      "&::-webkit-scrollbar-thumb": { bgcolor: alpha("#94a3b8", 0.3), borderRadius: 99 },
                    }}
                  >
                    {projectStageSeries.map((stage) => {
                      const barPct = Math.max(6, Math.round((stage.count / maxProjectStageCount) * 100));
                      const sharePct = Math.round((stage.count / Math.max(1, phaseBreakdown.total)) * 100);
                      return (
                        <Box
                          key={stage.key}
                          onClick={() => onNavigate("/projects")}
                          sx={{
                            px: 1.2,
                            py: 0.85,
                            borderRadius: 2,
                            cursor: "pointer",
                            bgcolor: surfaceSubtle,
                            border: `1px solid ${borderSubtle}`,
                            transition: "all 0.16s ease",
                            "&:hover": {
                              borderColor: alpha(stage.color, 0.55),
                              bgcolor: alpha(stage.color, isDark ? 0.08 : 0.05),
                            },
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 0.6 }}>
                            <Stack direction="row" spacing={0.9} alignItems="center" sx={{ minWidth: 0 }}>
                              <Typography
                                variant="caption"
                                fontWeight={800}
                                sx={{
                                  px: 0.7,
                                  py: 0.15,
                                  borderRadius: 1,
                                  fontSize: "0.66rem",
                                  bgcolor: alpha(stage.color, 0.16),
                                  color: stage.color,
                                  flexShrink: 0,
                                }}
                              >
                                {stage.orderLabel}
                              </Typography>
                              <Typography variant="caption" fontWeight={700} noWrap sx={{ fontSize: "0.78rem" }}>
                                {stage.label}
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.75} alignItems="baseline" sx={{ flexShrink: 0 }}>
                              <Typography variant="caption" fontWeight={800} sx={{ fontSize: "0.82rem", color: isDark ? "#f8fafc" : "#0f172a" }}>
                                {stage.count}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem", minWidth: 28, textAlign: "right" }}>
                                {sharePct}%
                              </Typography>
                            </Stack>
                          </Box>
                          <Box sx={{ height: 6, borderRadius: 99, bgcolor: isDark ? "rgba(255,255,255,0.06)" : "#e2e8f0", overflow: "hidden" }}>
                            <Box
                              sx={{
                                width: `${barPct}%`,
                                height: "100%",
                                borderRadius: 99,
                                background: `linear-gradient(90deg, ${stage.color}, ${alpha(stage.color, 0.72)})`,
                                transition: "width 0.35s ease",
                              }}
                            />
                          </Box>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              )
            ) : stageSeries.length === 0 ? (
              <Box
                sx={{
                  flex: 1,
                  minHeight: 248,
                  borderRadius: 2.5,
                  bgcolor: surfaceSubtle,
                  border: `1px dashed ${borderSubtle}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  px: 3,
                }}
              >
                <AccountTree sx={{ fontSize: 36, color: "#a855f7", opacity: 0.75, mb: 1 }} />
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  No Lead Funnel Data Yet
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Lead stages will populate automatically as new inquiries are added.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
                <Grid item xs={12} sm={6} sx={{ height: 220, position: "relative" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stageSeries}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {stageSeries.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip isDark={isDark} />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.1 }}>
                      {totalLeadStatusCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem", fontWeight: 700 }}>
                      TOTAL LEADS
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.85} sx={{ maxHeight: 225, overflowY: "auto", pr: 0.5 }}>
                    {stageSeries.map((entry) => {
                      const pct = Math.round((entry.count / Math.max(1, totalLeadStatusCount)) * 100);
                      return (
                        <Box
                          key={entry.name}
                          onClick={() => onNavigate("/lead-funnel")}
                          sx={{
                            px: 1.1,
                            py: 0.75,
                            borderRadius: 1.75,
                            cursor: "pointer",
                            bgcolor: surfaceSubtle,
                            border: `1px solid ${borderSubtle}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                            "&:hover": { borderColor: alpha(entry.color, 0.55) },
                          }}
                        >
                          <Stack direction="row" spacing={0.85} alignItems="center" sx={{ minWidth: 0 }}>
                            <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: entry.color, flexShrink: 0 }} />
                            <Typography variant="caption" fontWeight={700} noWrap sx={{ fontSize: "0.75rem" }}>
                              {entry.name}
                            </Typography>
                          </Stack>
                          <Typography variant="caption" fontWeight={800} sx={{ fontSize: "0.76rem", flexShrink: 0 }}>
                            {entry.count}{" "}
                            <Box component="span" sx={{ color: "text.secondary", fontWeight: 600 }}>
                              ({pct}%)
                            </Box>
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
