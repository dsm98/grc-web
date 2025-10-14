// src/pages/RiskAssessments.jsx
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
  Card,
  CardContent,
  Alert,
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
  Assessment as AssessmentIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Speed as SpeedIcon,
  Warning as WarningIcon,
  Shield as ShieldIcon,
  Event as EventIcon,
  Security as SecurityIcon,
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
  BACKDROP,
} from "../constants/constants";

const RiskAssessments = () => {
  const { hasRole } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [risks, setRisks] = useState([]);
  const [likelihoodChoices, setLikelihoodChoices] = useState([]);
  const [impactChoices, setImpactChoices] = useState([]);
  const [effectivenessChoices, setEffectivenessChoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [calculatedRisk, setCalculatedRisk] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState(null);
  const [formData, setFormData] = useState({
    riskId: "",
    likelihood: "",
    impact: "",
    existingControls: "",
    controlEffectiveness: "",
    assessedBy: "",
    remarks: "",
  });

  const canEdit = hasRole("Admin") || hasRole("RiskManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchAssessments();
    fetchRisks();
    fetchReferenceData();
  }, []);

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const data = await risksApi.getAllAssessments();
      setAssessments(data);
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
      const [likelihood, impact, effectiveness] = await Promise.all([
        referenceApi.getLikelihoodChoices(),
        referenceApi.getImpactChoices(),
        referenceApi.getControlEffectivenessChoices(),
      ]);
      setLikelihoodChoices(likelihood.choices || []);
      setImpactChoices(impact.choices || []);
      setEffectivenessChoices(effectiveness.choices || []);
    } catch (err) {
      console.error("Failed to fetch reference data:", err);
    }
  };

  const calculateRiskScore = async (likelihood, impact) => {
    if (!likelihood || !impact) return;

    try {
      const result = await referenceApi.calculateRiskScore(likelihood, impact);
      setCalculatedRisk(result);
    } catch (err) {
      console.error("Failed to calculate risk score:", err);
    }
  };

  const handleOpenDialog = (assessment = null) => {
    if (assessment) {
      setEditingAssessment(assessment);
      setFormData({
        riskId: assessment.riskId,
        likelihood: assessment.likelihood,
        impact: assessment.impact,
        existingControls: assessment.existingControls || "",
        controlEffectiveness: assessment.controlEffectiveness || "",
        assessedBy: assessment.assessedBy,
        remarks: assessment.remarks || "",
      });
      calculateRiskScore(assessment.likelihood, assessment.impact);
    } else {
      setEditingAssessment(null);
      setFormData({
        riskId: "",
        likelihood: "",
        impact: "",
        existingControls: "",
        controlEffectiveness: "",
        assessedBy: "",
        remarks: "",
      });
      setCalculatedRisk(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingAssessment(null);
    setCalculatedRisk(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "likelihood" || name === "impact") {
      const likelihood = name === "likelihood" ? value : formData.likelihood;
      const impact = name === "impact" ? value : formData.impact;
      calculateRiskScore(likelihood, impact);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAssessment) {
        await risksApi.updateAssessment(
          editingAssessment.assessmentId,
          formData
        );
      } else {
        await risksApi.createAssessment(formData);
      }
      handleCloseDialog();
      fetchAssessments();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setAssessmentToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await risksApi.deleteAssessment(assessmentToDelete);
      setDeleteDialogOpen(false);
      setAssessmentToDelete(null);
      fetchAssessments();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setAssessmentToDelete(null);
  };

  const handleSearch = async () => {
    if (searchTerm.length < 2 && searchTerm.length > 0) return;

    try {
      setLoading(true);
      const allData = await risksApi.getAllAssessments();
      const filteredData =
        searchTerm.length === 0
          ? allData
          : allData.filter(
              (assessment) =>
                assessment.riskName
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                assessment.assessedBy
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                assessment.riskRating
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase())
            );
      setAssessments(filteredData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRiskGradient = (rating) => {
    switch (rating?.toLowerCase()) {
      case "extreme":
      case "utmost":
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

  const stats = {
    total: assessments.length,
    high: assessments.filter(
      (a) =>
        a.riskRating === "High" ||
        a.riskRating === "Extreme" ||
        a.riskRating === "Utmost"
    ).length,
    medium: assessments.filter((a) => a.riskRating === "Medium").length,
    low: assessments.filter((a) => a.riskRating === "Low").length,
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

  const AssessmentGridCard = ({ assessment }) => (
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
              <AssessmentIcon />
            </Avatar>
            <Chip
              label={`#${assessment.assessmentId}`}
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
            {assessment.riskName}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">{assessment.assessedBy}</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <EventIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                {new Date(assessment.assessmentDate).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
            <Chip
              label={`L: ${assessment.likelihood}`}
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 600,
                flex: 1,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
              }}
            />
            <Chip
              label={`I: ${assessment.impact}`}
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 600,
                flex: 1,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
              }}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Risk Score: {assessment.riskScore}
            </Typography>
          </Box>

          <Box
            sx={{
              p: 1.5,
              borderRadius: SIZING.BORDER_RADIUS.SMALL,
              background: getRiskGradient(assessment.riskRating),
              color: "white",
              textAlign: "center",
              fontWeight: 700,
              mb: 2,
            }}
          >
            {assessment.riskRating} Risk
          </Box>

          {(canEdit || canDelete) && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {canEdit && (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => handleOpenDialog(assessment)}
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
                  onClick={() => handleDelete(assessment.assessmentId)}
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

  if (loading && assessments.length === 0) return <LoadingSpinner />;
  if (error && assessments.length === 0)
    return <ErrorMessage message={error} onRetry={fetchAssessments} />;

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
              <AssessmentIcon
                sx={{ color: "white", fontSize: SIZING.ICON.LARGE }}
              />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Risk Assessments
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Assess and evaluate identified risks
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
                New Assessment
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Total Assessments"
            value={stats.total}
            icon={ShieldIcon}
            gradient={GRADIENTS.PRIMARY}
            subtitle="All assessments"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="High Risk"
            value={stats.high}
            icon={WarningIcon}
            color="error"
            subtitle="Requires attention"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Medium Risk"
            value={stats.medium}
            icon={SpeedIcon}
            color="warning"
            subtitle="Monitor closely"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3} size={3}>
          <ModernStatCard
            title="Low Risk"
            value={stats.low}
            icon={CheckCircleIcon}
            color="success"
            subtitle="Acceptable level"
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
            placeholder="Search assessments by risk name, assessor, or rating..."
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
          {assessments.map((assessment) => (
            <Grid item xs={12} sm={6} lg={4} key={assessment.assessmentId}>
              <AssessmentGridCard assessment={assessment} />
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
                  Likelihood
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Impact
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Risk Score
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Risk Rating
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Assessed By
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Assessment Date
                </TableCell>
                {(canEdit || canDelete) && (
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
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {assessments.map((assessment) => (
                <TableRow
                  key={assessment.assessmentId}
                  hover
                  sx={{
                    transition: TRANSITIONS.FAST,
                    "&:hover": { backgroundColor: `${COLORS.PRIMARY.MAIN}08` },
                  }}
                >
                  <TableCell>
                    <Chip
                      label={`#${assessment.assessmentId}`}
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
                        <AssessmentIcon sx={{ fontSize: 20 }} />
                      </Avatar>
                      <Typography variant="body2" fontWeight={600}>
                        {assessment.riskName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={assessment.likelihood}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={assessment.impact}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={assessment.riskScore}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        backgroundColor: `${COLORS.PRIMARY.LIGHT}40`,
                        color: COLORS.PRIMARY.DARK,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={assessment.riskRating}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: getRiskGradient(assessment.riskRating),
                        color: "white",
                        boxShadow: SHADOWS.SMALL,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <PersonIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {assessment.assessedBy}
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
                          assessment.assessmentDate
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
                            onClick={() => handleOpenDialog(assessment)}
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
                            onClick={() =>
                              handleDelete(assessment.assessmentId)
                            }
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
              Delete Assessment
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
                risk assessment.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Assessment ID: <strong>#{assessmentToDelete}</strong>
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
              ⚠️ Warning: Deleting this assessment will remove all associated
              evaluation data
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
            Delete Assessment
          </Button>
        </DialogActions>
      </Dialog>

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
              <AssessmentIcon sx={{ fontSize: SIZING.ICON.LARGE + 4 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {editingAssessment
                  ? "Edit Risk Assessment"
                  : "New Risk Assessment"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {editingAssessment
                  ? "Update assessment information"
                  : "Create a new risk evaluation"}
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

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }}>
                  <Chip
                    label="Assessment Parameters"
                    sx={{
                      fontWeight: 700,
                      px: 2,
                      background: `${COLORS.PRIMARY.MAIN}1A`,
                      color: "primary.main",
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    }}
                  />
                </Divider>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Likelihood"
                  name="likelihood"
                  value={formData.likelihood}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  helperText="Probability of risk occurring"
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
                  label="Impact"
                  name="impact"
                  value={formData.impact}
                  onChange={handleChange}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  helperText="Severity if risk occurs"
                >
                  {impactChoices.map((choice) => (
                    <MenuItem key={choice.value} value={choice.value}>
                      {choice.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {calculatedRisk && (
                <Grid item xs={12}>
                  <Card
                    sx={{
                      backgroundColor: COLORS.PRIMARY.LIGHT,
                      color: "white",
                    }}
                  >
                    <CardContent>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={6}>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Calculated Risk Score
                          </Typography>
                          <Typography variant="h3" fontWeight={700}>
                            {calculatedRisk.riskScore}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Risk Rating
                          </Typography>
                          <Typography variant="h4" fontWeight={700}>
                            {calculatedRisk.riskRating}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }}>
                  <Chip
                    label="Control Information"
                    sx={{
                      fontWeight: 700,
                      px: 2,
                      background: `${COLORS.PRIMARY.MAIN}1A`,
                      color: "primary.main",
                      borderRadius: SIZING.BORDER_RADIUS.SMALL,
                    }}
                  />
                </Divider>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Existing Controls"
                  name="existingControls"
                  value={formData.existingControls}
                  onChange={handleChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                  helperText="Current measures in place to mitigate the risk"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Control Effectiveness"
                  name="controlEffectiveness"
                  value={formData.controlEffectiveness}
                  onChange={handleChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                >
                  <MenuItem value="">None</MenuItem>
                  {effectivenessChoices.map((choice) => (
                    <MenuItem key={choice.value} value={choice.value}>
                      {choice.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Assessed By"
                  name="assessedBy"
                  value={formData.assessedBy}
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

            {!calculatedRisk && formData.likelihood && formData.impact && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Select both Likelihood and Impact to see the calculated risk
                score
              </Alert>
            )}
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
              {editingAssessment ? "Update Assessment" : "Create Assessment"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default RiskAssessments;
