import React from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  Chip,
  Typography,
  IconButton,
  Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Clear as ClearIcon,
  DateRange as DateRangeIcon,
  Tag as TagIcon,
} from '@mui/icons-material';

interface FilterPanelProps {
  dateFrom: Date | null;
  setDateFrom: (date: Date | null) => void;
  dateTo: Date | null;
  setDateTo: (date: Date | null) => void;
  tags: string[];
  setTags: (tags: string[]) => void;
  onClear: () => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  tags,
  setTags,
  onClear,
}) => {
  const [newTag, setNewTag] = React.useState('');
  const availableTags = [
    'work',
    'study',
    'family',
    'friends',
    'health',
    'goals',
    'achievements',
    'challenges',
  ];

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <DateRangeIcon sx={{ mr: 1, fontSize: 18 }} />
        Date Range
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <DatePicker
            label="From"
            value={dateFrom}
            onChange={setDateFrom}
            slotProps={{
              textField: {
                fullWidth: true,
                size: 'small',
              },
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <DatePicker
            label="To"
            value={dateTo}
            onChange={setDateTo}
            slotProps={{
              textField: {
                fullWidth: true,
                size: 'small',
              },
            }}
          />
        </Grid>
      </Grid>

      <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center', mt: 3 }}>
        <TagIcon sx={{ mr: 1, fontSize: 18 }} />
        Tags
      </Typography>
      <Box sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          {availableTags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              variant={tags.includes(tag) ? 'filled' : 'outlined'}
              color={tags.includes(tag) ? 'primary' : 'default'}
              onClick={() => {
                if (tags.includes(tag)) {
                  handleRemoveTag(tag);
                } else {
                  setTags([...tags, tag]);
                }
              }}
              clickable
            />
          ))}
        </Stack>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            placeholder="Add custom tag..."
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={handleKeyPress}
            size="small"
            fullWidth
          />
          <Button
            variant="outlined"
            onClick={handleAddTag}
            disabled={!newTag.trim()}
          >
            Add
          </Button>
        </Box>
      </Box>

      {/* Selected Filters Display */}
      {(dateFrom || dateTo || tags.length > 0) && (
        <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Active Filters:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {dateFrom && (
              <Chip
                label={`From: ${dateFrom.toLocaleDateString()}`}
                size="small"
                onDelete={() => setDateFrom(null)}
              />
            )}
            {dateTo && (
              <Chip
                label={`To: ${dateTo.toLocaleDateString()}`}
                size="small"
                onDelete={() => setDateTo(null)}
              />
            )}
            {tags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                onDelete={() => handleRemoveTag(tag)}
              />
            ))}
            <Chip
              label="Clear All"
              size="small"
              variant="outlined"
              onClick={onClear}
              icon={<ClearIcon />}
              color="error"
            />
          </Stack>
        </Box>
      )}

      {/* Action Buttons */}
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button variant="outlined" onClick={onClear}>
          Clear Filters
        </Button>
        <Button variant="contained" onClick={onClear}>
          Apply Filters
        </Button>
      </Box>
    </Box>
  );
};

export default FilterPanel;