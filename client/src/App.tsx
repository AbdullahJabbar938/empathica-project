// client/src/App.tsx
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Chip,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
  Paper,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Dashboard as DashboardIcon,
  MenuBook as JournalIcon,
  History as HistoryIcon,
  Lightbulb as InsightsIcon,
  LocalHospital as ResourcesIcon,
  Person as ProfileIcon,
  Login as LoginIcon,
  PersonAdd as RegisterIcon,
  Logout as LogoutIcon,
  Info as InfoIcon,
  Home as HomeIcon,
  Help as HelpIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';

import ProtectedRoute from './components/ProtectedRoute';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { checkAuth, logout } from './store/slices/authSlice';

// Lazy-loaded pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Journal = lazy(() => import('./pages/Journal'));
const Insights = lazy(() => import('./pages/Insights'));
const Resources = lazy(() => import('./pages/Resources'));
const Profile = lazy(() => import('./pages/Profile'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

// Keep History import flexible in case your filename differs by case
const History = lazy(async () => {
  try {
    return await import('./pages/history');
  } catch {
    return await import('./pages/history');
  }
});

// Simple informational pages
const LandingPage = () => (
  <Container sx={{ py: 6 }}>
    <Typography variant="h3" fontWeight="bold" gutterBottom>
      Welcome to Empathica
    </Typography>
    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760 }}>
      Empathica is your emotional wellness platform for journaling, reflection,
      insights, and support resources. Your data is now connected to the real backend
      instead of demo-only content.
    </Typography>
  </Container>
);

const About = () => (
  <Container sx={{ py: 6 }}>
    <Typography variant="h4" gutterBottom>
      About
    </Typography>
    <Typography color="text.secondary">
      Empathica helps students track reflections, understand patterns, and access supportive resources.
    </Typography>
  </Container>
);

const Help = () => (
  <Container sx={{ py: 6 }}>
    <Typography variant="h4" gutterBottom>
      Help
    </Typography>
    <Typography color="text.secondary">
      If something is not working, start by checking your backend, database, and API health endpoint.
    </Typography>
  </Container>
);

const Privacy = () => (
  <Container sx={{ py: 6 }}>
    <Typography variant="h4" gutterBottom>
      Privacy Policy
    </Typography>
    <Typography color="text.secondary">
      Your reflections and account data are private and should only be available to authorized users.
    </Typography>
  </Container>
);

const Terms = () => (
  <Container sx={{ py: 6 }}>
    <Typography variant="h4" gutterBottom>
      Terms of Service
    </Typography>
    <Typography color="text.secondary">
      Empathica is intended for wellness support and educational use. It is not a replacement for emergency care.
    </Typography>
  </Container>
);

const PageLoading = () => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh',
      gap: 2,
    }}
  >
    <CircularProgress size={56} thickness={4} />
    <Typography variant="h6" color="text.secondary">
      Loading...
    </Typography>
  </Box>
);

