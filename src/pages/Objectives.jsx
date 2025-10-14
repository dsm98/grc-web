// src/pages/Objectives.jsx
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
  Chip,
  LinearProgress,
  Card,
  CardContent,
  Fade,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Avatar,
  InputAdornment,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Flag as FlagIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import apiClient from "../api/apiClient";
import { useAuth } from "../hooks/useAuth";
import {
  COLORS,
  GRADIENTS,
  SIZING,
  SHADOWS,
  TRANSITIONS,
  HOVER,
} from "../constants/constants";

// View mode options
const VIEW_MODES = {
  GRID: "grid",
  TABLE: "table",
};

// Form initial state
const INITIAL_FORM_STATE = {
  objective: "",
  actionItems: "",
  resourcesRequired: "",
  responsibility: "",
  targetDate: "",
  frequency: "",
  measurementQuestions: "",
  expectedPerformance: "",
  actualPerformance: "",
  comments: "",
  actionOwner: "",
  dependency: "",
  evidence: "",
};

// Performance gradient based on achievement percentage
const getPerformanceGradient = (expected, actual) => {
  if (!actual || !expected)
    return `linear-gradient(135deg, ${COLORS.GRAY[500]} 0%, ${COLORS.GRAY[600]} 100%)`;
  const percentage = (actual / expected) * 100;
  if (percentage >= 100) return GRADIENTS.SUCCESS;
  if (percentage >= 75) return GRADIENTS.PRIMARY;
  if (percentage >= 50) return GRADIENTS.WARNING;
  return GRADIENTS.ERROR;
};

// Performance color for MUI components
const getPerformanceColor = (expected, actual) => {
  if (!actual) return "default";
  const percentage = (actual / expected) * 100;
  if (percentage >= 100) return "success";
  if (percentage >= 75) return "primary";
  if (percentage >= 50) return "warning";
  return "error";
};

