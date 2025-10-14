// src/pages/ContextOrganization.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Chip,
  Avatar,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Business as BusinessIcon,
  FilterList as FilterListIcon,
  GetApp as GetAppIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  People as PeopleIcon,
  ChatBubbleOutline as ChatBubbleOutlineIcon,
  CalendarToday as CalendarTodayIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import { useAuth } from "../hooks/useAuth";
import {
  COLORS,
  GRADIENTS,
  SIZING,
  SHADOWS,
  TRANSITIONS,
} from "../constants/constants";

// Import separated components and services
import contextOrganizationService from "../services/contextOrganizationService";
import {
  ModernStatCard,
  ContextGridCard,
} from "../components/contextOrganization/ContextOrganizationWidgets";
import ContextOrganizationFormDialog from "../components/contextOrganization/ContextOrganizationFormDialog";

const ContextOrganization = () => {
  const { hasRole } = useAuth();
  const [contexts, setContexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingContext, setEditingContext] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contextToDelete, setContextToDelete] = useState(null);
  const [formData, setFormData] = useState({
    interestedParty: "",
    needsExpectations: "",
    opportunities: "",
    whatToCommunicate: "",
    communicationMethod: "",
    frequency: "",
    responsiblePerson: "",
  });

  const canEdit = hasRole("Admin") || hasRole("RiskManager");
  const canDelete = hasRole("Admin");

  useEffect(() => {
    fetchContexts();
  }, []);

  const fetchContexts = async () => {
    try {
      setLoading(true);
      const data = await contextOrganizationService.getAll();
      setContexts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (context = null) => {
    if (context) {
      setEditingContext(context);
      setFormData({
        interestedParty: context.interestedParty,
        needsExpectations: context.needsExpectations,
        opportunities: context.opportunities,
        whatToCommunicate: context.whatToCommunicate,
        communicationMethod: context.communicationMethod,
        frequency: context.frequency,
        responsiblePerson: context.responsiblePerson,
      });
    } else {
      setEditingContext(null);
      setFormData({
        interestedParty: "",
        needsExpectations: "",
        opportunities: "",
        whatToCommunicate: "",
        communicationMethod: "",
        frequency: "",
        responsiblePerson: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingContext(null);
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
      if (editingContext) {
        await contextOrganizationService.update(
          editingContext.contextId,
          formData
        );
      } else {
        await contextOrganizationService.create(formData);
      }
      handleCloseDialog();
      fetchContexts();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    setContextToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await contextOrganizationService.delete(contextToDelete);
      setDeleteDialogOpen(false);
      setContextToDelete(null);
      fetchContexts();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setContextToDelete(null);
  };

  const filteredContexts = contextOrganizationService.searchContexts(
    searchTerm,
    contexts
  );
  const stats = contextOrganizationService.calculateStatistics(contexts);

  if (loading && contexts.length === 0) return <LoadingSpinner />;
  if (error && contexts.length === 0)
    return <ErrorMessage message={error} onRetry={fetchContexts} />;

  return (
    <Box>
      {/* Header Section */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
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
              <BusinessIcon
                sx={{ color: "white", fontSize: SIZING.ICON.LARGE }}
              />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Interested Parties
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage interested parties and their needs & expectations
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
                Add Stakeholder
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards - Using Grid2 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Total Stakeholders"
            value={stats.totalStakeholders}
            icon={PeopleIcon}
            gradient={GRADIENTS.PRIMARY}
            subtitle="Active parties tracked"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Communications"
            value={stats.totalCommunications}
            icon={ChatBubbleOutlineIcon}
            color="warning"
            subtitle="Active channels"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Weekly Updates"
            value={stats.weeklyUpdates}
            icon={CalendarTodayIcon}
            color="success"
            subtitle="Regular communications"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <ModernStatCard
            title="Opportunities"
            value={stats.opportunities}
            icon={TrendingUpIcon}
            color="secondary"
            subtitle="Growth potential"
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
            placeholder="Search stakeholders by name, needs, or responsible..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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

      {/* Content Area */}
      {viewMode === "grid" ? (
        <Grid container spacing={3}>
          {filteredContexts.map((context) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={context.contextId}>
              <ContextGridCard
                context={context}
                canEdit={canEdit}
                canDelete={canDelete}
                onEdit={handleOpenDialog}
                onDelete={handleDelete}
                getFrequencyColor={contextOrganizationService.getFrequencyColor}
              />
            </Grid>
          ))}
        </Grid>
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: SIZING.BORDER_RADIUS.SMALL,
            boxShadow: SHADOWS.CARD,
            border: "1px solid",
            borderColor: COLORS.GRAY[200],
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: COLORS.GRAY[50] }}>
                <TableCell sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}>
                  ID
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}>
                  Interested Party
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}>
                  Needs & Expectations
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}>
                  Communication
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}>
                  Frequency
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}>
                  Responsible
                </TableCell>
                {(canEdit || canDelete) && (
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 700, color: COLORS.GRAY[900] }}
                  >
                    Actions
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredContexts.map((context) => (
                <TableRow
                  key={context.contextId}
                  hover
                  sx={{
                    transition: TRANSITIONS.FAST,
                    "&:hover": {
                      backgroundColor: `${COLORS.PRIMARY.MAIN}08`,
                    },
                  }}
                >
                  <TableCell>
                    <Chip
                      label={`#${context.contextId}`}
                      size="small"
                      sx={{
                        fontWeight: 600,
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
                          width: SIZING.AVATAR.SMALL,
                          height: SIZING.AVATAR.SMALL,
                          background: GRADIENTS.PRIMARY,
                          fontSize: "0.875rem",
                        }}
                      >
                        {context.interestedParty?.charAt(0)}
                      </Avatar>
                      <Typography fontWeight={600}>
                        {context.interestedParty}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 300 }}>
                      {context.needsExpectations?.substring(0, 80)}
                      {context.needsExpectations?.length > 80 && "..."}
                    </Typography>
                  </TableCell>
                  <TableCell>{context.communicationMethod}</TableCell>
                  <TableCell>
                    <Chip
                      label={context.frequency}
                      size="small"
                      color={contextOrganizationService.getFrequencyColor(
                        context.frequency
                      )}
                      sx={{
                        fontWeight: 600,
                        borderRadius: SIZING.BORDER_RADIUS.SMALL,
                      }}
                    />
                  </TableCell>
                  <TableCell>{context.responsiblePerson}</TableCell>
                  {(canEdit || canDelete) && (
                    <TableCell align="right">
                      {canEdit && (
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(context)}
                          sx={{
                            color: COLORS.PRIMARY.MAIN,
                            transition: TRANSITIONS.FAST,
                            "&:hover": {
                              backgroundColor: `${COLORS.PRIMARY.MAIN}15`,
                            },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                      {canDelete && (
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(context.contextId)}
                          sx={{
                            color: COLORS.ERROR.MAIN,
                            transition: TRANSITIONS.FAST,
                            "&:hover": {
                              backgroundColor: `${COLORS.ERROR.MAIN}15`,
                            },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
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
              Delete Stakeholder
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
                interested party and all associated communication records.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Context ID: <strong>#{contextToDelete}</strong>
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
              ⚠️ Warning: Deleting this stakeholder will remove all needs,
              expectations, and communication plans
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
            Delete Stakeholder
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Dialog */}
      <ContextOrganizationFormDialog
        open={openDialog}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
        formData={formData}
        onChange={handleChange}
        isEditing={!!editingContext}
      />
    </Box>
  );
};

export default ContextOrganization;
