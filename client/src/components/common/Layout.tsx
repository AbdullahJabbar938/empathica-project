import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Book as JournalIcon,
  History as HistoryIcon,
  Insights as InsightsIcon,
  School as ResourcesIcon,
  Person as ProfileIcon,
  ChevronLeft as ChevronLeftIcon,
  Psychology as PsychologyIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../../store/hooks';
import { useNavigate } from 'react-router-dom';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'Journal', icon: <JournalIcon />, path: '/journal' },
  { text: 'History', icon: <HistoryIcon />, path: '/history' },
  { text: 'Insights', icon: <InsightsIcon />, path: '/insights' },
  { text: 'Resources', icon: <ResourcesIcon />, path: '/resources' },
  { text: 'Profile', icon: <ProfileIcon />, path: '/profile' },
];

const Layout: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setDesktopOpen(!desktopOpen);
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  // Show loading state while auth is being checked
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated && window.location.pathname !== '/login' && window.location.pathname !== '/register') {
    navigate('/login');
    return null;
  }

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo and Title */}
      <Toolbar sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <PsychologyIcon color="primary" />
        <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
          Empathica
        </Typography>
        {!isMobile && (
          <IconButton onClick={() => setDesktopOpen(false)} size="small">
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Toolbar>
      <Divider />

      {/* User Info - WITH SAFETY CHECKS */}
      {user && isAuthenticated ? (
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold" noWrap>
            {user.name || 'User'}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user.email || 'No email'}
          </Typography>
          <Typography variant="caption" color="primary">
            {user.role === 'admin' ? 'Administrator' : 'Student'}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ p: 2 }}>
          <Alert severity="info" sx={{ py: 0 }}>
            Loading user data...
          </Alert>
        </Box>
      )}
      <Divider />

      {/* Navigation */}
      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={window.location.pathname === item.path}
              sx={{
                borderRadius: 1,
                mx: 1,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': {
                    color: 'primary.contrastText',
                  },
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Footer */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">
          Empathica v1.0.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="persistent"
        open={desktopOpen && !isMobile}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
          display: { xs: 'none', md: 'block' },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { xs: '100%', md: `calc(100% - ${desktopOpen ? drawerWidth : 0}px)` },
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {/* Mobile App Bar */}
        {isMobile && (
          <AppBar
            position="fixed"
            sx={{
              width: { sm: `calc(100% - ${drawerWidth}px)` },
              ml: { sm: `${drawerWidth}px` },
              zIndex: theme.zIndex.drawer + 1,
            }}
          >
            <Toolbar>
              <IconButton
                color="inherit"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2, display: { md: 'none' } }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" noWrap component="div">
                Empathica
              </Typography>
            </Toolbar>
          </AppBar>
        )}

        {/* Content - Add top padding for mobile */}
        <Box sx={{ 
          mt: isMobile ? 8 : 0,
          height: '100%'
        }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;