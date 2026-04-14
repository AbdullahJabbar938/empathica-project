// src/components/common/Accessibility.tsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Slider,
  Divider,
  Alert,
} from '@mui/material';

interface AccessibilityState {
  fontSize: number;
  highContrast: boolean;
  reducedMotion: boolean;
  dyslexiaFont: boolean;
  grayscale: boolean;
  lineHeight: number;
  letterSpacing: number;
}

export const AccessibilityToolbar: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AccessibilityState>(() => {
    const saved = localStorage.getItem('empathica_accessibility_settings');
    return saved ? JSON.parse(saved) : {
      fontSize: 16,
      highContrast: false,
      reducedMotion: false,
      dyslexiaFont: false,
      grayscale: false,
      lineHeight: 1.5,
      letterSpacing: 0,
    };
  });

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('empathica_accessibility_settings', JSON.stringify(settings));
    applyAccessibilitySettings();
  }, [settings]);

  const applyAccessibilitySettings = () => {
    const root = document.documentElement;
    
    // Apply font size
    root.style.fontSize = `${settings.fontSize}px`;
    
    // Apply contrast mode
    if (settings.highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
    
    // Apply reduced motion
    if (settings.reducedMotion) {
      document.body.classList.add('reduced-motion');
    } else {
      document.body.classList.remove('reduced-motion');
    }
    
    // Apply dyslexia-friendly font
    if (settings.dyslexiaFont) {
      document.body.classList.add('dyslexia-font');
    } else {
      document.body.classList.remove('dyslexia-font');
    }
    
    // Apply grayscale
    if (settings.grayscale) {
      document.body.classList.add('grayscale');
    } else {
      document.body.classList.remove('grayscale');
    }
    
    // Apply line height
    root.style.setProperty('--line-height', settings.lineHeight.toString());
    
    // Apply letter spacing
    root.style.setProperty('--letter-spacing', `${settings.letterSpacing}px`);
  };

  const handleFontSizeChange = (value: number) => {
    setSettings(prev => ({ ...prev, fontSize: value }));
  };

  const toggleSetting = (setting: keyof AccessibilityState) => {
    setSettings(prev => ({ ...prev, [setting]: !prev[setting] }));
  };

  const handleLineHeightChange = (value: number) => {
    setSettings(prev => ({ ...prev, lineHeight: value }));
  };

  const handleLetterSpacingChange = (value: number) => {
    setSettings(prev => ({ ...prev, letterSpacing: value }));
  };

  const resetSettings = () => {
    setSettings({
      fontSize: 16,
      highContrast: false,
      reducedMotion: false,
      dyslexiaFont: false,
      grayscale: false,
      lineHeight: 1.5,
      letterSpacing: 0,
    });
  };

  const skipToContent = () => {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.focus();
      mainContent.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Skip to main content link */}
      <Button
        sx={{
          position: 'absolute',
          top: -40,
          left: 0,
          bgcolor: 'primary.main',
          color: 'white',
          zIndex: 9999,
          '&:focus': {
            top: 0,
            outline: '3px solid #ff6b6b',
            outlineOffset: '2px',
          },
        }}
        onClick={skipToContent}
      >
        Skip to main content
      </Button>

      {/* Accessibility toolbar */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 1000,
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 3,
          p: 1,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 1,
          border: '1px solid',
          borderColor: 'divider',
        }}
        role="toolbar"
        aria-label="Accessibility options"
      >
        <Tooltip title="Increase text size">
          <IconButton
            onClick={() => handleFontSizeChange(settings.fontSize + 2)}
            aria-label="Increase text size"
            size="small"
            disabled={settings.fontSize >= 24}
          >
            <Typography variant="h6">A+</Typography>
          </IconButton>
        </Tooltip>

        <Tooltip title="Decrease text size">
          <IconButton
            onClick={() => handleFontSizeChange(settings.fontSize - 2)}
            aria-label="Decrease text size"
            size="small"
            disabled={settings.fontSize <= 12}
          >
            <Typography variant="h6">A-</Typography>
          </IconButton>
        </Tooltip>

        <Divider orientation={isMobile ? 'horizontal' : 'vertical'} flexItem />

        <Tooltip title={settings.highContrast ? 'Disable high contrast' : 'Enable high contrast'}>
          <IconButton
            onClick={() => toggleSetting('highContrast')}
            aria-label="Toggle high contrast"
            size="small"
            color={settings.highContrast ? 'primary' : 'default'}
          >
            <Typography variant="h6">C</Typography>
          </IconButton>
        </Tooltip>

        <Tooltip title={settings.dyslexiaFont ? 'Use default font' : 'Use dyslexia-friendly font'}>
          <IconButton
            onClick={() => toggleSetting('dyslexiaFont')}
            aria-label="Toggle dyslexia-friendly font"
            size="small"
            color={settings.dyslexiaFont ? 'primary' : 'default'}
          >
            <Typography variant="h6">D</Typography>
          </IconButton>
        </Tooltip>

        <Divider orientation={isMobile ? 'horizontal' : 'vertical'} flexItem />

        <Tooltip title="Accessibility settings">
          <IconButton
            onClick={() => setSettingsOpen(true)}
            aria-label="Open accessibility settings"
            size="small"
          >
            <Typography variant="h6">⚙️</Typography>
          </IconButton>
        </Tooltip>
      </Box>

      {/* Accessibility settings dialog */}
      <Dialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Accessibility Settings</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            These settings will be saved for your next visit
          </Alert>

          <Box sx={{ mb: 3 }}>
            <Typography gutterBottom>
              Font Size: {settings.fontSize}px
            </Typography>
            <Slider
              value={settings.fontSize}
              onChange={(_, value) => handleFontSizeChange(value as number)}
              min={12}
              max={24}
              step={1}
              valueLabelDisplay="auto"
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography gutterBottom>
              Line Height: {settings.lineHeight.toFixed(1)}
            </Typography>
            <Slider
              value={settings.lineHeight}
              onChange={(_, value) => handleLineHeightChange(value as number)}
              min={1.2}
              max={2.5}
              step={0.1}
              valueLabelDisplay="auto"
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography gutterBottom>
              Letter Spacing: {settings.letterSpacing}px
            </Typography>
            <Slider
              value={settings.letterSpacing}
              onChange={(_, value) => handleLetterSpacingChange(value as number)}
              min={0}
              max={2}
              step={0.1}
              valueLabelDisplay="auto"
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.highContrast}
                  onChange={() => toggleSetting('highContrast')}
                />
              }
              label="High Contrast Mode"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.reducedMotion}
                  onChange={() => toggleSetting('reducedMotion')}
                />
              }
              label="Reduced Motion"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.dyslexiaFont}
                  onChange={() => toggleSetting('dyslexiaFont')}
                />
              }
              label="Dyslexia-Friendly Font"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.grayscale}
                  onChange={() => toggleSetting('grayscale')}
                />
              }
              label="Grayscale Mode"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={resetSettings} color="warning">
            Reset to Defaults
          </Button>
          <Button onClick={() => setSettingsOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

// Accessibility utility functions
export class AccessibilityUtils {
  static isFocusable(element: HTMLElement): boolean {
    if (element.tabIndex < 0) return false;
    if (element.getAttribute('disabled')) return false;
    if (element.getAttribute('aria-disabled') === 'true') return false;
    if (element.style.visibility === 'hidden') return false;
    if (element.style.display === 'none') return false;
    return true;
  }

  static getFocusableElements(container?: HTMLElement): HTMLElement[] {
    const elements = (container || document).querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    return Array.from(elements).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && this.isFocusable(el)
    );
  }

  static trapFocus(container: HTMLElement, event: KeyboardEvent) {
    if (event.key !== 'Tab') return;

    const focusableElements = this.getFocusableElements(container);
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  static announceToScreenReader(message: string) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }
}

