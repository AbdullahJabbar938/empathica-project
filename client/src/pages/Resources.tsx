// src/pages/Resources.tsx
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
  Psychology as PsychologyIcon,
  School as SchoolIcon,
  Bookmark as BookmarkIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  Phone as PhoneIcon,
  EmojiEvents as TrophyIcon,
  Launch as LaunchIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../store/hooks';
import CategoryFilter from '../components/resources/CategoryFilter';
import SelfCarePlanner from '../components/resources/SelfCarePlanner';
import EmergencyContacts from '../components/resources/EmergencyContacts';
import { api } from '../services/api';

export type ResourceCategory =
  | 'all'
  | 'crisis'
  | 'university'
  | 'counseling'
  | 'meditation'
  | 'coping'
  | 'wellness'
  | 'academic'
  | 'community'
  | 'productivity'
  | 'breathing'
  | 'self_help';

export interface Resource {
  author: string;
  publishedDate: any;
  _id: string;
  id?: string;
  title: string;
  description: string;
  category: ResourceCategory | string;
  type: string;
  url: string;
  emotion?: string;
  duration?: string;
  universitySpecific?: boolean;
  tags: string[];
  imageUrl?: string;
  phone?: string;
  email?: string;
  hours?: string;
  viewCount?: number;
  bookmarkCount?: number;
  formattedUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

const resourcesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getResources: builder.query<
      {
        success: boolean;
        data: Resource[];
        pagination?: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
        filters?: {
          categories?: string[];
          emotions?: string[];
          types?: string[];
        };
      },
      {
        category?: string;
        search?: string;
        page?: number;
        limit?: number;
      }
    >({
      query: (params) => ({
        url: '/resources',
        params,
      }),
      providesTags: ['Resources'],
    }),
    incrementResourceView: builder.mutation<
      { success: boolean; data: { viewCount: number } },
      string
    >({
      query: (id) => ({
        url: `/resources/${id}/view`,
        method: 'POST',
      }),
      invalidatesTags: ['Resources'],
    }),
  }),
  overrideExisting: false,
});

const { useGetResourcesQuery, useIncrementResourceViewMutation } = resourcesApi;

const Resources: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);

  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [plannerDialogOpen, setPlannerDialogOpen] = useState(false);
  const [emergencyDialogOpen, setEmergencyDialogOpen] = useState(false);

  const {
    data: resourcesResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetResourcesQuery({
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    search: searchQuery.trim() || undefined,
    page: 1,
    limit: 50,
  });

  const [incrementView] = useIncrementResourceViewMutation();

  const resources = resourcesResponse?.data || [];

  const filteredResources = useMemo(() => {
    return resources;
  }, [resources]);

  const totalResources = filteredResources.length;
  const universityResources = filteredResources.filter((r) => r.universitySpecific).length;
  const mostViewed = filteredResources.filter((r) => (r.viewCount || 0) > 0).length;

  const handleOpenResource = async (resource: Resource) => {
    try {
      await incrementView(resource._id).unwrap();
    } catch (error) {
      // do nothing here; opening should still work
    }

    const url = resource.formattedUrl || resource.url;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    // no-op; kept so future analytics/hooks can be added cleanly
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" fontWeight="bold" gutterBottom>
          Mental Health Resources
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Live resources from the backend database for emotional well-being, support, and self-help.
        </Typography>

        <Alert severity="info" sx={{ mt: 2, mb: 2 }}>
          <Typography variant="body2">
            <strong>Important:</strong> These resources are for support and education.
            If you are in immediate danger or crisis, use the emergency contacts below.
          </Typography>
        </Alert>

        {user && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Signed in as <strong>{user.name}</strong>. You are now viewing live backend resources.
          </Alert>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        <Card sx={{ flex: 1 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <SchoolIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" fontWeight="bold">
              {totalResources}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Resources
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ flex: 1 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <BookmarkIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" color="warning.main">
              {universityResources}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              University Specific
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ flex: 1 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <TrophyIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" color="success.main">
              {mostViewed}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Viewed Resources
            </Typography>
          </CardContent>
        </Card>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            alignItems: 'center',
          }}
        >
          <Box sx={{ flex: 1, width: '100%' }}>
            <TextField
              fullWidth
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <Box sx={{ flex: 1, width: '100%' }}>
            <CategoryFilter
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', md: 'auto' } }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => refetch()}
              fullWidth
            >
              Refresh
            </Button>
            <Button
              variant="outlined"
              startIcon={<CalendarIcon />}
              onClick={() => setPlannerDialogOpen(true)}
              fullWidth
            >
              Self-Care Planner
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<PhoneIcon />}
              onClick={() => setEmergencyDialogOpen(true)}
              fullWidth
            >
              Emergency Contacts
            </Button>
          </Stack>
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6">
            Available Resources
            <Chip
              label={`${filteredResources.length} items`}
              size="small"
              sx={{ ml: 2 }}
            />
          </Typography>
        </Box>

        {isLoading || isFetching ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Loading live resources...
            </Typography>
          </Box>
        ) : isError ? (
          <Alert severity="error">
            Failed to load resources from the backend.
          </Alert>
        ) : filteredResources.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <PsychologyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No resources found
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Try changing the search or category filters.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              Clear Filters
            </Button>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {filteredResources.map((resource) => (
              <Grid item xs={12} md={6} lg={4} key={resource._id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                      <Typography variant="h6" fontWeight="bold">
                        {resource.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={resource.category}
                        color="primary"
                        variant="outlined"
                      />
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      {resource.description}
                    </Typography>

                    <Divider />

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {resource.type && (
                        <Chip size="small" label={resource.type} />
                      )}
                      {resource.emotion && (
                        <Chip size="small" label={resource.emotion} color="secondary" variant="outlined" />
                      )}
                      {resource.duration && (
                        <Chip size="small" label={resource.duration} variant="outlined" />
                      )}
                    </Stack>

                    {resource.tags?.length > 0 && (
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {resource.tags.slice(0, 4).map((tag) => (
                          <Chip key={tag} size="small" label={tag} variant="outlined" />
                        ))}
                      </Stack>
                    )}

                    <Box sx={{ mt: 'auto', pt: 1 }}>
                      <Stack spacing={1}>
                        {resource.phone && (
                          <Typography variant="body2">
                            <strong>Phone:</strong> {resource.phone}
                          </Typography>
                        )}
                        {resource.email && (
                          <Typography variant="body2">
                            <strong>Email:</strong> {resource.email}
                          </Typography>
                        )}
                        {resource.hours && (
                          <Typography variant="body2">
                            <strong>Hours:</strong> {resource.hours}
                          </Typography>
                        )}
                        <Typography variant="caption" color="text.secondary">
                          Views: {resource.viewCount || 0}
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<LaunchIcon />}
                          onClick={() => handleOpenResource(resource)}
                        >
                          Open Resource
                        </Button>
                      </Stack>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>

      <Box sx={{ mt: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            About this page
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This page is now connected to the real backend resources API. Bookmark persistence is not yet fully implemented on the backend, so this page currently focuses on live resource listing, filtering, and view tracking.
          </Typography>
        </Paper>
      </Box>

      {plannerDialogOpen && <SelfCarePlanner onClose={() => setPlannerDialogOpen(false)} />}
      {emergencyDialogOpen && <EmergencyContacts onClose={() => setEmergencyDialogOpen(false)} />}
    </Container>
  );
};

export default Resources;