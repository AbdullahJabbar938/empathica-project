import React, { useState } from 'react';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Stack,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  Chip,
} from '@mui/material';
import {
  Close as CloseIcon,
  Phone as PhoneIcon,
  Language as WebsiteIcon,
  LocationOn as LocationIcon,
  AccessTime as HoursIcon,
  LocalHospital as HospitalIcon,
  Psychology as TherapyIcon,
  Favorite as SupportIcon,
  ContentCopy as CopyIcon,
  Call as CallIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';

interface EmergencyContact {
  id: string;
  name: string;
  description: string;
  phone: string;
  website?: string;
  hours: string;
  type: 'crisis' | 'support' | 'professional' | 'international';
  tags: string[];
}

const EmergencyContacts: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [contacts] = useState<EmergencyContact[]>([
    {
      id: '1',
      name: 'National Suicide Prevention Lifeline',
      description: '24/7 free and confidential support for people in distress',
      phone: '988',
      website: 'https://988lifeline.org',
      hours: '24/7',
      type: 'crisis',
      tags: ['suicide', 'crisis', 'free'],
    },
    {
      id: '2',
      name: 'Crisis Text Line',
      description: 'Free 24/7 support for any crisis via text message',
      phone: '741741',
      website: 'https://www.crisistextline.org',
      hours: '24/7',
      type: 'crisis',
      tags: ['text', 'crisis', 'free'],
    },
    {
      id: '3',
      name: 'Trevor Project',
      description: 'Crisis intervention and suicide prevention for LGBTQ youth',
      phone: '1-866-488-7386',
      website: 'https://www.thetrevorproject.org',
      hours: '24/7',
      type: 'support',
      tags: ['LGBTQ', 'youth', 'crisis'],
    },
    {
      id: '4',
      name: 'Veterans Crisis Line',
      description: 'Confidential support for veterans and their families',
      phone: '1-800-273-8255 (Press 1)',
      website: 'https://www.veteranscrisisline.net',
      hours: '24/7',
      type: 'support',
      tags: ['veterans', 'military', 'confidential'],
    },
    {
      id: '5',
      name: 'SAMHSA National Helpline',
      description: 'Treatment referral and information service for mental health and substance use',
      phone: '1-800-662-HELP (4357)',
      website: 'https://www.samhsa.gov/find-help/national-helpline',
      hours: '24/7',
      type: 'professional',
      tags: ['treatment', 'referral', 'substance-use'],
    },
    {
      id: '6',
      name: 'International Association for Suicide Prevention',
      description: 'Find crisis centers worldwide',
      website: 'https://www.iasp.info/resources/Crisis_Centres',
      hours: 'Varies',
      type: 'international',
      tags: ['international', 'directory', 'worldwide'],
      phone: ''
    },
  ]);

  const handleCall = (phone: string) => {
    toast.success(`Calling ${phone}...`);
    // In a real app, this would trigger phone call
    window.open(`tel:${phone}`, '_blank');
  };

  const handleCopyNumber = (phone: string) => {
    navigator.clipboard.writeText(phone);
    toast.success('Phone number copied to clipboard!');
  };

  const handleOpenWebsite = (url: string) => {
    window.open(url, '_blank');
  };

  const getContactIcon = (type: string) => {
    switch (type) {
      case 'crisis': return <HospitalIcon color="error" />;
      case 'support': return <SupportIcon color="primary" />;
      case 'professional': return <TherapyIcon color="info" />;
      default: return <PhoneIcon />;
    }
  };

  const getContactColor = (type: string) => {
    switch (type) {
      case 'crisis': return 'error';
      case 'support': return 'primary';
      case 'professional': return 'info';
      default: return 'default';
    }
  };

  return (
    <>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PhoneIcon color="error" />
          Emergency Contacts & Support
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent dividers>
        {/* Important Notice */}
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body1" fontWeight="bold">
            🚨 If you're in immediate danger or experiencing a life-threatening emergency, 
            call your local emergency number (911 in the US) immediately.
          </Typography>
        </Alert>

        {/* Quick Actions */}
        <Card sx={{ mb: 3, bgcolor: 'error.50', borderColor: 'error.main' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="error">
              Immediate Help
            </Typography>
            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                color="error"
                size="large"
                startIcon={<CallIcon />}
                onClick={() => handleCall('911')}
                sx={{ flex: 1 }}
              >
                Call 911 (US)
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<PhoneIcon />}
                onClick={() => handleCall('988')}
                sx={{ flex: 1 }}
              >
                Call 988 Lifeline
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
          Available 24/7 Crisis Support Services
        </Typography>

        {/* Contacts List */}
        <List>
          {contacts.map((contact, index) => (
            <React.Fragment key={contact.id}>
              <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                <ListItemIcon>
                  {getContactIcon(contact.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {contact.name}
                      </Typography>
                      <Chip
                        label={contact.type}
                        size="small"
                        color={getContactColor(contact.type) as any}
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {contact.description}
                      </Typography>
                      
                      <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
                        {contact.phone && (
                          <Chip
                            label={contact.phone}
                            size="small"
                            icon={<PhoneIcon sx={{ fontSize: 14 }} />}
                            onClick={() => handleCall(contact.phone)}
                            onDelete={() => handleCopyNumber(contact.phone)}
                            deleteIcon={<CopyIcon />}
                            color="primary"
                            variant="outlined"
                          />
                        )}
                        
                        <Chip
                          label={contact.hours}
                          size="small"
                          icon={<HoursIcon sx={{ fontSize: 14 }} />}
                          variant="outlined"
                        />
                        
                        {contact.tags.map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{ fontSize: '0.7rem' }}
                          />
                        ))}
                      </Stack>
                      
                      {contact.website && (
                        <Button
                          size="small"
                          startIcon={<WebsiteIcon />}
                          onClick={() => handleOpenWebsite(contact.website!)}
                          sx={{ mt: 1 }}
                        >
                          Visit Website
                        </Button>
                      )}
                    </>
                  }
                />
              </ListItem>
              {index < contacts.length - 1 && <Divider component="li" sx={{ my: 1 }} />}
            </React.Fragment>
          ))}
        </List>

        {/* Additional Resources */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Additional Information
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            • All services listed are free and confidential
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            • Many services offer text and chat options in addition to phone support
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • Services are available in multiple languages
          </Typography>
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="contained"
          onClick={() => {
            navigator.clipboard.writeText(
              contacts.map(c => `${c.name}: ${c.phone || c.website}`).join('\n')
            );
            toast.success('All contact information copied to clipboard!');
          }}
        >
          Copy All Contacts
        </Button>
      </DialogActions>
    </>
  );
};

export default EmergencyContacts;