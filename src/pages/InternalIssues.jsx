// src/pages/InternalIssues.jsx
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
  Avatar,
  Fade,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Report as ReportIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Warning as WarningIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Shield as ShieldIcon,
  Assessment as AssessmentIcon,
  Security as SecurityIcon,
  BugReport as BugReportIcon,
  CheckCircle as CheckCircleIcon,
  AttachMoney as AttachMoneyIcon,
  Event as EventIcon,
} from "@mui/icons-material";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import apiClient from "../api/apiClient";
import { risksApi } from "../api/risksApi";
import { assetsApi } from "../api/assetsApi";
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

const InternalIssues = () => {
  const { hasRole } = useAuth();
  const [issues, setIssues] = useState([]);
  const [risks, setRisks] = useState([]);
  const [statusChoices, setStatusChoices] = useState([
    { value: "Open", label: "Open" },
    { value: "In_Progress", label: "In Progress" },
    { value: "Resolved", label: "Resolved" },
    { value: "Closed", label: "Closed" },
    { value: "On_Hold", label: "On Hold" },
  ]);
  const [priorityChoices, setPriorityChoices] = useState([
    { value: "Low", label: "Low" },
    { value: "Medium", label: "Medium" },
    { value: "High", label: "High" },
    { value: "Critical", label: "Critical" },
  ]);
  const [statistics, setStatistics] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingIssue, setEditingIssue] = useState(null);
  const [formData, setFormData] = useState({
    issueTitle: "",
    associatedRiskId: "",
    status: "Open",
    priority: "Medium",
    owner: "",
    deadline: "",
  });

  // Risk Creation Dialog States
  const [openRiskDialog, setOpenRiskDialog] = useState(false);
  const [riskStep, setRiskStep] = useState(1); // 1: Risk, 2: Assessment, 3: Treatment
  const [assets, setAssets] = useState([]);
  const [createdRiskId, setCreatedRiskId] = useState(null);

  // Risk Form Data
  const [riskData, setRiskData] = useState({
    assetId: "",
    riskName: "",
    riskDescription: "",
    threatDescription: "",
    vulnerabilityDescription: "",
    riskOwner: "",
  });

  // Assessment Form Data
  const [assessmentData, setAssessmentData] = useState({
    likelihood: "",
    impact: "",
    existingControls: "",
    controlEffectiveness: "",
    assessedBy: "",
    remarks: "",
  });

  // Treatment Form Data
  const [treatmentData, setTreatmentData] = useState({
    riskTreatmentOption: "",
    proposedAction: "",
    estimatedStartDate: "",
    estimatedEndDate: "",
    estimatedCostLkr: "",
    actionOwnerPosition: "",
    actionOwnerName: "",
    residualRiskLikelihood: "",
    residualRiskImpact: "",
    iso27001AnnexReference: "",
    progressStatus: "Not_Started",
    mrmApproval: "",
    approvalStatus: "Pending",
    remarks: "",
  });

  // Reference Data for Assessment and Treatment
  const [likelihoodChoices, setLikelihoodChoices] = useState([
    { value: "Rare", label: "Rare" },
    { value: "Unlikely", label: "Unlikely" },
    { value: "Possible", label: "Possible" },
    { value: "Likely", label: "Likely" },
    { value: "Almost_Certain", label: "Almost Certain" },
  ]);
  const [impactChoices, setImpactChoices] = useState([
    { value: "Insignificant", label: "Insignificant" },
    { value: "Minor", label: "Minor" },
    { value: "Moderate", label: "Moderate" },
    { value: "Major", label: "Major" },
    { value: "Catastrophic", label: "Catastrophic" },
  ]);
  const [effectivenessChoices, setEffectivenessChoices] = useState([
    { value: "Not_Effective", label: "Not Effective" },
    { value: "Partially_Effective", label: "Partially Effective" },
    { value: "Effective", label: "Effective" },
    { value: "Highly_Effective", label: "Highly Effective" },
  ]);
  const [treatmentOptions, setTreatmentOptions] = useState([
    { value: "Accept", label: "Accept" },
    { value: "Mitigate", label: "Mitigate" },
    { value: "Transfer", label: "Transfer" },
    { value: "Avoid", label: "Avoid" },
  ]);
  const [calculatedRiskScore, setCalculatedRiskScore] = useState(null);
  const [calculatedResidualRisk, setCalculatedResidualRisk] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [issueToDelete, setIssueToDelete] = useState(null);

  const canEdit =
    hasRole("Admin") || hasRole("RiskManager") || hasRole("AssetManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchIssues();
    fetchRisks();
    fetchAssets();
    fetchStatistics();
    fetchReferenceData();
    fetchAssessmentTreatmentReferenceData();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/internal-issues");
      setIssues(response.data);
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

  const fetchStatistics = async () => {
    try {
      const response = await apiClient.get("/internal-issues/statistics");
      setStatistics(response.data);
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
    }
  };

  const fetchReferenceData = async () => {
    try {
      const [issueStatuses, priorities] = await Promise.all([
        referenceApi.getIssueStatusChoices?.() || { choices: [] },
        referenceApi.getPriorityChoices?.() || { choices: [] },
      ]);

      const defaultStatuses = [
        { value: "Open", label: "Open" },
        { value: "In_Progress", label: "In Progress" },
        { value: "Resolved", label: "Resolved" },
        { value: "Closed", label: "Closed" },
        { value: "On_Hold", label: "On Hold" },
      ];

      const defaultPriorities = [
        { value: "Low", label: "Low" },
        { value: "Medium", label: "Medium" },
        { value: "High", label: "High" },
        { value: "Critical", label: "Critical" },
      ];

      // Normalize API responses to { value, label } objects
      const rawStatusChoices = Array.isArray(issueStatuses?.choices)
        ? issueStatuses.choices
        : Array.isArray(issueStatuses)
        ? issueStatuses
        : [];
      const rawPriorityChoices = Array.isArray(priorities?.choices)
        ? priorities.choices
        : Array.isArray(priorities)
        ? priorities
        : [];

      const normalizedStatuses =
        rawStatusChoices.length > 0
          ? rawStatusChoices
              .map((s) => {
                if (typeof s === "string")
                  return { value: s, label: s.replace(/_/g, " ") };
                if (s && typeof s === "object") {
                  const value =
                    s.value ?? s.key ?? s.id ?? s.code ?? s.name ?? "";
                  const label =
                    s.label ?? s.name ?? String(value).replace(/_/g, " ");
                  return { value, label };
                }
                return null;
              })
              .filter(Boolean)
          : defaultStatuses;

      const normalizedPriorities =
        rawPriorityChoices.length > 0
          ? rawPriorityChoices
              .map((p) => {
                if (typeof p === "string")
                  return { value: p, label: p.replace(/_/g, " ") };
                if (p && typeof p === "object") {
                  const value =
                    p.value ?? p.key ?? p.id ?? p.code ?? p.name ?? "";
                  const label =
                    p.label ?? p.name ?? String(value).replace(/_/g, " ");
                  return { value, label };
                }
                return null;
              })
              .filter(Boolean)
          : defaultPriorities;

      setStatusChoices(normalizedStatuses);
      setPriorityChoices(normalizedPriorities);

      console.log("Status choices loaded:", normalizedStatuses);
      console.log("Priority choices loaded:", normalizedPriorities);
    } catch (err) {
      console.error("Failed to fetch reference data:", err);
      // Set defaults even on error
      setStatusChoices([
        { value: "Open", label: "Open" },
        { value: "In_Progress", label: "In Progress" },
        { value: "Resolved", label: "Resolved" },
        { value: "Closed", label: "Closed" },
        { value: "On_Hold", label: "On Hold" },
      ]);
      setPriorityChoices([
        { value: "Low", label: "Low" },
        { value: "Medium", label: "Medium" },
        { value: "High", label: "High" },
        { value: "Critical", label: "Critical" },
      ]);
    }
  };

  const fetchAssets = async () => {
    try {
      const data = await assetsApi.getAll();
      console.log("Fetched assets:", data);
      setAssets(data);
    } catch (err) {
      console.error("Failed to fetch assets:", err);
      setAssets([]);
    }
  };

  const fetchAssessmentTreatmentReferenceData = async () => {
    try {
      const [likelihood, impact, effectiveness, treatmentOpts] =
        await Promise.all([
          referenceApi.getLikelihoodChoices(),
          referenceApi.getImpactChoices(),
          referenceApi.getControlEffectivenessChoices(),
          referenceApi.getRiskTreatmentChoices(),
        ]);

      console.log("Likelihood data:", likelihood);
      console.log("Impact data:", impact);
      console.log("Effectiveness data:", effectiveness);
      console.log("Treatment options data:", treatmentOpts);

      // Only update if API returns data, otherwise keep hardcoded defaults
      if (likelihood?.choices && likelihood.choices.length > 0) {
        setLikelihoodChoices(likelihood.choices);
      }
      if (impact?.choices && impact.choices.length > 0) {
        setImpactChoices(impact.choices);
      }
      if (effectiveness?.choices && effectiveness.choices.length > 0) {
        setEffectivenessChoices(effectiveness.choices);
      }
      if (treatmentOpts?.choices && treatmentOpts.choices.length > 0) {
        setTreatmentOptions(treatmentOpts.choices);
      }
    } catch (err) {
      console.error(
        "Failed to fetch assessment/treatment reference data:",
        err
      );
      console.log("Using hardcoded default values for dropdowns");
      // Keep hardcoded defaults - don't set to empty arrays
    }
  };

  const handleOpenDialog = (issue = null) => {
    if (issue) {
      setEditingIssue(issue);
      setFormData({
        issueTitle: issue.issueTitle,
        associatedRiskId: issue.associatedRiskId || "",
        status: issue.status,
        priority: issue.priority,
        owner: issue.owner,
        deadline: issue.deadline?.split("T")[0] || "",
      });
    } else {
      setEditingIssue(null);
      setFormData({
        issueTitle: "",
        associatedRiskId: "",
        status: "Open",
        priority: "Medium",
        owner: "",
        deadline: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingIssue(null);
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
        associatedRiskId: formData.associatedRiskId || null,
      };

      if (editingIssue) {
        await apiClient.put(
          `/internal-issues/${editingIssue.internalIssueId}`,
          submitData
        );
      } else {
        await apiClient.post("/internal-issues", submitData);
      }
      handleCloseDialog();
      fetchIssues();
      fetchStatistics();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setIssueToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await apiClient.delete(`/internal-issues/${issueToDelete}`);
      setDeleteDialogOpen(false);
      setIssueToDelete(null);
      fetchIssues();
      fetchStatistics();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setIssueToDelete(null);
  };

  // Risk Dialog Handlers
  const handleOpenRiskDialog = () => {
    setOpenRiskDialog(true);
    setRiskStep(1);
    setCreatedRiskId(null);
    setRiskData({
      assetId: "",
      riskName: "",
      riskDescription: "",
      threatDescription: "",
      vulnerabilityDescription: "",
      riskOwner: "",
    });
    setAssessmentData({
      likelihood: "",
      impact: "",
      existingControls: "",
      controlEffectiveness: "",
      assessedBy: "",
      remarks: "",
    });
    setTreatmentData({
      riskTreatmentOption: "",
      proposedAction: "",
      estimatedStartDate: "",
      estimatedEndDate: "",
      estimatedCostLkr: "",
      actionOwnerPosition: "",
      actionOwnerName: "",
      residualRiskLikelihood: "",
      residualRiskImpact: "",
      iso27001AnnexReference: "",
      remarks: "",
    });
    setCalculatedRiskScore(null);
    setCalculatedResidualRisk(null);
  };

  const handleCloseRiskDialog = () => {
    setOpenRiskDialog(false);
    setRiskStep(1);
    setCreatedRiskId(null);
  };

  const handleRiskChange = (e) => {
    setRiskData({
      ...riskData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAssessmentChange = (e) => {
    const { name, value } = e.target;
    setAssessmentData({
      ...assessmentData,
      [name]: value,
    });

    // Calculate risk score when likelihood or impact changes
    if (name === "likelihood" || name === "impact") {
      const likelihood =
        name === "likelihood" ? value : assessmentData.likelihood;
      const impact = name === "impact" ? value : assessmentData.impact;
      if (likelihood && impact) {
        calculateRiskScore(likelihood, impact);
      }
    }
  };

  const handleTreatmentChange = (e) => {
    const { name, value } = e.target;
    setTreatmentData({
      ...treatmentData,
      [name]: value,
    });

    // Calculate residual risk when likelihood or impact changes
    if (name === "residualRiskLikelihood" || name === "residualRiskImpact") {
      const likelihood =
        name === "residualRiskLikelihood"
          ? value
          : treatmentData.residualRiskLikelihood;
      const impact =
        name === "residualRiskImpact"
          ? value
          : treatmentData.residualRiskImpact;
      if (likelihood && impact) {
        calculateResidualRisk(likelihood, impact);
      }
    }
  };

  const calculateRiskScore = async (likelihood, impact) => {
    try {
      const response = await referenceApi.calculateRiskScore(
        likelihood,
        impact
      );
      setCalculatedRiskScore(response);
    } catch (err) {
      console.error("Failed to calculate risk score:", err);
    }
  };

  const calculateResidualRisk = async (likelihood, impact) => {
    try {
      const response = await referenceApi.calculateRiskScore(
        likelihood,
        impact
      );
      setCalculatedResidualRisk(response);
    } catch (err) {
      console.error("Failed to calculate residual risk:", err);
    }
  };

  const handleCreateRisk = async () => {
    try {
      const createdRisk = await risksApi.create(riskData);
      setCreatedRiskId(createdRisk.riskId);

      // Update the form data with the newly created risk
      setFormData({ ...formData, associatedRiskId: createdRisk.riskId });

      // Refresh risks list
      await fetchRisks();

      alert("Risk created successfully!");

      // Move to assessment step
      setRiskStep(2);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create risk");
    }
  };

  const handleCreateAssessment = async () => {
    try {
      await risksApi.createAssessment({
        riskId: createdRiskId,
        ...assessmentData,
      });
      alert("Assessment created successfully!");

      // Move to treatment step
      setRiskStep(3);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create assessment");
    }
  };

  const handleCreateTreatment = async () => {
    try {
      const submitData = {
        riskId: createdRiskId,
        ...treatmentData,
        estimatedCostLkr: treatmentData.estimatedCostLkr
          ? parseFloat(treatmentData.estimatedCostLkr)
          : 0,
      };

      console.log("Creating treatment with data:", submitData);

      await risksApi.createTreatment(submitData);
      alert("Treatment created successfully!");

      // Close the risk dialog
      handleCloseRiskDialog();
    } catch (err) {
      console.error("Failed to create treatment:", err);
      alert(err.response?.data?.message || "Failed to create treatment");
    }
  };

  const handleSkipAssessment = () => {
    setRiskStep(3); // Skip to treatment
  };

  const handleSkipTreatment = () => {
    handleCloseRiskDialog(); // Close dialog, risk is already created
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Resolved":
      case "Closed":
        return "success";
      case "In_Progress":
        return "info";
      case "On_Hold":
        return "warning";
      case "Open":
        return "error";
      default:
        return "default";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Critical":
        return "error";
      case "High":
        return "warning";
      case "Medium":
        return "info";
      case "Low":
        return "success";
      default:
        return "default";
    }
  };

  if (loading && issues.length === 0) return <LoadingSpinner />;
  if (error && issues.length === 0)
    return <ErrorMessage message={error} onRetry={fetchIssues} />;

  // Modern Stat Card Component - using constants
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

  // Grid View Card Component - using constants
  const IssueGridCard = ({ issue }) => (
    <Fade in timeout={600}>
      <Card
        sx={{
          borderRadius: SIZING.BORDER_RADIUS.SMALL,
          border: "1px solid",
          borderColor: COLORS.GRAY[200],
          transition: TRANSITIONS.MEDIUM,
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: SHADOWS.CARD_HOVER,
            borderColor: COLORS.PRIMARY.MAIN,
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
              label={`#${issue.internalIssueId}`}
              size="small"
              sx={{
                fontWeight: 700,
                background: `${COLORS.PRIMARY.MAIN}1A`,
                color: COLORS.PRIMARY.MAIN,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
              }}
            />
          </Box>

          <Typography variant="h6" fontWeight={700} gutterBottom>
            {issue.issueTitle}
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
            {issue.associatedRiskName || "-"}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">{issue.owner}</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <AssignmentIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2">
                {issue.status?.replace("_", " ")}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Chip
                label={issue.priority}
                size="small"
                color={getPriorityColor(issue.priority)}
                sx={{ borderRadius: SIZING.BORDER_RADIUS.SMALL }}
              />
            </Box>
          </Box>

          {issue.deadline && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: SIZING.BORDER_RADIUS.SMALL,
                background: GRADIENTS.PRIMARY,
                color: "white",
                textAlign: "center",
                fontWeight: 700,
                mb: 2,
              }}
            >
              Deadline: {new Date(issue.deadline).toLocaleDateString()}
            </Box>
          )}

          {(canEdit || canDelete) && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {canEdit && (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => handleOpenDialog(issue)}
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
                  onClick={() => handleDelete(issue.internalIssueId)}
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
    // Search implementation placeholder
  };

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
                boxShadow: SHADOWS.PRIMARY,
              }}
            >
              <WarningIcon
                sx={{ color: "white", fontSize: SIZING.ICON.LARGE }}
              />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Internal Issues
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Track and manage internal issues affecting the organization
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
                Add Issue
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards */}
      {statistics && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <ModernStatCard
              title="Total Issues"
              value={statistics.totalIssues}
              icon={AssignmentIcon}
              gradient={GRADIENTS.PRIMARY}
              subtitle="All issues"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <ModernStatCard
              title="Open Issues"
              value={statistics.openIssues}
              icon={WarningIcon}
              color="error"
              subtitle="Currently open"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <ModernStatCard
              title="In Progress"
              value={statistics.inProgressIssues}
              icon={AssignmentIcon}
              color="info"
              subtitle="Being worked on"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <ModernStatCard
              title="Resolved"
              value={statistics.resolvedIssues}
              icon={AssignmentIcon}
              color="success"
              subtitle="Completed"
            />
          </Grid>
        </Grid>
      )}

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
            borderColor: COLORS.GRAY[200],
            transition: TRANSITIONS.MEDIUM,
            "&:focus-within": {
              borderColor: COLORS.PRIMARY.MAIN,
              boxShadow: `0 0 0 4px ${COLORS.PRIMARY.MAIN}1A`,
            },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search issues by title, risk, or owner..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    sx={{ color: COLORS.PRIMARY.MAIN, fontSize: 24 }}
                  />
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
      {viewMode === "grid" && (
        <Grid container spacing={3}>
          {issues.map((issue) => (
            <Grid item xs={12} sm={6} lg={4} key={issue.internalIssueId}>
              <IssueGridCard issue={issue} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Table View */}
      {viewMode === "table" && (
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
                  Issue Title
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Associated Risk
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
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Priority
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Owner
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: COLORS.GRAY[900],
                  }}
                >
                  Deadline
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
              {issues.map((issue) => (
                <TableRow
                  key={issue.internalIssueId}
                  hover
                  sx={{
                    transition: TRANSITIONS.FAST,
                    "&:hover": {
                      backgroundColor: `${COLORS.WARNING.MAIN}08`,
                    },
                  }}
                >
                  <TableCell>
                    <Chip
                      label={`#${issue.internalIssueId}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        background: `${COLORS.PRIMARY.MAIN}1A`,
                        color: COLORS.PRIMARY.MAIN,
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
                        <WarningIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {issue.issueTitle}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {issue.associatedRiskName?.substring(0, 40)}
                          {issue.associatedRiskName?.length > 40 && "..."}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{issue.associatedRiskName || "-"}</TableCell>
                  <TableCell>
                    <Chip
                      label={issue.status?.replace("_", " ")}
                      color={getStatusColor(issue.status)}
                      size="small"
                      sx={{ borderRadius: SIZING.BORDER_RADIUS.SMALL }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={issue.priority}
                      color={getPriorityColor(issue.priority)}
                      size="small"
                      sx={{ borderRadius: SIZING.BORDER_RADIUS.SMALL }}
                    />
                  </TableCell>
                  <TableCell>{issue.owner}</TableCell>
                  <TableCell>
                    {issue.deadline
                      ? new Date(issue.deadline).toLocaleDateString()
                      : "-"}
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
                            onClick={() => handleOpenDialog(issue)}
                            sx={{
                              bgcolor: `${COLORS.PRIMARY.MAIN}14`,
                              color: COLORS.PRIMARY.MAIN,
                              transition: TRANSITIONS.FAST,
                              "&:hover": {
                                bgcolor: COLORS.PRIMARY.MAIN,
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
                            onClick={() => handleDelete(issue.internalIssueId)}
                            sx={{
                              bgcolor: `${COLORS.ERROR.MAIN}14`,
                              color: COLORS.ERROR.MAIN,
                              transition: TRANSITIONS.FAST,
                              "&:hover": {
                                bgcolor: COLORS.ERROR.MAIN,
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

      {/* Add/Edit Dialog */}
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
              <WarningIcon sx={{ fontSize: SIZING.ICON.LARGE + 4 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {editingIssue ? "Edit Internal Issue" : "Add Internal Issue"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {editingIssue
                  ? "Update issue information"
                  : "Create a new internal issue"}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 4 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <TextField
                fullWidth
                label="Issue Title"
                name="issueTitle"
                value={formData.issueTitle}
                onChange={handleChange}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              {/* Associated Risk with Add Button */}
              <Box>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  Associated Risk{" "}
                  <span style={{ color: COLORS.ERROR.MAIN }}>*</span>
                </Typography>
                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <FormControl fullWidth required>
                    <InputLabel>Select Risk</InputLabel>
                    <Select
                      name="associatedRiskId"
                      value={formData.associatedRiskId}
                      onChange={handleChange}
                      label="Select Risk"
                      MenuProps={{
                        PaperProps: {
                          style: { maxHeight: 300 },
                          sx: { zIndex: 1500 },
                        },
                      }}
                      sx={{
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      }}
                    >
                      <MenuItem value="">
                        <em>None</em>
                      </MenuItem>
                      {risks.map((risk) => (
                        <MenuItem key={risk.riskId} value={risk.riskId}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                            }}
                          >
                            <ShieldIcon
                              sx={{ fontSize: 18, color: COLORS.PRIMARY.MAIN }}
                            />
                            <Box>
                              <Typography variant="body2" fontWeight={600}>
                                {risk.riskName}
                              </Typography>
                              {risk.assetName && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  Asset: {risk.assetName}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenRiskDialog}
                    sx={{
                      minWidth: 140,
                      height: 56,
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      background: GRADIENTS.SUCCESS,
                      fontWeight: 700,
                      boxShadow: SHADOWS.PRIMARY,
                      whiteSpace: "nowrap",
                      "&:hover": {
                        background: GRADIENTS.SUCCESS,
                        boxShadow: SHADOWS.PRIMARY_HOVER,
                        transform: "translateY(-2px)",
                      },
                    }}
                  >
                    Add Risk
                  </Button>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <FormControl fullWidth required>
                    <InputLabel id="status-label">Status</InputLabel>
                    <Select
                      labelId="status-label"
                      id="status-select"
                      name="status"
                      value={formData.status}
                      label="Status"
                      onChange={handleChange}
                      MenuProps={{
                        PaperProps: {
                          style: {
                            maxHeight: 300,
                          },
                          sx: { zIndex: 1500 },
                        },
                      }}
                      sx={{
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      }}
                    >
                      {statusChoices.map((status) => (
                        <MenuItem key={status.value} value={status.value}>
                          {status.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <FormControl fullWidth required>
                    <InputLabel id="priority-label">Priority</InputLabel>
                    <Select
                      labelId="priority-label"
                      id="priority-select"
                      name="priority"
                      value={formData.priority}
                      label="Priority"
                      onChange={handleChange}
                      MenuProps={{
                        PaperProps: {
                          style: {
                            maxHeight: 300,
                          },
                          sx: { zIndex: 1500 },
                        },
                      }}
                      sx={{
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      }}
                    >
                      {priorityChoices.map((priority) => (
                        <MenuItem key={priority.value} value={priority.value}>
                          {priority.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    label="Owner"
                    name="owner"
                    value={formData.owner}
                    onChange={handleChange}
                    required
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      },
                    }}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Deadline"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                      },
                    }}
                  />
                </Box>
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
              {editingIssue ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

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
              Delete Internal Issue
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
                internal issue and all associated data.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Issue ID: <strong>#{issueToDelete}</strong>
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
              ⚠️ Warning: Deleting this issue will remove all tracking
              information and history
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
            Delete Issue
          </Button>
        </DialogActions>
      </Dialog>

      {/* Risk Creation Dialog with 3 Steps */}
      <Dialog
        open={openRiskDialog}
        onClose={handleCloseRiskDialog}
        maxWidth="md"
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
            background:
              riskStep === 1
                ? GRADIENTS.PRIMARY
                : riskStep === 2
                ? GRADIENTS.INFO
                : GRADIENTS.SUCCESS,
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
              {riskStep === 1 && (
                <ShieldIcon sx={{ fontSize: SIZING.ICON.LARGE }} />
              )}
              {riskStep === 2 && (
                <AssessmentIcon sx={{ fontSize: SIZING.ICON.LARGE }} />
              )}
              {riskStep === 3 && (
                <SecurityIcon sx={{ fontSize: SIZING.ICON.LARGE }} />
              )}
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {riskStep === 1 && "Step 1: Create Risk"}
                {riskStep === 2 && "Step 2: Risk Assessment (Optional)"}
                {riskStep === 3 && "Step 3: Risk Treatment (Optional)"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {riskStep === 1 && "Required - Add risk details"}
                {riskStep === 2 && "Optional - You can skip or add assessment"}
                {riskStep === 3 &&
                  "Optional - You can skip or add treatment plan"}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 4 }}>
          {/* Step 1: Risk Creation */}
          {riskStep === 1 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <FormControl fullWidth required>
                <InputLabel>Asset</InputLabel>
                <Select
                  name="assetId"
                  value={riskData.assetId}
                  onChange={handleRiskChange}
                  label="Asset"
                  sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                >
                  {assets.length === 0 ? (
                    <MenuItem disabled value="">
                      <em>No assets available</em>
                    </MenuItem>
                  ) : (
                    assets.map((asset) => (
                      <MenuItem key={asset.assetId} value={asset.assetId}>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <BusinessIcon
                            sx={{ fontSize: 18, color: COLORS.PRIMARY.MAIN }}
                          />
                          {asset.assetName}
                        </Box>
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Risk Name"
                name="riskName"
                value={riskData.riskName}
                onChange={handleRiskChange}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Risk Description"
                name="riskDescription"
                value={riskData.riskDescription}
                onChange={handleRiskChange}
                multiline
                rows={3}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Threat Description"
                name="threatDescription"
                value={riskData.threatDescription}
                onChange={handleRiskChange}
                placeholder="What could go wrong?"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Vulnerability Description"
                name="vulnerabilityDescription"
                value={riskData.vulnerabilityDescription}
                onChange={handleRiskChange}
                placeholder="What weaknesses exist?"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Risk Owner"
                name="riskOwner"
                value={riskData.riskOwner}
                onChange={handleRiskChange}
                required
                placeholder="Who is responsible?"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />
            </Box>
          )}

          {/* Step 2: Risk Assessment */}
          {riskStep === 2 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Box sx={{ display: "flex", gap: 2 }}>
                <FormControl fullWidth>
                  <InputLabel>Likelihood</InputLabel>
                  <Select
                    name="likelihood"
                    value={assessmentData.likelihood}
                    onChange={handleAssessmentChange}
                    label="Likelihood"
                    sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                  >
                    {likelihoodChoices.map((choice, index) => {
                      const value =
                        typeof choice === "object" ? choice.value : choice;
                      const label =
                        typeof choice === "object" ? choice.label : choice;
                      return (
                        <MenuItem key={value || index} value={value}>
                          {label}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel>Impact</InputLabel>
                  <Select
                    name="impact"
                    value={assessmentData.impact}
                    onChange={handleAssessmentChange}
                    label="Impact"
                    sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                  >
                    {impactChoices.map((choice, index) => {
                      const value =
                        typeof choice === "object" ? choice.value : choice;
                      const label =
                        typeof choice === "object" ? choice.label : choice;
                      return (
                        <MenuItem key={value || index} value={value}>
                          {label}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Box>

              {calculatedRiskScore && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    background: GRADIENTS.SUCCESS,
                    color: "white",
                    boxShadow: SHADOWS.CARD,
                  }}
                >
                  <Typography variant="h6" fontWeight={700}>
                    Risk Score: {calculatedRiskScore.riskScore}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.95 }}>
                    Risk Rating: {calculatedRiskScore.riskRating}
                  </Typography>
                </Box>
              )}

              <TextField
                fullWidth
                label="Existing Controls"
                name="existingControls"
                value={assessmentData.existingControls}
                onChange={handleAssessmentChange}
                multiline
                rows={3}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <FormControl fullWidth>
                <InputLabel>Control Effectiveness</InputLabel>
                <Select
                  name="controlEffectiveness"
                  value={assessmentData.controlEffectiveness}
                  onChange={handleAssessmentChange}
                  label="Control Effectiveness"
                  sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                >
                  {effectivenessChoices.map((choice, index) => {
                    const value =
                      typeof choice === "object" ? choice.value : choice;
                    const label =
                      typeof choice === "object" ? choice.label : choice;
                    return (
                      <MenuItem key={value || index} value={value}>
                        {label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Assessed By"
                name="assessedBy"
                value={assessmentData.assessedBy}
                onChange={handleAssessmentChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Remarks"
                name="remarks"
                value={assessmentData.remarks}
                onChange={handleAssessmentChange}
                multiline
                rows={2}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />
            </Box>
          )}

          {/* Step 3: Risk Treatment */}
          {riskStep === 3 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Treatment Option</InputLabel>
                <Select
                  name="riskTreatmentOption"
                  value={treatmentData.riskTreatmentOption}
                  onChange={handleTreatmentChange}
                  label="Treatment Option"
                  sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                >
                  {treatmentOptions.map((option, index) => {
                    const value =
                      typeof option === "object" ? option.value : option;
                    const label =
                      typeof option === "object" ? option.label : option;
                    return (
                      <MenuItem key={value || index} value={value}>
                        {label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Proposed Action"
                name="proposedAction"
                value={treatmentData.proposedAction}
                onChange={handleTreatmentChange}
                multiline
                rows={3}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <Box sx={{ display: "flex", gap: 2 }}>
                <TextField
                  fullWidth
                  type="date"
                  label="Estimated Start Date"
                  name="estimatedStartDate"
                  value={treatmentData.estimatedStartDate}
                  onChange={handleTreatmentChange}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
                <TextField
                  fullWidth
                  type="date"
                  label="Estimated End Date"
                  name="estimatedEndDate"
                  value={treatmentData.estimatedEndDate}
                  onChange={handleTreatmentChange}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Box>

              <TextField
                fullWidth
                type="number"
                label="Estimated Cost (LKR)"
                name="estimatedCostLkr"
                value={treatmentData.estimatedCostLkr}
                onChange={handleTreatmentChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <Box sx={{ display: "flex", gap: 2 }}>
                <TextField
                  fullWidth
                  label="Action Owner Position"
                  name="actionOwnerPosition"
                  value={treatmentData.actionOwnerPosition}
                  onChange={handleTreatmentChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
                <TextField
                  fullWidth
                  label="Action Owner Name"
                  name="actionOwnerName"
                  value={treatmentData.actionOwnerName}
                  onChange={handleTreatmentChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    },
                  }}
                />
              </Box>

              <Box sx={{ display: "flex", gap: 2 }}>
                <FormControl fullWidth>
                  <InputLabel>Residual Risk Likelihood</InputLabel>
                  <Select
                    name="residualRiskLikelihood"
                    value={treatmentData.residualRiskLikelihood}
                    onChange={handleTreatmentChange}
                    label="Residual Risk Likelihood"
                    sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                  >
                    {likelihoodChoices.map((choice, index) => {
                      const value =
                        typeof choice === "object" ? choice.value : choice;
                      const label =
                        typeof choice === "object" ? choice.label : choice;
                      return (
                        <MenuItem key={value || index} value={value}>
                          {label}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Residual Risk Impact</InputLabel>
                  <Select
                    name="residualRiskImpact"
                    value={treatmentData.residualRiskImpact}
                    onChange={handleTreatmentChange}
                    label="Residual Risk Impact"
                    sx={{ borderRadius: SIZING.BORDER_RADIUS.MEDIUM }}
                  >
                    {impactChoices.map((choice, index) => {
                      const value =
                        typeof choice === "object" ? choice.value : choice;
                      const label =
                        typeof choice === "object" ? choice.label : choice;
                      return (
                        <MenuItem key={value || index} value={value}>
                          {label}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Box>

              {calculatedResidualRisk && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                    background: GRADIENTS.INFO,
                    color: "white",
                    boxShadow: SHADOWS.CARD,
                  }}
                >
                  <Typography variant="h6" fontWeight={700}>
                    Residual Risk Score: {calculatedResidualRisk.riskScore}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.95 }}>
                    Residual Risk Rating: {calculatedResidualRisk.riskRating}
                  </Typography>
                </Box>
              )}

              <TextField
                fullWidth
                label="ISO 27001 Annex Reference"
                name="iso27001AnnexReference"
                value={treatmentData.iso27001AnnexReference}
                onChange={handleTreatmentChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Remarks"
                name="remarks"
                value={treatmentData.remarks}
                onChange={handleTreatmentChange}
                multiline
                rows={2}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                  },
                }}
              />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 4, pb: 3, gap: 1 }}>
          {riskStep > 1 && (
            <Button
              onClick={() => setRiskStep(riskStep - 1)}
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                px: 4,
                py: 1.2,
                fontWeight: 600,
                color: "text.secondary",
              }}
            >
              Back
            </Button>
          )}

          <Box sx={{ flex: 1 }} />

          {riskStep === 1 && (
            <Button
              onClick={handleCloseRiskDialog}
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
          )}

          {riskStep > 1 && (
            <Button
              onClick={
                riskStep === 2 ? handleSkipAssessment : handleSkipTreatment
              }
              sx={{
                borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
                px: 4,
                py: 1.2,
                fontWeight: 600,
                color: "warning.main",
                border: "1px solid",
                borderColor: "warning.main",
              }}
            >
              Skip
            </Button>
          )}

          <Button
            onClick={
              riskStep === 1
                ? handleCreateRisk
                : riskStep === 2
                ? handleCreateAssessment
                : handleCreateTreatment
            }
            variant="contained"
            disabled={
              riskStep === 1 &&
              (!riskData.assetId || !riskData.riskName || !riskData.riskOwner)
            }
            sx={{
              borderRadius: SIZING.BORDER_RADIUS.MEDIUM,
              px: 4,
              py: 1.2,
              fontWeight: 600,
              background:
                riskStep === 1
                  ? GRADIENTS.PRIMARY
                  : riskStep === 2
                  ? GRADIENTS.INFO
                  : GRADIENTS.SUCCESS,
              boxShadow: SHADOWS.PRIMARY,
              "&:hover": {
                boxShadow: SHADOWS.PRIMARY_HOVER,
                transform: "translateY(-2px)",
              },
              "&:disabled": {
                background: COLORS.GRAY[300],
                color: COLORS.GRAY[500],
              },
            }}
          >
            {riskStep === 1 && "Create & Continue"}
            {riskStep === 2 && "Save & Continue"}
            {riskStep === 3 && "Save & Finish"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InternalIssues;
