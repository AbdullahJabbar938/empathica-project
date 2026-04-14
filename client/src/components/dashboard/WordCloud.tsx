// src/components/dashboard/WordCloud.tsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Slider,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Cloud,
  FilterList,
  Refresh,
  ZoomIn,
  ZoomOut,
} from '@mui/icons-material';

interface WordCloudProps {
  reflections: Array<{ text: string; emotion: string }>;
}

interface WordData {
  value: string;
  count: number;
  emotion?: string;
}

// Common English stopwords
const STOPWORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours',
  'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers',
  'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves',
  'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 'are',
  'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does',
  'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until',
  'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into',
  'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down',
  'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
  'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few',
  'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now',
]);

const WordCloud: React.FC<WordCloudProps> = ({ reflections }) => {
  const [minFrequency, setMinFrequency] = useState(2);
  const [maxWords, setMaxWords] = useState(50);
  const [selectedEmotion, setSelectedEmotion] = useState<string>('all');
  const [zoomLevel, setZoomLevel] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [wordPositions, setWordPositions] = useState<Array<{word: WordData, x: number, y: number, size: number}>>([]);

  // Process words without external packages
  const processWords = useMemo(() => {
    // Filter reflections by emotion
    const filteredReflections = reflections.filter(r => 
      selectedEmotion === 'all' || r.emotion === selectedEmotion
    );

    if (filteredReflections.length === 0) {
      return [];
    }

    // Extract all text
    const allText = filteredReflections
      .map(r => r.text.toLowerCase())
      .join(' ');

    // Remove punctuation and split into words
    const words = allText
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2) // Remove short words
      .filter(word => !/\d/.test(word)) // Remove numbers
      .filter(word => !STOPWORDS.has(word)); // Remove stopwords

    // Count frequencies
    const frequency: Record<string, number> = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    // Convert to array and filter by frequency
    return Object.entries(frequency)
      .filter(([_, count]) => count >= minFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxWords)
      .map(([value, count]) => ({ value, count }));
  }, [reflections, selectedEmotion, minFrequency, maxWords]);

  // Generate positions for words
  useEffect(() => {
    if (!containerRef.current || processWords.length === 0) return;

    const container = containerRef.current;
    const positions: Array<{word: WordData, x: number, y: number, size: number}> = [];
    const maxCount = Math.max(...processWords.map(w => w.count));
    const minCount = Math.min(...processWords.map(w => w.count));
    
    // Simple collision detection
    const placedWords: Array<{x: number, y: number, radius: number}> = [];
    
    processWords.forEach((word, index) => {
      let attempts = 0;
      let placed = false;
      
      // Calculate font size based on frequency (logarithmic scale)
      const fontSize = 14 + (Math.log(word.count) / Math.log(maxCount)) * 36 * zoomLevel;
      
      while (attempts < 100 && !placed) {
        // Try to place word
        const x = Math.random() * (container.offsetWidth - fontSize * word.value.length);
        const y = Math.random() * (container.offsetHeight - fontSize);
        const radius = fontSize * word.value.length / 4;
        
        // Check for collisions
        const collision = placedWords.some(placedWord => {
          const dx = x - placedWord.x;
          const dy = y - placedWord.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          return distance < (radius + placedWord.radius);
        });
        
        if (!collision) {
          positions.push({ word, x, y, size: fontSize });
          placedWords.push({ x, y, radius });
          placed = true;
        }
        attempts++;
      }
      
      // If couldn't place, put it in a grid
      if (!placed) {
        const row = Math.floor(index / 10);
        const col = index % 10;
        const fontSize = 14 + (Math.log(word.count) / Math.log(maxCount)) * 36 * zoomLevel;
        const x = col * (container.offsetWidth / 10);
        const y = row * (container.offsetHeight / 10);
        positions.push({ word, x, y, size: fontSize });
      }
    });
    
    setWordPositions(positions);
  }, [processWords, zoomLevel]);

  // Get unique emotions for filter
  const uniqueEmotions = useMemo(() => {
    const emotions = Array.from(new Set(reflections.map(r => r.emotion)));
    return ['all', ...emotions];
  }, [reflections]);

  // Color palette
  const COLORS = [
    '#6366f1', // Indigo
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#8b5cf6', // Violet
    '#ec4899', // Pink
    '#14b8a6', // Teal
    '#f97316', // Orange
    '#84cc16', // Lime
    '#06b6d4', // Cyan
    '#8b5cf6', // Purple
    '#f43f5e', // Rose
  ];

  // Handle word click
  const handleWordClick = (word: WordData) => {
    console.log('Word clicked:', word);
    // Could implement search or filtering functionality
  };

  if (processWords.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Cloud />
            Word Cloud Analysis
          </Typography>
          <Typography color="text.secondary">
            {reflections.length === 0 
              ? 'Write some reflections to see your word cloud'
              : 'Increase the minimum frequency or select a different emotion'}
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Cloud />
            Word Cloud Analysis
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Zoom In">
              <IconButton size="small" onClick={() => setZoomLevel(prev => Math.min(2, prev + 0.2))}>
                <ZoomIn />
              </IconButton>
            </Tooltip>
            <Tooltip title="Zoom Out">
              <IconButton size="small" onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.2))}>
                <ZoomOut />
              </IconButton>
            </Tooltip>
            <Tooltip title="Refresh">
              <IconButton size="small" onClick={() => setWordPositions([])}>
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" paragraph>
          Most frequent words in your reflections. Size indicates frequency.
        </Typography>

        {/* Controls */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 2 }}>
            <Box sx={{ minWidth: 200 }}>
              <Typography gutterBottom variant="caption">
                Min Frequency: {minFrequency}
              </Typography>
              <Slider
                value={minFrequency}
                onChange={(_, value) => setMinFrequency(value as number)}
                valueLabelDisplay="auto"
                step={1}
                marks
                min={1}
                max={10}
                size="small"
              />
            </Box>
            
            <Box sx={{ minWidth: 200 }}>
              <Typography gutterBottom variant="caption">
                Max Words: {maxWords}
              </Typography>
              <Slider
                value={maxWords}
                onChange={(_, value) => setMaxWords(value as number)}
                valueLabelDisplay="auto"
                step={5}
                marks
                min={10}
                max={100}
                size="small"
              />
            </Box>
            
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Filter Emotion</InputLabel>
              <Select
                value={selectedEmotion}
                label="Filter Emotion"
                onChange={(e) => setSelectedEmotion(e.target.value)}
              >
                {uniqueEmotions.map(emotion => (
                  <MenuItem key={emotion} value={emotion}>
                    {emotion === 'all' ? 'All Emotions' : emotion}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              icon={<FilterList />}
              label={`Total Words: ${processWords.reduce((sum, w) => sum + w.count, 0)}`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`Unique Words: ${processWords.length}`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`Most Frequent: ${processWords[0]?.value || 'None'}`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`Zoom: ${zoomLevel.toFixed(1)}x`}
              size="small"
              variant="outlined"
            />
          </Box>
        </Box>

        {/* Custom Word Cloud */}
        <Box
          ref={containerRef}
          sx={{
            height: 400,
            position: 'relative',
            border: '1px solid #e0e0e0',
            borderRadius: 1,
            p: 2,
            overflow: 'hidden',
            bgcolor: 'background.default',
          }}
        >
          {wordPositions.map(({ word, x, y, size }, index) => (
            <Tooltip
              key={`${word.value}-${index}`}
              title={`${word.value}: ${word.count} occurrences`}
              arrow
            >
              <Box
                component="span"
                onClick={() => handleWordClick(word)}
                sx={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  fontSize: size,
                  color: COLORS[index % COLORS.length],
                  fontWeight: 'medium',
                  cursor: 'pointer',
                  opacity: 0.9,
                  transition: 'all 0.2s',
                  '&:hover': {
                    opacity: 1,
                    transform: 'scale(1.1)',
                    zIndex: 1000,
                  },
                  whiteSpace: 'nowrap',
                  userSelect: 'none',
                }}
              >
                {word.value}
              </Box>
            </Tooltip>
          ))}
        </Box>

        {/* Word List */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Top 20 Words:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', maxHeight: 100, overflowY: 'auto', p: 1 }}>
            {processWords.slice(0, 20).map((word, index) => (
              <Tooltip
                key={index}
                title={`Frequency: ${word.count}`}
                arrow
              >
                <Chip
                  label={`${word.value} (${word.count})`}
                  size="small"
                  sx={{
                    fontSize: 10 + Math.min(20, word.count) / 2,
                    bgcolor: COLORS[index % COLORS.length],
                    color: 'white',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    },
                  }}
                  onClick={() => handleWordClick(word)}
                />
              </Tooltip>
            ))}
          </Box>
        </Box>

        {/* Statistics */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Statistics:
          </Typography>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Average Frequency
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {(processWords.reduce((sum, w) => sum + w.count, 0) / processWords.length).toFixed(2)}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Median Frequency
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {processWords.length > 0 
                  ? processWords[Math.floor(processWords.length / 2)]?.count || 0
                  : 0}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Unique/Total Ratio
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {((processWords.length / processWords.reduce((sum, w) => sum + w.count, 0)) * 100).toFixed(1)}%
              </Typography>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default WordCloud;