import React, { useEffect, useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Button,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Tooltip,
  Stack,
  Divider,
  LinearProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface Reflection {
  _id: string;
  text: string;
  emotionLabel: string;
  sentiment: string;
  tags: string[];
  date: string;
  metadata?: {
    summary?: string;
    themes?: string[];
    triggers?: string[];
    insights?: string[];
    suggestions?: string[];
    riskLevel?: string;
    followUpPrompt?: string;
  };
}

const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const History: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmotion, setFilterEmotion] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedReflection, setSelectedReflection] = useState<Reflection | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [totalReflections, setTotalReflections] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const emotions = [
    'all',
    'joy',
    'sadness',
    'anger',
    'fear',
    'surprise',
    'love',
    'neutral',
    'stress',
    'anxiety',
    'unavailable',
  ];

  const fetchReflections = async () => {
    try {
      setIsFetching(true);
      const token = localStorage.getItem('token');

      const params = new URLSearchParams();
      params.set('page', String(page + 1));
      params.set('limit', String(rowsPerPage));
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (filterEmotion !== 'all') params.set('emotion', filterEmotion);

      const response = await fetch(
        `${API_BASE_URL}/reflections?${params.toString()}`,
        {
          method: 'GET',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: 'no-store',
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json?.error || json?.message || 'Failed to fetch reflections');
      }

      const items =
        json?.data?.data ||
        json?.data?.items ||
        json?.data?.reflections ||
        json?.data ||
        [];

      const total =
        json?.data?.pagination?.total ||
        items.length ||
        0;

      setReflections(Array.isArray(items) ? items : []);
      setTotalReflections(total);
    } catch (error: any) {
      console.error('❌ Failed to fetch reflections:', error);
      toast.error(error?.message || 'Failed to fetch');
      setReflections([]);
      setTotalReflections(0);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchReflections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, filterEmotion]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      fetchReflections();
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const handleSelectRow = (id: string) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleSelectAllRows = () => {
    if (selectedRows.length === reflections.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(reflections.map((r) => r._id));
    }
  };

  const deleteReflectionRequest = async (id: string) => {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/reflections/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data?.error || data?.message || 'Failed to delete reflection');
    }

    return data;
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      for (const id of selectedRows) {
        await deleteReflectionRequest(id);
      }

      toast.success(`Deleted ${selectedRows.length} reflection(s)`);
      setSelectedRows([]);
      setDeleteDialogOpen(false);
      fetchReflections();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete reflections');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return 'Invalid date';
    }
  };

  if (isLoading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h3" fontWeight="bold" gutterBottom>
        Reflection History
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Browse, search, and review your reflections with AI analysis details.
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search reflections..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Emotion</InputLabel>
          <Select
            value={filterEmotion}
            label="Emotion"
            onChange={(e) => setFilterEmotion(e.target.value)}
          >
            {emotions.map((emotion) => (
              <MenuItem key={emotion} value={emotion}>
                {emotion}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchReflections}
        >
          Refresh
        </Button>

        {selectedRows.length > 0 && (
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => setDeleteDialogOpen(true)}
          >
            Delete Selected
          </Button>
        )}
      </Box>

      {isFetching && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress />
        </Box>
      )}

      {reflections.length === 0 ? (
        <Alert severity="info">No reflections found.</Alert>
      ) : (
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedRows.length === reflections.length && reflections.length > 0}
                      indeterminate={
                        selectedRows.length > 0 && selectedRows.length < reflections.length
                      }
                      onChange={handleSelectAllRows}
                    />
                  </TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Reflection</TableCell>
                  <TableCell>Emotion</TableCell>
                  <TableCell>Sentiment</TableCell>
                  <TableCell>Risk</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {reflections.map((reflection) => (
                  <TableRow key={reflection._id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedRows.includes(reflection._id)}
                        onChange={() => handleSelectRow(reflection._id)}
                      />
                    </TableCell>
                    <TableCell>{formatDate(reflection.date)}</TableCell>
                    <TableCell sx={{ maxWidth: 320 }}>
                      <Typography variant="body2" noWrap>
                        {reflection.text}
                      </Typography>
                      {reflection.metadata?.summary && (
                        <Typography variant="caption" color="text.secondary">
                          {reflection.metadata.summary}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip label={reflection.emotionLabel} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label={reflection.sentiment} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={reflection.metadata?.riskLevel || 'low'}
                        size="small"
                        color={
                          reflection.metadata?.riskLevel === 'high'
                            ? 'error'
                            : reflection.metadata?.riskLevel === 'moderate'
                            ? 'warning'
                            : 'success'
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="View details">
                        <IconButton
                          onClick={() => {
                            setSelectedReflection(reflection);
                            setDetailDialogOpen(true);
                          }}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalReflections}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </Paper>
      )}

      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Reflection Details</DialogTitle>
        <DialogContent dividers>
          {selectedReflection && (
            <Box>
              <Typography variant="body1" paragraph>
                {selectedReflection.text}
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                <Chip label={`Emotion: ${selectedReflection.emotionLabel}`} />
                <Chip label={`Sentiment: ${selectedReflection.sentiment}`} variant="outlined" />
                <Chip
                  label={`Risk: ${selectedReflection.metadata?.riskLevel || 'low'}`}
                  color={
                    selectedReflection.metadata?.riskLevel === 'high'
                      ? 'error'
                      : selectedReflection.metadata?.riskLevel === 'moderate'
                      ? 'warning'
                      : 'success'
                  }
                />
              </Stack>

              {selectedReflection.tags?.length > 0 && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Tags
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    {selectedReflection.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" />
                    ))}
                  </Stack>
                </>
              )}

              <Divider sx={{ my: 2 }} />

              {selectedReflection.metadata?.summary && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Summary
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {selectedReflection.metadata.summary}
                  </Typography>
                </>
              )}

              {selectedReflection.metadata?.themes?.length ? (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Themes
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    {selectedReflection.metadata.themes.map((item) => (
                      <Chip key={item} label={item} size="small" color="primary" variant="outlined" />
                    ))}
                  </Stack>
                </>
              ) : null}

              {selectedReflection.metadata?.triggers?.length ? (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Triggers
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    {selectedReflection.metadata.triggers.map((item) => (
                      <Chip key={item} label={item} size="small" color="warning" variant="outlined" />
                    ))}
                  </Stack>
                </>
              ) : null}

              {selectedReflection.metadata?.insights?.length ? (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Insights
                  </Typography>
                  <Stack spacing={1} sx={{ mb: 2 }}>
                    {selectedReflection.metadata.insights.map((item, idx) => (
                      <Typography key={idx} variant="body2">
                        • {item}
                      </Typography>
                    ))}
                  </Stack>
                </>
              ) : null}

              {selectedReflection.metadata?.suggestions?.length ? (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Suggestions
                  </Typography>
                  <Stack spacing={1} sx={{ mb: 2 }}>
                    {selectedReflection.metadata.suggestions.map((item, idx) => (
                      <Typography key={idx} variant="body2">
                        • {item}
                      </Typography>
                    ))}
                  </Stack>
                </>
              ) : null}

              {selectedReflection.metadata?.followUpPrompt && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Follow-up Prompt
                  </Typography>
                  <Typography variant="body2">
                    {selectedReflection.metadata.followUpPrompt}
                  </Typography>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Reflections</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete {selectedRows.length} reflection(s)?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default History;