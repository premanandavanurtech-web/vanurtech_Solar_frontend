import React, { useState } from "react";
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
  LinearProgress,
  Tabs,
  Tab,
  Divider,
  useTheme,
  alpha,
} from "@mui/material";
import {
  AccessTimeFilled,
  PendingActions,
  SolarPower,
  Inventory2,
  RequestQuote,
  NavigateNext,
  LocationOn,
  CheckCircle,
  Cancel,
  EventBusy,
  WarningAmber,
} from "@mui/icons-material";

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

const formatShortDate = (dateValue) => {
  if (!dateValue) return "—";
  try {
    return new Date(dateValue).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  } catch {
    return "—";
  }
};

export default function AdminOperationsSection({ operations, onNavigate }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [approvalTab, setApprovalTab] = useState(0);

  const attendance = operations?.attendanceToday || {};
  const approvals = operations?.approvals || {};
  const projects = operations?.projects || {};
  const quotations = operations?.quotations || {};
  const inventory = operations?.inventory || {};

  const cardSx = {
    borderRadius: 3,
    bgcolor: isDark ? "#0d1527" : "#ffffff",
    border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e2e8f0",
    boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.4)" : "0 12px 28px rgba(15,23,42,0.06)",
    height: "100%",
  };

  const itemPaperSx = {
    p: 1.3,
    borderRadius: 2,
    bgcolor: isDark ? "#121b2d" : "#f8fafc",
    border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #e2e8f0",
  };

  const attendanceTiles = [
    {
      label: "Punched In",
      value: attendance.punchedInCount || 0,
      color: "#22c55e",
      icon: <CheckCircle sx={{ fontSize: 16 }} />,
    },
    {
      label: "Punched Out",
      value: attendance.punchedOutCount || 0,
      color: "#38bdf8",
      icon: <AccessTimeFilled sx={{ fontSize: 16 }} />,
    },
    {
      label: "On Leave",
      value: attendance.onLeaveCount || 0,
      color: "#a855f7",
      icon: <EventBusy sx={{ fontSize: 16 }} />,
    },
    {
      label: "Not Punched In",
      value: attendance.notPunchedInCount || 0,
      color: "#ef4444",
      icon: <Cancel sx={{ fontSize: 16 }} />,
    },
  ];

  const pendingLeaves = Array.isArray(approvals.pendingLeaves) ? approvals.pendingLeaves : [];
  const pendingExpenses = Array.isArray(approvals.pendingExpenses) ? approvals.pendingExpenses : [];
  const recentQuotes = Array.isArray(quotations.recent) ? quotations.recent : [];
  const stockAlerts = Array.isArray(inventory.alerts) ? inventory.alerts : [];

  return (
    <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 2.5, md: 3.5 } }}>
      {/* Today's Live Attendance & Field Snapshot */}
      <Grid item xs={12} md={6} lg={4}>
        <Card sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha("#22c55e", 0.14), color: "#22c55e", display: "flex" }}>
                  <AccessTimeFilled fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Today's Attendance
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {attendance.presentCount || 0} of {attendance.activeTeamCount || 0} active staff checked in
                  </Typography>
                </Box>
              </Stack>
              <Chip
                size="small"
                label={`${attendance.attendanceRate || 0}%`}
                sx={{ bgcolor: alpha("#22c55e", 0.15), color: "#22c55e", fontWeight: 800 }}
              />
            </Box>

            <LinearProgress
              variant="determinate"
              value={Math.min(100, attendance.attendanceRate || 0)}
              sx={{
                height: 8,
                borderRadius: 99,
                mb: 2,
                bgcolor: isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0",
                "& .MuiLinearProgress-bar": { bgcolor: "#22c55e", borderRadius: 99 },
              }}
            />

            <Grid container spacing={1.2} sx={{ mb: 2 }}>
              {attendanceTiles.map((tile) => (
                <Grid item xs={6} key={tile.label}>
                  <Paper elevation={0} sx={itemPaperSx}>
                    <Stack direction="row" spacing={0.8} alignItems="center" sx={{ color: tile.color, mb: 0.4 }}>
                      {tile.icon}
                      <Typography variant="caption" fontWeight={700} color="text.secondary">
                        {tile.label}
                      </Typography>
                    </Stack>
                    <Typography variant="h6" fontWeight={800}>
                      {tile.value}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>

            <Stack direction="row" spacing={1}>
              <Button
                fullWidth
                size="small"
                variant="outlined"
                onClick={() => onNavigate("/team-attendance")}
                endIcon={<NavigateNext />}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
              >
                Team Attendance
              </Button>
              <Button
                fullWidth
                size="small"
                variant="contained"
                startIcon={<LocationOn />}
                onClick={() => onNavigate("/team-tracking")}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  bgcolor: "#2563eb",
                  "&:hover": { bgcolor: "#1d4ed8" },
                }}
              >
                Live Map
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Pending Approvals Queue (Leaves + Expenses) */}
      <Grid item xs={12} md={6} lg={4}>
        <Card sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha("#f59e0b", 0.14), color: "#f59e0b", display: "flex" }}>
                  <PendingActions fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Pending Approvals
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(approvals.pendingLeavesCount || 0) + (approvals.pendingExpensesCount || 0)} awaiting review
                  </Typography>
                </Box>
              </Stack>
              <Chip
                size="small"
                label={formatCurrency(approvals.pendingExpensesAmount || 0)}
                sx={{ bgcolor: alpha("#f59e0b", 0.14), color: "#f59e0b", fontWeight: 800 }}
              />
            </Box>

            <Tabs
              value={approvalTab}
              onChange={(_, val) => setApprovalTab(val)}
              variant="fullWidth"
              sx={{ mb: 1.5, minHeight: 36, "& .MuiTab-root": { minHeight: 36, py: 0.5, textTransform: "none", fontWeight: 700, fontSize: "0.8rem" } }}
            >
              <Tab label={`Leaves (${approvals.pendingLeavesCount || 0})`} />
              <Tab label={`Expenses (${approvals.pendingExpensesCount || 0})`} />
            </Tabs>

            {approvalTab === 0 ? (
              pendingLeaves.length === 0 ? (
                <Paper elevation={0} sx={{ ...itemPaperSx, py: 3, textAlign: "center", mb: 2 }}>
                  <Typography variant="body2" fontWeight={600}>
                    No pending leave requests
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    All staff leave requests are up to date.
                  </Typography>
                </Paper>
              ) : (
                <Stack spacing={1} sx={{ mb: 2 }}>
                  {pendingLeaves.slice(0, 3).map((leave) => (
                    <Paper key={leave._id} elevation={0} sx={itemPaperSx}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="body2" fontWeight={700} noWrap>
                          {leave.userName}
                        </Typography>
                        <Chip size="small" label={`${leave.totalDays || 1}d`} sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700 }} />
                      </Box>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        From {formatShortDate(leave.startDate)} • {leave.reason || "Leave request"}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              )
            ) : pendingExpenses.length === 0 ? (
              <Paper elevation={0} sx={{ ...itemPaperSx, py: 3, textAlign: "center", mb: 2 }}>
                <Typography variant="body2" fontWeight={600}>
                  No pending expense claims
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  All employee bills have been reviewed.
                </Typography>
              </Paper>
            ) : (
              <Stack spacing={1} sx={{ mb: 2 }}>
                {pendingExpenses.slice(0, 3).map((exp) => (
                  <Paper key={exp._id} elevation={0} sx={itemPaperSx}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {exp.employeeName} — {exp.category}
                      </Typography>
                      <Typography variant="caption" fontWeight={800} color="#f59e0b">
                        {formatCurrency(exp.amount)}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {exp.title} • {formatShortDate(exp.expenseDate)}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            )}

            <Button
              fullWidth
              size="small"
              variant="outlined"
              endIcon={<NavigateNext />}
              onClick={() => onNavigate(approvalTab === 0 ? "/leave-management" : "/expense")}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
            >
              {approvalTab === 0 ? "Review Leave Requests" : "Review Expense Claims"}
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* Active Projects, Quotations & Inventory Watch */}
      <Grid item xs={12} lg={4}>
        <Card sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha("#818cf8", 0.14), color: "#818cf8", display: "flex" }}>
                  <SolarPower fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Projects, Quotes & Stock
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Solar installation pipeline & commercial alerts
                  </Typography>
                </Box>
              </Stack>
              <Button size="small" endIcon={<NavigateNext />} onClick={() => onNavigate("/projects")} sx={{ textTransform: "none", fontWeight: 700 }}>
                Projects
              </Button>
            </Box>

            <Grid container spacing={1.2} sx={{ mb: 1.8 }}>
              <Grid item xs={6}>
                <Paper elevation={0} sx={{ ...itemPaperSx, cursor: "pointer" }} onClick={() => onNavigate("/projects")}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    Active Projects
                  </Typography>
                  <Typography variant="h6" fontWeight={800}>
                    {projects.totalActive || 0}
                  </Typography>
                  <Typography variant="caption" color="#38bdf8" fontWeight={700}>
                    {projects.totalSolarKw || 0} kW capacity
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper elevation={0} sx={{ ...itemPaperSx, cursor: "pointer" }} onClick={() => onNavigate("/all-quotes")}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    Quotations
                  </Typography>
                  <Typography variant="h6" fontWeight={800}>
                    {quotations.totalQuotes || 0}
                  </Typography>
                  <Typography variant="caption" color="#22c55e" fontWeight={700}>
                    {quotations.acceptedQuotes || 0} accepted
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            <Divider sx={{ my: 1.5 }} />

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Stack direction="row" spacing={0.8} alignItems="center">
                <Inventory2 sx={{ fontSize: 16, color: stockAlerts.length > 0 ? "#ef4444" : "#22c55e" }} />
                <Typography variant="caption" fontWeight={800}>
                  Inventory Alerts ({inventory.lowStockCount || 0})
                </Typography>
              </Stack>
              <Button size="small" onClick={() => onNavigate("/inventory/items")} sx={{ textTransform: "none", py: 0, fontSize: "0.75rem" }}>
                Open Inventory
              </Button>
            </Stack>

            {stockAlerts.length === 0 ? (
              <Paper elevation={0} sx={{ ...itemPaperSx, mb: 1.2 }}>
                <Typography variant="caption" color="text.secondary">
                  {inventory.totalItems > 0 ? "All tracked inventory items are stocked cleanly." : "No inventory items configured yet."}
                </Typography>
              </Paper>
            ) : (
              <Stack spacing={0.8} sx={{ mb: 1.2 }}>
                {stockAlerts.slice(0, 2).map((alert) => (
                  <Paper key={alert._id} elevation={0} sx={itemPaperSx}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={0.8} alignItems="center" sx={{ minWidth: 0 }}>
                        <WarningAmber sx={{ fontSize: 15, color: alert.severity === "out_of_stock" ? "#ef4444" : "#f59e0b" }} />
                        <Typography variant="caption" fontWeight={700} noWrap>
                          {alert.itemName}
                        </Typography>
                      </Stack>
                      <Chip
                        size="small"
                        label={`${alert.available} ${alert.unit}`}
                        sx={{
                          height: 20,
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          bgcolor: alpha(alert.severity === "out_of_stock" ? "#ef4444" : "#f59e0b", 0.16),
                          color: alert.severity === "out_of_stock" ? "#ef4444" : "#f59e0b",
                        }}
                      />
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
              <Stack direction="row" spacing={0.8} alignItems="center">
                <RequestQuote sx={{ fontSize: 16, color: "#38bdf8" }} />
                <Typography variant="caption" fontWeight={800}>
                  Latest Quote
                </Typography>
              </Stack>
              <Button size="small" onClick={() => onNavigate("/quotation/create")} sx={{ textTransform: "none", py: 0, fontSize: "0.75rem" }}>
                + New Quote
              </Button>
            </Stack>
            {recentQuotes.length > 0 ? (
              <Paper elevation={0} sx={{ ...itemPaperSx, mt: 0.8, cursor: "pointer" }} onClick={() => onNavigate("/all-quotes")}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" fontWeight={700} noWrap>
                    {recentQuotes[0].leadName || recentQuotes[0].quotationNumber}
                  </Typography>
                  <Typography variant="caption" fontWeight={800} color="#38bdf8">
                    {formatCurrency(recentQuotes[0].netPayable)}
                  </Typography>
                </Stack>
              </Paper>
            ) : (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                No quotations created yet.
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
