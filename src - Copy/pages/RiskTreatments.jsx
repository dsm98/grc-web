// src/pages/RiskTreatments.jsx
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
  Chip,
  Tabs,
  Tab,
  Card,
  CardContent,
  Avatar,
  Fade,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  InputAdornment,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Shield as ShieldIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Person as PersonIcon,
  Security as SecurityIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  PlayArrow as PlayArrowIcon,
  AccountBalance as AccountBalanceIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import { risksApi } from "../api/risksApi";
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

// Constants for status categories
const STATUS_CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Not Started", value: "Not_Started" },
  { label: "In Progress", value: "In_Progress" },
  { label: "Completed", value: "Completed" },
  { label: "On Hold", value: "On_Hold" },
];

// Constants for status colors and gradients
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

// Constants for approval status
const APPROVAL_STYLES = {
  Approved: {
    color: "success",
    gradient: GRADIENTS.SUCCESS,
  },
  Rejected: {
    color: "error",
    gradient: GRADIENTS.ERROR,
  },
  Under_Review: {
    color: "primary",
    gradient: GRADIENTS.PRIMARY,
  },
  Pending: {
    color: "warning",
    gradient: GRADIENTS.WARNING,
  },
};

// View mode options
const VIEW_MODES = {
  GRID: "grid",
  TABLE: "table",
};

// Form initial state
const INITIAL_FORM_STATE = {
  riskId: "",
  riskTreatmentOption: "",
  proposedAction: "",
  estimatedStartDate: "",
  estimatedEndDate: "",
  estimatedCostLkr: "",
  actionOwnerPosition: "",
  actionOwnerName: "",
  iso27001AnnexReference: "",
  progressStatus: "Not_Started",
  residualRiskLikelihood: "",
  residualRiskImpact: "",
  mrmApproval: "",
  approvalStatus: "Pending",
  remarks: "",
};

