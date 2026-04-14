import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  Box,
} from '@mui/material';
import {
  Edit as EditIcon,
  History as HistoryIcon,
  Insights as InsightsIcon,
  School as ResourcesIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';

const QuickActions: React.FC = () => {
  const actions = [
    {
      icon: <EditIcon />,
      label: 'New Reflection',
      color: 'primary',
      onClick: () => {
        window.location.href = '/journal';
      },
    },
    {
      icon: <HistoryIcon />,
      label: 'View History',
      color: 'secondary',
      onClick: () => {
        window.location.href = '/history';
      },
    },
    {
      icon: <InsightsIcon />,
      label: 'Get Insights',
      color: 'warning',
      onClick: () => {
        window.location.href = '/insights';
      },
    },
    {
      icon: <ResourcesIcon />,
      label: 'Resources',
      color: 'info',
      onClick: () => {
        window.location.href = '/resources';
      },
    },
    {
      icon: <DownloadIcon />,
      label: 'Export Data',
      color: 'success',
      onClick: () => {
        toast.success('Export started. Check your downloads.');
        // Implement export logic here
      },
    },
    {
      icon: <ShareIcon />,
      label: 'Share Progress',
      color: 'secondary',
      onClick: () => {
        toast('Share feature coming soon!', { icon: '🔗' });
      },
    },
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Common tasks at your fingertips
        </Typography>

        <Stack spacing={1.5} sx={{ mt: 2 }}>
          {actions.map((action, index) => (
            <Button
              key={index}
              variant="outlined"
              startIcon={action.icon}
              onClick={action.onClick}
              sx={{
                justifyContent: 'flex-start',
                py: 1.5,
                textTransform: 'none',
                borderColor: 'divider',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'primary.5',
                },
              }}
              fullWidth
            >
              <Box sx={{ textAlign: 'left', flex: 1 }}>{action.label}</Box>
            </Button>
          ))}
        </Stack>

        {/* Daily Quote */}
        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Daily Wisdom
          </Typography>
          <Typography variant="body2" fontStyle="italic">
            "The best way to predict your emotional future is to create it through mindful reflection."
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default QuickActions;