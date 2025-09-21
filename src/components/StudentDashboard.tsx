import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  Award, 
  Clock, 
  Users, 
  MessageSquare,
  Target,
  BookOpen,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Settings,
  Bell
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  getCurrentUser, 
  mockAttendanceAPI, 
  mockSessions,
  mockNotifications
} from '@/lib/mockData';
import { AttendanceRecord, Session, NotificationData } from '@/types';
import FacialRecognition from './FacialRecognition';
import BadgeSystem from './BadgeSystem';
import Analytics from './Analytics';

export const StudentDashboard: React.FC = () => {
  const [user] = useState(getCurrentUser());
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [notifications, setNotifications] = useState<NotificationData[]>(mockNotifications);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load attendance history
      const history = await mockAttendanceAPI.getAttendanceHistory(user.id);
      setAttendanceHistory(history);

      // Find current active session
      const activeSession = mockSessions.find(s => s.status === 'active');
      setCurrentSession(activeSession || null);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleCheckInSuccess = () => {
    setShowCheckIn(false);
    loadDashboardData();
    
    // Add success notification
    const newNotification: NotificationData = {
      id: `notif-${Date.now()}`,
      type: 'success',
      title: 'Check-in Successful',
      message: 'You have been marked present for today\'s session',
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const calculateAttendanceRate = () => {
    if (attendanceHistory.length === 0) return user.attendanceRate;
    const presentCount = attendanceHistory.filter(a => a.status === 'present').length;
    return Math.round((presentCount / attendanceHistory.length) * 100);
  };

  const getAttendanceStreak = () => {
    let streak = 0;
    const sortedHistory = [...attendanceHistory].sort((a, b) => 
      new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime()
    );
    
    for (const record of sortedHistory) {
      if (record.status === 'present') {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user.name}!</h1>
            <p className="text-muted-foreground">Track your attendance and engagement progress</p>
          </div>
          
          <div className="flex items-center gap-3">
            {unreadNotifications > 0 && (
              <Button variant="outline" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadNotifications}
                </span>
              </Button>
            )}
            
            {currentSession && (
              <Button onClick={() => setShowCheckIn(true)} size="lg" className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="mr-2 h-4 w-4" />
                Check In to {currentSession.courseName}
              </Button>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Attendance Rate</p>
                  <p className="text-2xl font-bold text-green-600">{calculateAttendanceRate()}%</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {calculateAttendanceRate() >= 95 ? 'Excellent!' : 
                     calculateAttendanceRate() >= 85 ? 'Good' : 'Needs improvement'}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
              <Progress value={calculateAttendanceRate()} className="mt-3" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Participation Score</p>
                  <p className="text-2xl font-bold text-blue-600">{user.participationScore}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {user.participationScore >= 90 ? 'Outstanding!' : 
                     user.participationScore >= 75 ? 'Good' : 'Keep engaging'}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <Progress value={user.participationScore} className="mt-3" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Badges Earned</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {JSON.parse(localStorage.getItem('studentBadges') || '{}')[user.id]?.length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Achievements unlocked</p>
                </div>
                <Award className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Attendance Streak</p>
                  <p className="text-2xl font-bold text-orange-600">{getAttendanceStreak()}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {getAttendanceStreak() >= 7 ? 'Amazing streak!' : 'Keep it up!'}
                  </p>
                </div>
                <Target className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notifications */}
        {unreadNotifications > 0 && (
          <Alert className="border-blue-200 bg-blue-50">
            <Bell className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              You have {unreadNotifications} unread notification{unreadNotifications > 1 ? 's' : ''}.{' '}
              <Button variant="link" className="p-0 h-auto text-blue-600" onClick={() => setActiveTab('notifications')}>
                View all
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Current Session Alert */}
        {currentSession && (
          <Alert className="border-green-200 bg-green-50">
            <Clock className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>{currentSession.courseName}</strong> is currently active in {currentSession.location}.{' '}
              <Button variant="link" className="p-0 h-auto text-green-600" onClick={() => setShowCheckIn(true)}>
                Check in now
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="badges">Badges</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="notifications">
              Notifications
              {unreadNotifications > 0 && (
                <span className="ml-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Session */}
              {currentSession && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Current Session
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg">{currentSession.courseName}</h3>
                      <p className="text-muted-foreground">Instructor: {currentSession.instructor}</p>
                      <p className="text-muted-foreground">Location: {currentSession.location}</p>
                      <p className="text-sm text-muted-foreground">
                        Started at {currentSession.startTime.toLocaleTimeString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span className="text-sm">{currentSession.attendanceCount}/{currentSession.totalStudents} present</span>
                      </div>
                      <Badge variant={currentSession.engagementLevel === 'high' ? 'default' : 'secondary'}>
                        {currentSession.engagementLevel} engagement
                      </Badge>
                    </div>
                    
                    <Progress 
                      value={(currentSession.attendanceCount / currentSession.totalStudents) * 100} 
                      className="h-2"
                    />
                    
                    <Button onClick={() => setShowCheckIn(true)} className="w-full">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Check In Now
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {notifications.slice(0, 5).map((notification) => (
                      <div 
                        key={notification.id} 
                        className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          notification.read ? 'bg-muted/30' : 'bg-muted/50 border-l-4 border-blue-500'
                        }`}
                        onClick={() => markNotificationAsRead(notification.id)}
                      >
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          notification.type === 'success' ? 'bg-green-500' :
                          notification.type === 'warning' ? 'bg-yellow-500' :
                          notification.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                        }`} />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{notification.title}</p>
                          <p className="text-muted-foreground text-xs">{notification.message}</p>
                          <p className="text-muted-foreground text-xs mt-1">
                            {notification.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats Summary */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Performance Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-2">{calculateAttendanceRate()}%</div>
                      <div className="text-sm text-muted-foreground">Attendance Rate</div>
                      <Progress value={calculateAttendanceRate()} className="mt-2" />
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600 mb-2">{user.participationScore}</div>
                      <div className="text-sm text-muted-foreground">Participation Score</div>
                      <Progress value={user.participationScore} className="mt-2" />
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-2">
                        {JSON.parse(localStorage.getItem('studentBadges') || '{}')[user.id]?.length || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Badges Earned</div>
                      <div className="mt-2">
                        <Button variant="outline" size="sm" onClick={() => setActiveTab('badges')}>
                          View Collection
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Attendance History</CardTitle>
                <CardDescription>Your attendance record for all sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {attendanceHistory.length > 0 ? (
                    attendanceHistory.map((record) => (
                      <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            record.status === 'present' ? 'bg-green-500' :
                            record.status === 'late' ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                          <div>
                            <p className="font-medium">Session {record.sessionId}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(record.checkInTime).toLocaleDateString()} at{' '}
                              {new Date(record.checkInTime).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={record.status === 'present' ? 'default' : 'secondary'}>
                            {record.status}
                          </Badge>
                          <Badge variant="outline">
                            {record.confidence}% confidence
                          </Badge>
                          <Badge variant="outline">
                            {record.verificationMethod}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <BookOpen className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No attendance records yet</h3>
                      <p className="text-muted-foreground mb-4">Check in to your first session to see records here</p>
                      {currentSession && (
                        <Button onClick={() => setShowCheckIn(true)}>
                          Check In Now
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="badges" className="space-y-4">
            <BadgeSystem mode="student" studentId={user.id} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Analytics mode="student" studentId={user.id} />
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notifications
                  </span>
                  {unreadNotifications > 0 && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                    >
                      Mark all as read
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        notification.read ? 'bg-background' : 'bg-muted/50 border-l-4 border-blue-500'
                      }`}
                      onClick={() => markNotificationAsRead(notification.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{notification.title}</h4>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                          <p className="text-muted-foreground text-sm mb-2">{notification.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {notification.timestamp.toLocaleString()}
                          </p>
                        </div>
                        <Badge variant={
                          notification.type === 'success' ? 'default' :
                          notification.type === 'warning' ? 'secondary' :
                          notification.type === 'error' ? 'destructive' : 'outline'
                        }>
                          {notification.type}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Check-in Modal */}
        {showCheckIn && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Check In</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowCheckIn(false)}>
                  ×
                </Button>
              </div>
              <FacialRecognition
                mode="checkin"
                sessionId={currentSession?.id}
                onSuccess={handleCheckInSuccess}
                onError={(error) => console.error('Check-in error:', error)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;