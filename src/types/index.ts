// Core type definitions for the Smart Attendance & Engagement System

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin' | 'educator';
  avatar?: string;
  createdAt: Date;
  lastActive: Date;
}

export interface Student extends User {
  studentId: string;
  program: string;
  year: number;
  gpa?: number;
  enrolledCourses: string[];
  badges: Badge[];
  attendanceRate: number;
  participationScore: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  sessionId: string;
  checkInTime: Date;
  checkOutTime?: Date;
  verificationMethod: 'facial_recognition' | 'manual' | 'backup';
  confidence: number;
  location?: string;
  deviceInfo: string;
  status: 'present' | 'late' | 'absent' | 'excused';
}

export interface Session {
  id: string;
  courseId: string;
  courseName: string;
  instructor: string;
  startTime: Date;
  endTime: Date;
  location: string;
  type: 'lecture' | 'lab' | 'seminar' | 'exam';
  attendanceCount: number;
  totalStudents: number;
  engagementLevel: 'low' | 'medium' | 'high';
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
}

export interface ParticipationData {
  id: string;
  studentId: string;
  sessionId: string;
  timestamp: Date;
  type: 'chat' | 'speech' | 'forum' | 'question' | 'response';
  content: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  relevanceScore: number;
  engagementScore: number;
  wordCount: number;
  responseTime?: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: 'attendance' | 'discussion' | 'achievement' | 'collaboration' | 'innovation';
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  icon: string;
  criteria: BadgeCriteria;
  earnedAt?: Date;
  progress?: number;
  maxProgress?: number;
}

export interface BadgeCriteria {
  attendanceRate?: number;
  participationCount?: number;
  engagementScore?: number;
  consecutiveDays?: number;
  qualityThreshold?: number;
  timeframe?: 'daily' | 'weekly' | 'monthly' | 'semester';
}

export interface FacialRecognitionResult {
  success: boolean;
  confidence: number;
  studentId?: string;
  error?: string;
  livenessCheck: boolean;
  processingTime: number;
  timestamp: Date;
}

export interface AnalyticsData {
  attendanceRate: number;
  participationRate: number;
  engagementTrend: TrendData[];
  topPerformers: Student[];
  atRiskStudents: Student[];
  badgeDistribution: BadgeStats[];
  sessionMetrics: SessionMetrics;
}

export interface TrendData {
  date: string;
  attendance: number;
  participation: number;
  engagement: number;
}

export interface BadgeStats {
  category: string;
  bronze: number;
  silver: number;
  gold: number;
  platinum: number;
}

export interface SessionMetrics {
  totalSessions: number;
  averageAttendance: number;
  averageEngagement: number;
  completionRate: number;
  punctualityRate: number;
}

export interface NotificationData {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

export interface DashboardStats {
  todayAttendance: number;
  activeSessions: number;
  weeklyEngagement: number;
  badgesAwarded: number;
  totalStudents: number;
  averageParticipation: number;
}

export interface CameraSettings {
  enabled: boolean;
  quality: 'low' | 'medium' | 'high';
  facingMode: 'user' | 'environment';
  width: number;
  height: number;
}

export interface SystemSettings {
  facial_recognition: {
    enabled: boolean;
    confidence_threshold: number;
    liveness_detection: boolean;
    fallback_method: string;
  };
  participation: {
    chat_analysis: boolean;
    speech_transcription: boolean;
    sentiment_analysis: boolean;
    auto_scoring: boolean;
  };
  badges: {
    auto_award: boolean;
    notification_enabled: boolean;
    social_sharing: boolean;
  };
  privacy: {
    data_retention_days: number;
    biometric_encryption: boolean;
    audit_logging: boolean;
  };
}