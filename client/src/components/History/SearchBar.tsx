import React, { useState } from 'react';
import {
  TextField,
  InputAdornment,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Box,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
} from '@mui/icons-material';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search reflections...',
}) => {
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null);
  const [sortBy, setSortBy] = useState('recent');

  const handleSortClick = (event: React.MouseEvent<HTMLElement>) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleSortSelect = (value: string) => {
    setSortBy(value);
    // Implement sort logic here
    handleSortClose();
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <TextField
        fullWidth
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {value && (
                <IconButton
                  size="small"
                  onClick={onClear}
                  edge="end"
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              )}
              <IconButton
                size="small"
                onClick={handleSortClick}
                edge="end"
                sx={{ ml: 0.5 }}
              >
                <SortIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        }}
        size="small"
      />

      {/* Sort Menu */}
      <Menu
        anchorEl={sortAnchorEl}
        open={Boolean(sortAnchorEl)}
        onClose={handleSortClose}
      >
        <MenuItem onClick={() => handleSortSelect('recent')}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SortIcon sx={{ mr: 1, fontSize: 16 }} />
            <Typography>Most Recent</Typography>
            {sortBy === 'recent' && (
              <Typography sx={{ ml: 'auto', color: 'primary.main' }}>✓</Typography>
            )}
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleSortSelect('oldest')}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SortIcon sx={{ mr: 1, fontSize: 16 }} />
            <Typography>Oldest First</Typography>
            {sortBy === 'oldest' && (
              <Typography sx={{ ml: 'auto', color: 'primary.main' }}>✓</Typography>
            )}
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleSortSelect('emotion')}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SortIcon sx={{ mr: 1, fontSize: 16 }} />
            <Typography>By Emotion</Typography>
            {sortBy === 'emotion' && (
              <Typography sx={{ ml: 'auto', color: 'primary.main' }}>✓</Typography>
            )}
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleSortSelect('length')}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SortIcon sx={{ mr: 1, fontSize: 16 }} />
            <Typography>By Length</Typography>
            {sortBy === 'length' && (
              <Typography sx={{ ml: 'auto', color: 'primary.main' }}>✓</Typography>
            )}
          </Box>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default SearchBar;