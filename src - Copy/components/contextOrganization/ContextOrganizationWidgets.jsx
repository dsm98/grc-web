// src/components/contextOrganization/ContextOrganizationWidgets.jsx
import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Chip,
  Avatar,
  Fade,
  Divider,
  alpha,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  TrendingUp as TrendingUpIcon,
  Email as EmailIcon,
  Person as PersonIcon,
} from '@mui/icons-material';

/**
 * Modern Statistics Card Widget
 */
export const ModernStatCard = ({ title, value, icon: Icon, gradient, color, subtitle }) => (
  <Card
    sx={{
      height: '100%',
      borderRadius: 4,
      background: gradient || 'white',
      color: gradient ? 'white' : 'text.primary',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease-in-out',
      boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.08)',
      border: '1px solid',
      borderColor: gradient ? 'transparent' : 'grey.200',
      '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: gradient
          ? '0px 12px 32px rgba(99, 102, 241, 0.4)'
          : '0px 12px 32px rgba(0, 0, 0, 0.15)',
      },
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: 3,
          background: gradient
            ? 'rgba(255, 255, 255, 0.2)'
            : `linear-gradient(135deg, ${color}.light 0%, ${color}.main 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(10px)',
          mb: 2,
        }}
      >
        <Icon sx={{ fontSize: 28, color: gradient ? 'white' : `${color}.dark` }} />
      </Box>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          opacity: gradient ? 0.95 : 0.7,
          mb: 1,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          fontSize: '0.75rem',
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
        position: 'absolute',
        bottom: -30,
        right: -30,
        width: 120,
        height: 120,
        borderRadius: '50%',
        background: gradient ? 'rgba(255, 255, 255, 0.1)' : `${color}.50`,
        opacity: 0.5,
      }}
    />
  </Card>
);

/**
 * Grid View Card for Context Organizations
 */
export const ContextGridCard = ({ context, canEdit, canDelete, onEdit, onDelete, getFrequencyColor }) => (
  <Fade in timeout={600}>
    <Card
      sx={{
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'grey.200',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.1)',
          borderColor: 'primary.main',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              fontSize: '1.25rem',
              fontWeight: 700,
              borderRadius: 3,
            }}
          >
            {context.interestedParty?.charAt(0).toUpperCase()}
          </Avatar>
          <Chip
            label={context.frequency}
            size="small"
            color={getFrequencyColor(context.frequency)}
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <Typography variant="h6" fontWeight={700} gutterBottom>
          {context.interestedParty}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {context.needsExpectations}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
            <Typography 
              variant="caption" 
              color="text.secondary" 
              sx={{ 
                flex: 1, 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'nowrap' 
              }}
            >
              {context.opportunities}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EmailIcon sx={{ fontSize: 16, color: 'primary.main' }} />
            <Typography variant="caption" color="text.secondary">
              {context.communicationMethod}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonIcon sx={{ fontSize: 16, color: 'secondary.main' }} />
            <Typography 
              variant="caption" 
              color="text.secondary" 
              sx={{ 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'nowrap' 
              }}
            >
              {context.responsiblePerson}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          {canEdit && (
            <IconButton
              size="small"
              onClick={() => onEdit(context)}
              sx={{
                color: 'primary.main',
                '&:hover': { background: alpha('#6366f1', 0.1) },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          )}
          {canDelete && (
            <IconButton
              size="small"
              onClick={() => onDelete(context.contextId)}
              sx={{
                color: 'error.main',
                '&:hover': { background: alpha('#ef4444', 0.1) },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      </CardContent>
    </Card>
  </Fade>
);

/**
 * Table Row Component for Context Organizations
 */
export const ContextTableRow = ({ 
  context, 
  canEdit, 
  canDelete, 
  onEdit, 
  onDelete, 
  getFrequencyColor 
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
    <Chip label={`#${context.contextId}`} size="small" />
    <Avatar
      sx={{
        width: 32,
        height: 32,
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        fontSize: '0.875rem',
      }}
    >
      {context.interestedParty?.charAt(0)}
    </Avatar>
    <Box sx={{ flex: 1 }}>
      <Typography fontWeight={600}>{context.interestedParty}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
        {context.needsExpectations?.substring(0, 80)}
        {context.needsExpectations?.length > 80 && '...'}
      </Typography>
    </Box>
    <Typography variant="body2">{context.communicationMethod}</Typography>
    <Chip
      label={context.frequency}
      size="small"
      color={getFrequencyColor(context.frequency)}
    />
    <Typography variant="body2">{context.responsiblePerson}</Typography>
    {(canEdit || canDelete) && (
      <Box sx={{ display: 'flex', gap: 1 }}>
        {canEdit && (
          <IconButton
            size="small"
            onClick={() => onEdit(context)}
            sx={{ color: 'primary.main' }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        )}
        {canDelete && (
          <IconButton
            size="small"
            onClick={() => onDelete(context.contextId)}
            sx={{ color: 'error.main' }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        )}
      </Box>
    )}
  </Box>
);