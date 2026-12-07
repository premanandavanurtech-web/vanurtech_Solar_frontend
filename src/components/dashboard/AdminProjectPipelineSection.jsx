import React, { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Chip,
  Stack,
  Paper,
  Tabs,
  Tab,
  useTheme,
  alpha,
} from "@mui/material";
import {
  Workspaces,
  FactCheck,
  DescriptionOutlined,
  Receipt,
  CalendarMonth,
  TrendingUp,
  Bolt,
  TaskAlt,
  EmailOutlined,
  ReceiptLongOutlined,
  PaidOutlined,
  FactCheckOutlined,
  SpeedOutlined,
  AccountBalanceOutlined,
  PriceCheckOutlined,
  VerifiedOutlined,
  RedeemOutlined,
  MonetizationOnOutlined,
  AssignmentTurnedIn,
  NavigateNext,
  SolarPower,
} from "@mui/icons-material";

const STAGE_UI_META = {
  lead_converted: { color: "#10b981", icon: Workspaces },
  registration: { color: "#8b5cf6", icon: FactCheck },
  document: { color: "#06b6d4", icon: DescriptionOutlined },
  payment: { color: "#6366f1", icon: Receipt },
  loan_pending: { color: "#f59e0b", icon: CalendarMonth },
  disbursement: { color: "#f97316", icon: TrendingUp },
  installation: { color: "#0ea5e9", icon: Bolt },
  dcr_generation: { color: "#14b8a6", icon: TaskAlt },
  notification_email: { color: "#3b82f6", icon: EmailOutlined },
  demand_note: { color: "#8b5cf6", icon: ReceiptLongOutlined },
  demand_note_payment: { color: "#10b981", icon: PaidOutlined },
  inspection: { color: "#ec4899", icon: FactCheckOutlined },
  meter_installation: { color: "#0284c7", icon: SpeedOutlined },
  phase2_disbursement: { color: "#f59e0b", icon: AccountBalanceOutlined },
  final_payment: { color: "#6366f1", icon: PriceCheckOutlined },
  project_commissioning: { color: "#10b981", icon: VerifiedOutlined },
  discom_approval: { color: "#059669", icon: TaskAlt },
  subsidy_redeemed: { color: "#f97316", icon: RedeemOutlined },
  subsidy_received: { color: "#22c55e", icon: MonetizationOnOutlined },
  ready_handover: { color: "#10b981", icon: AssignmentTurnedIn },
};

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

