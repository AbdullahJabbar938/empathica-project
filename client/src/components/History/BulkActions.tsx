import React from 'react';
import { Paper } from '@mui/material';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Typography,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Archive as ArchiveIcon,
  MoreVert as MoreVertIcon,
  Label as LabelIcon,
} from '@mui/icons-material';

interface BulkActionsProps {
  selectedCount: number;
  onDelete: () => void;
  onExport: (format: 'csv' | 'json') => void;
  onArchive: () => void;
  onTag: () => void;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  onDelete,
  onExport,
  onArchive,
  onTag,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleExportCSV = () => {
    onExport('csv');
    handleMenuClose();
  };

  const handleExportJSON = () => {
    onExport('json');
    handleMenuClose();
  };

  if (selectedCount === 0) return null;

  return (
    <Box
      sx={{
        position: 'sticky',
        bottom: 16,
        left: 0,
        right: 0,
        zIndex: 10,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          borderRadius: 2,
          minWidth: 300,
          maxWidth: '90%',
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
          {selectedCount} selected
        </Typography>

        <Divider orientation="vertical" flexItem />

        <Tooltip title="Delete">
          <IconButton
            color="error"
            size="small"
            onClick={onDelete}
          >
            <DeleteIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Archive">
          <IconButton
            color="warning"
            size="small"
            onClick={onArchive}
          >
            <ArchiveIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Add Tag">
          <IconButton
            color="info"
            size="small"
            onClick={onTag}
          >
            <LabelIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="More Actions">
          <IconButton
            size="small"
            onClick={handleMenuClick}
          >
            <MoreVertIcon />
          </IconButton>
        </Tooltip>

        {/* More Actions Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleExportCSV}>
            <DownloadIcon sx={{ mr: 1, fontSize: 16 }} />
            Export as CSV
          </MenuItem>
          <MenuItem onClick={handleExportJSON}>
            <DownloadIcon sx={{ mr: 1, fontSize: 16 }} />
            Export as JSON
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleMenuClose}>
            <ShareIcon sx={{ mr: 1, fontSize: 16 }} />
            Share Selected
          </MenuItem>
        </Menu>
      </Paper>
    </Box>
  );
};

export default BulkActions;