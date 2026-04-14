import React from 'react';
import {
  ToggleButtonGroup,
  ToggleButton,
  Box,
  Typography,
} from '@mui/material';
import {
  School as SchoolIcon,
  Article as ArticleIcon,
  VideoLibrary as VideoIcon,
  Podcasts as PodcastIcon,
  SelfImprovement as ExerciseIcon,
  Psychology as ToolIcon,
  LocalHospital as HospitalIcon,
  Favorite as SelfCareIcon,
} from '@mui/icons-material';
import type { ResourceCategory } from '../../pages/Resources';

interface CategoryFilterProps {
  selectedCategory: ResourceCategory;
  onCategoryChange: (category: ResourceCategory) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onCategoryChange,
}) => {
  const categories = [
    { value: 'all' as ResourceCategory, label: 'All', icon: <SchoolIcon /> },
    { value: 'articles' as ResourceCategory, label: 'Articles', icon: <ArticleIcon /> },
    { value: 'videos' as ResourceCategory, label: 'Videos', icon: <VideoIcon /> },
    { value: 'podcasts' as ResourceCategory, label: 'Podcasts', icon: <PodcastIcon /> },
    { value: 'exercises' as ResourceCategory, label: 'Exercises', icon: <ExerciseIcon /> },
    { value: 'tools' as ResourceCategory, label: 'Tools', icon: <ToolIcon /> },
    { value: 'professional' as ResourceCategory, label: 'Professional', icon: <HospitalIcon /> },
    { value: 'self-care' as ResourceCategory, label: 'Self-Care', icon: <SelfCareIcon /> },
  ];

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
        Filter by Category
      </Typography>
      <ToggleButtonGroup
        value={selectedCategory}
        exclusive
        onChange={(_, value) => value && onCategoryChange(value)}
        size="small"
        sx={{
          flexWrap: 'wrap',
          gap: 0.5,
          '& .MuiToggleButtonGroup-grouped': {
            borderRadius: '20px !important',
            border: '1px solid !important',
            borderColor: 'divider',
            '&.Mui-selected': {
              borderColor: 'primary.main',
            },
          },
        }}
      >
        {categories.map((category) => (
          <ToggleButton 
            key={category.value} 
            value={category.value}
            sx={{
              px: 2,
              py: 1,
              borderRadius: 20,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {category.icon}
              {category.label}
            </Box>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
};

export default CategoryFilter;