export default function AdminProjectPipelineSection({ projects, onNavigate }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [groupTab, setGroupTab] = useState(0);

  const stages = useMemo(
    () => (Array.isArray(projects?.projectStages) ? projects.projectStages : []),
    [projects?.projectStages]
  );

  const visibleStages = useMemo(() => {
    if (groupTab === 1) return stages.filter((s) => s.order >= 1 && s.order <= 6);
    if (groupTab === 2) return stages.filter((s) => s.order >= 7 && s.order <= 15);
    if (groupTab === 3) return stages.filter((s) => s.order >= 16);
    return stages;
  }, [stages, groupTab]);

  const financials = projects?.financials || {};
  const recentProjects = Array.isArray(projects?.recentProjects) ? projects.recentProjects : [];

  const financialCards = [
    { label: "Advance Paid", value: financials.advancePaid || 0, color: "#6366f1" },
    { label: "Phase 1 Disbursed", value: financials.phase1Disbursed || 0, color: "#f97316" },
    { label: "Phase 2 Disbursed", value: financials.phase2Disbursed || 0, color: "#f59e0b" },
    { label: "Subsidy Received", value: financials.subsidyReceived || 0, color: "#22c55e" },
  ];

  return (
    <Card
      sx={{
        mb: { xs: 2.5, md: 3.5 },
        borderRadius: 3,
        bgcolor: isDark ? "#0d1527" : "#ffffff",
        border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
        boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.4)" : "0 12px 28px rgba(15,23,42,0.06)",
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 1.5,
            mb: 2,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                p: 1.1,
                borderRadius: 2.2,
                bgcolor: alpha("#38bdf8", 0.14),
                color: "#38bdf8",
                display: "flex",
              }}
            >
              <SolarPower />
            </Box>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="h6" fontWeight={800} sx={{ fontSize: { xs: "1rem", sm: "1.12rem" } }}>
                  Solar Project Execution Pipeline
                </Typography>
                <Chip
                  size="small"
                  label={`${projects?.totalActive || 0} Projects`}
                  sx={{ height: 22, fontWeight: 700, bgcolor: alpha("#38bdf8", 0.15), color: "#38bdf8" }}
                />
                <Chip
                  size="small"
                  label={`${projects?.installedProjectsCount || 0} Installed+`}
                  sx={{ height: 22, fontWeight: 700, bgcolor: alpha("#22c55e", 0.15), color: "#22c55e" }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Live count across all 19 solar workflow milestones + customer handover (click any stage to view projects)
              </Typography>
            </Box>
          </Stack>

          <Button
            size="small"
            variant="outlined"
            endIcon={<NavigateNext />}
            onClick={() => onNavigate("/projects")}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
          >
            Open Projects Board
          </Button>
        </Box>

        {/* Financial Breakdown Strip */}
        <Grid container spacing={1.5} sx={{ mb: 2.2 }}>
          {financialCards.map((item) => (
            <Grid item xs={6} sm={3} key={item.label}>
              <Paper
                elevation={0}
                sx={{
                  p: 1.4,
                  borderRadius: 2,
                  bgcolor: isDark ? "#121b2d" : "#f8fafc",
                  border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #e2e8f0",
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
                  {item.label}
                </Typography>
                <Typography variant="subtitle1" fontWeight={800} sx={{ color: item.color }}>
                  {formatCurrency(item.value)}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Stage Group Tabs */}
        <Tabs
          value={groupTab}
          onChange={(_, val) => setGroupTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mb: 2,
            minHeight: 36,
            borderBottom: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
            "& .MuiTab-root": {
              minHeight: 36,
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.8rem",
            },
          }}
        >
          <Tab label={`All Workflow (${stages.length})`} />
          <Tab label="Pre-Install & Finance (1–6)" />
          <Tab label="Installation & DISCOM (7–15)" />
          <Tab label="Commissioning & Subsidy (16–20)" />
        </Tabs>

        {/* All 19+1 Workflow Stages Grid */}
        <Grid container spacing={1.25}>
          {visibleStages.map((stage) => {
            const meta = STAGE_UI_META[stage.key] || { color: "#38bdf8", icon: Workspaces };
            const IconComp = meta.icon;
            const hasItems = Number(stage.count || 0) > 0;

            return (
              <Grid item xs={6} sm={4} md={3} lg={2.4} key={stage.key}>
                <Paper
                  elevation={0}
                  onClick={() => onNavigate("/projects", { state: { stageFilter: stage.key } })}
                  sx={{
                    p: 1.4,
                    borderRadius: 2.2,
                    cursor: "pointer",
                    height: "100%",
                    transition: "all 0.2s ease",
                    bgcolor: hasItems
                      ? alpha(meta.color, isDark ? 0.12 : 0.08)
                      : isDark
                        ? "#121b2d"
                        : "#f8fafc",
                    border: hasItems
                      ? `1px solid ${alpha(meta.color, 0.4)}`
                      : isDark
                        ? "1px solid rgba(255,255,255,0.06)"
                        : "1px solid #e2e8f0",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      borderColor: meta.color,
                      bgcolor: alpha(meta.color, isDark ? 0.18 : 0.12),
                    },
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Box
                        sx={{
                          width: 26,
                          height: 26,
                          borderRadius: 1.5,
                          bgcolor: alpha(meta.color, 0.2),
                          color: meta.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <IconComp sx={{ fontSize: 15 }} />
                      </Box>
                      <Typography variant="caption" fontWeight={800} sx={{ color: "text.secondary", fontSize: "0.68rem" }}>
                        #{String(stage.order).padStart(2, "0")}
                      </Typography>
                    </Stack>
                    <Chip
                      size="small"
                      label={stage.count || 0}
                      sx={{
                        height: 20,
                        minWidth: 28,
                        fontWeight: 800,
                        fontSize: "0.72rem",
                        bgcolor: hasItems ? meta.color : isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0",
                        color: hasItems ? "#ffffff" : "text.secondary",
                      }}
                    />
                  </Stack>
                  <Typography variant="caption" fontWeight={700} noWrap display="block" sx={{ fontSize: "0.78rem" }}>
                    {stage.label}
                  </Typography>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Recent Projects with Stage Pills */}
        {recentProjects.length > 0 && (
          <Box sx={{ mt: 2.5 }}>
            <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: "0.06em", display: "block", mb: 1.2 }}>
              Latest Active Projects & Current Stage
            </Typography>
            <Grid container spacing={1.25}>
              {recentProjects.slice(0, 4).map((proj) => {
                const meta = STAGE_UI_META[proj.currentStage] || { color: "#38bdf8" };
                return (
                  <Grid item xs={12} sm={6} md={3} key={proj._id}>
                    <Paper
                      elevation={0}
                      onClick={() => onNavigate("/projects", { state: { highlightProjectId: proj._id } })}
                      sx={{
                        p: 1.4,
                        borderRadius: 2,
                        cursor: "pointer",
                        bgcolor: isDark ? "#121b2d" : "#f8fafc",
                        border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
                        "&:hover": { borderColor: meta.color },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={700} noWrap>
                          {proj.name}
                        </Typography>
                        <Typography variant="caption" fontWeight={800} sx={{ color: meta.color }}>
                          #{proj.stageOrder}
                        </Typography>
                      </Stack>
                      <Chip
                        size="small"
                        label={proj.stageLabel}
                        sx={{
                          height: 20,
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          bgcolor: alpha(meta.color, 0.16),
                          color: meta.color,
                          mb: 0.5,
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" display="block" noWrap>
                        {proj.solarRequirement || "Solar Project"}
                        {Number(proj.disbursementAmount || 0) > 0 ? ` • ${formatCurrency(proj.disbursementAmount)}` : ""}
                      </Typography>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
