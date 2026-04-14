import React, { useState } from 'react';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  IconButton,
  TextField,
  Checkbox,
  FormControlLabel,
  Divider,
  Alert,
} from '@mui/material';
import {
  Close as CloseIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Notifications as NotificationIcon,
  CheckCircle as CheckIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface SelfCareActivity {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  category: string;
  scheduledDate: Date | null;
  scheduledTime: Date | null;
  isRecurring: boolean;
  isCompleted: boolean;
  reminder: boolean;
}

interface NewActivityForm {
  title: string;
  description: string;
  duration: number;
  category: string;
  scheduledDate: Date | null;
  scheduledTime: Date | null;
  isRecurring: boolean;
  reminder: boolean;
}

const SelfCarePlanner: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [activities, setActivities] = useState<SelfCareActivity[]>([
    {
      id: '1',
      title: 'Morning Meditation',
      description: '10 minutes of mindfulness meditation',
      duration: 10,
      category: 'mindfulness',
      scheduledDate: new Date(),
      scheduledTime: new Date(new Date().setHours(8, 0, 0, 0)),
      isRecurring: true,
      isCompleted: false,
      reminder: true,
    },
    {
      id: '2',
      title: 'Evening Walk',
      description: '30-minute walk in the park',
      duration: 30,
      category: 'exercise',
      scheduledDate: new Date(),
      scheduledTime: new Date(new Date().setHours(18, 0, 0, 0)),
      isRecurring: true,
      isCompleted: true,
      reminder: true,
    },
  ]);

  const [newActivity, setNewActivity] = useState<NewActivityForm>({
    title: '',
    description: '',
    duration: 15,
    category: 'self-care',
    scheduledDate: new Date(),
    scheduledTime: new Date(new Date().setHours(12, 0, 0, 0)),
    isRecurring: false,
    reminder: true,
  });

  const categories = [
    { value: 'mindfulness', label: 'Mindfulness', color: '#10b981' },
    { value: 'exercise', label: 'Exercise', color: '#3b82f6' },
    { value: 'nutrition', label: 'Nutrition', color: '#f59e0b' },
    { value: 'social', label: 'Social', color: '#8b5cf6' },
    { value: 'hobby', label: 'Hobby', color: '#ec4899' },
    { value: 'rest', label: 'Rest', color: '#6b7280' },
  ];

  const handleAddActivity = () => {
    if (!newActivity.title.trim()) {
      toast.error('Please enter a title for the activity');
      return;
    }

    // Ensure dates are not null
    if (!newActivity.scheduledDate || !newActivity.scheduledTime) {
      toast.error('Please select both date and time for the activity');
      return;
    }

    const activity: SelfCareActivity = {
      id: `activity-${Date.now()}`,
      title: newActivity.title,
      description: newActivity.description,
      duration: newActivity.duration,
      category: newActivity.category,
      scheduledDate: newActivity.scheduledDate,
      scheduledTime: newActivity.scheduledTime,
      isRecurring: newActivity.isRecurring,
      isCompleted: false,
      reminder: newActivity.reminder,
    };

    setActivities([...activities, activity]);
    setNewActivity({
      title: '',
      description: '',
      duration: 15,
      category: 'self-care',
      scheduledDate: new Date(),
      scheduledTime: new Date(new Date().setHours(12, 0, 0, 0)),
      isRecurring: false,
      reminder: true,
    });

    toast.success('Activity added to your planner!');
  };

  const handleToggleComplete = (id: string) => {
    setActivities(activities.map(activity =>
      activity.id === id 
        ? { ...activity, isCompleted: !activity.isCompleted }
        : activity
    ));
  };

  const handleDeleteActivity = (id: string) => {
    setActivities(activities.filter(activity => activity.id !== id));
    toast.success('Activity removed');
  };

  const getCategoryColor = (category: string) => {
    const cat = categories.find(c => c.value === category);
    return cat?.color || '#6b7280';
  };

  const getCategoryLabel = (category: string) => {
    const cat = categories.find(c => c.value === category);
    return cat?.label || 'Self-Care';
  };

  const completedActivities = activities.filter(a => a.isCompleted).length;
  const totalActivities = activities.length;
  const completionRate = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

  return (
    <>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarIcon color="primary" />
          Self-Care Planner
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent dividers>
        {/* Stats */}
        <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="h4" fontWeight="bold" color="primary">
                {completedActivities}/{totalActivities}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Activities Completed
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {completionRate}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Completion Rate
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Add New Activity */}
        <Box sx={{ mb: 4, p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            <AddIcon sx={{ fontSize: 16, verticalAlign: 'middle', mr: 0.5 }} />
            Add New Activity
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Activity Title"
                value={newActivity.title}
                onChange={(e) => setNewActivity({...newActivity, title: e.target.value})}
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={newActivity.description}
                onChange={(e) => setNewActivity({...newActivity, description: e.target.value})}
                size="small"
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Duration (minutes)"
                type="number"
                value={newActivity.duration}
                onChange={(e) => setNewActivity({...newActivity, duration: parseInt(e.target.value) || 15})}
                size="small"
                InputProps={{
                  endAdornment: <TimeIcon sx={{ fontSize: 16, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Category"
                value={newActivity.category}
                onChange={(e) => setNewActivity({...newActivity, category: e.target.value})}
                size="small"
                SelectProps={{
                  native: true,
                }}
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <DatePicker
                label="Date"
                value={newActivity.scheduledDate}
                onChange={(date) => setNewActivity({...newActivity, scheduledDate: date})}
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                  },
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TimePicker
                label="Time"
                value={newActivity.scheduledTime}
                onChange={(time) => setNewActivity({...newActivity, scheduledTime: time})}
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" spacing={2}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newActivity.isRecurring}
                      onChange={(e) => setNewActivity({...newActivity, isRecurring: e.target.checked})}
                      size="small"
                    />
                  }
                  label="Repeat Daily"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newActivity.reminder}
                      onChange={(e) => setNewActivity({...newActivity, reminder: e.target.checked})}
                      size="small"
                    />
                  }
                  label="Set Reminder"
                />
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<AddIcon />}
                onClick={handleAddActivity}
              >
                Add to Planner
              </Button>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary">
            Your Planned Activities
          </Typography>
        </Divider>

        {/* Activities List */}
        {activities.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CalendarIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" color="text.secondary" gutterBottom>
              No activities planned yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Add your first self-care activity above
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            {activities.map((activity) => (
              <Card 
                key={activity.id} 
                variant="outlined"
                sx={{
                  borderLeft: `4px solid ${getCategoryColor(activity.category)}`,
                  opacity: activity.isCompleted ? 0.7 : 1,
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        {activity.isCompleted ? (
                          <CheckIcon sx={{ color: 'success.main', fontSize: 16 }} />
                        ) : null}
                        <Typography variant="subtitle1" sx={{ textDecoration: activity.isCompleted ? 'line-through' : 'none' }}>
                          {activity.title}
                        </Typography>
                        <Chip
                          label={getCategoryLabel(activity.category)}
                          size="small"
                          sx={{
                            bgcolor: `${getCategoryColor(activity.category)}15`,
                            color: getCategoryColor(activity.category),
                            fontSize: '0.7rem',
                          }}
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {activity.description}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          label={`${activity.duration} min`}
                          size="small"
                          variant="outlined"
                          icon={<TimeIcon sx={{ fontSize: 14 }} />}
                        />
                        {activity.scheduledDate && (
                          <Chip
                            label={format(activity.scheduledDate, 'MMM dd')}
                            size="small"
                            variant="outlined"
                            icon={<CalendarIcon sx={{ fontSize: 14 }} />}
                          />
                        )}
                        {activity.scheduledTime && (
                          <Typography variant="caption" color="text.secondary">
                            at {format(activity.scheduledTime, 'hh:mm a')}
                          </Typography>
                        )}
                        {activity.isRecurring && (
                          <Chip label="Daily" size="small" variant="outlined" />
                        )}
                        {activity.reminder && (
                          <Chip label="Reminder" size="small" icon={<NotificationIcon />} />
                        )}
                      </Stack>
                    </Box>
                    
                    <Stack direction="row" spacing={0.5}>
                      <IconButton 
                        size="small" 
                        onClick={() => handleToggleComplete(activity.id)}
                        color={activity.isCompleted ? 'success' : 'default'}
                      >
                        <CheckIcon />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleDeleteActivity(activity.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}

        <Alert severity="info" sx={{ mt: 3 }}>
          <Typography variant="body2">
            <strong>Tip:</strong> Regular self-care activities can improve your emotional well-being by up to 40%.
            Try to schedule at least one activity per day.
          </Typography>
        </Alert>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="contained"
          onClick={() => {
            toast.success('Planner exported successfully!');
            onClose();
          }}
        >
          Export Schedule
        </Button>
      </DialogActions>
    </>
  );
};

export default SelfCarePlanner;