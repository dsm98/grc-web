// src/pages/Competency.jsx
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
  MenuItem,
  Chip,
  LinearProgress,
  Card,
  CardContent,
  Avatar,
  Fade,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  InputAdornment,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  School as SchoolIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  PlayArrow as PlayArrowIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Event as EventIcon,
  Assignment as AssignmentIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import apiClient from "../api/apiClient";
import { referenceApi } from "../api/referenceApi";
import { useAuth } from "../hooks/useAuth";
import {
  COLORS,
  GRADIENTS,
  SIZING,
  SHADOWS,
  TRANSITIONS,
  HOVER,
} from "../constants/constants";

// Constants for status styles
const STATUS_STYLES = {
  Completed: {
    color: "success",
    gradient: GRADIENTS.SUCCESS,
  },
  In_Progress: {
    color: "primary",
    gradient: GRADIENTS.PRIMARY,
  },
  On_Hold: {
    color: "warning",
    gradient: GRADIENTS.WARNING,
  },
  Not_Started: {
    color: "default",
    gradient: `linear-gradient(135deg, ${COLORS.GRAY[500]} 0%, ${COLORS.GRAY[600]} 100%)`,
  },
};

// View mode options
const VIEW_MODES = {
  GRID: "grid",
  TABLE: "table",
};

// Form initial state
const INITIAL_FORM_STATE = {
  competencyRequirement: "",
  competencyGapAnalysis: "",
  trainingPlan: "",
  responsiblePerson: "",
  targetCompletionDate: "",
  status: "Not_Started",
  progressPercentage: 0,
  completionEvidence: "",
  remarks: "",
};

