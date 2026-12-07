// pages/LeaveTypes.jsx (Dark Theme matching exact target screenshot design)
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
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
  Add,
  DeleteOutline,
  EditOutlined,
  CalendarToday,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";

const getLeaveTypeStorageKey = (user) => {
  const scope = user?.company || user?._id || user?.id || "anon";
  return `solar_leave_types_${scope}`;
};

const getPalette = (isDark) => ({
  bg: isDark ? "#060a12" : "#f6f8fc",
  card: isDark ? "#0e1424" : "#ffffff",
  cardHover: isDark ? "#131b30" : "#f8fafc",
  cardHeader: isDark ? "#0b101c" : "#ffffff",
  tableHead: isDark ? "#0b101c" : "#f8fafc",
  inputBg: isDark ? "#080c16" : "#f8fafc",
  border: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0",
  inputBorder: isDark ? "rgba(255, 255, 255, 0.14)" : "#cbd5e1",
  text: isDark ? "#f8fafc" : "#0f172a",
  textSub: isDark ? "#cbd5e1" : "#334155",
  textMuted: isDark ? "#94a3b8" : "#64748b",
  pillMutedBg: isDark ? "rgba(255, 255, 255, 0.06)" : "#f1f5f9",
  greenText: isDark ? "#34d399" : "#047857",
  blueText: isDark ? "#60a5fa" : "#1d4ed8",
  redText: isDark ? "#f87171" : "#dc2626",
  blue: "#3b82f6",
});

const EMPTY_LEAVE_TYPES = [];

const createEmptyForm = () => ({
  name: "",
  code: "",
  annualQuota: "",
  carryForward: "No",
  paid: "Yes",
  halfDay: "No",
  encashable: "No",
  docRequired: "No",
  status: "Active",
});

const formatQuota = (value) => Number(value || 0).toFixed(1);

const DarkPillCell = ({ value, COLOR }) => {
  const isPositive = value === "Yes" || value.startsWith("Yes") || value.startsWith("+");
  return (
    <Chip
      label={value}
      size="small"
      sx={{
        height: 24,
        borderRadius: "999px",
        fontSize: "0.72rem",
        fontWeight: 700,
        px: 0.5,
        bgcolor: isPositive ? "rgba(16, 185, 129, 0.14)" : COLOR.pillMutedBg,
        color: isPositive ? COLOR.greenText : COLOR.textMuted,
        border: isPositive ? "1px solid rgba(16, 185, 129, 0.3)" : `1px solid ${COLOR.border}`,
      }}
    />
  );
};

