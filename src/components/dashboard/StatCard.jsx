// src/components/dashboard/StatCard.jsx
import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color = 'primary',
  trend,
  subtitle,
  gradient = false,
}) => {
  return (
    <Card
      sx={{
        height: '100%',
        borderRadius: 3,
        background: gradient
          ? `linear-gradient(135deg, var(--${color}-main) 0%, var(--${color}-dark) 100%)`
          : 'white',
        color: gradient ? 'white' : 'text.primary',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.08)',
        '&:hover': {
          transform: 'translateY(-8px)',
          boxShadow: gradient
            ? `0px 12px 32px rgba(99, 102, 241, 0.4)`
            : '0px 12px 32px rgba(0, 0, 0, 0.15)',
        },
      }}
    >
      <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Icon and Trend Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 2.5,
              background: gradient
                ? 'rgba(255, 255, 255, 0.2)'
                : `linear-gradient(135deg, ${color}.light 0%, ${color}.main 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)',
              boxShadow: gradient 
                ? '0px 4px 12px rgba(0, 0, 0, 0.1)' 
                : `0px 4px 12px ${color}.light`,
              transition: 'all 0.3s ease-in-out',
            }}
          >
            <Icon sx={{ fontSize: 32, color: gradient ? 'white' : `${color}.dark` }} />
          </Box>
          
          {trend !== undefined && (
            <Chip
              icon={trend >= 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
              label={`${trend >= 0 ? '+' : ''}${Math.abs(trend)}%`}
              size="small"
              sx={{
                fontWeight: 700,
                height: 28,
                fontSize: '0.75rem',
                backgroundColor: gradient
                  ? 'rgba(255, 255, 255, 0.2)'
                  : trend >= 0
                  ? 'success.50'
                  : 'error.50',
                color: gradient ? 'white' : trend >= 0 ? 'success.main' : 'error.main',
                border: gradient ? '1px solid rgba(255, 255, 255, 0.3)' : 'none',
                '& .MuiChip-icon': {
                  color: gradient ? 'white' : trend >= 0 ? 'success.main' : 'error.main',
                  fontSize: 18,
                },
              }}
            />
          )}
        </Box>

        {/* Title */}
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            opacity: gradient ? 0.95 : 0.7,
            mb: 1.5,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontSize: '0.75rem',
          }}
        >
          {title}
        </Typography>

        {/* Value */}
        <Typography 
          variant="h3" 
          sx={{ 
            fontWeight: 800, 
            mb: 1,
            lineHeight: 1,
            fontSize: { xs: '2rem', sm: '2.5rem' },
          }}
        >
          {value}
        </Typography>

        {/* Subtitle */}
        {subtitle && (
          <Typography 
            variant="caption" 
            sx={{ 
              opacity: gradient ? 0.85 : 0.6,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: '0.813rem',
            }}
          >
            {subtitle}
          </Typography>
        )}

        {/* Spacer */}
        <Box sx={{ flexGrow: 1 }} />
      </CardContent>

      {/* Decorative Circle */}
      <Box
        sx={{
          position: 'absolute',
          bottom: -40,
          right: -40,
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: gradient 
            ? 'rgba(255, 255, 255, 0.1)' 
            : `${color}.50`,
          opacity: 0.5,
        }}
      />
      
      {/* Additional Decorative Circle */}
      <Box
        sx={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: gradient 
            ? 'rgba(255, 255, 255, 0.08)' 
            : `${color}.100`,
          opacity: 0.6,
        }}
      />
    </Card>
  );
};

export default StatCard;