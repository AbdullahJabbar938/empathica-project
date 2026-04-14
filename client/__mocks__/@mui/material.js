const React = require('react');

// Helper to filter out MUI-specific props that shouldn't be on DOM elements
const filterMuiProps = (props) => {
  const { 
    justifyContent, alignItems, display, minHeight, 
    flexDirection, sx, ...rest 
  } = props;
  
  // Convert MUI props to inline styles if needed
  const style = {
    display: display || 'block',
    justifyContent,
    alignItems,
    minHeight,
    flexDirection,
  };
  
  // Filter out undefined style properties
  Object.keys(style).forEach(key => {
    if (style[key] === undefined) {
      delete style[key];
    }
  });
  
  return { style, ...rest };
};

// Create mock components
const MockComponent = (name) => ({ children, ...props }) => {
  const filteredProps = filterMuiProps(props);
  return React.createElement('div', { 
    'data-testid': `mock-${name.toLowerCase()}`,
    ...filteredProps
  }, children);
};

const CircularProgress = (props) => {
  const filteredProps = filterMuiProps(props);
  return React.createElement('div', { 
    'data-testid': filteredProps['data-testid'] || 'mock-CircularProgress',
    ...filteredProps
  });
};

const Box = ({ children, ...props }) => {
  const filteredProps = filterMuiProps(props);
  return React.createElement('div', { 
    'data-testid': filteredProps['data-testid'] || 'mock-box',
    ...filteredProps
  }, children);
};

module.exports = {
  Box,
  CircularProgress,
  Container: MockComponent('Container'),
  Paper: MockComponent('Paper'),
  TextField: ({ label, ...props }) => {
    const filteredProps = filterMuiProps(props);
    return React.createElement('input', { 
      placeholder: label,
      'data-testid': 'textfield',
      ...filteredProps
    });
  },
  Button: ({ children, ...props }) => {
    const filteredProps = filterMuiProps(props);
    return React.createElement('button', { 
      'data-testid': 'button',
      ...filteredProps
    }, children);
  },
  Typography: MockComponent('Typography'),
  Avatar: MockComponent('Avatar'),
  Grid: MockComponent('Grid'),
  Link: MockComponent('Link'),
  InputAdornment: MockComponent('InputAdornment'),
  IconButton: ({ children, ...props }) => {
    const filteredProps = filterMuiProps(props);
    return React.createElement('button', { 
      'data-testid': 'iconbutton',
      ...filteredProps
    }, children);
  },
  createTheme: () => ({}),
  ThemeProvider: ({ children }) => children,
  CssBaseline: ({ children }) => children,
  useTheme: () => ({}),
};