const Navigation: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);

  const publicItems = useMemo(
    () => [
      { path: '/', label: 'Home', icon: <HomeIcon /> },
      { path: '/about', label: 'About', icon: <InfoIcon /> },
      { path: '/resources', label: 'Resources', icon: <ResourcesIcon /> },
      { path: '/help', label: 'Help', icon: <HelpIcon /> },
    ],
    []
  );

  const privateItems = useMemo(
    () => [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/journal', label: 'Journal', icon: <JournalIcon /> },
      { path: '/history', label: 'History', icon: <HistoryIcon /> },
      { path: '/insights', label: 'Insights', icon: <InsightsIcon /> },
      { path: '/resources', label: 'Resources', icon: <ResourcesIcon /> },
      { path: '/profile', label: 'Profile', icon: <ProfileIcon /> },
    ],
    []
  );

  const items = isAuthenticated ? privateItems : publicItems;

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setProfileAnchor(null);
    navigate('/login', { replace: true });
  };

  const getInitials = () => {
    if (!user?.name) return '?';
    const parts = user.name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
    }
    return user.name[0]?.toUpperCase() || '?';
  };

  const navButtons = (
    <>
      {items.map((item) => {
        const active = location.pathname === item.path;
        return (
          <Button
            key={item.path}
            component={Link}
            to={item.path}
            color="inherit"
            startIcon={item.icon}
            sx={{
              textTransform: 'none',
              backgroundColor: active ? 'rgba(255,255,255,0.12)' : 'transparent',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.18)',
              },
              borderRadius: 2,
              px: 1.5,
            }}
          >
            {item.label}
          </Button>
        );
      })}
    </>
  );

  return (
    <>
      <AppBar position="sticky">
        <Toolbar sx={{ gap: 2 }}>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}

          <Typography
            component={Link}
            to={isAuthenticated ? '/dashboard' : '/'}
            variant="h6"
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            Empathica
          </Typography>

          {!isMobile && <Box sx={{ display: 'flex', gap: 1, flex: 1 }}>{navButtons}</Box>}

          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
            {isAuthenticated && user ? (
              <>
                <Chip
                  size="small"
                  label={`🔥 ${user.streak || 0} streak`}
                  color="warning"
                  variant="filled"
                />
                <IconButton color="inherit" onClick={(e) => setProfileAnchor(e.currentTarget)}>
                  <Avatar sx={{ width: 34, height: 34 }}>{getInitials()}</Avatar>
                </IconButton>
                <Menu
                  anchorEl={profileAnchor}
                  open={Boolean(profileAnchor)}
                  onClose={() => setProfileAnchor(null)}
                >
                  <MenuItem
                    onClick={() => {
                      setProfileAnchor(null);
                      navigate('/profile');
                    }}
                  >
                    <ListItemIcon>
                      <ProfileIcon fontSize="small" />
                    </ListItemIcon>
                    Profile
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button component={Link} to="/login" color="inherit" startIcon={<LoginIcon />}>
                  Login
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="outlined"
                  color="inherit"
                  startIcon={<RegisterIcon />}
                  sx={{ borderColor: 'rgba(255,255,255,0.5)' }}
                >
                  Register
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 280 } }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Empathica
            </Typography>
            <IconButton onClick={() => setDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          {isAuthenticated && user && (
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography fontWeight="bold">{user.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            </Paper>
          )}

          <List>
            {items.map((item) => (
              <ListItemButton
                key={item.path}
                component={Link}
                to={item.path}
                onClick={() => setDrawerOpen(false)}
                selected={location.pathname === item.path}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          {!isAuthenticated ? (
            <List>
              <ListItemButton component={Link} to="/login" onClick={() => setDrawerOpen(false)}>
                <ListItemIcon>
                  <LoginIcon />
                </ListItemIcon>
                <ListItemText primary="Login" />
              </ListItemButton>
              <ListItemButton component={Link} to="/register" onClick={() => setDrawerOpen(false)}>
                <ListItemIcon>
                  <RegisterIcon />
                </ListItemIcon>
                <ListItemText primary="Register" />
              </ListItemButton>
            </List>
          ) : (
            <List>
              <ListItemButton
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/profile');
                }}
              >
                <ListItemIcon>
                  <ProfileIcon />
                </ListItemIcon>
                <ListItemText primary="Profile" />
              </ListItemButton>
              <ListItemButton
                onClick={() => {
                  setDrawerOpen(false);
                  handleLogout();
                }}
              >
                <ListItemIcon>
                  <LogoutIcon />
                </ListItemIcon>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </List>
          )}

          <Divider sx={{ my: 2 }} />

          <List>
            <ListItemButton component={Link} to="/privacy" onClick={() => setDrawerOpen(false)}>
              <ListItemIcon>
                <SecurityIcon />
              </ListItemIcon>
              <ListItemText primary="Privacy" />
            </ListItemButton>
            <ListItemButton component={Link} to="/terms" onClick={() => setDrawerOpen(false)}>
              <ListItemIcon>
                <InfoIcon />
              </ListItemIcon>
              <ListItemText primary="Terms" />
            </ListItemButton>
            <ListItemButton component={Link} to="/help" onClick={() => setDrawerOpen(false)}>
              <ListItemIcon>
                <HelpIcon />
              </ListItemIcon>
              <ListItemText primary="Help" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>
    </>
  );
};

const AppShell: React.FC = () => {
  const dispatch = useAppDispatch();
  const { token, initialized } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!initialized && token) {
      dispatch(checkAuth());
    }
  }, [dispatch, initialized, token]);

  return (
    <>
      <Navigation />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/help" element={<Help />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/resources" element={<Resources />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/journal"
            element={
              <ProtectedRoute>
                <Journal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insights"
            element={
              <ProtectedRoute>
                <Insights />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
};

const App: React.FC = () => {
  return <AppShell />;
};

export default App;