// pages/LeaveManagement.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import SolarLoader from "../components/SolarLoader";
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import {
  CheckCircle,
  Cancel,
  Refresh,
  CalendarToday,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateRange = (startDate, endDate) => {
  const start = formatDate(startDate);
  const end = formatDate(endDate);

  if (start === "-" && end === "-") return "-";
  if (start === "-" || end === "-" || start === end) return start !== "-" ? start : end;

  return `${start} to ${end}`;
};

const getUserName = (user) => {
  const name = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
  return name || user?.email || "User";
};

const MANAGER_ROLES = [
  "Head_office",
  "ADMIN",
  "Admin_panel",
  "PROJECT_HEAD",
  "MANAGER",
  "SUPERVISOR",
  "ZSM",
  "ASM",
  "Incharge",
];

export default function LeaveManagement() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const { fetchAPI, user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [reviewNotes, setReviewNotes] = useState({});

  const COLOR = useMemo(
    () => ({
      bg: isDark ? "#060a12" : "#f6f8fc",
      card: isDark ? "#0e1424" : "#ffffff",
      cardHover: isDark ? "#131b30" : "#f8fafc",
      cardHeader: isDark ? "#0b101c" : "#ffffff",
      tableHead: isDark ? "#090d18" : "#f8fafc",
      inputBg: isDark ? "#080c16" : "#f8fafc",
      inputBorder: isDark ? "rgba(255, 255, 255, 0.14)" : "#cbd5e1",
      inputHoverBorder: isDark ? "rgba(255, 255, 255, 0.25)" : "#94a3b8",
      border: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0",
      text: isDark ? "#f8fafc" : "#0f172a",
      textSub: isDark ? "#cbd5e1" : "#334155",
      textMuted: isDark ? "#94a3b8" : "#64748b",
      blue: "#3b82f6",
      blueText: isDark ? "#60a5fa" : "#1d4ed8",
      greenText: isDark ? "#34d399" : "#047857",
      amberText: isDark ? "#fbbf24" : "#b45309",
      redText: isDark ? "#f87171" : "#dc2626",
    }),
    [isDark]
  );

  const isManager = useMemo(
    () => MANAGER_ROLES.includes(String(user?.role || "")),
    [user?.role]
  );

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetchAPI("/leave?limit=300");
      const result = response?.result || response?.data || response;
      const loaded = Array.isArray(result?.leaves) ? result.leaves : [];
      setLeaves(loaded);
    } catch (err) {
      setError(err.message || "Failed to load leave requests");
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  }, [fetchAPI]);

  useEffect(() => {
    setLeaves([]);
    setReviewNotes({});
    loadLeaves();
  }, [loadLeaves, user?._id]);

  const updateStatus = async (leaveId, status) => {
    setSavingId(leaveId);
    setError("");
    try {
      await fetchAPI(`/leave/${leaveId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          reviewNote: reviewNotes[leaveId] || "",
        }),
      });
      await loadLeaves();
    } catch (err) {
      setError(err.message || "Unable to update leave request");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: COLOR.bg, minHeight: "100vh", color: COLOR.text }}>
      {/* Top Header */}
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems="center" gap={2} mb={3}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              bgcolor: "rgba(59, 130, 246, 0.14)",
              color: COLOR.blue,
              display: "grid",
              placeItems: "center",
              border: "1px solid rgba(59, 130, 246, 0.3)",
            }}
          >
            <CalendarToday sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={800} sx={{ color: COLOR.text, letterSpacing: "-0.01em" }}>
              Leave Management
            </Typography>
            <Typography variant="body2" sx={{ color: COLOR.textMuted, fontSize: "0.85rem" }}>
              Review leave requests and update attendance automatically.
            </Typography>
          </Box>
        </Stack>

        <Button
          startIcon={<Refresh sx={{ fontSize: 16 }} />}
          variant="outlined"
          onClick={loadLeaves}
          disabled={loading}
          sx={{
            color: COLOR.blueText,
            borderColor: "rgba(59, 130, 246, 0.3)",
            bgcolor: isDark ? "rgba(59, 130, 246, 0.08)" : "rgba(59, 130, 246, 0.06)",
            borderRadius: "10px",
            height: 38,
            px: 2,
            textTransform: "none",
            fontWeight: 700,
            fontSize: "0.82rem",
            "&:hover": { bgcolor: "rgba(59, 130, 246, 0.15)", borderColor: COLOR.blue },
          }}
        >
          Refresh
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: "12px" }}>
          {error}
        </Alert>
      )}

      {/* Leave Requests Card */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: "16px",
          bgcolor: COLOR.card,
          border: `1px solid ${COLOR.border}`,
          overflow: "hidden",
        }}
      >
        <Box sx={{ px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: COLOR.cardHeader, borderBottom: `1px solid ${COLOR.border}` }}>
          <Typography variant="subtitle1" fontWeight={800} sx={{ color: COLOR.text }}>
            Leave Requests
          </Typography>
          <Chip
            label={`${leaves.length} total`}
            sx={{
              bgcolor: isDark ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.1)",
              color: COLOR.blueText,
              fontWeight: 800,
              fontSize: "0.72rem",
              borderRadius: "999px",
              height: 24,
              border: "1px solid rgba(59, 130, 246, 0.32)",
            }}
          />
        </Box>

        {loading ? (
          <SolarLoader compact label="Loading leave requests..." minHeight="240px" />
        ) : leaves.length === 0 ? (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography sx={{ color: COLOR.textMuted, fontWeight: 600 }}>No leave requests found.</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: COLOR.tableHead }}>
                <TableRow>
                  {["Employee", "Leave Dates", "Days", "Reason", "Status", "Review Note", ...(isManager ? ["Action"] : [])].map((head) => (
                    <TableCell
                      key={head}
                      sx={{
                        color: COLOR.textMuted,
                        fontWeight: 800,
                        fontSize: "0.72rem",
                        py: 1.5,
                        borderColor: COLOR.border,
                        bgcolor: COLOR.tableHead,
                        ...(head === "Action" && { textAlign: "right" }),
                      }}
                    >
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {leaves.map((leave) => {
                  const isPending = leave.status === "pending";
                  const isApproved = leave.status === "approved";
                  const isRejected = leave.status === "rejected";

                  return (
                    <TableRow
                      key={leave._id}
                      sx={{
                        borderBottom: `1px solid ${COLOR.border}`,
                        "&:hover": { bgcolor: COLOR.cardHover },
                      }}
                    >
                      <TableCell sx={{ borderColor: COLOR.border, py: 1.75 }}>
                        <Typography fontWeight={800} sx={{ color: COLOR.text, fontSize: "0.85rem", textTransform: "uppercase" }}>
                          {getUserName(leave.user)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: COLOR.textMuted, fontSize: "0.75rem", display: "block" }}>
                          {leave.user?.phoneNumber || leave.user?.email || ""}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ color: COLOR.textSub, fontSize: "0.82rem", fontWeight: 600, borderColor: COLOR.border }}>
                        {formatDateRange(leave.startDate, leave.endDate)}
                      </TableCell>

                      <TableCell sx={{ color: COLOR.textSub, fontSize: "0.82rem", fontWeight: 700, borderColor: COLOR.border }}>
                        {leave.totalDays}
                      </TableCell>

                      <TableCell sx={{ maxWidth: 280, borderColor: COLOR.border }}>
                        <Typography variant="body2" sx={{ color: COLOR.textSub, fontSize: "0.82rem", whiteSpace: "pre-wrap" }}>
                          {leave.reason}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ borderColor: COLOR.border }}>
                        <Chip
                          label={leave.status ? leave.status.charAt(0).toUpperCase() + leave.status.slice(1) : "Pending"}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: "0.72rem",
                            height: 24,
                            borderRadius: "999px",
                            bgcolor: isApproved
                              ? "rgba(16, 185, 129, 0.14)"
                              : isRejected
                              ? "rgba(239, 68, 68, 0.14)"
                              : "rgba(245, 158, 11, 0.14)",
                            color: isApproved ? COLOR.greenText : isRejected ? COLOR.redText : COLOR.amberText,
                            border: isApproved
                              ? "1px solid rgba(16, 185, 129, 0.35)"
                              : isRejected
                              ? "1px solid rgba(239, 68, 68, 0.35)"
                              : "1px solid rgba(245, 158, 11, 0.35)",
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ minWidth: 190, borderColor: COLOR.border }}>
                        {isPending && isManager ? (
                          <TextField
                            size="small"
                            placeholder="Optional note"
                            value={reviewNotes[leave._id] || ""}
                            onChange={(event) =>
                              setReviewNotes((prev) => ({
                                ...prev,
                                [leave._id]: event.target.value,
                              }))
                            }
                            sx={{
                              width: 170,
                              "& .MuiOutlinedInput-root": {
                                bgcolor: COLOR.inputBg,
                                color: COLOR.text,
                                borderRadius: "8px",
                                fontSize: "0.78rem",
                                height: 32,
                                "& fieldset": { borderColor: COLOR.inputBorder },
                                "&:hover fieldset": { borderColor: COLOR.inputHoverBorder },
                              },
                              "& input::placeholder": {
                                color: COLOR.textMuted,
                                opacity: 1,
                              },
                            }}
                          />
                        ) : (
                          <Typography sx={{ color: COLOR.textMuted, fontSize: "0.82rem" }}>
                            {leave.reviewNote || "-"}
                          </Typography>
                        )}
                      </TableCell>

                      {isManager && (
                        <TableCell align="right" sx={{ borderColor: COLOR.border }}>
                          {isPending ? (
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button
                                size="small"
                                startIcon={<CheckCircle sx={{ fontSize: 14 }} />}
                                disabled={savingId === leave._id}
                                onClick={() => updateStatus(leave._id, "approved")}
                                sx={{
                                  bgcolor: "rgba(16, 185, 129, 0.12)",
                                  color: COLOR.greenText,
                                  border: "1px solid rgba(16, 185, 129, 0.4)",
                                  borderRadius: "999px",
                                  height: 28,
                                  px: 1.5,
                                  fontSize: "0.72rem",
                                  fontWeight: 800,
                                  textTransform: "none",
                                  "&:hover": { bgcolor: "rgba(16, 185, 129, 0.24)" },
                                }}
                              >
                                Approve
                              </Button>
                              <Button
                                size="small"
                                startIcon={<Cancel sx={{ fontSize: 14 }} />}
                                disabled={savingId === leave._id}
                                onClick={() => updateStatus(leave._id, "rejected")}
                                sx={{
                                  bgcolor: "rgba(239, 68, 68, 0.12)",
                                  color: COLOR.redText,
                                  border: "1px solid rgba(239, 68, 68, 0.4)",
                                  borderRadius: "999px",
                                  height: 28,
                                  px: 1.5,
                                  fontSize: "0.72rem",
                                  fontWeight: 800,
                                  textTransform: "none",
                                  "&:hover": { bgcolor: "rgba(239, 68, 68, 0.24)" },
                                }}
                              >
                                Reject
                              </Button>
                            </Stack>
                          ) : (
                            <Typography variant="caption" sx={{ color: COLOR.textMuted, fontSize: "0.75rem" }}>
                              Reviewed by {getUserName(leave.reviewedBy)}
                            </Typography>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
