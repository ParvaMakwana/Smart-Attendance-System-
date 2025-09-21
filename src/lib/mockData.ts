// Mock data and API functions for the Smart Attendance & Engagement System

import { 
  Student, 
  AttendanceRecord, 
  Session, 
  ParticipationData, 
  Badge, 
  AnalyticsData, 
  FacialRecognitionResult,
  DashboardStats,
  NotificationData,
  TrendData
} from '../types';

// Mock Students Data
export const mockStudents: Student[] = [
  {
    id: 'std-001',
    email: 'john.doe@university.edu',
    name: 'John Doe',
    role: 'student',
    studentId: 'CS2024001',
    program: 'Computer Science',
    year: 3,
    gpa: 3.8,
    enrolledCourses: ['CS301', 'CS302', 'MATH201'],
    badges: [],
    attendanceRate: 95,
    participationScore: 88,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    createdAt: new Date('2024-01-15'),
    lastActive: new Date()
  },
  {
    id: 'std-002',
    email: 'sarah.wilson@university.edu',
    name: 'Sarah Wilson',
    role: 'student',
    studentId: 'CS2024002',
    program: 'Computer Science',
    year: 2,
    gpa: 3.9,
    enrolledCourses: ['CS301', 'CS205', 'MATH201'],
    badges: [],
    attendanceRate: 98,
    participationScore: 92,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    createdAt: new Date('2024-01-15'),
    lastActive: new Date()
  },
  {
    id: 'std-003',
    email: 'mike.chen@university.edu',
    name: 'Mike Chen',
    role: 'student',
    studentId: 'CS2024003',
    program: 'Computer Science',
    year: 4,
    gpa: 3.6,
    enrolledCourses: ['CS301', 'CS401', 'CS402'],
    badges: [],
    attendanceRate: 85,
    participationScore: 76,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    createdAt: new Date('2024-01-15'),
    lastActive: new Date()
  }
];

// Mock Sessions Data
export const mockSessions: Session[] = [
  {
    id: 'sess-001',
    courseId: 'CS301',
    courseName: 'Advanced Algorithms',
    instructor: 'Dr. Smith',
    startTime: new Date(),
    endTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
    location: 'Room 101',
    type: 'lecture',
    attendanceCount: 28,
    totalStudents: 32,
    engagementLevel: 'high',
    status: 'active'
  },
  {
    id: 'sess-002',
    courseId: 'CS302',
    courseName: 'Database Systems',
    instructor: 'Prof. Johnson',
    startTime: new Date(Date.now() + 3 * 60 * 60 * 1000),
    endTime: new Date(Date.now() + 5 * 60 * 60 * 1000),
    location: 'Lab 205',
    type: 'lab',
    attendanceCount: 0,
    totalStudents: 25,
    engagementLevel: 'medium',
    status: 'scheduled'
  }
];

// Mock Badges Data
export const mockBadges: Badge[] = [
  {
    id: 'badge-001',
    name: 'Perfect Attendance',
    description: 'Attended all classes for a month',
    category: 'attendance',
    level: 'gold',
    icon: '🏆',
    criteria: {
      attendanceRate: 100,
      timeframe: 'monthly'
    }
  },
  {
    id: 'badge-002',
    name: 'Discussion Leader',
    description: 'Led meaningful discussions in class',
    category: 'discussion',
    level: 'silver',
    icon: '💬',
    criteria: {
      participationCount: 10,
      engagementScore: 80,
      timeframe: 'weekly'
    }
  },
  {
    id: 'badge-003',
    name: 'Early Bird',
    description: 'Consistently arrived on time',
    category: 'attendance',
    level: 'bronze',
    icon: '🐦',
    criteria: {
      consecutiveDays: 7,
      timeframe: 'weekly'
    }
  },
  {
    id: 'badge-004',
    name: 'Collaboration Champion',
    description: 'Excellent teamwork and peer support',
    category: 'collaboration',
    level: 'platinum',
    icon: '🤝',
    criteria: {
      engagementScore: 90,
      participationCount: 20,
      timeframe: 'monthly'
    }
  },
  {
    id: 'badge-005',
    name: 'Innovation Award',
    description: 'Creative solutions and unique insights',
    category: 'innovation',
    level: 'gold',
    icon: '💡',
    criteria: {
      qualityThreshold: 85,
      participationCount: 5,
      timeframe: 'monthly'
    }
  }
];

// Mock Participation Data
export const mockParticipationData: ParticipationData[] = [
  {
    id: 'part-001',
    studentId: 'std-001',
    sessionId: 'sess-001',
    timestamp: new Date(),
    type: 'chat',
    content: 'Great explanation of the algorithm complexity!',
    sentiment: 'positive',
    relevanceScore: 92,
    engagementScore: 88,
    wordCount: 8,
    responseTime: 30
  },
  {
    id: 'part-002',
    studentId: 'std-002',
    sessionId: 'sess-001',
    timestamp: new Date(),
    type: 'question',
    content: 'Could you explain the time complexity of this approach?',
    sentiment: 'neutral',
    relevanceScore: 95,
    engagementScore: 90,
    wordCount: 10,
    responseTime: 15
  }
];