export default function LeaveTypes() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const COLOR = useMemo(() => getPalette(isDark), [isDark]);
  const { user } = useAuth();
  const storageKey = useMemo(() => getLeaveTypeStorageKey(user), [user]);

  const [leaveTypes, setLeaveTypes] = useState(() => {
    try {
      const saved = localStorage.getItem(getLeaveTypeStorageKey(user));
      return saved ? JSON.parse(saved) : EMPTY_LEAVE_TYPES;
    } catch {
      return EMPTY_LEAVE_TYPES;
    }
  });
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setLeaveTypes(saved ? JSON.parse(saved) : EMPTY_LEAVE_TYPES);
    } catch {
      setLeaveTypes(EMPTY_LEAVE_TYPES);
    }
  }, [storageKey]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(createEmptyForm());

  const totalTypes = useMemo(() => leaveTypes.length, [leaveTypes.length]);

  const openCreateDialog = () => {
    setEditingId(null);
    setFormValues(createEmptyForm());
    setDialogOpen(true);
  };

  const openEditDialog = (leaveType) => {
    setEditingId(leaveType.id);
    setFormValues({
      name: leaveType.name,
      code: leaveType.code,
      annualQuota: leaveType.annualQuota,
      carryForward: leaveType.carryForward,
      paid: leaveType.paid,
      halfDay: leaveType.halfDay,
      encashable: leaveType.encashable,
      docRequired: leaveType.docRequired,
      status: leaveType.status,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
  };

  const handleFormChange = (field) => (event) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSave = () => {
    const payload = {
      id: editingId || Date.now(),
      name: formValues.name.trim(),
      code: formValues.code.trim().toUpperCase(),
      annualQuota: Number(formValues.annualQuota || 0),
      carryForward: formValues.carryForward,
      paid: formValues.paid,
      halfDay: formValues.halfDay,
      encashable: formValues.encashable,
      docRequired: formValues.docRequired,
      status: formValues.status,
    };

    if (!payload.name || !payload.code) {
      return;
    }

    setLeaveTypes((prev) => {
      const next = editingId
        ? prev.map((item) => (item.id === editingId ? payload : item))
        : [...prev, payload];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
    closeDialog();
  };

  const handleDelete = (leaveTypeId) => {
    setLeaveTypes((prev) => {
      const next = prev.filter((item) => item.id !== leaveTypeId);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: COLOR.bg, minHeight: "100vh", color: COLOR.text }}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: "18px",
          bgcolor: COLOR.card,
          border: `1px solid ${COLOR.border}`,
          overflow: "hidden",
        }}
      >
        {/* Header Bar */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={2}
          sx={{ px: { xs: 2, md: 3 }, py: 2.25, bgcolor: COLOR.cardHeader, borderBottom: `1px solid ${COLOR.border}` }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: "8px",
                bgcolor: "rgba(147, 51, 234, 0.15)",
                color: "#c084fc",
                display: "grid",
                placeItems: "center",
              }}
            >
              <CalendarToday sx={{ fontSize: 18 }} />
            </Box>

            <Typography variant="h6" fontWeight={800} sx={{ color: COLOR.text, display: "flex", alignItems: "center", gap: 1 }}>
              Leave Types
              <Chip
                label={totalTypes}
                size="small"
                sx={{
                  bgcolor: isDark ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.1)",
                  color: COLOR.blueText,
                  fontWeight: 800,
                  borderRadius: "999px",
                  height: 22,
                  fontSize: "0.72rem",
                  border: "1px solid rgba(59, 130, 246, 0.3)",
                }}
              />
            </Typography>
          </Stack>

          <Button
            startIcon={<Add />}
            onClick={openCreateDialog}
            sx={{
              bgcolor: COLOR.blue,
              color: "#fff",
              px: 2.25,
              height: 38,
              borderRadius: "10px",
              fontWeight: 800,
              fontSize: "0.82rem",
              textTransform: "none",
              boxShadow: "0 4px 14px rgba(59, 130, 246, 0.3)",
              "&:hover": {
                bgcolor: "#2563eb",
                boxShadow: "0 6px 18px rgba(59, 130, 246, 0.4)",
              },
            }}
          >
            Add Leave Type
          </Button>
        </Stack>

        {/* Table */}
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 980 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: COLOR.tableHead }}>
                {["NAME", "CODE", "ANNUAL QUOTA", "CARRY FORWARD", "PAID", "HALF DAY", "ENCASHABLE", "DOC. REQUIRED", "STATUS", "ACTIONS"].map((head) => (
                  <TableCell
                    key={head}
                    sx={{
                      borderColor: COLOR.border,
                      bgcolor: COLOR.tableHead,
                      color: COLOR.textMuted,
                      fontSize: "0.68rem",
                      fontWeight: 800,
                      letterSpacing: "0.05em",
                      py: 1.5,
                      ...(head === "ACTIONS" && { textAlign: "right", pr: 3 }),
                    }}
                  >
                    {head}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {leaveTypes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 7, borderColor: COLOR.border }}>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ color: COLOR.text, mb: 0.5 }}>
                      No leave types configured yet.
                    </Typography>
                    <Typography variant="caption" sx={{ color: COLOR.textMuted }}>
                      Click &quot;Add Leave Type&quot; to set up leave policies for your organization.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                leaveTypes.map((leaveType) => (
                <TableRow
                  key={leaveType.id}
                  sx={{
                    borderBottom: `1px solid ${COLOR.border}`,
                    "&:hover": { bgcolor: COLOR.cardHover },
                  }}
                >
                  {/* Name */}
                  <TableCell sx={{ fontWeight: 800, color: COLOR.text, fontSize: "0.85rem", borderColor: COLOR.border, py: 1.75 }}>
                    {leaveType.name}
                  </TableCell>

                  {/* Code */}
                  <TableCell sx={{ color: COLOR.textSub, fontWeight: 600, fontSize: "0.82rem", borderColor: COLOR.border }}>
                    {leaveType.code}
                  </TableCell>

                  {/* Annual Quota */}
                  <TableCell sx={{ color: COLOR.text, fontWeight: 700, fontSize: "0.85rem", borderColor: COLOR.border }}>
                    {formatQuota(leaveType.annualQuota)}
                  </TableCell>

                  {/* Carry Forward */}
                  <TableCell sx={{ borderColor: COLOR.border }}>
                    <DarkPillCell value={leaveType.carryForward} COLOR={COLOR} />
                  </TableCell>

                  {/* Paid */}
                  <TableCell sx={{ borderColor: COLOR.border }}>
                    <DarkPillCell value={leaveType.paid} COLOR={COLOR} />
                  </TableCell>

                  {/* Half Day */}
                  <TableCell sx={{ borderColor: COLOR.border }}>
                    <DarkPillCell value={leaveType.halfDay} COLOR={COLOR} />
                  </TableCell>

                  {/* Encashable */}
                  <TableCell sx={{ borderColor: COLOR.border }}>
                    <DarkPillCell value={leaveType.encashable} COLOR={COLOR} />
                  </TableCell>

                  {/* Doc Required */}
                  <TableCell sx={{ borderColor: COLOR.border }}>
                    <DarkPillCell value={leaveType.docRequired} COLOR={COLOR} />
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ borderColor: COLOR.border }}>
                    <Chip
                      label={leaveType.status}
                      size="small"
                      sx={{
                        height: 24,
                        borderRadius: "999px",
                        fontWeight: 800,
                        fontSize: "0.72rem",
                        bgcolor: "rgba(16, 185, 129, 0.14)",
                        color: COLOR.greenText,
                        border: "1px solid rgba(16, 185, 129, 0.3)",
                      }}
                    />
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="right" sx={{ borderColor: COLOR.border, pr: 3 }}>
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <IconButton
                        size="small"
                        onClick={() => openEditDialog(leaveType)}
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: "8px",
                          bgcolor: "rgba(59, 130, 246, 0.12)",
                          color: COLOR.blueText,
                          border: "1px solid rgba(59, 130, 246, 0.3)",
                          "&:hover": { bgcolor: "rgba(59, 130, 246, 0.25)" },
                        }}
                      >
                        <EditOutlined sx={{ fontSize: 16 }} />
                      </IconButton>

                      <IconButton
                        size="small"
                        onClick={() => handleDelete(leaveType.id)}
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: "8px",
                          bgcolor: "rgba(239, 68, 68, 0.12)",
                          color: COLOR.redText,
                          border: "1px solid rgba(239, 68, 68, 0.3)",
                          "&:hover": { bgcolor: "rgba(239, 68, 68, 0.25)" },
                        }}
                      >
                        <DeleteOutline sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ── Create / Edit Dialog ── */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: COLOR.card,
            color: COLOR.text,
            borderRadius: "16px",
            border: `1px solid ${COLOR.border}`,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, borderBottom: `1px solid ${COLOR.border}` }}>
          {editingId ? "Edit Leave Type" : "Add Leave Type"}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              label="Leave Type Name"
              value={formValues.name}
              onChange={handleFormChange("name")}
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  bgcolor: COLOR.inputBg,
                  color: COLOR.text,
                  borderRadius: "10px",
                  "& fieldset": { borderColor: COLOR.inputBorder },
                },
                "& .MuiInputLabel-root": { color: COLOR.textMuted },
              }}
            />
            <TextField
              label="Code (e.g. CL, SL)"
              value={formValues.code}
              onChange={handleFormChange("code")}
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  bgcolor: COLOR.inputBg,
                  color: COLOR.text,
                  borderRadius: "10px",
                  "& fieldset": { borderColor: COLOR.inputBorder },
                },
                "& .MuiInputLabel-root": { color: COLOR.textMuted },
              }}
            />
            <TextField
              label="Annual Quota"
              type="number"
              value={formValues.annualQuota}
              onChange={handleFormChange("annualQuota")}
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  bgcolor: COLOR.inputBg,
                  color: COLOR.text,
                  borderRadius: "10px",
                  "& fieldset": { borderColor: COLOR.inputBorder },
                },
                "& .MuiInputLabel-root": { color: COLOR.textMuted },
              }}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Carry Forward"
                value={formValues.carryForward}
                onChange={handleFormChange("carryForward")}
                fullWidth
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: COLOR.inputBg,
                    color: COLOR.text,
                    borderRadius: "10px",
                    "& fieldset": { borderColor: COLOR.inputBorder },
                  },
                  "& .MuiInputLabel-root": { color: COLOR.textMuted },
                }}
              >
                <MenuItem value="No">No</MenuItem>
                <MenuItem value="Yes (10.0d)">Yes (10.0d)</MenuItem>
              </TextField>

              <TextField
                select
                label="Paid"
                value={formValues.paid}
                onChange={handleFormChange("paid")}
                fullWidth
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: COLOR.inputBg,
                    color: COLOR.text,
                    borderRadius: "10px",
                    "& fieldset": { borderColor: COLOR.inputBorder },
                  },
                  "& .MuiInputLabel-root": { color: COLOR.textMuted },
                }}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </TextField>
            </Stack>

            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Half Day"
                value={formValues.halfDay}
                onChange={handleFormChange("halfDay")}
                fullWidth
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: COLOR.inputBg,
                    color: COLOR.text,
                    borderRadius: "10px",
                    "& fieldset": { borderColor: COLOR.inputBorder },
                  },
                  "& .MuiInputLabel-root": { color: COLOR.textMuted },
                }}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </TextField>

              <TextField
                select
                label="Encashable"
                value={formValues.encashable}
                onChange={handleFormChange("encashable")}
                fullWidth
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: COLOR.inputBg,
                    color: COLOR.text,
                    borderRadius: "10px",
                    "& fieldset": { borderColor: COLOR.inputBorder },
                  },
                  "& .MuiInputLabel-root": { color: COLOR.textMuted },
                }}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </TextField>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, borderTop: `1px solid ${COLOR.border}` }}>
          <Button onClick={closeDialog} sx={{ color: COLOR.textMuted, fontWeight: 700 }}>
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained" sx={{ bgcolor: COLOR.blue, fontWeight: 800, borderRadius: "10px" }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