const RiskTreatments = () => {
  const { hasRole } = useAuth();
  const [treatments, setTreatments] = useState([]);
  const [filteredTreatments, setFilteredTreatments] = useState([]);
  const [risks, setRisks] = useState([]);
  const [treatmentOptions, setTreatmentOptions] = useState([]);
  const [progressStatuses, setProgressStatuses] = useState([]);
  const [approvalStatuses, setApprovalStatuses] = useState([]);
  const [likelihoodChoices, setLikelihoodChoices] = useState([]);
  const [impactChoices, setImpactChoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTreatment, setEditingTreatment] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [calculatedResidualRisk, setCalculatedResidualRisk] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState(VIEW_MODES.GRID);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [treatmentToDelete, setTreatmentToDelete] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  const canEdit = hasRole("Admin") || hasRole("RiskManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchTreatments();
    fetchRisks();
    fetchReferenceData();
  }, []);

  useEffect(() => {
    filterTreatmentsByStatus();
  }, [activeTab, treatments]);

  const fetchTreatments = async () => {
    try {
      setLoading(true);
      const data = await risksApi.getAllTreatments();
      setTreatments(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRisks = async () => {
    try {
      const data = await risksApi.getAll();
      setRisks(data);
    } catch (err) {
      console.error("Failed to fetch risks:", err);
    }
  };

  const fetchReferenceData = async () => {
    try {
      const [treatment, progress, approval, likelihood, impact] =
        await Promise.all([
          referenceApi.getRiskTreatmentChoices(),
          referenceApi.getProgressStatusChoices(),
          referenceApi.getApprovalStatusChoices(),
          referenceApi.getLikelihoodChoices(),
          referenceApi.getImpactChoices(),
        ]);
      setTreatmentOptions(treatment.choices || []);
      setProgressStatuses(progress.choices || []);
      setApprovalStatuses(approval.choices || []);
      setLikelihoodChoices(likelihood.choices || []);
      setImpactChoices(impact.choices || []);
    } catch (err) {
      console.error("Failed to fetch reference data:", err);
    }
  };

  const calculateResidualRisk = async (likelihood, impact) => {
    if (!likelihood || !impact) return;

    try {
      const result = await referenceApi.calculateRiskScore(likelihood, impact);
      setCalculatedResidualRisk(result);
    } catch (err) {
      console.error("Failed to calculate residual risk:", err);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.length < 2 && searchTerm.length > 0) return;

    try {
      setLoading(true);
      const allData = await risksApi.getAllTreatments();
      const filteredData =
        searchTerm.length === 0
          ? allData
          : allData.filter(
              (treatment) =>
                treatment.riskName
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                treatment.actionOwnerName
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                treatment.riskTreatmentOption
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase())
            );
      setTreatments(filteredData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterTreatmentsByStatus = () => {
    if (activeTab === 0) {
      setFilteredTreatments(treatments);
    } else {
      const status = STATUS_CATEGORIES[activeTab].value;
      setFilteredTreatments(
        treatments.filter((t) => t.progressStatus === status)
      );
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleOpenDialog = (treatment = null) => {
    if (treatment) {
      setEditingTreatment(treatment);
      setFormData({
        riskId: treatment.riskId,
        riskTreatmentOption: treatment.riskTreatmentOption,
        proposedAction: treatment.proposedAction,
        estimatedStartDate: treatment.estimatedStartDate?.split("T")[0] || "",
        estimatedEndDate: treatment.estimatedEndDate?.split("T")[0] || "",
        estimatedCostLkr: treatment.estimatedCostLkr,
        actionOwnerPosition: treatment.actionOwnerPosition,
        actionOwnerName: treatment.actionOwnerName,
        iso27001AnnexReference: treatment.iso27001AnnexReference,
        progressStatus: treatment.progressStatus || "Not_Started",
        residualRiskLikelihood: treatment.residualRiskLikelihood,
        residualRiskImpact: treatment.residualRiskImpact,
        mrmApproval: treatment.mrmApproval,
        approvalStatus: treatment.approvalStatus || "Pending",
        remarks: treatment.remarks || "",
      });
      calculateResidualRisk(
        treatment.residualRiskLikelihood,
        treatment.residualRiskImpact
      );
    } else {
      setEditingTreatment(null);
      setFormData(INITIAL_FORM_STATE);
      setCalculatedResidualRisk(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTreatment(null);
    setCalculatedResidualRisk(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "residualRiskLikelihood" || name === "residualRiskImpact") {
      const likelihood =
        name === "residualRiskLikelihood"
          ? value
          : formData.residualRiskLikelihood;
      const impact =
        name === "residualRiskImpact" ? value : formData.residualRiskImpact;
      calculateResidualRisk(likelihood, impact);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        estimatedCostLkr: parseFloat(formData.estimatedCostLkr),
      };

      if (editingTreatment) {
        await risksApi.updateTreatment(
          editingTreatment.treatmentId,
          submitData
        );
      } else {
        await risksApi.createTreatment(submitData);
      }
      handleCloseDialog();
      fetchTreatments();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setTreatmentToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await risksApi.deleteTreatment(treatmentToDelete);
      setDeleteDialogOpen(false);
      setTreatmentToDelete(null);
      fetchTreatments();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setTreatmentToDelete(null);
  };

  const getStatusGradient = (status) =>
    STATUS_STYLES[status]?.gradient || STATUS_STYLES.Not_Started.gradient;
  const getStatusColor = (status) => STATUS_STYLES[status]?.color || "default";
  const getApprovalGradient = (status) =>
    APPROVAL_STYLES[status]?.gradient || APPROVAL_STYLES.Pending.gradient;
  const getApprovalColor = (status) =>
    APPROVAL_STYLES[status]?.color || "default";

  // Calculate statistics
  const stats = {
    total: treatments.length,
    completed: treatments.filter((t) => t.progressStatus === "Completed")
      .length,
    inProgress: treatments.filter((t) => t.progressStatus === "In_Progress")
      .length,
    approved: treatments.filter((t) => t.approvalStatus === "Approved").length,
    totalCost: treatments.reduce(
      (sum, t) => sum + (t.estimatedCostLkr || 0),
      0
    ),
  };

  // Modern Stat Card Component
  const ModernStatCard = ({
    title,
    value,
    icon: Icon,
    gradient,
    color,
    subtitle,
    prefix,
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
          {prefix}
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
  const TreatmentGridCard = ({ treatment }) => (
    <Fade in timeout={600}>
      <Card
        sx={{
          borderRadius: SIZING.BORDER_RADIUS.SMALL,
          border: "1px solid",
          borderColor: "divider",
          transition: TRANSITIONS.MEDIUM,
          "&:hover": {
            transform: HOVER.LIFT_SMALL,
            boxShadow: SHADOWS.CARD_HOVER,
            bordercolor: "primary.main",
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
              <ShieldIcon />
            </Avatar>
            <Chip
              label={`#${treatment.treatmentId}`}
              size="small"
              sx={{
                fontWeight: 700,
                background: `${COLORS.PRIMARY.MAIN}1A`,
                color: "primary.main",
              }}
            />
          </Box>

          <Typography variant="h6" fontWeight={700} gutterBottom>
            {treatment.riskName}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <SecurityIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                <Chip
                  label={treatment.riskTreatmentOption}
                  size="small"
                  variant="outlined"
                />
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                {treatment.actionOwnerName}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <AttachMoneyIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                LKR{" "}
                {new Intl.NumberFormat("en-LK").format(
                  treatment.estimatedCostLkr
                )}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <EventIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                {new Date(treatment.estimatedEndDate).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                background: getStatusGradient(treatment.progressStatus),
                color: "white",
                textAlign: "center",
                fontWeight: 700,
                mb: 1,
              }}
            >
              {treatment.progressStatus?.replace("_", " ")}
            </Box>
            <Box
              sx={{
                p: 1,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                background: getApprovalGradient(treatment.approvalStatus),
                color: "white",
                textAlign: "center",
                fontWeight: 600,
                fontSize: "0.875rem",
              }}
            >
              {treatment.approvalStatus?.replace("_", " ")}
            </Box>
          </Box>

          {(canEdit || canDelete) && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {canEdit && (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => handleOpenDialog(treatment)}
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
                  onClick={() => handleDelete(treatment.treatmentId)}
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

  if (loading && treatments.length === 0) return <LoadingSpinner />;
  if (error && treatments.length === 0)
    return <ErrorMessage message={error} onRetry={fetchTreatments} />;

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
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                background: GRADIENTS.PRIMARY,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: SHADOWS.PRIMARY_MEDIUM,
              }}
            >
              <ShieldIcon sx={{ color: "white", fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Risk Treatments
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage risk treatment plans and track progress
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
                New Treatment
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Total Treatments"
            value={stats.total}
            icon={ShieldIcon}
            gradient={GRADIENTS.PRIMARY}
            subtitle="All treatment plans"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Completed"
            value={stats.completed}
            icon={CheckCircleIcon}
            color="success"
            subtitle="Finished treatments"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="In Progress"
            value={stats.inProgress}
            icon={PlayArrowIcon}
            color="info"
            subtitle="Active treatments"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Total Cost"
            value={new Intl.NumberFormat("en-LK", {
              notation: "compact",
            }).format(stats.totalCost)}
            icon={AccountBalanceIcon}
            color="warning"
            subtitle="LKR estimated"
            prefix="LKR "
          />
        </Grid>
      </Grid>

      {/* Status Tabs */}
      <Paper
        sx={{
          mb: 3,
          borderRadius: SIZING.BORDER_RADIUS.SMALL,
          boxShadow: SHADOWS.CARD,
          overflow: "hidden",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            "& .MuiTab-root": {
              fontWeight: 600,
              textTransform: "none",
              minHeight: 60,
              px: 3,
            },
            "& .Mui-selected": {
              background: `${COLORS.PRIMARY.MAIN}1A`,
              color: "primary.main",
            },
          }}
        >
          {STATUS_CATEGORIES.map((category, index) => (
            <Tab
              key={category.value}
              label={`${category.label} ${
                index === 0
                  ? `(${treatments.length})`
                  : `(${
                      treatments.filter(
                        (t) => t.progressStatus === category.value
                      ).length
                    })`
              }`}
            />
          ))}
        </Tabs>
      </Paper>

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
            borderColor: "divider",
            transition: TRANSITIONS.FAST,
            "&:focus-within": {
              bordercolor: "primary.main",
              boxShadow: `0 0 0 4px ${COLORS.PRIMARY.MAIN}1A`,
            },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search treatments by risk name, owner, or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "success.main", fontSize: 24 }} />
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

      {/* Grid View */}
      {viewMode === VIEW_MODES.GRID && (
        <Grid container spacing={3}>
          {filteredTreatments.map((treatment) => (
            <Grid item xs={12} sm={6} lg={4} key={treatment.treatmentId}>
              <TreatmentGridCard treatment={treatment} />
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
            borderColor: "divider",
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
                  Risk Name
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Treatment Option
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Action Owner
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Status
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Approval
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  Cost (LKR)
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                  End Date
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
              {filteredTreatments.map((treatment) => (
                <TableRow
                  key={treatment.treatmentId}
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
                      label={`#${treatment.treatmentId}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: `${COLORS.PRIMARY.MAIN}1A`,
                        color: "primary.main",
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
                        <ShieldIcon sx={{ fontSize: 20 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {treatment.riskName}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={treatment.riskTreatmentOption}
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <PersonIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {treatment.actionOwnerName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={treatment.progressStatus?.replace("_", " ")}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: getStatusGradient(treatment.progressStatus),
                        color: "white",
                        boxShadow: SHADOWS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={treatment.approvalStatus?.replace("_", " ")}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: getApprovalGradient(
                          treatment.approvalStatus
                        ),
                        color: "white",
                        boxShadow: SHADOWS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <AttachMoneyIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {new Intl.NumberFormat("en-LK").format(
                          treatment.estimatedCostLkr
                        )}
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
                          treatment.estimatedEndDate
                        ).toLocaleDateString()}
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
                            onClick={() => handleOpenDialog(treatment)}
                            sx={{
                              bgcolor: `${COLORS.PRIMARY.MAIN}0D`,
                              color: "primary.main",
                              "&:hover": {
                                bgcolor: "primary.main",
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
                            onClick={() => handleDelete(treatment.treatmentId)}
                            sx={{
                              bgcolor: `${COLORS.ERROR.MAIN}0D`,
                              color: "error.main",
                              "&:hover": {
                                bgcolor: "error.main",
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
        PaperProps={{
          sx: {
            borderRadius: SIZING.BORDER_RADIUS.LARGE,
            boxShadow: "0px 24px 80px rgba(0, 0, 0, 0.4)",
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
              Delete Treatment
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
                risk treatment plan.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Treatment ID: <strong>#{treatmentToDelete}</strong>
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
              ⚠️ Warning: Deleting this treatment will remove all associated
              action plans and progress data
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
            Delete Treatment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: SIZING.BORDER_RADIUS.XLARGE,
            boxShadow: SHADOWS.LARGE,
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
              <ShieldIcon sx={{ fontSize: 32 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {editingTreatment
                  ? "Edit Risk Treatment"
                  : "New Risk Treatment"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {editingTreatment
                  ? "Update treatment information"
                  : "Create a new risk treatment plan"}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Risk"
                  name="riskId"
                  value={formData.riskId}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {risks.map((risk) => (
                    <MenuItem key={risk.riskId} value={risk.riskId}>
                      {risk.riskName}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Treatment Details Section */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }}>
                  <Chip
                    label="Treatment Details"
                    sx={{
                      fontWeight: 700,
                      px: 2,
                      background: `${COLORS.PRIMARY.MAIN}1A`,
                      color: "primary.main",
                    }}
                  />
                </Divider>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Treatment Option"
                  name="riskTreatmentOption"
                  value={formData.riskTreatmentOption}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {treatmentOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="ISO 27001 Annex Reference"
                  name="iso27001AnnexReference"
                  value={formData.iso27001AnnexReference}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Proposed Action"
                  name="proposedAction"
                  value={formData.proposedAction}
                  onChange={handleChange}
                  required
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Action Owner Position"
                  name="actionOwnerPosition"
                  value={formData.actionOwnerPosition}
                  onChange={handleChange}
                  required
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Action Owner Name"
                  name="actionOwnerName"
                  value={formData.actionOwnerName}
                  onChange={handleChange}
                  required
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  label="Estimated Cost (LKR)"
                  name="estimatedCostLkr"
                  value={formData.estimatedCostLkr}
                  onChange={handleChange}
                  required
                  margin="dense"
                  inputProps={{ min: 0, step: 0.01 }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Estimated Start Date"
                  name="estimatedStartDate"
                  value={formData.estimatedStartDate}
                  onChange={handleChange}
                  required
                  margin="dense"
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Estimated End Date"
                  name="estimatedEndDate"
                  value={formData.estimatedEndDate}
                  onChange={handleChange}
                  required
                  margin="dense"
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Progress Status"
                  name="progressStatus"
                  value={formData.progressStatus}
                  onChange={handleChange}
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {progressStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Approval Status"
                  name="approvalStatus"
                  value={formData.approvalStatus}
                  onChange={handleChange}
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {approvalStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle1"
                  fontWeight={600}
                  sx={{ mt: 2, mb: 1 }}
                >
                  Residual Risk Assessment
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Residual Risk Likelihood"
                  name="residualRiskLikelihood"
                  value={formData.residualRiskLikelihood}
                  onChange={handleChange}
                  required
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {likelihoodChoices.map((choice) => (
                    <MenuItem key={choice.value} value={choice.value}>
                      {choice.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Residual Risk Impact"
                  name="residualRiskImpact"
                  value={formData.residualRiskImpact}
                  onChange={handleChange}
                  required
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  {impactChoices.map((choice) => (
                    <MenuItem key={choice.value} value={choice.value}>
                      {choice.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {calculatedResidualRisk && (
                <Grid item xs={12}>
                  <Card
                    sx={{
                      backgroundColor: COLORS.SUCCESS.LIGHT,
                      color: "white",
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    }}
                  >
                    <CardContent>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={6}>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Residual Risk Score
                          </Typography>
                          <Typography variant="h3" fontWeight={700}>
                            {calculatedResidualRisk.riskScore}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Residual Risk Rating
                          </Typography>
                          <Typography variant="h4" fontWeight={700}>
                            {calculatedResidualRisk.riskRating}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="MRM Approval"
                  name="mrmApproval"
                  value={formData.mrmApproval}
                  onChange={handleChange}
                  required
                  margin="dense"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  margin="dense"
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
              {editingTreatment ? "Update Treatment" : "Create Treatment"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default RiskTreatments;