// Mock Analytics Data
export const mockAnalyticsData: AnalyticsData = {
  attendanceRate: 87.5,
  participationRate: 78.3,
  engagementTrend: [
    { date: '2024-09-12', attendance: 85, participation: 75, engagement: 80 },
    { date: '2024-09-13', attendance: 88, participation: 78, engagement: 82 },
    { date: '2024-09-14', attendance: 90, participation: 80, engagement: 85 },
    { date: '2024-09-15', attendance: 87, participation: 77, engagement: 81 },
    { date: '2024-09-16', attendance: 92, participation: 83, engagement: 87 },
    { date: '2024-09-17', attendance: 89, participation: 81, engagement: 84 },
    { date: '2024-09-18', attendance: 91, participation: 85, engagement: 88 }
  ],
  topPerformers: mockStudents.slice(0, 3),
  atRiskStudents: mockStudents.slice(-1),
  badgeDistribution: [
    { category: 'attendance', bronze: 15, silver: 8, gold: 5, platinum: 2 },
    { category: 'discussion', bronze: 12, silver: 6, gold: 3, platinum: 1 },
    { category: 'collaboration', bronze: 10, silver: 5, gold: 2, platinum: 1 },
    { category: 'innovation', bronze: 8, silver: 4, gold: 2, platinum: 0 },
    { category: 'achievement', bronze: 20, silver: 10, gold: 6, platinum: 3 }
  ],
  sessionMetrics: {
    totalSessions: 45,
    averageAttendance: 87.5,
    averageEngagement: 82.3,
    completionRate: 94.2,
    punctualityRate: 91.8
  }
};

// Mock Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  todayAttendance: 85,
  activeSessions: 12,
  weeklyEngagement: 78,
  badgesAwarded: 47,
  totalStudents: 156,
  averageParticipation: 82.5
};

// Mock API Functions
export const mockFacialRecognitionAPI = {
  async verifyIdentity(imageData: string): Promise<FacialRecognitionResult> {
    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock successful recognition (90% success rate)
    const success = Math.random() > 0.1;
    const confidence = success ? 85 + Math.random() * 15 : 30 + Math.random() * 40;
    
    return {
      success,
      confidence: Math.round(confidence),
      studentId: success ? mockStudents[Math.floor(Math.random() * mockStudents.length)].id : undefined,
      livenessCheck: success,
      processingTime: 1800 + Math.random() * 400,
      timestamp: new Date(),
      error: success ? undefined : 'Face not recognized or poor image quality'
    };
  },

  async checkLiveness(imageData: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return Math.random() > 0.05; // 95% success rate for liveness
  }
};

export const mockAttendanceAPI = {
  async recordAttendance(studentId: string, sessionId: string): Promise<AttendanceRecord> {
    const record: AttendanceRecord = {
      id: `att-${Date.now()}`,
      studentId,
      sessionId,
      checkInTime: new Date(),
      verificationMethod: 'facial_recognition',
      confidence: 92,
      deviceInfo: 'Web Browser - Chrome',
      status: 'present'
    };
    
    // Store in localStorage for demo
    const existing = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    existing.push(record);
    localStorage.setItem('attendanceRecords', JSON.stringify(existing));
    
    return record;
  },

  async getAttendanceHistory(studentId: string): Promise<AttendanceRecord[]> {
    const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    return records.filter((r: AttendanceRecord) => r.studentId === studentId);
  }
};

export const mockBadgeAPI = {
  async checkBadgeEligibility(studentId: string): Promise<Badge[]> {
    // Simulate badge checking logic
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const eligibleBadges = mockBadges.filter(() => Math.random() > 0.7);
    return eligibleBadges;
  },

  async awardBadge(studentId: string, badgeId: string): Promise<void> {
    const badges = JSON.parse(localStorage.getItem('studentBadges') || '{}');
    if (!badges[studentId]) badges[studentId] = [];
    
    const badge = mockBadges.find(b => b.id === badgeId);
    if (badge) {
      badges[studentId].push({ ...badge, earnedAt: new Date() });
      localStorage.setItem('studentBadges', JSON.stringify(badges));
    }
  }
};

export const mockNotifications: NotificationData[] = [
  {
    id: 'notif-001',
    type: 'success',
    title: 'Badge Earned!',
    message: 'You earned the "Discussion Leader" badge',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false
  },
  {
    id: 'notif-002',
    type: 'info',
    title: 'Class Reminder',
    message: 'Advanced Algorithms class starts in 15 minutes',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: true
  },
  {
    id: 'notif-003',
    type: 'warning',
    title: 'Attendance Alert',
    message: 'Your attendance rate has dropped to 85%',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false
  }
];

// Utility functions
export const getCurrentUser = (): Student => {
  const stored = localStorage.getItem('currentUser');
  return stored ? JSON.parse(stored) : mockStudents[0];
};

export const setCurrentUser = (user: Student): void => {
  localStorage.setItem('currentUser', JSON.stringify(user));
};

export const isAdmin = (): boolean => {
  const user = getCurrentUser();
  return user.role === 'admin' || user.role === 'educator';
};

export const generateMockTrendData = (days: number): TrendData[] => {
  const data: TrendData[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split('T')[0],
      attendance: 75 + Math.random() * 20,
      participation: 70 + Math.random() * 25,
      engagement: 65 + Math.random() * 30
    });
  }
  return data;
};