const Objectives = () => {
  const { hasRole } = useAuth();
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingObjective, setEditingObjective] = useState(null);
  const [viewMode, setViewMode] = useState(VIEW_MODES.GRID);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [objectiveToDelete, setObjectiveToDelete] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  const canEdit = hasRole("Admin") || hasRole("RiskManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchObjectives();
  }, []);

  const fetchObjectives = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/Objectives");
      setObjectives(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (objective = null) => {
    if (objective) {
      setEditingObjective(objective);
      setFormData({
        objective: objective.objective,
        actionItems: objective.actionItems,
        resourcesRequired: objective.resourcesRequired,
        responsibility: objective.responsibility,
        targetDate: objective.targetDate?.split("T")[0] || "",
        frequency: objective.frequency,
        measurementQuestions: objective.measurementQuestions,
        expectedPerformance: objective.expectedPerformance,
        actualPerformance: objective.actualPerformance || "",
        comments: objective.comments || "",
        actionOwner: objective.actionOwner,
        dependency: objective.dependency || "",
        evidence: objective.evidence || "",
      });
    } else {
      setEditingObjective(null);
      setFormData(INITIAL_FORM_STATE);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingObjective(null);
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
        expectedPerformance: parseFloat(formData.expectedPerformance),
        actualPerformance: formData.actualPerformance
          ? parseFloat(formData.actualPerformance)
          : null,
      };

      if (editingObjective) {
        await apiClient.put(
          `/Objectives/${editingObjective.objectiveId}`,
          submitData
        );
      } else {
        await apiClient.post("/Objectives", submitData);
      }
      handleCloseDialog();
      fetchObjectives();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setObjectiveToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await apiClient.delete(`/Objectives/${objectiveToDelete}`);
      setDeleteDialogOpen(false);
      setObjectiveToDelete(null);
      fetchObjectives();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setObjectiveToDelete(null);
  };

  const calculatePerformancePercentage = (expected, actual) => {
    if (!actual || !expected) return 0;
    return Math.min((actual / expected) * 100, 100);
  };

  // Calculate statistics
  const stats = {
    total: objectives.length,
    completed: objectives.filter(
      (o) => o.actualPerformance >= o.expectedPerformance
    ).length,
    inProgress: objectives.filter(
      (o) =>
        o.actualPerformance < o.expectedPerformance && o.actualPerformance > 0
    ).length,
    notStarted: objectives.filter(
      (o) => !o.actualPerformance || o.actualPerformance === 0
    ).length,
    avgPerformance:
      objectives.length > 0
        ? (
            objectives.reduce((sum, o) => sum + (o.actualPerformance || 0), 0) /
            objectives.length
          ).toFixed(1)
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
  const ObjectiveGridCard = ({ objective }) => (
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
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              }}
            >
              <FlagIcon sx={{ fontSize: 24 }} />
            </Avatar>
            <Chip
              label={`#${objective.objectiveId}`}
              size="small"
              sx={{
                fontWeight: 700,
                background: `${COLORS.PRIMARY.MAIN}1A`,
                color: COLORS.PRIMARY.MAIN,
              }}
            />
          </Box>

          <Typography
            variant="h6"
            fontWeight={700}
            gutterBottom
            sx={{ minHeight: 48 }}
          >
            {objective.objective}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">{objective.actionOwner}</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CalendarIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                {new Date(objective.targetDate).toLocaleDateString()}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ScheduleIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Chip
                label={objective.frequency}
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>

          <Box
            sx={{
              p: 2,
              borderRadius: SIZING.BORDER_RADIUS.SMALL,
              background: getPerformanceGradient(
                objective.expectedPerformance,
                objective.actualPerformance || 0
              ),
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mb: 1,
                color: "white",
              }}
            >
              <Typography variant="caption" fontWeight={600}>
                Expected: {objective.expectedPerformance}%
              </Typography>
              <Typography variant="caption" fontWeight={700}>
                Actual: {objective.actualPerformance || 0}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={calculatePerformancePercentage(
                objective.expectedPerformance,
                objective.actualPerformance
              )}
              sx={{
                height: 8,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                backgroundColor: "rgba(255, 255, 255, 0.3)",
                "& .MuiLinearProgress-bar": {
                  borderRadius: SIZING.BORDER_RADIUS.SMALL,
                  backgroundColor: "white",
                },
              }}
            />
          </Box>

          {(canEdit || canDelete) && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {canEdit && (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => handleOpenDialog(objective)}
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
                  onClick={() => handleDelete(objective.objectiveId)}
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

  const handleSearch = () => {
    // Implement search functionality
    console.log("Search:", searchTerm);
  };

  if (loading && objectives.length === 0) return <LoadingSpinner />;
  if (error && objectives.length === 0)
    return <ErrorMessage message={error} onRetry={fetchObjectives} />;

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
              <FlagIcon sx={{ color: "white", fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                ISMS Objectives
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Track and manage information security objectives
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
                New Objective
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards - Using Grid2 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Total Objectives"
            value={stats.total}
            icon={FlagIcon}
            gradient={GRADIENTS.PRIMARY}
            subtitle="All objectives"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Completed"
            value={stats.completed}
            icon={CheckCircleIcon}
            color="success"
            subtitle="Target achieved"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="In Progress"
            value={stats.inProgress}
            icon={TrendingUpIcon}
            color="primary"
            subtitle="Actively tracking"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Avg Performance"
            value={`${stats.avgPerformance}%`}
            icon={ScheduleIcon}
            color="warning"
            subtitle="Overall achievement"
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
            placeholder="Search objectives..."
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
          {objectives.map((objective) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={objective.objectiveId}>
              <ObjectiveGridCard objective={objective} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Table View */}
      {viewMode === VIEW_MODES.TABLE && (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: SIZING.BORDER_RADIUS.SMALL,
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
                  Objective
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Action Owner
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Target Date
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Frequency
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Performance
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
              {objectives.map((objective) => (
                <TableRow
                  key={objective.objectiveId}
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
                      label={`#${objective.objectiveId}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: `${COLORS.PRIMARY.MAIN}1A`,
                        color: COLORS.PRIMARY.MAIN,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {objective.objective}
                    </Typography>
                  </TableCell>
                  <TableCell>{objective.actionOwner}</TableCell>
                  <TableCell>
                    {new Date(objective.targetDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={objective.frequency}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ minWidth: 200 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 0.5,
                        }}
                      >
                        <Typography variant="caption">
                          Expected: {objective.expectedPerformance}%
                        </Typography>
                        <Typography variant="caption" fontWeight={600}>
                          Actual: {objective.actualPerformance || 0}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={calculatePerformancePercentage(
                          objective.expectedPerformance,
                          objective.actualPerformance
                        )}
                        color={getPerformanceColor(
                          objective.expectedPerformance,
                          objective.actualPerformance
                        )}
                        sx={{
                          height: 8,
                          borderRadius: SIZING.BORDER_RADIUS.LARGE,
                        }}
                      />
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
                            onClick={() => handleOpenDialog(objective)}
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
                            onClick={() => handleDelete(objective.objectiveId)}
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
              Delete Objective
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
                objective and all associated performance data.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Objective ID: <strong>#{objectiveToDelete}</strong>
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
              ⚠️ Warning: Deleting this objective will remove all action items,
              performance metrics, and evidence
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
            Delete Objective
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
              <FlagIcon sx={{ fontSize: 32 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {editingObjective
                  ? "Edit ISMS Objective"
                  : "New ISMS Objective"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {editingObjective
                  ? "Update objective information"
                  : "Create a new security objective"}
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
                  label="Objective"
                  name="objective"
                  value={formData.objective}
                  onChange={handleChange}
                  required
                  helperText="Clear and measurable objective statement"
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
                  label="Action Items"
                  name="actionItems"
                  value={formData.actionItems}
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
                  rows={2}
                  label="Resources Required"
                  name="resourcesRequired"
                  value={formData.resourcesRequired}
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
                  label="Responsibility"
                  name="responsibility"
                  value={formData.responsibility}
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
                  label="Action Owner"
                  name="actionOwner"
                  value={formData.actionOwner}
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
                  label="Target Date"
                  name="targetDate"
                  value={formData.targetDate}
                  onChange={handleChange}
                  required
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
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
                  label="Frequency"
                  name="frequency"
                  value={formData.frequency}
                  onChange={handleChange}
                  required
                  helperText="e.g., Monthly, Quarterly, Annually"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 2 }}>
                  <Chip
                    label="Performance Measurement"
                    sx={{
                      fontWeight: 700,
                      px: 2,
                      background: `${COLORS.PRIMARY.MAIN}1A`,
                      color: COLORS.PRIMARY.MAIN,
                    }}
                  />
                </Divider>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Measurement Questions"
                  name="measurementQuestions"
                  value={formData.measurementQuestions}
                  onChange={handleChange}
                  required
                  helperText="How will you measure success?"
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
                  type="number"
                  label="Expected Performance (%)"
                  name="expectedPerformance"
                  value={formData.expectedPerformance}
                  onChange={handleChange}
                  required
                  slotProps={{
                    htmlInput: { min: 0, max: 100, step: 0.1 },
                  }}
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
                  type="number"
                  label="Actual Performance (%)"
                  name="actualPerformance"
                  value={formData.actualPerformance}
                  onChange={handleChange}
                  slotProps={{
                    htmlInput: { min: 0, max: 100, step: 0.1 },
                  }}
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
                  rows={2}
                  label="Dependency"
                  name="dependency"
                  value={formData.dependency}
                  onChange={handleChange}
                  helperText="Dependencies on other objectives or resources"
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
                  rows={2}
                  label="Evidence"
                  name="evidence"
                  value={formData.evidence}
                  onChange={handleChange}
                  helperText="Evidence of achievement"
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
                  rows={2}
                  label="Comments"
                  name="comments"
                  value={formData.comments}
                  onChange={handleChange}
                  placeholder="Additional notes or comments..."
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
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
              {editingObjective ? "Update Objective" : "Create Objective"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Objectives;
