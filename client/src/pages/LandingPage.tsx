// src/pages/LandingPage.tsx - Clean Version
import React, { useEffect, useState } from 'react';
import { 
  Container, 
  Typography, 
  Button, 
  Grid, 
  Box, 
  Paper,
  Card,
  CardContent,
  Stack,
  useTheme,
  IconButton
} from '@mui/material';
import { 
  Psychology, 
  Timeline, 
  Shield, 
  School, 
  ArrowForward,
  Close
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const theme = useTheme();
  const [showDebugBanner, setShowDebugBanner] = useState(false);

  useEffect(() => {
    // Check for debug parameters in URL
    const searchParams = new URLSearchParams(window.location.search);
    const hasDebugParams = searchParams.has('debug') || searchParams.has('force') || searchParams.has('test');
    setShowDebugBanner(hasDebugParams);
  }, []);

  const exitDebugMode = () => {
    // Remove debug parameters from URL
    const url = new URL(window.location.href);
    url.searchParams.delete('debug');
    url.searchParams.delete('force');
    url.searchParams.delete('test');
    window.location.href = url.toString();
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Debug Banner (if needed) */}
      {showDebugBanner && (
        <Paper 
          elevation={0}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bgcolor: 'warning.main',
            color: 'warning.contrastText',
            py: 1,
            px: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 1300,
          }}
        >
          <Typography variant="body2">
            Debug mode enabled. For production use, exit debug mode.
          </Typography>
          <IconButton size="small" onClick={exitDebugMode} sx={{ color: 'warning.contrastText' }}>
            <Close />
          </IconButton>
        </Paper>
      )}

      {/* Adjust top padding if debug banner is shown */}
      <Box sx={{ pt: showDebugBanner ? 10 : 0 }}>
        {/* Hero Section */}
        <Box
          sx={{
            pt: 15,
            pb: 10,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            color: 'white',
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={6} alignItems="center">
              <Grid item xs={12} md={7}>
                <Typography variant="h1" gutterBottom sx={{ fontWeight: 800, fontSize: { xs: '2.5rem', md: '3.5rem' } }}>
                  Empathica
                </Typography>
                <Typography variant="h4" gutterBottom sx={{ mb: 4, opacity: 0.9, fontSize: { xs: '1.5rem', md: '2rem' } }}>
                  Your emotional wellness companion for students
                </Typography>
                <Typography variant="body1" paragraph sx={{ mb: 4, fontSize: '1.1rem', maxWidth: '600px' }}>
                  Track your emotional journey, gain personalized insights, and access mental health resources - all in one secure platform designed specifically for students.
                </Typography>
                <Stack direction="row" spacing={3} flexWrap="wrap">
                  <Button
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    color="secondary"
                    size="large"
                    endIcon={<ArrowForward />}
                    sx={{ px: 4, py: 1.5, mb: 2 }}
                  >
                    Get Started Free
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    color="inherit"
                    size="large"
                    sx={{ px: 4, py: 1.5, borderColor: 'white', color: 'white', mb: 2 }}
                  >
                    Sign In
                  </Button>
                </Stack>
              </Grid>
              <Grid item xs={12} md={5}>
                <Box sx={{ textAlign: 'center' }}>
                  <Psychology sx={{ fontSize: { xs: 150, md: 200 }, color: 'white', opacity: 0.3 }} />
                </Box>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Rest of your LandingPage content remains the same */}
        {/* Features Section */}
        <Container maxWidth="lg" sx={{ py: 10 }}>
          <Typography variant="h2" align="center" gutterBottom sx={{ mb: 8 }}>
            Why Empathica?
          </Typography>
          <Grid container spacing={4}>
            {[
              {
                icon: <Psychology sx={{ fontSize: 60 }} />,
                title: 'Emotional Tracking',
                description: 'Daily reflection journal with automatic emotion detection and progress tracking.'
              },
              {
                icon: <Timeline sx={{ fontSize: 60 }} />,
                title: 'Visual Analytics',
                description: 'Beautiful charts and heatmaps to visualize your emotional journey over time.'
              },
              {
                icon: <Shield sx={{ fontSize: 60 }} />,
                title: 'Privacy First',
                description: 'Your data is encrypted and secure. We never share your personal reflections.'
              },
              {
                icon: <School sx={{ fontSize: 60 }} />,
                title: 'Student Resources',
                description: 'Curated mental health resources specifically for university students.'
              }
            ].map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card 
                  elevation={0} 
                  sx={{ 
                    height: '100%', 
                    border: `1px solid ${theme.palette.divider}`,
                    transition: 'all 0.3s',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: theme.shadows[8],
                    }
                  }}
                >
                  <CardContent sx={{ textAlign: 'center', p: 4 }}>
                    <Box sx={{ color: theme.palette.primary.main, mb: 3 }}>
                      {feature.icon}
                    </Box>
                    <Typography variant="h5" gutterBottom>
                      {feature.title}
                    </Typography>
                    <Typography color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>

        {/* CTA Section */}
        <Box sx={{ py: 10, bgcolor: 'action.hover' }}>
          <Container maxWidth="md">
            <Paper 
              elevation={0} 
              sx={{ 
                p: 6, 
                borderRadius: 4,
                background: `linear-gradient(135deg, ${theme.palette.primary.main}20 0%, ${theme.palette.secondary.main}20 100%)`,
              }}
            >
              <Typography variant="h3" align="center" gutterBottom>
                Ready to start your emotional wellness journey?
              </Typography>
              <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 4 }}>
                Join students using Empathica to better understand their emotions.
              </Typography>
              <Box sx={{ textAlign: 'center' }}>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{ px: 6, py: 1.5, fontSize: '1.1rem' }}
                >
                  Create Free Account
                </Button>
                <Typography variant="caption" display="block" sx={{ mt: 2, color: 'text.secondary' }}>
                  No credit card required • Free for students
                </Typography>
              </Box>
            </Paper>
          </Container>
        </Box>

        {/* Footer */}
        <Box sx={{ py: 6, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Container maxWidth="lg">
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Empathica
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  A research project for student mental wellness, combining AI with compassionate design.
                </Typography>
              </Grid>
              <Grid item xs={6} md={2}>
                <Typography variant="subtitle2" gutterBottom>
                  Product
                </Typography>
                {['Features', 'Security', 'Status'].map((item) => (
                  <Typography key={item} variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
                    {item}
                  </Typography>
                ))}
              </Grid>
              <Grid item xs={6} md={2}>
                <Typography variant="subtitle2" gutterBottom>
                  Resources
                </Typography>
                {['Help Center', 'Privacy', 'Terms'].map((item) => (
                  <Typography key={item} variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
                    {item}
                  </Typography>
                ))}
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Important Notice
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Empathica is not a substitute for professional medical advice, diagnosis, or treatment. 
                  If you are in crisis, please contact emergency services immediately.
                </Typography>
              </Grid>
            </Grid>
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default LandingPage;