// src/components/profile/DataPrivacyDashboard.tsx
import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  LinearProgress,
  Alert,
  Switch,
  FormControlLabel,
  Stack,
  IconButton,
  Tooltip,
  Grid,
  TextField,
} from '@mui/material';
import {
  DeleteForever,
  Download,
  Visibility,
  VisibilityOff,
  Security,
  History,
  Backup,
  Restore,
  VerifiedUser,
  Lock,
  Shield,
  DataArray,
  Timeline,
} from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface DataPrivacyDashboardProps {
  userId: string;
}

const DataPrivacyDashboard: React.FC<DataPrivacyDashboardProps> = ({ userId }) => {
  const [dataVisibility, setDataVisibility] = useState({
    reflections: 'private',
    insights: 'private',
    analytics: 'anonymous',
    profile: 'public',
  });
  
  const [consentSettings, setConsentSettings] = useState({
    dataCollection: true,
    researchParticipation: false,
    emailMarketing: false,
    personalizedAds: false,
  });
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  const dataCategories = [
    {
      id: 'reflections',
      label: 'Journal Entries',
      description: 'Your daily reflections and emotional recordings',
      size: '4.2 MB',
      count: 156,
      lastAccessed: '2024-03-15',
      sensitivity: 'high',
    },
    {
      id: 'insights',
      label: 'AI Insights',
      description: 'Personalized insights and pattern analysis',
      size: '1.8 MB',
      count: 342,
      lastAccessed: '2024-03-15',
      sensitivity: 'medium',
    },
    {
      id: 'analytics',
      label: 'Usage Analytics',
      description: 'App usage patterns and interaction data',
      size: '0.9 MB',
      count: 1245,
      lastAccessed: '2024-03-15',
      sensitivity: 'low',
    },
    {
      id: 'profile',
      label: 'Profile Data',
      description: 'Account information and preferences',
      size: '0.2 MB',
      count: 12,
      lastAccessed: '2024-03-15',
      sensitivity: 'medium',
    },
  ];

  const handleDeleteCategory = async (categoryId: string) => {
    const category = dataCategories.find(c => c.id === categoryId);
    if (window.confirm(`Delete all ${category?.label.toLowerCase()}? This action cannot be undone.`)) {
      try {
        // API call would go here
        toast.success(`${category?.label} deleted successfully`);
      } catch (error) {
        toast.error('Deletion failed');
      }
    }
  };

  const handleExportCategory = async (categoryId: string, format: 'json' | 'csv') => {
    const category = dataCategories.find(c => c.id === categoryId);
    toast.success(`Exporting ${category?.label} as ${format.toUpperCase()}...`);
  };

  const handleDeleteAllData = async () => {
    try {
      // API call would go here
      toast.success('All data deletion initiated. You will receive a confirmation email.');
      setDeleteDialogOpen(false);
    } catch (error) {
      toast.error('Deletion failed');
    }
  };

  const handleExportAllData = async () => {
    try {
      // API call would go here
      toast.success('Data export started. You will receive an email with download link.');
      setExportDialogOpen(false);
    } catch (error) {
      toast.error('Export failed');
    }
  };

  const getSensitivityColor = (sensitivity: string) => {
    switch (sensitivity) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getVisibilityIcon = (level: string) => {
    switch (level) {
      case 'public': return <Visibility />;
      case 'private': return <VisibilityOff />;
      case 'anonymous': return <VerifiedUser />;
      default: return <Security />;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Shield color="primary" />
          Data Privacy & Control Center
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Exercise your GDPR rights: access, modify, export, or delete your personal data
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>Your Rights Under GDPR:</strong> Right to access, right to rectification, 
            right to erasure, right to restrict processing, right to data portability, 
            right to object to processing
          </Typography>
        </Alert>
      </Box>

      {/* Data Storage Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Data Storage Overview
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Total Storage Used</Typography>
              <Typography variant="body2">7.1 MB / 1 GB</Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={71} 
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>
          
          <Grid container spacing={2}>
            {dataCategories.map((category) => (
              <Grid item xs={12} sm={6} md={3} key={category.id}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="subtitle2">{category.label}</Typography>
                      <Chip
                        label={category.sensitivity}
                        size="small"
                        color={getSensitivityColor(category.sensitivity)}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" paragraph>
                      {category.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption">{category.size}</Typography>
                      <Typography variant="caption">{category.count} items</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Data Control Actions */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Lock />
            Data Control Actions
          </Typography>
          
          <Stack spacing={2} sx={{ mb: 3 }}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => setExportDialogOpen(true)}
              fullWidth
            >
              Export All Data (GDPR Right to Access)
            </Button>
            
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteForever />}
              onClick={() => setDeleteDialogOpen(true)}
              fullWidth
            >
              Delete All Data (GDPR Right to Erasure)
            </Button>
          </Stack>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle2" gutterBottom>
            Quick Actions by Category
          </Typography>
          
          <List dense>
            {dataCategories.map((category) => (
              <ListItem
                key={category.id}
                secondaryAction={
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="Export">
                      <IconButton size="small" onClick={() => handleExportCategory(category.id, 'json')}>
                        <Download fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleDeleteCategory(category.id)}
                      >
                        <DeleteForever fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                }
              >
                <ListItemIcon>
                  {getVisibilityIcon(dataVisibility[category.id as keyof typeof dataVisibility])}
                </ListItemIcon>
                <ListItemText
                  primary={category.label}
                  secondary={`${category.size} • ${category.count} items`}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Security />
            Privacy & Consent Settings
          </Typography>
          
          <Stack spacing={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={consentSettings.dataCollection}
                  onChange={(e) => setConsentSettings({
                    ...consentSettings,
                    dataCollection: e.target.checked,
                  })}
                />
              }
              label="Allow data collection for service improvement"
            />
            
            <FormControlLabel
              control={
                <Switch
                  checked={consentSettings.researchParticipation}
                  onChange={(e) => setConsentSettings({
                    ...consentSettings,
                    researchParticipation: e.target.checked,
                  })}
                />
              }
              label="Participate in anonymous research studies"
            />
            
            <FormControlLabel
              control={
                <Switch
                  checked={consentSettings.emailMarketing}
                  onChange={(e) => setConsentSettings({
                    ...consentSettings,
                    emailMarketing: e.target.checked,
                  })}
                />
              }
              label="Receive marketing emails"
            />
            
            <FormControlLabel
              control={
                <Switch
                  checked={consentSettings.personalizedAds}
                  onChange={(e) => setConsentSettings({
                    ...consentSettings,
                    personalizedAds: e.target.checked,
                  })}
                />
              }
              label="Allow personalized advertising"
            />
          </Stack>
          
          <Button
            variant="contained"
            onClick={() => {
              toast.success('Privacy settings saved');
            }}
            sx={{ mt: 2 }}
          >
            Save Privacy Settings
          </Button>
        </CardContent>
      </Card>

      {/* Data Visibility Settings */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Visibility />
            Data Visibility Settings
          </Typography>
          
          <Typography variant="body2" color="text.secondary" paragraph>
            Control who can see your data
          </Typography>
          
          <Grid container spacing={3}>
            {Object.entries(dataVisibility).map(([key, value]) => (
              <Grid item xs={12} sm={6} key={key}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom sx={{ textTransform: 'capitalize' }}>
                      {key.replace(/([A-Z])/g, ' $1')}
                    </Typography>
                    
                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                      {['public', 'private', 'anonymous'].map((level) => (
                        <Chip
                          key={level}
                          label={level}
                          onClick={() => setDataVisibility({
                            ...dataVisibility,
                            [key]: level,
                          })}
                          color={value === level ? 'primary' : 'default'}
                          variant={value === level ? 'filled' : 'outlined'}
                          size="small"
                        />
                      ))}
                    </Stack>
                    
                    <Typography variant="caption" color="text.secondary">
                      {value === 'public' && 'Visible to other users (anonymously)'}
                      {value === 'private' && 'Only visible to you'}
                      {value === 'anonymous' && 'Used for research but not personally identifiable'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Delete All Data Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="sm"
      >
        <DialogTitle color="error">
          <DeleteForever sx={{ mr: 1, verticalAlign: 'middle' }} />
          Delete All Personal Data
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <strong>This action is permanent and cannot be undone!</strong>
          </Alert>
          
          <Typography paragraph>
            You are about to delete all your personal data from Empathica. This includes:
          </Typography>
          
          <List dense>
            <ListItem>
              <ListItemIcon>
                <DeleteForever color="error" />
              </ListItemIcon>
              <ListItemText primary="All your journal entries and reflections" />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <DeleteForever color="error" />
              </ListItemIcon>
              <ListItemText primary="All AI-generated insights and analysis" />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <DeleteForever color="error" />
              </ListItemIcon>
              <ListItemText primary="Your account profile and preferences" />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <DeleteForever color="error" />
              </ListItemIcon>
              <ListItemText primary="All usage history and analytics" />
            </ListItem>
          </List>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            <strong>Note:</strong> Consider exporting your data first if you want to keep a copy.
          </Typography>
          
          <Box sx={{ mt: 3, p: 2, bgcolor: 'error.50', borderRadius: 1 }}>
            <Typography variant="body2" fontWeight="bold" gutterBottom>
              Type "DELETE ALL DATA" to confirm:
            </Typography>
            <TextField
              fullWidth
              placeholder="DELETE ALL DATA"
              size="small"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAllData}
            color="error"
            variant="contained"
            startIcon={<DeleteForever />}
          >
            Permanently Delete All Data
          </Button>
        </DialogActions>
      </Dialog>

      {/* Export All Data Dialog */}
      <Dialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        maxWidth="sm"
      >
        <DialogTitle>
          <Download sx={{ mr: 1, verticalAlign: 'middle' }} />
          Export All Data (GDPR Right to Access)
        </DialogTitle>
        <DialogContent>
          <Typography paragraph>
            Export all your personal data in a portable format. You will receive:
          </Typography>
          
          <List dense>
            <ListItem>
              <ListItemIcon>
                <DataArray />
              </ListItemIcon>
              <ListItemText 
                primary="Complete data package" 
                secondary="JSON, CSV, and PDF formats"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Timeline />
              </ListItemIcon>
              <ListItemText 
                primary="Data summary report" 
                secondary="Visualizations and insights"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Backup />
              </ListItemIcon>
              <ListItemText 
                primary="Ready-to-use format" 
                secondary="Import into other services"
              />
            </ListItem>
          </List>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle2" gutterBottom>
            Export Format:
          </Typography>
          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            <Button variant="outlined" sx={{ flex: 1 }}>JSON</Button>
            <Button variant="outlined" sx={{ flex: 1 }}>CSV</Button>
            <Button variant="outlined" sx={{ flex: 1 }}>PDF</Button>
          </Stack>
          
          <Typography variant="caption" color="text.secondary">
            The export may take a few minutes. You'll receive an email with the download link.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleExportAllData}
            variant="contained"
            startIcon={<Download />}
          >
            Request Data Export
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DataPrivacyDashboard;