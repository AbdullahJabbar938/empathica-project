import React, { useState, KeyboardEvent } from 'react';
import {
  Box,
  Chip,
  TextField,
  IconButton,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Close as CloseIcon, Tag as TagIcon } from '@mui/icons-material';

interface TagManagerProps {
  tags: string[];
  setTags: React.Dispatch<React.SetStateAction<string[]>>;
  currentTag: string;
  setCurrentTag: React.Dispatch<React.SetStateAction<string>>;
}

const TagManager: React.FC<TagManagerProps> = ({
  tags,
  setTags,
  currentTag,
  setCurrentTag,
}) => {
  const handleAddTag = () => {
    const trimmedTag = currentTag.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setCurrentTag('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleClearAll = () => {
    setTags([]);
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <TagIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
        <Typography variant="subtitle2">Tags</Typography>
        {tags.length > 0 && (
          <IconButton
            size="small"
            onClick={handleClearAll}
            sx={{ ml: 'auto', fontSize: '0.75rem' }}
          >
            <CloseIcon fontSize="inherit" />
          </IconButton>
        )}
      </Box>

      {/* Tags Display */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        {tags.map((tag) => (
          <Chip
            key={tag}
            label={tag}
            size="small"
            onDelete={() => handleRemoveTag(tag)}
            sx={{
              backgroundColor: 'primary.light',
              color: 'primary.contrastText',
              '& .MuiChip-deleteIcon': {
                color: 'primary.contrastText',
                '&:hover': {
                  color: 'white',
                },
              },
            }}
          />
        ))}
        {tags.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            No tags added. Add tags to categorize your reflection.
          </Typography>
        )}
      </Box>

      {/* Tag Input */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Add a tag (e.g., study, stress, achievement)"
          value={currentTag}
          onChange={(e) => setCurrentTag(e.target.value)}
          onKeyDown={handleKeyDown}
          sx={{ flexGrow: 1 }}
        />
        <IconButton
          onClick={handleAddTag}
          disabled={!currentTag.trim()}
          color="primary"
          sx={{ 
            backgroundColor: 'primary.main',
            color: 'white',
            '&:hover': {
              backgroundColor: 'primary.dark',
            },
            '&:disabled': {
              backgroundColor: 'action.disabled',
            },
          }}
        >
          <AddIcon />
        </IconButton>
      </Box>
    </Box>
  );
};

export default TagManager;