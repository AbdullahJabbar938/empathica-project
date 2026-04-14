import React, { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  TextField,
  InputAdornment,
  Alert,
  Box,
  CircularProgress,
  Grid,
  Divider,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../store/hooks';

const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

interface UserProfile {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ReflectionStats {
  totalReflections?: number;
  streak?: number;
  averageScore?: number;
  longestStreak?: number;
  lastEntry?: string;
}

interface DataUsage {
  reflectionsCount?: number;
  journalsCount?: number;
  storageUsed?: number;
}

const Profile: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);

  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    phone: '',
    bio: '',
    role: '',
  });

  const [stats, setStats] = useState<ReflectionStats>({});
  const [dataUsage, setDataUsage] = useState<DataUsage>({});

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    email: '',
    phone: '',
    bio: '',
    role: '',
  });

  const authHeaders = useMemo(() => {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }, []);

  const fetchProfileData = async () => {
    try {
      setError('');
      setIsRefreshing(true);

      const [profileRes, statsRes, usageRes] = await Promise.all([
        fetch(`${API_BASE_URL}/users/profile`, {
          method: 'GET',
          headers: authHeaders,
          cache: 'no-store',
        }),
        fetch(`${API_BASE_URL}/reflections/stats`, {
          method: 'GET',
          headers: authHeaders,
          cache: 'no-store',
        }),
        fetch(`${API_BASE_URL}/users/data-usage`, {
          method: 'GET',
          headers: authHeaders,
          cache: 'no-store',
        }),
      ]);

      const profileJson = await profileRes.json().catch(() => ({}));
      const statsJson = await statsRes.json().catch(() => ({}));
      const usageJson = await usageRes.json().catch(() => ({}));

      if (!profileRes.ok) {
        throw new Error(
          profileJson?.error || profileJson?.message || 'Failed to load profile'
        );
      }

      const resolvedProfile: UserProfile =
        profileJson?.data || profileJson?.user || user || {};

      const resolvedStats: ReflectionStats =
        statsJson?.data || statsJson?.stats || {};

      const resolvedUsage: DataUsage =
        usageJson?.data || usageJson?.usage || {};

      setProfile({
        name: resolvedProfile.name || '',
        email: resolvedProfile.email || '',
        phone: resolvedProfile.phone || '',
        bio: resolvedProfile.bio || '',
        role: resolvedProfile.role || '',
        _id: resolvedProfile._id,
        id: resolvedProfile.id,
        createdAt: resolvedProfile.createdAt,
        updatedAt: resolvedProfile.updatedAt,
      });

      setFormData({
        name: resolvedProfile.name || '',
        email: resolvedProfile.email || '',
        phone: resolvedProfile.phone || '',
        bio: resolvedProfile.bio || '',
        role: resolvedProfile.role || '',
        _id: resolvedProfile._id,
        id: resolvedProfile.id,
        createdAt: resolvedProfile.createdAt,
        updatedAt: resolvedProfile.updatedAt,
      });

      setStats(resolvedStats);
      setDataUsage(resolvedUsage);
    } catch (err: any) {
      console.error('❌ Profile fetch failed:', err);
      setError(err?.message || 'Failed to load profile data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleRefresh = async () => {
    await fetchProfileData();
  };

  const handleEditStart = () => {
    setSuccess('');
    setError('');
    setFormData({
      ...profile,
    });
    setIsEditing(true);
  };

  const handleEditCancel = () => {
    setFormData({
      ...profile,
    });
    setIsEditing(false);
    setSuccess('');
    setError('');
  };

  const handleInputChange =
    (field: keyof UserProfile) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      setError('');
      setSuccess('');

      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers,
        cache: 'no-store',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          bio: formData.bio,
        }),
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          json?.error || json?.message || 'Failed to update profile'
        );
      }

      const updatedProfile: UserProfile =
        json?.data || json?.user || formData;

      setProfile({
        name: updatedProfile.name || '',
        email: updatedProfile.email || '',
        phone: updatedProfile.phone || '',
        bio: updatedProfile.bio || '',
        role: updatedProfile.role || profile.role || '',
        _id: updatedProfile._id || profile._id,
        id: updatedProfile.id || profile.id,
        createdAt: updatedProfile.createdAt || profile.createdAt,
        updatedAt: updatedProfile.updatedAt || profile.updatedAt,
      });

      setFormData((prev) => ({
        ...prev,
        ...updatedProfile,
      }));

      localStorage.setItem(
        'user',
        JSON.stringify({
          ...(user || {}),
          ...updatedProfile,
        })
      );

      setSuccess('Profile updated successfully');
      setIsEditing(false);
    } catch (err: any) {
      console.error('❌ Profile update failed:', err);
      setError(err?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Loading profile...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="h3" fontWeight="bold">
              Profile
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your personal information and view your activity summary.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 3,
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Typography variant="h5" fontWeight="bold">
                Personal Information
              </Typography>

              {!isEditing ? (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={handleEditStart}
                >
                  Edit Profile
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CancelIcon />}
                    onClick={handleEditCancel}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                </Stack>
              )}
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={isEditing ? formData.name : profile.name}
                  onChange={handleInputChange('name')}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  value={isEditing ? formData.email : profile.email}
                  onChange={handleInputChange('email')}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={isEditing ? formData.phone || '' : profile.phone || ''}
                  onChange={handleInputChange('phone')}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Role"
                  value={profile.role || 'User'}
                  disabled
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={4}
                  label="Bio"
                  value={isEditing ? formData.bio || '' : profile.bio || ''}
                  onChange={handleInputChange('bio')}
                  disabled={!isEditing}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Account Details
            </Typography>

            <Stack spacing={1}>
              {profile.createdAt && (
                <Typography variant="body2" color="text.secondary">
                  <CalendarIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                  Joined: {new Date(profile.createdAt).toLocaleDateString()}
                </Typography>
              )}

              {profile.updatedAt && (
                <Typography variant="body2" color="text.secondary">
                  Last updated: {new Date(profile.updatedAt).toLocaleDateString()}
                </Typography>
              )}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Reflection Stats
              </Typography>

              <Stack spacing={2}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Total Reflections
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalReflections || 0}
                    </Typography>
                  </CardContent>
                </Card>

                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Current Streak
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="success.main">
                      {stats.streak || 0}
                    </Typography>
                  </CardContent>
                </Card>

                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Longest Streak
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="primary.main">
                      {stats.longestStreak || 0}
                    </Typography>
                  </CardContent>
                </Card>

                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Average Score
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="warning.main">
                      {stats.averageScore
                        ? Math.round(stats.averageScore * 100)
                        : 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Data Usage
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label={`Reflections: ${dataUsage.reflectionsCount || 0}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={`Journals: ${dataUsage.journalsCount || 0}`}
                  color="secondary"
                  variant="outlined"
                />
                {typeof dataUsage.storageUsed === 'number' && (
                  <Chip
                    label={`Storage: ${dataUsage.storageUsed} KB`}
                    color="default"
                    variant="outlined"
                  />
                )}
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;