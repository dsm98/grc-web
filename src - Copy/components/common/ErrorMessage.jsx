// src/components/common/ErrorMessage.jsx
import React from 'react';
import { 
  Alert, 
  AlertTitle, 
  Box, 
  Button, 
  Typography, 
  Paper,
  Container,
  Stack,
  Fade
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTheme } from '@mui/material/styles';

const ErrorMessage = ({ 
  title = 'Oops! Something went wrong', 
  message, 
  onRetry,
  severity = 'error',
  variant = 'standard' // 'standard', 'minimal', 'detailed'
}) => {
  const theme = useTheme();

  if (variant === 'minimal') {
    return (
      <Fade in timeout={300}>
        <Alert 
          severity={severity} 
          icon={<ErrorOutlineIcon />}
          sx={{ 
            mb: 2,
            borderRadius: 2,
            '& .MuiAlert-message': {
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }
          }}
          action={
            onRetry && (
              <Button
                size="small"
                startIcon={<RefreshIcon />}
                onClick={onRetry}
                sx={{ 
                  color: 'inherit',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                Retry
              </Button>
            )
          }
        >
          {title && <AlertTitle sx={{ mb: 0.5 }}>{title}</AlertTitle>}
          {message || 'An unexpected error occurred. Please try again.'}
        </Alert>
      </Fade>
    );
  }

  return (
    <Fade in timeout={500}>
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${theme.palette.error.light}15, ${theme.palette.error.main}08)`,
            border: `1px solid ${theme.palette.error.light}40`,
            textAlign: 'center'
          }}
        >
          <Stack spacing={3} alignItems="center">
            {/* Error Icon with Animation */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: '50%',
                backgroundColor: `${theme.palette.error.main}15`,
                border: `2px solid ${theme.palette.error.main}30`,
                animation: 'pulse 2s infinite',
                '@keyframes pulse': {
                  '0%': {
                    transform: 'scale(1)',
                    boxShadow: `0 0 0 0 ${theme.palette.error.main}40`
                  },
                  '70%': {
                    transform: 'scale(1.05)',
                    boxShadow: `0 0 0 10px ${theme.palette.error.main}00`
                  },
                  '100%': {
                    transform: 'scale(1)',
                    boxShadow: `0 0 0 0 ${theme.palette.error.main}00`
                  }
                }
              }}
            >
              <ErrorOutlineIcon 
                sx={{ 
                  fontSize: 40, 
                  color: theme.palette.error.main 
                }} 
              />
            </Box>

            {/* Title */}
            <Typography 
              variant="h5" 
              component="h2" 
              sx={{ 
                fontWeight: 600,
                color: theme.palette.text.primary,
                mb: 1
              }}
            >
              {title}
            </Typography>

            {/* Message */}
            <Typography 
              variant="body1" 
              sx={{ 
                color: theme.palette.text.secondary,
                lineHeight: 1.6,
                maxWidth: '400px'
              }}
            >
              {message || 'We encountered an unexpected error. Our team has been notified and is working to resolve this issue.'}
            </Typography>

            {/* Retry Button */}
            {onRetry && (
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                onClick={onRetry}
                sx={{
                  mt: 2,
                  px: 4,
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 500,
                  backgroundColor: theme.palette.error.main,
                  color: 'white',
                  '&:hover': {
                    backgroundColor: theme.palette.error.dark,
                    transform: 'translateY(-1px)',
                    boxShadow: theme.shadows[8]
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                Try Again
              </Button>
            )}

            {/* Additional Info */}
            <Typography 
              variant="caption" 
              sx={{ 
                color: theme.palette.text.disabled,
                mt: 2
              }}
            >
              If the problem persists, please contact support or try refreshing the page.
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Fade>
  );
};

export default ErrorMessage;