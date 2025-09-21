import React, { useState, useEffect } from 'react';
import { 
  Users, 
  TrendingUp, 
  Calendar, 
  Award,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  Download,
  Settings,
  Search,
  Filter,
  RefreshCw,
  Bell,
  Eye,
  UserCheck
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  mockStudents, 
  mockSessions, 
  mockAnalyticsData, 
  mockDashboardStats,
  generateMockTrendData
} from '@/lib/mockData';
import { Student, Session, AnalyticsData, TrendData } from '@/types';
import BadgeSystem from './BadgeSystem';
import Analytics from './Analytics';

export const AdminDashboard: React.FC = () => {
  const [students] = useState<Student[]>(mockStudents);
  const [sessions] = useState<Session[]>(mockSessions);
  const [analytics] = useState<AnalyticsData>(mockAnalyticsData);
  const [dashboardStats] = useState(mockDashboardStats);
  const [trendData] = useState<TrendData[]>(generateMockTrendData(30));
  const [selectedTimeframe, setSelectedTimeframe] = useState('7d');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'at-risk') return matchesSearch && student.attendanceRate < 80;
    if (filterStatus === 'excellent') return matchesSearch && student.attendanceRate >= 95;
    
    return matchesSearch;
  });

  const getAttendanceColor = (rate: number) => {
    if (rate >= 95) return 'text-green-600';
    if (rate >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  const exportData = (type: string) => {
    const data = {
      type,
      students: type === 'students' ? students : undefined,
      sessions: type === 'sessions' ? sessions : undefined,
      analytics: type === 'analytics' ? analytics : undefined,
      dashboard: type === 'dashboard' ? dashboardStats : undefined,
      trends: trendData,
      exportDate: new Date().toISOString(),
      timeframe: selectedTimeframe
    };
    
    const csv = JSON.stringify(data, null, 2);
    const blob = new Blob([csv], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const refreshData = async () => {
    setRefreshing(true);
    // Simulate data refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getSystemHealth = () => {
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.attendanceRate >= 80).length;
    const atRiskStudents = students.filter(s => s.attendanceRate < 80).length;
    
    return {
      healthy: (activeStudents / totalStudents) * 100,
      warning: ((totalStudents - activeStudents - atRiskStudents) / totalStudents) * 100,
      critical: (atRiskStudents / totalStudents) * 100
    };
  };

  const systemHealth = getSystemHealth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-muted-foreground">Monitor attendance and engagement across all sessions</p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={refreshData} disabled={refreshing}>
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button variant="outline" onClick={() => exportData('dashboard')}>
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </div>
        </div>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              System Health Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <CheckCircle className="mx-auto h-8 w-8 text-green-600 mb-2" />
                <div className="text-2xl font-bold text-green-600">{Math.round(systemHealth.healthy)}%</div>
                <div className="text-sm text-muted-foreground">Healthy Students</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <AlertTriangle className="mx-auto h-8 w-8 text-yellow-600 mb-2" />
                <div className="text-2xl font-bold text-yellow-600">{Math.round(systemHealth.warning)}%</div>
                <div className="text-sm text-muted-foreground">Needs Attention</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <AlertTriangle className="mx-auto h-8 w-8 text-red-600 mb-2" />
                <div className="text-2xl font-bold text-red-600">{Math.round(systemHealth.critical)}%</div>
                <div className="text-sm text-muted-foreground">At Risk</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Today's Attendance</p>
                  <p className="text-2xl font-bold text-blue-600">{dashboardStats.todayAttendance}%</p>
                  <p className="text-xs text-muted-foreground">+5% from yesterday</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
              <Progress value={dashboardStats.todayAttendance} className="mt-3" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Sessions</p>
                  <p className="text-2xl font-bold text-green-600">{dashboardStats.activeSessions}</p>
                  <p className="text-xs text-muted-foreground">Across all courses</p>
                </div>
                <Clock className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Weekly Engagement</p>
                  <p className="text-2xl font-bold text-purple-600">{dashboardStats.weeklyEngagement}%</p>
                  <p className="text-xs text-muted-foreground">+12% increase</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <Progress value={dashboardStats.weeklyEngagement} className="mt-3" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Badges Awarded</p>
                  <p className="text-2xl font-bold text-orange-600">{dashboardStats.badgesAwarded}</p>
                  <p className="text-xs text-muted-foreground">This week</p>
                </div>
                <Award className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {analytics.atRiskStudents.length} students have attendance rates below 80% and may need intervention
            </AlertDescription>
          </Alert>
          
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              System performance is optimal - 99.2% uptime this week
            </AlertDescription>
          </Alert>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="badges">Badges</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Live Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Live Sessions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sessions.filter(s => s.status === 'active').map((session) => (
                    <div key={session.id} className="p-4 border rounded-lg space-y-3 hover:bg-muted/50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{session.courseName}</h3>
                          <p className="text-sm text-muted-foreground">{session.instructor}</p>
                          <p className="text-sm text-muted-foreground">{session.location}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={session.engagementLevel === 'high' ? 'default' : 'secondary'}>
                            {session.engagementLevel}
                          </Badge>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Attendance</span>
                          <span>{session.attendanceCount}/{session.totalStudents}</span>
                        </div>
                        <Progress value={(session.attendanceCount / session.totalStudents) * 100} />
                      </div>
                    </div>
                  ))}
                  
                  {sessions.filter(s => s.status === 'active').length === 0 && (
                    <div className="text-center py-8">
                      <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No active sessions at the moment</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Analytics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Quick Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium">Average Attendance</p>
                        <p className="text-sm text-muted-foreground">Last 7 days</p>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">{analytics.attendanceRate}%</div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium">Participation Rate</p>
                        <p className="text-sm text-muted-foreground">Active engagement</p>
                      </div>
                      <div className="text-2xl font-bold text-green-600">{analytics.participationRate}%</div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                      <div>
                        <p className="font-medium">Total Sessions</p>
                        <p className="text-sm text-muted-foreground">This semester</p>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">{analytics.sessionMetrics.totalSessions}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Performers & At-Risk Students */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-600">Top Performers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.topPerformers.map((student, index) => (
                      <div key={student.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer"
                           onClick={() => setSelectedStudent(student)}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <img 
                            src={student.avatar} 
                            alt={student.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">{student.studentId}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">{student.attendanceRate}%</p>
                          <p className="text-xs text-muted-foreground">attendance</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-red-600">At-Risk Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.atRiskStudents.map((student) => (
                      <div key={student.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                           onClick={() => setSelectedStudent(student)}>
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="w-8 h-8 text-red-600" />
                          <img 
                            src={student.avatar} 
                            alt={student.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">{student.studentId}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-red-600">{student.attendanceRate}%</p>
                          <p className="text-xs text-muted-foreground">attendance</p>
                        </div>
                      </div>
                    ))}
                    
                    {analytics.atRiskStudents.length === 0 && (
                      <div className="text-center py-8">
                        <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                        <p className="text-muted-foreground">No students at risk currently</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="students" className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search students by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
              </div>
              <div className="flex gap-2">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Students</SelectItem>
                    <SelectItem value="excellent">Excellent (95%+)</SelectItem>
                    <SelectItem value="at-risk">At Risk (&lt;80%)</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => exportData('students')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>

            {/* Students Table */}
            <Card>
              <CardHeader>
                <CardTitle>Student Management ({filteredStudents.length} students)</CardTitle>
                <CardDescription>Monitor individual student performance and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>ID</TableHead>
                      <TableHead>Program</TableHead>
                      <TableHead>Attendance Rate</TableHead>
                      <TableHead>Participation</TableHead>
                      <TableHead>Badges</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img 
                              src={student.avatar} 
                              alt={student.name}
                              className="w-8 h-8 rounded-full"
                            />
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-sm text-muted-foreground">{student.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{student.studentId}</TableCell>
                        <TableCell>
                          <div>
                            <p>{student.program}</p>
                            <p className="text-sm text-muted-foreground">Year {student.year}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className={getAttendanceColor(student.attendanceRate)}>
                              {student.attendanceRate}%
                            </span>
                            <Progress value={student.attendanceRate} className="w-16 h-2" />
                          </div>
                        </TableCell>
                        <TableCell>{student.participationScore}</TableCell>
                        <TableCell>{student.badges.length}</TableCell>
                        <TableCell>
                          <Badge variant={
                            student.attendanceRate >= 95 ? 'default' :
                            student.attendanceRate >= 80 ? 'secondary' : 'destructive'
                          }>
                            {student.attendanceRate >= 95 ? 'Excellent' :
                             student.attendanceRate >= 80 ? 'Good' : 'At Risk'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedStudent(student)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Session Management</CardTitle>
                <CardDescription>Monitor all class sessions and attendance patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Instructor</TableHead>
                      <TableHead>Schedule</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Attendance</TableHead>
                      <TableHead>Engagement</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map((session) => (
                      <TableRow key={session.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{session.courseName}</p>
                            <p className="text-sm text-muted-foreground capitalize">{session.type}</p>
                          </div>
                        </TableCell>
                        <TableCell>{session.instructor}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{session.startTime.toLocaleTimeString()}</p>
                            <p className="text-muted-foreground">{session.startTime.toLocaleDateString()}</p>
                          </div>
                        </TableCell>
                        <TableCell>{session.location}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{session.attendanceCount}/{session.totalStudents}</p>
                            <Progress value={(session.attendanceCount / session.totalStudents) * 100} className="h-1" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            session.engagementLevel === 'high' ? 'default' :
                            session.engagementLevel === 'medium' ? 'secondary' : 'outline'
                          }>
                            {session.engagementLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            session.status === 'active' ? 'default' :
                            session.status === 'completed' ? 'secondary' : 'outline'
                          }>
                            {session.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Analytics mode="admin" />
          </TabsContent>

          <TabsContent value="badges" className="space-y-4">
            <BadgeSystem mode="admin" />
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => exportData('attendance')}>
                <CardContent className="p-6 text-center">
                  <Calendar className="mx-auto h-12 w-12 text-blue-600 mb-4" />
                  <h3 className="font-semibold mb-2">Attendance Report</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Comprehensive attendance data and trends
                  </p>
                  <Button variant="outline" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => exportData('participation')}>
                <CardContent className="p-6 text-center">
                  <Users className="mx-auto h-12 w-12 text-green-600 mb-4" />
                  <h3 className="font-semibold mb-2">Participation Report</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Student engagement and participation metrics
                  </p>
                  <Button variant="outline" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => exportData('badges')}>
                <CardContent className="p-6 text-center">
                  <Award className="mx-auto h-12 w-12 text-purple-600 mb-4" />
                  <h3 className="font-semibold mb-2">Badge Report</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Achievement distribution and badge analytics
                  </p>
                  <Button variant="outline" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Student Detail Modal */}
        {selectedStudent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <img 
                      src={selectedStudent.avatar} 
                      alt={selectedStudent.name}
                      className="w-16 h-16 rounded-full"
                    />
                    <div>
                      <CardTitle>{selectedStudent.name}</CardTitle>
                      <CardDescription>{selectedStudent.studentId} • {selectedStudent.program}</CardDescription>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(null)}>
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{selectedStudent.attendanceRate}%</div>
                    <div className="text-sm text-muted-foreground">Attendance Rate</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{selectedStudent.participationScore}</div>
                    <div className="text-sm text-muted-foreground">Participation Score</div>
                  </div>
                </div>
                
                <BadgeSystem mode="admin" studentId={selectedStudent.id} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;