// CSS for accessibility features
export const accessibilityStyles = `
  /* High contrast mode */
  .high-contrast {
    --primary-color: #000000;
    --secondary-color: #FFFFFF;
    --text-color: #FFFFFF;
    --background-color: #000000;
    --border-color: #FFFFFF;
  }
  
  .high-contrast * {
    background-color: var(--background-color) !important;
    color: var(--text-color) !important;
    border-color: var(--border-color) !important;
  }
  
  .high-contrast a {
    color: #FFFF00 !important;
    text-decoration: underline !important;
  }
  
  .high-contrast button {
    border: 2px solid var(--border-color) !important;
  }
  
  .high-contrast input,
  .high-contrast textarea,
  .high-contrast select {
    border: 2px solid var(--border-color) !important;
    background-color: var(--background-color) !important;
    color: var(--text-color) !important;
  }
  
  /* Reduced motion */
  .reduced-motion *,
  .reduced-motion *::before,
  .reduced-motion *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  /* Dyslexia-friendly font */
  .dyslexia-font {
    font-family: 'OpenDyslexic', 'Comic Sans MS', sans-serif !important;
  }
  
  /* Grayscale mode */
  .grayscale {
    filter: grayscale(100%) !important;
  }
  
  /* Screen reader only */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  
  /* Focus styles */
  *:focus {
    outline: 3px solid #4D90FE !important;
    outline-offset: 2px !important;
  }
  
  /* Custom line height and letter spacing */
  :root {
    --line-height: 1.5;
    --letter-spacing: 0px;
  }
  
  body {
    line-height: var(--line-height) !important;
    letter-spacing: var(--letter-spacing) !important;
  }
`;