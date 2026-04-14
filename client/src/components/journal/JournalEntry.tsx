// src/components/journal/JournalEntry.tsx
import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Stack,
} from '@mui/material';
import { Send, Add, Close } from '@mui/icons-material';

const JournalEntry: React.FC = () => {
  const [text, setText] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = () => {
    if (!text.trim()) return;
    
    console.log('Saving reflection:', { text, tags });
    setText('');
    setTags([]);
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Daily Reflection
        </Typography>
        
        <TextField
          fullWidth
          multiline
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="How are you feeling today? What's on your mind?"
          variant="outlined"
          sx={{ mb: 2 }}
        />

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Tags (optional):
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
            <TextField
              size="small"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Add a tag..."
              onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
            />
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={handleAddTag}
            >
              Add
            </Button>
          </Stack>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {tags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                onDelete={() => handleRemoveTag(tag)}
                deleteIcon={<Close />}
                size="small"
              />
            ))}
          </Box>
        </Box>

        <Button
          variant="contained"
          startIcon={<Send />}
          onClick={handleSubmit}
          disabled={!text.trim()}
          fullWidth
        >
          Save Reflection
        </Button>
      </CardContent>
    </Card>
  );
};

export default JournalEntry;