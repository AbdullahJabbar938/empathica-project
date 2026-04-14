// src/data/resources.ts

export const resourcesData: Resource[] = [
  {
    id: '1',
    title: 'University Counseling Center',
    description: 'Free confidential counseling services for all registered students. Individual and group therapy available.',
    category: 'university',
    type: 'service',
    url: 'https://university.edu/counseling',
    phone: '+1-555-123-4567',
    hours: 'Mon-Fri 9am-5pm',
    free: true,
    verified: true,
    tags: ['counseling', 'therapy', 'student-support', 'mental-health'],
  },
  {
    id: '2',
    title: 'National Suicide Prevention Lifeline',
    description: '24/7 free and confidential support for people in distress, prevention and crisis resources.',
    category: 'crisis',
    type: 'hotline',
    url: 'https://suicidepreventionlifeline.org',
    phone: '988',
    hours: '24/7',
    free: true,
    verified: true,
    tags: ['crisis', 'suicide-prevention', 'emergency', 'hotline'],
  },
  {
    id: '3',
    title: 'Crisis Text Line',
    description: 'Free 24/7 support for those in crisis. Text from anywhere in the US to connect with a trained Crisis Counselor.',
    category: 'crisis',
    type: 'hotline',
    url: 'https://www.crisistextline.org',
    phone: '',
    text: 'HOME to 741741',
    hours: '24/7',
    free: true,
    verified: true,
    tags: ['crisis', 'text-support', 'immediate-help'],
  },
  {
    id: '4',
    title: 'Headspace for Students',
    description: 'Free meditation and mindfulness app subscription for university students.',
    category: 'mindfulness',
    type: 'app',
    url: 'https://www.headspace.com/studentplan',
    phone: '',
    hours: '',
    free: true,
    verified: true,
    tags: ['meditation', 'mindfulness', 'app', 'stress-relief'],
  },
  {
    id: '5',
    title: 'Anxiety and Depression Association of America',
    description: 'Educational resources, support groups, and treatment referrals for anxiety and depression.',
    category: 'educational',
    type: 'organization',
    url: 'https://adaa.org',
    phone: '+1-240-485-1001',
    hours: 'Mon-Fri 9am-5pm EST',
    free: false,
    verified: true,
    tags: ['anxiety', 'depression', 'education', 'support-groups'],
  },
  {
    id: '6',
    title: 'MindShift CBT App',
    description: 'Free app designed to help teens and young adults cope with anxiety using CBT strategies.',
    category: 'therapeutic',
    type: 'app',
    url: 'https://www.anxietycanada.com/resources/mindshift-cbt/',
    phone: '',
    hours: '',
    free: true,
    verified: true,
    tags: ['cbt', 'anxiety', 'app', 'self-help'],
  },
  {
    id: '7',
    title: 'Student Health Services',
    description: 'Comprehensive medical and mental health services including psychiatric evaluations and medication management.',
    category: 'university',
    type: 'service',
    url: 'https://university.edu/health',
    phone: '+1-555-987-6543',
    hours: 'Mon-Fri 8am-6pm',
    free: false,
    verified: true,
    tags: ['health-services', 'psychiatry', 'medical', 'student-health'],
  },
  {
    id: '8',
    title: 'Calm App for Students',
    description: 'Special discount on Calm premium subscription for students. Sleep stories, meditation, and mindfulness exercises.',
    category: 'mindfulness',
    type: 'app',
    url: 'https://www.calm.com/student',
    phone: '',
    hours: '',
    free: false,
    verified: true,
    tags: ['meditation', 'sleep', 'relaxation', 'app'],
  },
  {
    id: '9',
    title: 'Trevor Project (LGBTQ+ Youth)',
    description: '24/7 crisis intervention and suicide prevention services for LGBTQ+ youth.',
    category: 'crisis',
    type: 'hotline',
    url: 'https://www.thetrevorproject.org',
    phone: '1-866-488-7386',
    text: 'START to 678678',
    hours: '24/7',
    free: true,
    verified: true,
    tags: ['lgbtq', 'crisis', 'youth', 'suicide-prevention'],
  },
  {
    id: '10',
    title: 'Academic Success Center',
    description: 'Study skills workshops, time management coaching, and academic counseling to reduce academic stress.',
    category: 'university',
    type: 'service',
    url: 'https://university.edu/success',
    phone: '+1-555-456-7890',
    hours: 'Mon-Fri 8am-8pm',
    free: true,
    verified: true,
    tags: ['academic', 'study-skills', 'time-management', 'tutoring'],
  },
  {
    id: '11',
    title: 'Psychology Today Therapist Finder',
    description: 'Directory of licensed therapists, psychiatrists, and treatment centers with filters for insurance and specialty.',
    category: 'therapeutic',
    type: 'directory',
    url: 'https://www.psychologytoday.com/us/therapists',
    phone: '',
    hours: '',
    free: true,
    verified: true,
    tags: ['therapist', 'counselor', 'directory', 'treatment'],
  },
  {
    id: '12',
    title: 'Substance Abuse and Mental Health Services Administration',
    description: 'National helpline for individuals and families facing mental health and/or substance use disorders.',
    category: 'crisis',
    type: 'hotline',
    url: 'https://www.samhsa.gov/find-help/national-helpline',
    phone: '1-800-662-HELP (4357)',
    hours: '24/7',
    free: true,
    verified: true,
    tags: ['substance-abuse', 'mental-health', 'helpline', 'treatment'],
  },
];

// Types
export type ResourceCategory = 
  | 'all' 
  | 'university' 
  | 'crisis' 
  | 'therapeutic' 
  | 'educational' 
  | 'mindfulness';

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  type: 'service' | 'hotline' | 'app' | 'organization' | 'directory';
  url: string;
  phone?: string;
  text?: string;
  hours?: string;
  free: boolean;
  verified: boolean;
  tags: string[];
}