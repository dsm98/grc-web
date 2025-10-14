// src/pages/Risks.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  InputAdornment,
  Card,
  CardContent,
  Avatar,
  Chip,
  Fade,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  TrendingUp as TrendingUpIcon,
  Shield as ShieldIcon,
  BugReport as BugReportIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import { risksApi } from "../api/risksApi";
import { assetsApi } from "../api/assetsApi";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import {
  COLORS,
  GRADIENTS,
  SIZING,
  SHADOWS,
  TRANSITIONS,
  BACKDROP,
} from "../constants/constants";

const Risks = () => {
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const [risks, setRisks] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingRisk, setEditingRisk] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [riskToDelete, setRiskToDelete] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewingRisk, setViewingRisk] = useState(null);
  const [riskAssessments, setRiskAssessments] = useState([]);
  const [riskTreatments, setRiskTreatments] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [formData, setFormData] = useState({
    assetId: "",
    riskName: "",
    riskDescription: "",
    threatDescription: "",
    vulnerabilityDescription: "",
    riskOwner: "",
  });

  const canEdit = hasRole("Admin") || hasRole("RiskManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchRisks();
    fetchAssets();
  }, []);

  const fetchRisks = async () => {
    try {
      setLoading(true);
      const data = await risksApi.getAll();
      setRisks(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const data = await assetsApi.getAll();
      setAssets(data);
    } catch (err) {
      console.error("Failed to fetch assets:", err);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.length < 2 && searchTerm.length > 0) return;

    try {
      setLoading(true);
      const data =
        searchTerm.length === 0
          ? await risksApi.getAll()
          : await risksApi.search(searchTerm, null, null);
      setRisks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (risk = null) => {
    if (risk) {
      setEditingRisk(risk);
      setFormData({
        assetId: risk.assetId,
        riskName: risk.riskName,
        riskDescription: risk.riskDescription,
        threatDescription: risk.threatDescription,
        vulnerabilityDescription: risk.vulnerabilityDescription,
        riskOwner: risk.riskOwner,
      });
    } else {
      setEditingRisk(null);
      setFormData({
        assetId: "",
        riskName: "",
        riskDescription: "",
        threatDescription: "",
        vulnerabilityDescription: "",
        riskOwner: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingRisk(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRisk) {
        await risksApi.update(editingRisk.riskId, formData);
      } else {
        await risksApi.create(formData);
      }
      handleCloseDialog();
      fetchRisks();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setRiskToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!riskToDelete) return;

    try {
      await risksApi.delete(riskToDelete);
      setDeleteDialogOpen(false);
      setRiskToDelete(null);
      fetchRisks();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
      setDeleteDialogOpen(false);
      setRiskToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setRiskToDelete(null);
  };

  const handleViewRisk = async (risk) => {
    setViewingRisk(risk);
    setViewDialogOpen(true);
    setLoadingDetails(true);

    try {
      // Fetch assessments and treatments for this risk
      const [assessments, treatments] = await Promise.all([
        risksApi.getAssessmentsByRisk(risk.riskId),
        risksApi.getTreatmentsByRisk(risk.riskId),
      ]);

      setRiskAssessments(assessments);
      setRiskTreatments(treatments);
    } catch (err) {
      console.error("Failed to fetch risk details:", err);
      setRiskAssessments([]);
      setRiskTreatments([]);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseViewDialog = () => {
    setViewDialogOpen(false);
    setViewingRisk(null);
    setRiskAssessments([]);
    setRiskTreatments([]);
  };

  const stats = {
    total: risks.length,
    assessed: risks.filter((r) => r.latestRiskScore).length,
    unassessed: risks.filter((r) => !r.latestRiskScore).length,
    highRisk: risks.filter(
      (r) => r.latestRiskRating === "High" || r.latestRiskRating === "Extreme"
    ).length,
  };

  const getRiskLevelColor = (riskRating) => {
    switch (riskRating?.toLowerCase()) {
      case "extreme":
        return "linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%)";
      case "high":
        return GRADIENTS.ERROR;
      case "medium":
        return GRADIENTS.WARNING;
      case "low":
        return GRADIENTS.SUCCESS;
      default:
        return `linear-gradient(135deg, ${COLORS.GRAY[500]} 0%, ${COLORS.GRAY[600]} 100%)`;
    }
  };

  const ModernStatCard = ({
    title,
    value,
    icon: Icon,
    gradient,
    color,
    subtitle,
  }) => (
    <Card
      sx={{
        height: "100%",
        borderRadius: SIZING.BORDER_RADIUS.SMALL,
        background: gradient || "white",
        color: gradient ? "white" : "text.primary",
        position: "relative",
        overflow: "hidden",
        transition: TRANSITIONS.MEDIUM,
        boxShadow: SHADOWS.CARD,
        border: "1px solid",
        borderColor: gradient ? "transparent" : COLORS.GRAY[200],
        "&:hover": {
          transform: "translateY(-8px)",
          boxShadow: gradient ? SHADOWS.PRIMARY_LARGE : SHADOWS.CARD_HOVER,
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box
          sx={{
            width: SIZING.AVATAR.LARGE,
            height: SIZING.AVATAR.LARGE,
            borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
            background: gradient
              ? "rgba(255, 255, 255, 0.2)"
              : `linear-gradient(135deg, ${color}.light 0%, ${color}.main 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: BACKDROP.BLUR,
            mb: 2,
          }}
        >
          <Icon
            sx={{
              fontSize: SIZING.ICON.LARGE,
              color: gradient ? "white" : `${color}.dark`,
            }}
          />
        </Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            opacity: gradient ? 0.95 : 0.7,
            mb: 1,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            fontSize: "0.75rem",
          }}
        >
          {title}
        </Typography>
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ opacity: gradient ? 0.85 : 0.6 }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
      <Box
        sx={{
          position: "absolute",
          bottom: -30,
          right: -30,
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: gradient ? "rgba(255, 255, 255, 0.1)" : `${color}.50`,
          opacity: 0.5,
        }}
      />
    </Card>
  );

  const RiskGridCard = ({ risk }) => (
    <Fade in timeout={600}>
      <Card
        sx={{
          borderRadius: SIZING.BORDER_RADIUS.SMALL,
          border: "1px solid",
          borderColor: "divider",
          transition: TRANSITIONS.MEDIUM,
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: SHADOWS.CARD_HOVER,
            bordercolor: "primary.main",
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Avatar
              sx={{
                width: SIZING.AVATAR.MEDIUM + 8,
                height: SIZING.AVATAR.MEDIUM + 8,
                background: GRADIENTS.PRIMARY,
                fontSize: "1.25rem",
                fontWeight: 700,
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              }}
            >
              <WarningIcon />
            </Avatar>
            <Chip
              label={`#${risk.riskId}`}
              size="small"
              sx={{
                fontWeight: 700,
                background: `${COLORS.PRIMARY.MAIN}1A`,
                color: "primary.main",
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
              }}
            />
          </Box>

          <Typography variant="h6" fontWeight={700} gutterBottom>
            {risk.riskName}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {risk.riskDescription}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BusinessIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Chip label={risk.assetName} size="small" variant="outlined" />
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">{risk.riskOwner}</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BugReportIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2" noWrap>
                {risk.threatDescription}
              </Typography>
            </Box>
          </Box>

          {risk.latestRiskRating && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                background: getRiskLevelColor(risk.latestRiskRating),
                color: "white",
                textAlign: "center",
                fontWeight: 700,
                mb: 2,
              }}
            >
              {risk.latestRiskRating} Risk
            </Box>
          )}

          <Box sx={{ mb: 2 }}>
            {risk.latestRiskScore ? (
              <Chip
                label="Assessed"
                size="small"
                icon={<CheckCircleIcon />}
                sx={{
                  fontWeight: 700,
                  background: GRADIENTS.SUCCESS,
                  color: "white",
                  borderRadius: SIZING.BORDER_RADIUS.SMALL,
                }}
              />
            ) : (
              <Chip
                label="Pending Assessment"
                size="small"
                sx={{
                  fontWeight: 700,
                  backgroundColor: "warning.light",
                  color: "warning.dark",
                  borderRadius: SIZING.BORDER_RADIUS.SMALL,
                }}
              />
            )}
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<VisibilityIcon />}
              onClick={() => handleViewRisk(risk)}
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                borderWidth: 2,
                "&:hover": { borderWidth: 2 },
              }}
            >
              View
            </Button>
            {canEdit && (
              <Button
                fullWidth
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => handleOpenDialog(risk)}
                sx={{
                  borderRadius: SIZING.BORDER_RADIUS.SMALL,
                  borderWidth: 2,
                  "&:hover": { borderWidth: 2 },
                }}
              >
                Edit
              </Button>
            )}
            {canDelete && (
              <Button
                fullWidth
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => handleDelete(risk.riskId)}
                sx={{
                  borderRadius: SIZING.BORDER_RADIUS.SMALL,
                  borderWidth: 2,
                  "&:hover": { borderWidth: 2 },
                }}
              >
                Delete
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );

  if (loading && risks.length === 0) return <LoadingSpinner />;
  if (error && risks.length === 0)
    return <ErrorMessage message={error} onRetry={fetchRisks} />;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            mb: 3,
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: SIZING.AVATAR.LARGE,
                height: SIZING.AVATAR.LARGE,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                background: GRADIENTS.PRIMARY,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: SHADOWS.PRIMARY,
              }}
            >
              <WarningIcon
                sx={{ color: "white", fontSize: SIZING.ICON.LARGE }}
              />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Risk Identification
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Identify, assess, and manage organizational risks
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              startIcon={<FilterListIcon />}
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                borderWidth: 2,
                "&:hover": { borderWidth: 2 },
              }}
            >
              Filter
            </Button>
            <Button
              variant="outlined"
              startIcon={<GetAppIcon />}
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                borderWidth: 2,
                "&:hover": { borderWidth: 2 },
              }}
            >
              Export
            </Button>
            {canEdit && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
                sx={{
                  px: 3,
                  borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  background: GRADIENTS.PRIMARY,
                  boxShadow: SHADOWS.PRIMARY,
                  transition: TRANSITIONS.MEDIUM,
                  "&:hover": {
                    background: GRADIENTS.PRIMARY_DARK,
                    boxShadow: SHADOWS.PRIMARY_HOVER,
                    transform: "translateY(-2px)",
                  },
                }}
              >
                Add Risk
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Total Risks"
            value={stats.total}
            icon={ShieldIcon}
            gradient={GRADIENTS.PRIMARY}
            subtitle="Identified risks"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="High Priority"
            value={stats.highRisk}
            icon={ErrorIcon}
            color="error"
            subtitle="Requires attention"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Assessed"
            value={stats.assessed}
            icon={CheckCircleIcon}
            color="success"
            subtitle="Risk evaluated"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Pending Assessment"
            value={stats.unassessed}
            icon={TrendingUpIcon}
            color="warning"
            subtitle="Awaiting review"
          />
        </Grid>
      </Grid>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, newMode) => newMode && setViewMode(newMode)}
          sx={{
            bgcolor: "white",
            borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
            "& .MuiToggleButton-root": {
              border: "none",
              borderRadius: SIZING.BORDER_RADIUS.SMALL,
              px: 3,
              transition: TRANSITIONS.MEDIUM,
              "&.Mui-selected": {
                background: GRADIENTS.PRIMARY,
                color: "white",
                "&:hover": {
                  background: GRADIENTS.PRIMARY_DARK,
                },
              },
            },
          }}
        >
          <ToggleButton value="grid">
            <ViewModuleIcon sx={{ mr: 1 }} />
            Grid
          </ToggleButton>
          <ToggleButton value="table">
            <ViewListIcon sx={{ mr: 1 }} />
            Table
          </ToggleButton>
        </ToggleButtonGroup>

        <Paper
          sx={{
            flex: 1,
            maxWidth: 500,
            display: "flex",
            alignItems: "center",
            borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
            border: "2px solid",
            borderColor: "divider",
            transition: TRANSITIONS.MEDIUM,
            "&:focus-within": {
              bordercolor: "primary.main",
              boxShadow: `0 0 0 4px ${COLORS.PRIMARY.MAIN}1A`,
            },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search risks by name, description, or threat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "primary.main", fontSize: 24 }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                border: "none",
                "& fieldset": { border: "none" },
              },
            }}
          />
          <Button
            onClick={handleSearch}
            variant="contained"
            sx={{
              mr: 0.5,
              borderRadius: SIZING.BORDER_RADIUS.SMALL,
              px: 3,
              background: GRADIENTS.PRIMARY,
            }}
          >
            Search
          </Button>
        </Paper>
      </Box>

      {viewMode === "grid" && (
        <Grid container spacing={3}>
          {risks.map((risk) => (
            <Grid item xs={12} sm={6} lg={4} key={risk.riskId}>
              <RiskGridCard risk={risk} />
            </Grid>
          ))}
        </Grid>
      )}

      {viewMode === "table" && (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: SIZING.BORDER_RADIUS.SMALL,
            boxShadow: SHADOWS.CARD,
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ background: `${COLORS.PRIMARY.MAIN}14` }}>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  ID
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Risk Name
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Asset
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Risk Owner
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Threat
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Status
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {risks.map((risk) => (
                <TableRow
                  key={risk.riskId}
                  hover
                  sx={{
                    transition: TRANSITIONS.FAST,
                    "&:hover": { backgroundColor: `${COLORS.PRIMARY.MAIN}08` },
                  }}
                >
                  <TableCell>
                    <Chip
                      label={`#${risk.riskId}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: `${COLORS.PRIMARY.MAIN}1A`,
                        color: "primary.main",
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <Avatar
                        sx={{
                          width: SIZING.AVATAR.SMALL + 8,
                          height: SIZING.AVATAR.SMALL + 8,
                          background: GRADIENTS.PRIMARY,
                          fontSize: "0.875rem",
                          fontWeight: 700,
                        }}
                      >
                        <WarningIcon sx={{ fontSize: 20 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {risk.riskName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {risk.riskDescription?.substring(0, 40)}
                          {risk.riskDescription?.length > 40 && "..."}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={risk.assetName}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <PersonIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                      <Typography variant="body2">{risk.riskOwner}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <BugReportIcon
                        sx={{ fontSize: 18, color: "warning.main" }}
                      />
                      <Typography variant="body2" sx={{ maxWidth: 200 }} noWrap>
                        {risk.threatDescription}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {risk.latestRiskScore ? (
                      <Chip
                        label="Assessed"
                        size="small"
                        sx={{
                          fontWeight: 700,
                          background: GRADIENTS.SUCCESS,
                          color: "white",
                          boxShadow: SHADOWS.SMALL,
                          borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        }}
                      />
                    ) : (
                      <Chip
                        label="Pending"
                        size="small"
                        sx={{
                          fontWeight: 700,
                          backgroundColor: "warning.light",
                          color: "warning.dark",
                          boxShadow: SHADOWS.SMALL,
                          borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        }}
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1,
                        justifyContent: "flex-end",
                      }}
                    >
                      <IconButton
                        size="small"
                        onClick={() => handleViewRisk(risk)}
                        sx={{
                          bgcolor: `${COLORS.INFO.MAIN}14`,
                          color: "info.main",
                          transition: TRANSITIONS.FAST,
                          "&:hover": {
                            bgcolor: "info.main",
                            color: "white",
                            transform: "scale(1.1)",
                          },
                        }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      {canEdit && (
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(risk)}
                          sx={{
                            bgcolor: `${COLORS.PRIMARY.MAIN}14`,
                            color: "primary.main",
                            transition: TRANSITIONS.FAST,
                            "&:hover": {
                              bgcolor: "primary.main",
                              color: "white",
                              transform: "scale(1.1)",
                            },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                      {canDelete && (
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(risk.riskId)}
                          sx={{
                            bgcolor: `${COLORS.ERROR.MAIN}14`,
                            color: "error.main",
                            transition: TRANSITIONS.FAST,
                            "&:hover": {
                              bgcolor: "error.main",
                              color: "white",
                              transform: "scale(1.1)",
                            },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: SIZING.BORDER_RADIUS.SMALL + 8,
            boxShadow: "0px 20px 60px rgba(0, 0, 0, 0.3)",
          },
        }}
      >
        <DialogTitle
          sx={{ background: GRADIENTS.PRIMARY, color: "white", py: 3 }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: SIZING.AVATAR.LARGE,
                height: SIZING.AVATAR.LARGE,
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                bgcolor: "rgba(255, 255, 255, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <WarningIcon sx={{ fontSize: SIZING.ICON.LARGE + 4 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {editingRisk ? "Edit Risk" : "Add New Risk"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {editingRisk
                  ? "Update risk information"
                  : "Identify a new organizational risk"}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 4 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Row 1: two equal-width fields */}
              <Box sx={{ display: "flex", gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    select
                    label="Associated Asset"
                    name="assetId"
                    value={formData.assetId}
                    onChange={handleChange}
                    required
                    SelectProps={{
                      MenuProps: {
                        PaperProps: {
                          style: { maxHeight: 300 },
                          sx: { zIndex: 1500 },
                        },
                      },
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      },
                    }}
                  >
                    {assets.map((asset) => (
                      <MenuItem key={asset.assetId} value={asset.assetId}>
                        {asset.assetName}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    label="Risk Owner"
                    name="riskOwner"
                    value={formData.riskOwner}
                    onChange={handleChange}
                    required
                    helperText="Person responsible for managing this risk"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      },
                    }}
                  />
                </Box>
              </Box>

              {/* Row 2: full-width field */}
              <Box>
                <TextField
                  fullWidth
                  label="Risk Name"
                  name="riskName"
                  value={formData.riskName}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    },
                  }}
                />
              </Box>

              {/* Row 3: full-width multiline */}
              <Box>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Risk Description"
                  name="riskDescription"
                  value={formData.riskDescription}
                  onChange={handleChange}
                  required
                  helperText="Describe the potential risk event or scenario"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    },
                  }}
                />
              </Box>

              <Divider sx={{ my: 1 }}>
                <Chip
                  label="Risk Components"
                  sx={{
                    fontWeight: 700,
                    px: 2,
                    background: `${COLORS.PRIMARY.MAIN}1A`,
                    color: "primary.main",
                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                  }}
                />
              </Divider>

              {/* Row 4: full-width multiline */}
              <Box>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Threat Description"
                  name="threatDescription"
                  value={formData.threatDescription}
                  onChange={handleChange}
                  required
                  helperText="Potential source or cause of the risk"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    },
                  }}
                />
              </Box>

              {/* Row 5: full-width multiline */}
              <Box>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Vulnerability Description"
                  name="vulnerabilityDescription"
                  value={formData.vulnerabilityDescription}
                  onChange={handleChange}
                  required
                  helperText="Weakness that could be exploited by the threat"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    },
                  }}
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 4, pb: 3, gap: 1 }}>
            <Button
              onClick={handleCloseDialog}
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                px: 4,
                py: 1.2,
                fontWeight: 600,
                color: "text.secondary",
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                px: 4,
                py: 1.2,
                fontWeight: 600,
                background: GRADIENTS.PRIMARY,
                boxShadow: SHADOWS.PRIMARY,
                transition: TRANSITIONS.MEDIUM,
                "&:hover": {
                  background: GRADIENTS.PRIMARY_DARK,
                  boxShadow: SHADOWS.PRIMARY_HOVER,
                  transform: "translateY(-2px)",
                },
              }}
            >
              {editingRisk ? "Update Risk" : "Create Risk"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* View Risk Details Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseViewDialog}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: SIZING.BORDER_RADIUS.LARGE,
            boxShadow: "0px 24px 80px rgba(0, 0, 0, 0.4)",
            maxHeight: "90vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            background: GRADIENTS.PRIMARY,
            color: "white",
            py: 4,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.1)",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              bottom: -30,
              left: -30,
              width: 150,
              height: 150,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.08)",
            }}
          />
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              position: "relative",
              zIndex: 1,
            }}
          >
            <Box
              sx={{
                width: SIZING.AVATAR.LARGE + 8,
                height: SIZING.AVATAR.LARGE + 8,
                borderRadius: SIZING.BORDER_RADIUS.LARGE,
                bgcolor: "rgba(255, 255, 255, 0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              }}
            >
              <ShieldIcon
                sx={{
                  fontSize: SIZING.ICON.LARGE + 4,
                  filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
                }}
              />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>
                {viewingRisk?.riskName}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Chip
                  label={`ID: ${viewingRisk?.riskId}`}
                  size="small"
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.2)",
                    color: "white",
                    fontWeight: 600,
                    backdropFilter: "blur(10px)",
                  }}
                />
                {viewingRisk?.latestRiskRating && (
                  <Chip
                    label={`${viewingRisk.latestRiskRating} Risk`}
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      bgcolor: "rgba(255, 255, 255, 0.95)",
                      color: getRiskLevelColor(viewingRisk.latestRiskRating),
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 0, bgcolor: COLORS.GRAY[50] }}>
          {loadingDetails ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <LoadingSpinner />
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              {/* Risk Details Section */}
              <Box sx={{ p: 4, bgcolor: "white" }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 3,
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      background: GRADIENTS.PRIMARY,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                    }}
                  >
                    <ShieldIcon />
                  </Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ color: COLORS.PRIMARY.MAIN }}
                  >
                    Risk Details
                  </Typography>
                </Box>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        border: `2px solid ${COLORS.PRIMARY.LIGHT}30`,
                        bgcolor: `${COLORS.PRIMARY.LIGHT}08`,
                        transition: TRANSITIONS.MEDIUM,
                        "&:hover": {
                          borderColor: COLORS.PRIMARY.LIGHT,
                          boxShadow: `0 4px 12px ${COLORS.PRIMARY.LIGHT}30`,
                        },
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                        sx={{
                          mb: 1,
                          display: "block",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Asset
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: `${COLORS.PRIMARY.MAIN}15`,
                            color: COLORS.PRIMARY.MAIN,
                            width: 36,
                            height: 36,
                          }}
                        >
                          <BusinessIcon sx={{ fontSize: 20 }} />
                        </Avatar>
                        <Typography variant="body1" fontWeight={700}>
                          {viewingRisk?.assetName || "N/A"}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        border: `2px solid ${COLORS.PRIMARY.LIGHT}30`,
                        bgcolor: `${COLORS.PRIMARY.LIGHT}08`,
                        transition: TRANSITIONS.MEDIUM,
                        "&:hover": {
                          borderColor: COLORS.PRIMARY.LIGHT,
                          boxShadow: `0 4px 12px ${COLORS.PRIMARY.LIGHT}30`,
                        },
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                        sx={{
                          mb: 1,
                          display: "block",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Risk Owner
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: `${COLORS.PRIMARY.MAIN}15`,
                            color: COLORS.PRIMARY.MAIN,
                            width: 36,
                            height: 36,
                          }}
                        >
                          <PersonIcon sx={{ fontSize: 20 }} />
                        </Avatar>
                        <Typography variant="body1" fontWeight={700}>
                          {viewingRisk?.riskOwner || "N/A"}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        bgcolor: COLORS.GRAY[50],
                        border: `1px solid ${COLORS.GRAY[200]}`,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                        sx={{
                          mb: 1.5,
                          display: "block",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Risk Description
                      </Typography>
                      <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                        {viewingRisk?.riskDescription ||
                          "No description provided"}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        bgcolor: COLORS.GRAY[50],
                        border: `1px solid ${COLORS.GRAY[200]}`,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                        sx={{
                          mb: 1.5,
                          display: "block",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Threat Description
                      </Typography>
                      <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                        {viewingRisk?.threatDescription || "N/A"}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                        bgcolor: COLORS.GRAY[50],
                        border: `1px solid ${COLORS.GRAY[200]}`,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                        sx={{
                          mb: 1.5,
                          display: "block",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Vulnerability Description
                      </Typography>
                      <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                        {viewingRisk?.vulnerabilityDescription || "N/A"}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Risk Assessments Section */}
              <Box sx={{ p: 4, bgcolor: COLORS.GRAY[50] }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 3,
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      background: GRADIENTS.INFO,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                    }}
                  >
                    <TrendingUpIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      sx={{ color: COLORS.INFO.MAIN }}
                    >
                      Risk Assessments
                    </Typography>
                  </Box>
                  <Chip
                    label={`${riskAssessments.length} ${
                      riskAssessments.length === 1
                        ? "Assessment"
                        : "Assessments"
                    }`}
                    sx={{
                      bgcolor: `${COLORS.INFO.MAIN}15`,
                      color: COLORS.INFO.MAIN,
                      fontWeight: 700,
                    }}
                  />
                </Box>
                {riskAssessments.length === 0 ? (
                  <Box
                    sx={{
                      py: 6,
                      textAlign: "center",
                      bgcolor: "white",
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      border: `2px dashed ${COLORS.GRAY[300]}`,
                    }}
                  >
                    <TrendingUpIcon
                      sx={{ fontSize: 48, color: COLORS.GRAY[400], mb: 2 }}
                    />
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      fontWeight={600}
                    >
                      No assessments found for this risk
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      Risk assessments will appear here once created
                    </Typography>
                  </Box>
                ) : (
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    {riskAssessments.map((assessment, index) => (
                      <Fade
                        in
                        timeout={300 + index * 100}
                        key={assessment.assessmentId}
                      >
                        <Card
                          sx={{
                            border: `1px solid ${COLORS.GRAY[200]}`,
                            borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                            overflow: "hidden",
                            boxShadow: SHADOWS.CARD,
                            transition: TRANSITIONS.MEDIUM,
                            "&:hover": {
                              boxShadow: SHADOWS.CARD_HOVER,
                              transform: "translateY(-2px)",
                            },
                          }}
                        >
                          <Box
                            sx={{
                              p: 2,
                              background: GRADIENTS.INFO,
                              color: "white",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="subtitle1" fontWeight={700}>
                              Assessment #{assessment.assessmentId}
                            </Typography>
                            <Chip
                              label={assessment.riskRating}
                              size="small"
                              sx={{
                                bgcolor: getRiskLevelColor(
                                  assessment.riskRating
                                ),
                                color: "white",
                                fontWeight: 700,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                              }}
                            />
                          </Box>
                          <CardContent sx={{ p: 3 }}>
                            <Grid container spacing={2.5}>
                              <Grid item xs={12} sm={6} md={3}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.INFO.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Assessment Date
                                  </Typography>
                                  <Typography variant="body2" fontWeight={700}>
                                    {new Date(
                                      assessment.assessmentDate
                                    ).toLocaleDateString()}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={6} md={3}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.WARNING.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Likelihood
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight={700}
                                    color={COLORS.WARNING.MAIN}
                                  >
                                    {assessment.likelihood}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={6} md={3}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.ERROR.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Impact
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight={700}
                                    color={COLORS.ERROR.MAIN}
                                  >
                                    {assessment.impact}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={6} md={3}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.SUCCESS.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Risk Score
                                  </Typography>
                                  <Typography
                                    variant="h6"
                                    fontWeight={800}
                                    color={COLORS.SUCCESS.MAIN}
                                  >
                                    {assessment.riskScore}
                                  </Typography>
                                </Box>
                              </Grid>
                              {assessment.existingControls && (
                                <Grid item xs={12}>
                                  <Box
                                    sx={{
                                      p: 2,
                                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                      bgcolor: COLORS.GRAY[50],
                                      borderLeft: `4px solid ${COLORS.INFO.MAIN}`,
                                    }}
                                  >
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontWeight={600}
                                      sx={{ display: "block", mb: 0.5 }}
                                    >
                                      Existing Controls
                                    </Typography>
                                    <Typography variant="body2">
                                      {assessment.existingControls}
                                    </Typography>
                                  </Box>
                                </Grid>
                              )}
                              <Grid item xs={12} sm={6}>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontWeight={600}
                                >
                                  Control Effectiveness
                                </Typography>
                                <Typography
                                  variant="body2"
                                  fontWeight={700}
                                  sx={{ mt: 0.5 }}
                                >
                                  {assessment.controlEffectiveness || "N/A"}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontWeight={600}
                                >
                                  Assessed By
                                </Typography>
                                <Typography
                                  variant="body2"
                                  fontWeight={700}
                                  sx={{ mt: 0.5 }}
                                >
                                  {assessment.assessedBy || "N/A"}
                                </Typography>
                              </Grid>
                              {assessment.remarks && (
                                <Grid item xs={12}>
                                  <Box
                                    sx={{
                                      p: 2,
                                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                      bgcolor: COLORS.GRAY[50],
                                      borderLeft: `4px solid ${COLORS.GRAY[400]}`,
                                    }}
                                  >
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontWeight={600}
                                      sx={{ display: "block", mb: 0.5 }}
                                    >
                                      Remarks
                                    </Typography>
                                    <Typography variant="body2">
                                      {assessment.remarks}
                                    </Typography>
                                  </Box>
                                </Grid>
                              )}
                            </Grid>
                          </CardContent>
                        </Card>
                      </Fade>
                    ))}
                  </Box>
                )}
              </Box>

              <Divider />

              {/* Risk Treatments Section */}
              <Box sx={{ p: 4, bgcolor: "white" }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 3,
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      background: GRADIENTS.SUCCESS,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                    }}
                  >
                    <CheckCircleIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      sx={{ color: COLORS.SUCCESS.MAIN }}
                    >
                      Risk Treatments
                    </Typography>
                  </Box>
                  <Chip
                    label={`${riskTreatments.length} ${
                      riskTreatments.length === 1 ? "Treatment" : "Treatments"
                    }`}
                    sx={{
                      bgcolor: `${COLORS.SUCCESS.MAIN}15`,
                      color: COLORS.SUCCESS.MAIN,
                      fontWeight: 700,
                    }}
                  />
                </Box>
                {riskTreatments.length === 0 ? (
                  <Box
                    sx={{
                      py: 6,
                      textAlign: "center",
                      bgcolor: COLORS.GRAY[50],
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      border: `2px dashed ${COLORS.GRAY[300]}`,
                    }}
                  >
                    <CheckCircleIcon
                      sx={{ fontSize: 48, color: COLORS.GRAY[400], mb: 2 }}
                    />
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      fontWeight={600}
                    >
                      No treatments found for this risk
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      Risk treatments will appear here once created
                    </Typography>
                  </Box>
                ) : (
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    {riskTreatments.map((treatment, index) => (
                      <Fade
                        in
                        timeout={300 + index * 100}
                        key={treatment.treatmentId}
                      >
                        <Card
                          sx={{
                            border: `1px solid ${COLORS.GRAY[200]}`,
                            borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                            overflow: "hidden",
                            boxShadow: SHADOWS.CARD,
                            transition: TRANSITIONS.MEDIUM,
                            "&:hover": {
                              boxShadow: SHADOWS.CARD_HOVER,
                              transform: "translateY(-2px)",
                            },
                          }}
                        >
                          <Box
                            sx={{
                              p: 2,
                              background: GRADIENTS.SUCCESS,
                              color: "white",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="subtitle1" fontWeight={700}>
                              Treatment #{treatment.treatmentId}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 1 }}>
                              <Chip
                                label={treatment.progressStatus?.replace(
                                  "_",
                                  " "
                                )}
                                size="small"
                                sx={{
                                  bgcolor: "rgba(255,255,255,0.25)",
                                  color: "white",
                                  fontWeight: 700,
                                }}
                              />
                              <Chip
                                label={treatment.approvalStatus?.replace(
                                  "_",
                                  " "
                                )}
                                size="small"
                                sx={{
                                  bgcolor:
                                    treatment.approvalStatus === "Approved"
                                      ? "rgba(76,175,80,1)"
                                      : "rgba(255,255,255,0.25)",
                                  color: "white",
                                  fontWeight: 700,
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                                }}
                              />
                            </Box>
                          </Box>
                          <CardContent sx={{ p: 3 }}>
                            <Grid container spacing={2.5}>
                              <Grid item xs={12} sm={4}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.SUCCESS.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Treatment Option
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight={700}
                                    color={COLORS.SUCCESS.MAIN}
                                  >
                                    {treatment.riskTreatmentOption}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={4}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.WARNING.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Estimated Cost
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight={700}
                                    color={COLORS.WARNING.DARK}
                                  >
                                    LKR{" "}
                                    {new Intl.NumberFormat("en-LK").format(
                                      treatment.estimatedCostLkr || 0
                                    )}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={4}>
                                <Box
                                  sx={{
                                    p: 2,
                                    borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                    bgcolor: `${COLORS.INFO.LIGHT}10`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight={600}
                                    sx={{ display: "block", mb: 0.5 }}
                                  >
                                    Duration
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight={700}
                                    color={COLORS.INFO.MAIN}
                                  >
                                    {treatment.estimatedStartDate &&
                                    treatment.estimatedEndDate
                                      ? `${new Date(
                                          treatment.estimatedStartDate
                                        ).toLocaleDateString()} - ${new Date(
                                          treatment.estimatedEndDate
                                        ).toLocaleDateString()}`
                                      : "N/A"}
                                  </Typography>
                                </Box>
                              </Grid>
                              {treatment.proposedAction && (
                                <Grid item xs={12}>
                                  <Box
                                    sx={{
                                      p: 2,
                                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                      bgcolor: COLORS.GRAY[50],
                                      borderLeft: `4px solid ${COLORS.SUCCESS.MAIN}`,
                                    }}
                                  >
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontWeight={600}
                                      sx={{ display: "block", mb: 0.5 }}
                                    >
                                      Proposed Action
                                    </Typography>
                                    <Typography variant="body2">
                                      {treatment.proposedAction}
                                    </Typography>
                                  </Box>
                                </Grid>
                              )}
                              <Grid item xs={12} sm={6}>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontWeight={600}
                                >
                                  Action Owner
                                </Typography>
                                <Typography
                                  variant="body2"
                                  fontWeight={700}
                                  sx={{ mt: 0.5 }}
                                >
                                  {treatment.actionOwnerName || "N/A"}
                                  {treatment.actionOwnerPosition &&
                                    ` (${treatment.actionOwnerPosition})`}
                                </Typography>
                              </Grid>
                              {treatment.residualRiskLikelihood &&
                                treatment.residualRiskImpact && (
                                  <Grid item xs={12} sm={6}>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontWeight={600}
                                    >
                                      Residual Risk
                                    </Typography>
                                    <Box
                                      sx={{ display: "flex", gap: 1, mt: 0.5 }}
                                    >
                                      <Chip
                                        size="small"
                                        label={`L: ${treatment.residualRiskLikelihood}`}
                                        sx={{ fontWeight: 600 }}
                                      />
                                      <Chip
                                        size="small"
                                        label={`I: ${treatment.residualRiskImpact}`}
                                        sx={{ fontWeight: 600 }}
                                      />
                                    </Box>
                                  </Grid>
                                )}
                              {treatment.remarks && (
                                <Grid item xs={12}>
                                  <Box
                                    sx={{
                                      p: 2,
                                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                                      bgcolor: COLORS.GRAY[50],
                                      borderLeft: `4px solid ${COLORS.GRAY[400]}`,
                                    }}
                                  >
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontWeight={600}
                                      sx={{ display: "block", mb: 0.5 }}
                                    >
                                      Remarks
                                    </Typography>
                                    <Typography variant="body2">
                                      {treatment.remarks}
                                    </Typography>
                                  </Box>
                                </Grid>
                              )}
                            </Grid>
                          </CardContent>
                        </Card>
                      </Fade>
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            px: 4,
            pb: 3,
            pt: 2,
            bgcolor: COLORS.GRAY[50],
            borderTop: `1px solid ${COLORS.GRAY[200]}`,
          }}
        >
          <Button
            onClick={handleCloseViewDialog}
            variant="contained"
            sx={{
              borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              px: 5,
              py: 1.5,
              fontWeight: 700,
              background: GRADIENTS.PRIMARY,
              boxShadow: SHADOWS.PRIMARY,
              transition: TRANSITIONS.MEDIUM,
              "&:hover": {
                background: GRADIENTS.PRIMARY,
                boxShadow: SHADOWS.PRIMARY_HOVER,
                transform: "translateY(-2px)",
              },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={cancelDelete}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
            boxShadow: "0px 20px 60px rgba(0, 0, 0, 0.3)",
          },
        }}
      >
        <DialogTitle
          sx={{
            background: GRADIENTS.ERROR,
            color: "white",
            py: 3,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: SIZING.AVATAR.LARGE,
                height: SIZING.AVATAR.LARGE,
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                bgcolor: "rgba(255, 255, 255, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DeleteIcon sx={{ fontSize: SIZING.ICON.LARGE }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                Delete Risk
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                This action cannot be undone
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 4 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box
              sx={{
                p: 3,
                background: "white",
              }}
            >
              <Typography variant="body1" fontWeight={600} gutterBottom>
                Are you sure you want to delete this risk?
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This will permanently remove the risk and all associated data.
                This action cannot be reversed.
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 4, pb: 3, gap: 2 }}>
          <Button
            onClick={cancelDelete}
            variant="outlined"
            sx={{
              borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              px: 4,
              py: 1.2,
              fontWeight: 600,
              borderWidth: 2,
              "&:hover": {
                borderWidth: 2,
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            color="error"
            sx={{
              borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              px: 4,
              py: 1.2,
              fontWeight: 600,
              background: GRADIENTS.ERROR,
              boxShadow: SHADOWS.ERROR,
              "&:hover": {
                background: GRADIENTS.ERROR,
                boxShadow: SHADOWS.PRIMARY_HOVER,
                transform: "translateY(-2px)",
              },
            }}
          >
            <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
            Delete Risk
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Risks;
