import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  IconButton,
  LinearProgress,
  Divider,
  Stack,
} from '@mui/material';
import {
  Send as SendIcon,
  Clear as ClearIcon,
  Psychology as PsychologyIcon,
  Analytics as AnalyticsIcon,
  Mood as MoodIcon,
  AutoAwesome as AutoAwesomeIcon,
  CheckCircle as CheckCircleIcon,
  Restore as RestoreIcon,
  EditNote as EditNoteIcon,
} from '@mui/icons-material';
import { useAnalyzeTextMutation } from '../services/analysisService';
import { useCreateReflectionMutation } from '../services/api';
import { useAppSelector } from '../store/hooks';
import toast from 'react-hot-toast';

const MIN_WORDS = 5;
const MIN_CHARS = 30;
const MAX_WORDS = 1200;

const Journal: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);

  const userDraftKey = useMemo(() => {
    if (user?._id) return `empathica_journal_draft_${user._id}`;
    if (user?.email) return `empathica_journal_draft_${user.email}`;
    return 'empathica_journal_draft_guest';
  }, [user]);

  const [text, setText] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [wordCount, setWordCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const [draftLoaded, setDraftLoaded] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>('');
  const [showDraftRecovered, setShowDraftRecovered] = useState(false);

  const [createReflection, { isLoading: isSaving }] =
    useCreateReflectionMutation();
  const [analyzeText, { isLoading: isAnalyzing }] =
    useAnalyzeTextMutation();

  const calculateWordCount = useCallback((value: string) => {
    const words = value.trim().split(/\s+/).filter(Boolean);
    setWordCount(words.length);
  }, []);

  const validateReflection = useCallback((value: string) => {
    const trimmed = value.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);

    if (!trimmed) {
      return 'Please write something about your thoughts or feelings.';
    }

    if (trimmed.length < MIN_CHARS) {
      return `Please write at least ${MIN_CHARS} characters.`;
    }

    if (words.length < MIN_WORDS) {
      return `Please write at least ${MIN_WORDS} words.`;
    }

    if (words.length > MAX_WORDS) {
      return `Your reflection is too long. Please keep it under ${MAX_WORDS} words.`;
    }

    return '';
  }, []);

  const saveDraftToLocal = useCallback(
    (draftText: string, draftTags: string[]) => {
      try {
        const payload = {
          text: draftText,
          tags: draftTags,
          savedAt: new Date().toISOString(),
          userId: user?._id || null,
          userEmail: user?.email || null,
        };

        localStorage.setItem(userDraftKey, JSON.stringify(payload));
        setLastSavedAt(payload.savedAt);
      } catch (error) {
        console.error('Failed to save journal draft locally:', error);
      }
    },
    [userDraftKey, user]
  );

  const clearDraftFromLocal = useCallback(() => {
    try {
      localStorage.removeItem(userDraftKey);
      setLastSavedAt('');
    } catch (error) {
      console.error('Failed to clear journal draft:', error);
    }
  }, [userDraftKey]);

  const isDuplicateEntry = useCallback(() => {
    try {
      const previous = localStorage.getItem(`last_saved_reflection_${user?._id || user?.email || 'guest'}`);
      if (!previous) return false;
      return previous === text.trim();
    } catch {
      return false;
    }
  }, [text, user]);

  useEffect(() => {
    setDraftLoaded(false);
    setText('');
    setTags([]);
    setCurrentTag('');
    setAnalysis(null);
    setWordCount(0);
    setLastSavedAt('');
    setShowDraftRecovered(false);
    setErrorMessage('');

    try {
      const rawDraft = localStorage.getItem(userDraftKey);

      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        const savedText = typeof parsed?.text === 'string' ? parsed.text : '';
        const savedTags = Array.isArray(parsed?.tags) ? parsed.tags : [];
        const savedAt = typeof parsed?.savedAt === 'string' ? parsed.savedAt : '';

        if (savedText.trim() || savedTags.length > 0) {
          setText(savedText);
          setTags(savedTags);
          calculateWordCount(savedText);
          setLastSavedAt(savedAt);
          setShowDraftRecovered(true);
          setErrorMessage(validateReflection(savedText));
        }
      }
    } catch (error) {
      console.error('Failed to restore journal draft:', error);
    } finally {
      setDraftLoaded(true);
    }
  }, [userDraftKey, calculateWordCount, validateReflection]);

  useEffect(() => {
    if (!draftLoaded) return;

    const timer = setTimeout(() => {
      if (text.trim() || tags.length > 0) {
        saveDraftToLocal(text, tags);
      } else {
        clearDraftFromLocal();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [text, tags, draftLoaded, saveDraftToLocal, clearDraftFromLocal]);

  const handleTextChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const newText = e.target.value;
    setText(newText);
    calculateWordCount(newText);

    const validationError = validateReflection(newText);
    setErrorMessage(validationError);

    if (newText.trim().length < 10) {
      setAnalysis(null);
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (text.trim().length < 10) return;

    try {
      const result = await analyzeText({ text }).unwrap();
      setAnalysis(result);
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      setAnalysis({
        emotion: 'unavailable',
        confidence: 0,
        sentiment: 'neutral',
        summary:
          'Live AI analysis is currently unavailable. Your reflection can still be saved normally.',
        advancedAIAvailable: false,
        fallbackReason: 'Quick analysis request failed.',
        error: true,
      });
    }
  }, [text, analyzeText]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim().length > 10 && !validateReflection(text)) {
        handleAnalyze();
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [text, handleAnalyze, validateReflection]);

  const handleAddTag = () => {
    const trimmedTag = currentTag.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setCurrentTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateReflection(text);
    if (validationError) {
      setErrorMessage(validationError);
      toast.error(validationError);
      return;
    }

    if (isDuplicateEntry()) {
      toast.error('This reflection looks like a duplicate of your last saved entry.');
      return;
    }

    try {
      const result: any = await createReflection({
        text: text.trim(),
        tags,
      }).unwrap();

      if (result?.analysis) {
        setAnalysis(result.analysis);
      }

      localStorage.setItem(
        `last_saved_reflection_${user?._id || user?.email || 'guest'}`,
        text.trim()
      );

      if (result?.analysis?.advancedAIAvailable === false) {
        toast.success(
          'Reflection saved. Advanced AI was unavailable, so a structured fallback analysis was used.'
        );
      } else {
        toast.success('Reflection saved successfully');
      }

      setText('');
      setTags([]);
      setCurrentTag('');
      setWordCount(0);
      setAnalysis(null);
      setShowDraftRecovered(false);
      setErrorMessage('');
      clearDraftFromLocal();
    } catch (error: any) {
      console.error('❌ Save failed:', error);
      toast.error(
        error?.data?.error || error?.data?.message || 'Failed to save reflection'
      );
    }
  };

  const handleClear = () => {
    if (!text.trim() && tags.length === 0) return;

    if (window.confirm('Clear your reflection draft?')) {
      setText('');
      setTags([]);
      setCurrentTag('');
      setAnalysis(null);
      setWordCount(0);
      setShowDraftRecovered(false);
      setErrorMessage('');
      clearDraftFromLocal();
    }
  };

  const emotionColors: Record<string, string> = {
    joy: '#10b981',
    sadness: '#3b82f6',
    anger: '#ef4444',
    fear: '#8b5cf6',
    surprise: '#f59e0b',
    love: '#ec4899',
    neutral: '#6b7280',
    stress: '#f97316',
    anxiety: '#8b5cf6',
    unavailable: '#9ca3af',
  };

  const emotion = analysis?.emotion || 'neutral';
  const confidence =
    typeof analysis?.confidence === 'number' ? analysis.confidence : 0;
  const sentiment = analysis?.sentiment || 'neutral';
  const summary = analysis?.summary || '';
  const emotionColor = emotionColors[emotion] || emotionColors.neutral;
  const advancedAIAvailable = analysis?.advancedAIAvailable === true;
  const fallbackReason = analysis?.fallbackReason || '';

  const formattedDraftTime = useMemo(() => {
    if (!lastSavedAt) return '';
    const date = new Date(lastSavedAt);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [lastSavedAt]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ mb: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
              >
                <Box>
                  <Typography variant="h4" gutterBottom>
                    Daily Reflection
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Write about your day, thoughts, and feelings. Your draft is autosaved locally for your account while you write, and the AI generates live emotional insights before you save.
                  </Typography>
                </Box>

                <Chip
                  icon={<EditNoteIcon />}
                  label="Per-user draft autosave enabled"
                  color="primary"
                  variant="outlined"
                />
              </Stack>
            </Box>

            {showDraftRecovered && (
              <Alert
                severity="info"
                icon={<RestoreIcon />}
                sx={{ mb: 2 }}
                onClose={() => setShowDraftRecovered(false)}
              >
                Your saved draft for this account was restored.
              </Alert>
            )}

            {lastSavedAt && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
                >
                  <CheckCircleIcon sx={{ fontSize: 14 }} />
                  Draft saved locally for this account
                  {formattedDraftTime ? ` at ${formattedDraftTime}` : ''}
                </Typography>
              </Box>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                multiline
                rows={12}
                value={text}
                onChange={handleTextChange}
                error={!!errorMessage}
                helperText={errorMessage || `${wordCount} words`}
                placeholder="How are you feeling today? What's on your mind? Write freely without judgment..."
                variant="outlined"
                disabled={isSaving}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                  },
                }}
              />

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 2,
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Typography variant="caption" color="text.secondary">
                    Words: {wordCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Characters: {text.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Draft status: {text.trim() || tags.length > 0 ? 'Saved locally' : 'Empty'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconButton
                    onClick={handleClear}
                    size="small"
                    disabled={isSaving}
                    sx={{ border: '1px solid', borderColor: 'divider' }}
                  >
                    <ClearIcon />
                  </IconButton>

                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={isSaving ? <CircularProgress size={20} /> : <SendIcon />}
                    disabled={isSaving || !!errorMessage || !text.trim()}
                    sx={{ borderRadius: 2 }}
                  >
                    {isSaving ? 'Saving...' : 'Save Reflection'}
                  </Button>
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Tags (optional)
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                  <TextField
                    size="small"
                    placeholder="Add tag..."
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    sx={{ minWidth: 220 }}
                  />
                  <Button variant="outlined" onClick={handleAddTag}>
                    Add
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {tags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      onDelete={() => handleRemoveTag(tag)}
                      size="small"
                    />
                  ))}
                </Box>
              </Box>
            </form>

            <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Typography
                variant="subtitle2"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <PsychologyIcon sx={{ mr: 1, fontSize: 16 }} />
                Tips for meaningful reflection
              </Typography>

              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    • Be honest and specific about feelings
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    • Focus on how events made you feel
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    • Notice patterns in your emotions
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    • Don&apos;t worry about grammar or length
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography
              variant="h6"
              gutterBottom
              sx={{ display: 'flex', alignItems: 'center' }}
            >
              <AnalyticsIcon sx={{ mr: 1 }} />
              AI Reflection Analysis
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Live emotion analysis appears while typing. Deeper structured insights appear after save.
            </Typography>

            {isAnalyzing && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 1, display: 'block' }}
                >
                  Running quick live analysis...
                </Typography>
              </Box>
            )}

            {analysis?.advancedAIAvailable === false && fallbackReason && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Advanced OpenAI analysis is currently unavailable. Structured fallback mode is being used.
                <br />
                <strong>Reason:</strong> {fallbackReason}
              </Alert>
            )}

            {analysis?.error && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {analysis.summary || 'Live AI analysis is currently unavailable.'}
              </Alert>
            )}

            {analysis ? (
              <Box>
                <Card
                  sx={{
                    mb: 2,
                    bgcolor: `${emotionColor}15`,
                    border: `1px solid ${emotionColor}30`,
                    borderRadius: 3,
                  }}
                >
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      Detected Emotion
                    </Typography>
                    <Typography variant="h5" sx={{ color: emotionColor }}>
                      {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Confidence: {Math.round(confidence * 100)}%
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={confidence * 100}
                      sx={{ mt: 1, height: 6, borderRadius: 3 }}
                    />
                  </CardContent>
                </Card>

                <Card sx={{ mb: 2, borderRadius: 3 }}>
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom>
                      Sentiment
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      {String(sentiment).toUpperCase()}
                    </Typography>
                    {summary && (
                      <>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="subtitle2" gutterBottom>
                          Summary
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {summary}
                        </Typography>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card sx={{ mt: 3, borderRadius: 3 }}>
                  <CardContent>
                    <Typography
                      variant="h6"
                      gutterBottom
                      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                      <AutoAwesomeIcon fontSize="small" />
                      Deep AI Insights
                    </Typography>

                    {!advancedAIAvailable && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        These insights were generated using structured fallback logic because OpenAI is currently unavailable.
                      </Typography>
                    )}

                    {analysis.themes?.length > 0 && (
                      <>
                        <Typography variant="subtitle2">Themes</Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                          {analysis.themes.map((t: string) => (
                            <Chip key={t} label={t} color="primary" size="small" />
                          ))}
                        </Stack>
                      </>
                    )}

                    {analysis.triggers?.length > 0 && (
                      <>
                        <Typography variant="subtitle2" sx={{ mt: 2 }}>
                          Triggers
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                          {analysis.triggers.map((t: string) => (
                            <Chip key={t} label={t} color="warning" size="small" />
                          ))}
                        </Stack>
                      </>
                    )}

                    {analysis.insights?.length > 0 && (
                      <>
                        <Typography variant="subtitle2" sx={{ mt: 2 }}>
                          Insights
                        </Typography>
                        {analysis.insights.map((i: string, idx: number) => (
                          <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                            • {i}
                          </Typography>
                        ))}
                      </>
                    )}

                    {analysis.suggestions?.length > 0 && (
                      <>
                        <Typography variant="subtitle2" sx={{ mt: 2 }}>
                          Suggestions
                        </Typography>
                        {analysis.suggestions.map((s: string, idx: number) => (
                          <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                            • {s}
                          </Typography>
                        ))}
                      </>
                    )}

                    {(analysis.riskLevel || analysis.followUpPrompt) && (
                      <Box sx={{ mt: 2 }}>
                        {analysis.riskLevel && (
                          <Chip
                            label={`Risk: ${analysis.riskLevel}`}
                            color={
                              analysis.riskLevel === 'high'
                                ? 'error'
                                : analysis.riskLevel === 'moderate'
                                ? 'warning'
                                : 'success'
                            }
                            sx={{ mb: analysis.followUpPrompt ? 2 : 0 }}
                          />
                        )}

                        {analysis.followUpPrompt && (
                          <>
                            <Typography variant="subtitle2">Follow-up</Typography>
                            <Typography variant="body2">
                              {analysis.followUpPrompt}
                            </Typography>
                          </>
                        )}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
            ) : (
              !isAnalyzing && (
                <Box sx={{ textAlign: 'center', py: 6, opacity: 0.75 }}>
                  <MoodIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    Start writing to see AI analysis
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Each account keeps its own local draft.
                  </Typography>
                </Box>
              )
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Journal;