const Competency = () => {
  const { hasRole } = useAuth();
  const [plans, setPlans] = useState([]);
  const [statusChoices, setStatusChoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [stats, setStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState(VIEW_MODES.GRID);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [planToDelete, setPlanToDelete] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  const canEdit = hasRole("Admin") || hasRole("AssetManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchPlans();
    fetchStats();
    fetchReferenceData();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/Competency");
      setPlans(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiClient.get("/Competency/statistics");
      setStats(response.data);
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
    }
  };

  const fetchReferenceData = async () => {
    try {
      const progress = await referenceApi.getProgressStatusChoices();
      setStatusChoices(progress.choices || []);
    } catch (err) {
      console.error("Failed to fetch reference data:", err);
    }
  };

  const handleOpenDialog = (plan = null) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        competencyRequirement: plan.competencyRequirement,
        competencyGapAnalysis: plan.competencyGapAnalysis,
        trainingPlan: plan.trainingPlan,
        responsiblePerson: plan.responsiblePerson,
        targetCompletionDate: plan.targetCompletionDate?.split("T")[0] || "",
        status: plan.status || "Not_Started",
        progressPercentage: plan.progressPercentage || 0,
        completionEvidence: plan.completionEvidence || "",
        remarks: plan.remarks || "",
      });
    } else {
      setEditingPlan(null);
      setFormData(INITIAL_FORM_STATE);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPlan(null);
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
      const submitData = {
        ...formData,
        progressPercentage: parseFloat(formData.progressPercentage),
      };

      if (editingPlan) {
        await apiClient.put(`/Competency/${editingPlan.planId}`, submitData);
      } else {
        await apiClient.post("/Competency", submitData);
      }
      handleCloseDialog();
      fetchPlans();
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setPlanToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await apiClient.delete(`/Competency/${planToDelete}`);
      setDeleteDialogOpen(false);
      setPlanToDelete(null);
      fetchPlans();
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setPlanToDelete(null);
  };

  const handleSearch = async () => {
    if (searchTerm.length < 2 && searchTerm.length > 0) return;

    try {
      setLoading(true);
      const response =
        searchTerm.length === 0
          ? await apiClient.get("/Competency")
          : await apiClient.get(
              `/Competency/search?q=${encodeURIComponent(searchTerm)}`
            );
      setPlans(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusGradient = (status) =>
    STATUS_STYLES[status]?.gradient || STATUS_STYLES.Not_Started.gradient;
  const getStatusColor = (status) => STATUS_STYLES[status]?.color || "default";

  // Statistics calculation
  const statisticsData = stats
    ? {
        total: stats.totalPlans || 0,
        completed: stats.completedPlans || 0,
        inProgress: stats.inProgressPlans || 0,
        completionRate: stats.overallCompletionRate || 0,
      }
    : {
        total: plans.length,
        completed: plans.filter((p) => p.status === "Completed").length,
        inProgress: plans.filter((p) => p.status === "In_Progress").length,
        completionRate:
          plans.length > 0
            ? (plans.filter((p) => p.status === "Completed").length /
                plans.length) *
              100
            : 0,
      };

  // Modern Stat Card Component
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
        borderRadius: SIZING.BORDER_RADIUS.LARGE,
        background: gradient || "white",
        color: gradient ? "white" : "text.primary",
        position: "relative",
        overflow: "hidden",
        transition: TRANSITIONS.MEDIUM,
        boxShadow: SHADOWS.CARD,
        border: "1px solid",
        borderColor: gradient ? "transparent" : COLORS.GRAY[200],
        "&:hover": {
          transform: HOVER.LIFT_MEDIUM,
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
            backdropFilter: "blur(10px)",
            mb: 2,
          }}
        >
          <Icon
            sx={{ fontSize: 28, color: gradient ? "white" : `${color}.dark` }}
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

  // Grid View Card Component
  const CompetencyGridCard = ({ plan }) => (
    <Fade in timeout={600}>
      <Card
        sx={{
          borderRadius: SIZING.BORDER_RADIUS.LARGE,
          border: "1px solid",
          borderColor: COLORS.GRAY[200],
          transition: TRANSITIONS.MEDIUM,
          "&:hover": {
            transform: HOVER.LIFT_SMALL,
            boxShadow: SHADOWS.CARD_HOVER,
            borderColor: COLORS.PRIMARY.MAIN,
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                background: GRADIENTS.PRIMARY,
                fontSize: "1.25rem",
                fontWeight: 700,
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              }}
            >
              {plan.competencyRequirement.charAt(0).toUpperCase()}
            </Avatar>
            <Chip
              label={`#${plan.planId}`}
              size="small"
              sx={{
                fontWeight: 700,
                background: `${COLORS.PRIMARY.MAIN}1A`,
                color: COLORS.PRIMARY.MAIN,
              }}
            />
          </Box>

          <Typography variant="h6" fontWeight={700} gutterBottom>
            {plan.competencyRequirement}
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
            {plan.competencyGapAnalysis}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">{plan.responsiblePerson}</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <EventIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                {new Date(plan.targetCompletionDate).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="body2" fontWeight={600}>
                Progress
              </Typography>
              <Typography variant="body2" fontWeight={700}>
                {plan.progressPercentage || 0}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={plan.progressPercentage || 0}
              sx={{
                height: 8,
                borderRadius: SIZING.BORDER_RADIUS.LARGE,
                backgroundColor: "rgba(0, 0, 0, 0.1)",
                "& .MuiLinearProgress-bar": {
                  borderRadius: SIZING.BORDER_RADIUS.LARGE,
                  background: getStatusGradient(plan.status),
                },
              }}
            />
          </Box>

          <Box
            sx={{
              p: 1.5,
              borderRadius: SIZING.BORDER_RADIUS.SMALL,
              background: getStatusGradient(plan.status),
              color: "white",
              textAlign: "center",
              fontWeight: 700,
              mb: 2,
            }}
          >
            {plan.status?.replace("_", " ")}
          </Box>

          {(canEdit || canDelete) && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {canEdit && (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => handleOpenDialog(plan)}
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
                  onClick={() => handleDelete(plan.planId)}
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
          )}
        </CardContent>
      </Card>
    </Fade>
  );

  if (loading && plans.length === 0) return <LoadingSpinner />;
  if (error && plans.length === 0)
    return <ErrorMessage message={error} onRetry={fetchPlans} />;

  return (
    <Box>
      {/* Header Section */}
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
                borderRadius: SIZING.BORDER_RADIUS.LARGE,
                background: GRADIENTS.PRIMARY,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: SHADOWS.PRIMARY_MEDIUM,
              }}
            >
              <SchoolIcon sx={{ color: "white", fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Competency Management
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Track training and competency development plans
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
                  boxShadow: SHADOWS.PRIMARY_MEDIUM,
                  "&:hover": {
                    background: GRADIENTS.PRIMARY_DARK,
                    boxShadow: SHADOWS.PRIMARY_LARGE,
                    transform: "translateY(-2px)",
                  },
                }}
              >
                New Plan
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards - Using Grid2 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Total Plans"
            value={statisticsData.total}
            icon={AssignmentIcon}
            gradient={GRADIENTS.PRIMARY}
            subtitle="All training plans"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Completed"
            value={statisticsData.completed}
            icon={CheckCircleIcon}
            color="success"
            subtitle="Training completed"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="In Progress"
            value={statisticsData.inProgress}
            icon={PlayArrowIcon}
            color="primary"
            subtitle="Currently active"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Completion Rate"
            value={`${statisticsData.completionRate.toFixed(1)}%`}
            icon={TrendingUpIcon}
            color="success"
            subtitle="Overall progress"
          />
        </Grid>
      </Grid>

      {/* Controls Bar */}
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
          <ToggleButton value={VIEW_MODES.GRID}>
            <ViewModuleIcon sx={{ mr: 1 }} />
            Grid
          </ToggleButton>
          <ToggleButton value={VIEW_MODES.TABLE}>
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
            borderColor: COLORS.GRAY[200],
            transition: TRANSITIONS.FAST,
            "&:focus-within": {
              borderColor: COLORS.PRIMARY.MAIN,
              boxShadow: `0 0 0 4px ${COLORS.PRIMARY.MAIN}1A`,
            },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search competency plans..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon
                      sx={{ color: COLORS.PRIMARY.MAIN, fontSize: 24 }}
                    />
                  </InputAdornment>
                ),
              },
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

      {/* Grid View */}
      {viewMode === VIEW_MODES.GRID && (
        <Grid container spacing={3}>
          {plans.map((plan) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={plan.planId}>
              <CompetencyGridCard plan={plan} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Table View */}
      {viewMode === VIEW_MODES.TABLE && (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: SIZING.BORDER_RADIUS.LARGE,
            boxShadow: SHADOWS.CARD,
            overflow: "hidden",
            border: "1px solid",
            borderColor: COLORS.GRAY[200],
          }}
        >
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  background: `${COLORS.PRIMARY.MAIN}14`,
                }}
              >
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  ID
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Competency Requirement
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Responsible
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Target Date
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Status
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Progress
                </TableCell>
                {(canEdit || canDelete) && (
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 700, fontSize: "0.875rem" }}
                  >
                    Actions
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {plans.map((plan) => (
                <TableRow
                  key={plan.planId}
                  hover
                  sx={{
                    transition: TRANSITIONS.FAST,
                    "&:hover": {
                      backgroundColor: `${COLORS.PRIMARY.MAIN}0A`,
                    },
                  }}
                >
                  <TableCell>
                    <Chip
                      label={`#${plan.planId}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: `${COLORS.PRIMARY.MAIN}1A`,
                        color: COLORS.PRIMARY.MAIN,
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
                        {plan.competencyRequirement.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {plan.competencyRequirement}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {plan.competencyGapAnalysis?.substring(0, 40)}
                          {plan.competencyGapAnalysis?.length > 40 && "..."}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <PersonIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {plan.responsiblePerson}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <EventIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {new Date(
                          plan.targetCompletionDate
                        ).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={plan.status?.replace("_", " ")}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: getStatusGradient(plan.status),
                        color: "white",
                        boxShadow: SHADOWS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: 120,
                      }}
                    >
                      <LinearProgress
                        variant="determinate"
                        value={plan.progressPercentage || 0}
                        sx={{
                          flexGrow: 1,
                          height: 8,
                          borderRadius: SIZING.BORDER_RADIUS.LARGE,
                          backgroundColor: "rgba(0, 0, 0, 0.1)",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: SIZING.BORDER_RADIUS.LARGE,
                            background: getStatusGradient(plan.status),
                          },
                        }}
                      />
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{ minWidth: 35 }}
                      >
                        {plan.progressPercentage || 0}%
                      </Typography>
                    </Box>
                  </TableCell>
                  {(canEdit || canDelete) && (
                    <TableCell align="right">
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          justifyContent: "flex-end",
                        }}
                      >
                        {canEdit && (
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(plan)}
                            sx={{
                              bgcolor: `${COLORS.PRIMARY.MAIN}0D`,
                              color: COLORS.PRIMARY.MAIN,
                              "&:hover": {
                                bgcolor: COLORS.PRIMARY.MAIN,
                                color: "white",
                                transform: HOVER.SCALE_SMALL,
                              },
                              transition: TRANSITIONS.FAST,
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        )}
                        {canDelete && (
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(plan.planId)}
                            sx={{
                              bgcolor: `${COLORS.ERROR.MAIN}0D`,
                              color: COLORS.ERROR.MAIN,
                              "&:hover": {
                                bgcolor: COLORS.ERROR.MAIN,
                                color: "white",
                                transform: HOVER.SCALE_SMALL,
                              },
                              transition: TRANSITIONS.FAST,
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={cancelDelete}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: SIZING.BORDER_RADIUS.LARGE,
              boxShadow: "0px 24px 80px rgba(0, 0, 0, 0.4)",
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            background: GRADIENTS.ERROR,
            color: "white",
            py: 3,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -30,
              right: -30,
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.1)",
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
                width: SIZING.AVATAR.LARGE,
                height: SIZING.AVATAR.LARGE,
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                bgcolor: "rgba(255, 255, 255, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <WarningIcon sx={{ fontSize: SIZING.ICON.LARGE }} />
            </Box>
            <Typography variant="h5" fontWeight={700}>
              Delete Competency Plan
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          <Box
            sx={{
              p: 3,
              bgcolor: "white",
              display: "flex",
              alignItems: "flex-start",
              gap: 2,
            }}
          >
            <WarningIcon
              sx={{
                color: COLORS.ERROR.MAIN,
                fontSize: 32,
                flexShrink: 0,
                mt: 0.5,
              }}
            />
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Are you absolutely sure?
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                This action cannot be undone. This will permanently delete the
                competency plan and all associated training records.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Plan ID: <strong>#{planToDelete}</strong>
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              mt: 3,
              p: 2,
              bgcolor: `${COLORS.ERROR.LIGHT}20`,
              borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              border: `1px solid ${COLORS.ERROR.LIGHT}`,
            }}
          >
            <Typography variant="body2" color="error" fontWeight={600}>
              ⚠️ Warning: Deleting this plan will remove all training
              activities, completion evidence, and progress tracking
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 4, pb: 3, gap: 1 }}>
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
              transition: TRANSITIONS.MEDIUM,
              "&:hover": {
                background: GRADIENTS.ERROR,
                boxShadow: SHADOWS.ERROR_HOVER,
                transform: "translateY(-2px)",
              },
            }}
          >
            Delete Plan
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: SIZING.BORDER_RADIUS.XLARGE,
              boxShadow: SHADOWS.LARGE,
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            background: GRADIENTS.PRIMARY,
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
              <SchoolIcon sx={{ fontSize: 32 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {editingPlan ? "Edit Competency Plan" : "New Competency Plan"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {editingPlan
                  ? "Update competency information"
                  : "Create a new training plan"}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Competency Requirement"
                  name="competencyRequirement"
                  value={formData.competencyRequirement}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Competency Gap Analysis"
                  name="competencyGapAnalysis"
                  value={formData.competencyGapAnalysis}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  helperText="Identify current skill gaps and training needs"
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Training Plan"
                  name="trainingPlan"
                  value={formData.trainingPlan}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  helperText="Detailed training activities and resources"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Responsible Person"
                  name="responsiblePerson"
                  value={formData.responsiblePerson}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="date"
                  label="Target Completion Date"
                  name="targetCompletionDate"
                  value={formData.targetCompletionDate}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />
              </Grid>

              {/* Status and Progress Section */}
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 2 }}>
                  <Chip
                    label="Status & Progress"
                    sx={{
                      fontWeight: 700,
                      px: 2,
                      background: `${COLORS.PRIMARY.MAIN}1A`,
                      color: COLORS.PRIMARY.MAIN,
                    }}
                  />
                </Divider>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  select
                  label="Status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {statusChoices.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Progress Percentage"
                  name="progressPercentage"
                  value={formData.progressPercentage}
                  onChange={handleChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  slotProps={{
                    htmlInput: { min: 0, max: 100, step: 0.1 },
                  }}
                  helperText="0-100%"
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Completion Evidence"
                  name="completionEvidence"
                  value={formData.completionEvidence}
                  onChange={handleChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  placeholder="Documents, certificates, or other proof of completion..."
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  placeholder="Additional notes or comments..."
                />
              </Grid>
            </Grid>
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
                boxShadow: SHADOWS.PRIMARY_MEDIUM,
                "&:hover": {
                  background: GRADIENTS.PRIMARY_DARK,
                  boxShadow: SHADOWS.PRIMARY_LARGE,
                  transform: "translateY(-2px)",
                },
              }}
            >
              {editingPlan ? "Update Plan" : "Create Plan"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Competency;
