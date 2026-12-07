import React from "react";
import { Box, Grid, Skeleton, Typography, Stack, useTheme } from "@mui/material";
import { WbSunnyRounded } from "@mui/icons-material";

/**
 * Modern Solar CRM branded loader and page skeleton presets.
 */
export default function SolarLoader({
  label = "Loading workspace...",
  sublabel = "Syncing real-time solar data",
  minHeight = "65vh",
  fullScreen = false,
  compact = false,
  variant = "branded",
  kpiCount = 4,
}) {
  const theme = useTheme();
  const isDark =
    theme?.palette?.mode === "dark" ||
    (typeof window !== "undefined" && localStorage.getItem("appThemeMode") === "dark");

  const cardBg = isDark ? "#0d1527" : "#ffffff";
  const pageBg = isDark ? "#060813" : "#f8fafc";
  const borderColor = isDark ? "rgba(148, 163, 184, 0.14)" : "#e2e8f0";
  const skBg = isDark ? "rgba(148, 163, 184, 0.12)" : "rgba(15, 23, 42, 0.08)";

  if (variant === "attendance" || variant === "page") {
    const colMd = kpiCount === 3 ? 4 : 3;
    return (
      <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: pageBg, minHeight: "100vh" }}>
        <Box sx={{ maxWidth: 1600, mx: "auto", display: "flex", flexDirection: "column", gap: 3 }}>
          {/* Hero Header Skeleton */}
          <Box
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "20px",
              bgcolor: cardBg,
              border: `1px solid ${borderColor}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box sx={{ width: { xs: "100%", sm: 320 } }}>
              <Skeleton animation="wave" variant="text" width={210} height={36} sx={{ bgcolor: skBg }} />
              <Skeleton animation="wave" variant="text" width={260} height={20} sx={{ bgcolor: skBg }} />
              <Skeleton animation="wave" variant="rounded" height={8} sx={{ bgcolor: skBg, mt: 1.5, borderRadius: 4 }} />
            </Box>
            <Stack direction="row" spacing={1.2}>
              <Skeleton animation="wave" variant="rounded" width={140} height={40} sx={{ bgcolor: skBg, borderRadius: "12px" }} />
              <Skeleton animation="wave" variant="rounded" width={105} height={40} sx={{ bgcolor: skBg, borderRadius: "12px" }} />
            </Stack>
          </Box>

          {/* KPI Stat Card Skeletons */}
          <Grid container spacing={2}>
            {Array.from({ length: kpiCount }).map((_, i) => (
              <Grid item xs={6} md={colMd} key={i}>
                <Box sx={{ p: 2.2, borderRadius: "16px", bgcolor: cardBg, border: `1px solid ${borderColor}` }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Skeleton animation="wave" variant="text" width={90} height={18} sx={{ bgcolor: skBg }} />
                    <Skeleton animation="wave" variant="rounded" width={34} height={34} sx={{ bgcolor: skBg, borderRadius: "10px" }} />
                  </Stack>
                  <Skeleton animation="wave" variant="text" width={54} height={40} sx={{ bgcolor: skBg, mt: 1 }} />
                  <Skeleton animation="wave" variant="text" width={110} height={16} sx={{ bgcolor: skBg }} />
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* Toolbar Skeleton */}
          <Box sx={{ p: 2, borderRadius: "16px", bgcolor: cardBg, border: `1px solid ${borderColor}` }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems="center" justifyContent="space-between">
              <Skeleton animation="wave" variant="rounded" width={280} height={40} sx={{ bgcolor: skBg, borderRadius: "10px" }} />
              <Stack direction="row" spacing={1}>
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} animation="wave" variant="rounded" width={78} height={34} sx={{ bgcolor: skBg, borderRadius: "10px" }} />
                ))}
              </Stack>
            </Stack>
          </Box>

          {/* Content Card Skeletons */}
          <Grid container spacing={2}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Grid item xs={12} sm={6} lg={4} key={i}>
                <Box sx={{ p: 2.5, borderRadius: "18px", bgcolor: cardBg, border: `1px solid ${borderColor}` }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                    <Skeleton animation="wave" variant="circular" width={46} height={46} sx={{ bgcolor: skBg }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton animation="wave" variant="text" width="60%" height={22} sx={{ bgcolor: skBg }} />
                      <Skeleton animation="wave" variant="text" width="40%" height={16} sx={{ bgcolor: skBg }} />
                    </Box>
                    <Skeleton animation="wave" variant="rounded" width={72} height={24} sx={{ bgcolor: skBg, borderRadius: "8px" }} />
                  </Stack>
                  <Skeleton animation="wave" variant="rounded" height={52} sx={{ bgcolor: skBg, borderRadius: "12px", mb: 1.5 }} />
                  <Stack direction="row" justifyContent="space-between">
                    <Skeleton animation="wave" variant="text" width="45%" height={18} sx={{ bgcolor: skBg }} />
                    <Skeleton animation="wave" variant="text" width="30%" height={18} sx={{ bgcolor: skBg }} />
                  </Stack>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>
    );
  }

  if (variant === "orgs") {
    return (
      <Grid container spacing={2.5} sx={{ py: 2 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Grid item xs={12} sm={6} lg={4} key={i}>
            <Box sx={{ p: 2.5, borderRadius: "20px", bgcolor: cardBg, border: `1px solid ${borderColor}` }}>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <Skeleton animation="wave" variant="rounded" width={48} height={48} sx={{ bgcolor: skBg, borderRadius: "14px" }} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton animation="wave" variant="text" width="65%" height={24} sx={{ bgcolor: skBg }} />
                  <Stack direction="row" spacing={1}>
                    <Skeleton animation="wave" variant="rounded" width={70} height={20} sx={{ bgcolor: skBg, borderRadius: "999px" }} />
                    <Skeleton animation="wave" variant="rounded" width={78} height={20} sx={{ bgcolor: skBg, borderRadius: "999px" }} />
                  </Stack>
                </Box>
              </Stack>
              <Skeleton animation="wave" variant="rounded" height={64} sx={{ bgcolor: skBg, borderRadius: "14px", mb: 2 }} />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Skeleton animation="wave" variant="text" width={90} height={18} sx={{ bgcolor: skBg }} />
                <Skeleton animation="wave" variant="rounded" width={88} height={30} sx={{ bgcolor: skBg, borderRadius: "10px" }} />
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    );
  }

  const ringSize = compact ? 54 : 78;
  const insetSize = compact ? 7 : 9;
  const coreSize = compact ? 28 : 38;
  const iconSize = compact ? 15 : 20;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: fullScreen ? "100vh" : minHeight,
        bgcolor: fullScreen ? pageBg : "transparent",
        p: compact ? 2 : 3,
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: ringSize,
          height: ringSize,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: compact ? 1.5 : 2.5,
        }}
      >
        {/* Outer rotating orbital ring */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2.5px solid transparent",
            borderTopColor: "#38bdf8",
            borderRightColor: "rgba(56, 189, 248, 0.35)",
            animation: "solarSpinCW 1.1s linear infinite",
            "@keyframes solarSpinCW": {
              "0%": { transform: "rotate(0deg)" },
              "100%": { transform: "rotate(360deg)" },
            },
          }}
        />
        {/* Inner counter-rotating orbital ring */}
        <Box
          sx={{
            position: "absolute",
            inset: insetSize,
            borderRadius: "50%",
            border: "2.5px solid transparent",
            borderBottomColor: "#f59e0b",
            borderLeftColor: "rgba(245, 158, 11, 0.35)",
            animation: "solarSpinCCW 1.5s linear infinite",
            "@keyframes solarSpinCCW": {
              "0%": { transform: "rotate(360deg)" },
              "100%": { transform: "rotate(0deg)" },
            },
          }}
        />
        {/* Pulsing Solar Core */}
        <Box
          sx={{
            width: coreSize,
            height: coreSize,
            borderRadius: compact ? "9px" : "12px",
            background: "linear-gradient(135deg, #0284c7 0%, #2563eb 55%, #f59e0b 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 22px rgba(56, 189, 248, 0.4)",
            animation: "solarCorePulse 1.6s ease-in-out infinite",
            "@keyframes solarCorePulse": {
              "0%, 100%": { transform: "scale(1)" },
              "50%": { transform: "scale(1.08)" },
            },
          }}
        >
          <WbSunnyRounded sx={{ fontSize: iconSize, color: "#ffffff" }} />
        </Box>
      </Box>

      {label && (
        <Typography
          sx={{
            fontSize: compact ? "0.84rem" : "0.95rem",
            fontWeight: 800,
            color: isDark ? "#f8fafc" : "#0f172a",
            letterSpacing: "-0.01em",
            textAlign: "center",
          }}
        >
          {label}
        </Typography>
      )}
      {sublabel && !compact && (
        <Typography
          sx={{
            fontSize: "0.78rem",
            fontWeight: 500,
            color: isDark ? "#94a3b8" : "#64748b",
            mt: 0.4,
            textAlign: "center",
          }}
        >
          {sublabel}
        </Typography>
      )}
    </Box>
  );
}
