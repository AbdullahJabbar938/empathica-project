import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const AdminDashboard: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Admin Dashboard
        </Typography>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Welcome to the Admin Panel
          </Typography>
          <Typography paragraph>
            This is the administrative dashboard for managing the Empathica platform.
            Here you can manage users, view analytics, and configure system settings.
          </Typography>
          <Box sx={{ mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Admin features will be implemented here.
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default AdminDashboard;