import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Users,
  Clock,
  Target,
  Download,
  Filter,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  mockAnalyticsData, 
  generateMockTrendData, 
  mockStudents,
  mockSessions 
} from '@/lib/mockData';
import { AnalyticsData, TrendData, Student, Session } from '@/types';

interface AnalyticsProps {
  mode?: 'student' | 'admin';
  studentId?: string;
}

export const Analytics: React.FC<AnalyticsProps> = ({ 
  mode = 'admin', 
  studentId 
}) => {
  const [analytics] = useState<AnalyticsData>(mockAnalyticsData);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [timeframe, setTimeframe] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('attendance');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeframe]);

  const loadAnalyticsData = () => {
    setIsLoading(true);
    setTimeout(() => {
      const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
      setTrendData(generateMockTrendData(days));
      setIsLoading(false);
    }, 500);
  };

  const exportData = (type: string) => {
    const data = {
      analytics: analytics,
      trends: trendData,
      students: mockStudents,
      sessions: mockSessions,
      exportDate: new Date().toISOString()
    };
    
    const csv = JSON.stringify(data, null, 2);
    const blob = new Blob([csv], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_${type}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getMetricColor = (value: number, type: string) => {
    const thresholds = {
      attendance: { good: 90, warning: 75 },
      participation: { good: 85, warning: 70 },
      engagement: { good: 80, warning: 65 }
    };
    
    const threshold = thresholds[type as keyof typeof thresholds] || thresholds.attendance;
    
    if (value >= threshold.good) return 'text-green-600';
    if (value >= threshold.warning) return 'text-yellow-600';
    return 'text-red-600';
  };

  const calculateTrend = (data: TrendData[], metric: string) => {
    if (data.length < 2) return { direction: 'stable', percentage: 0 };
    
    const recent = data.slice(-3);
    const older = data.slice(-6, -3);
    
    const recentAvg = recent.reduce((sum, d) => sum + d[metric as keyof TrendData], 0) / recent.length;
    const olderAvg = older.reduce((sum, d) => sum + d[metric as keyof TrendData], 0) / older.length;
    
    const change = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    return {
      direction: change > 2 ? 'up' : change < -2 ? 'down' : 'stable',
      percentage: Math.abs(change)
    };
  };

  const renderTrendChart = () => {
    const maxValue = Math.max(...trendData.map(d => Math.max(d.attendance, d.participation, d.engagement)));
    
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold">Trend Analysis</h3>
          <div className="flex gap-2">
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="attendance">Attendance</SelectItem>
                <SelectItem value="participation">Participation</SelectItem>
                <SelectItem value="engagement">Engagement</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={loadAnalyticsData}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="h-64 flex items-end justify-between gap-1 p-4 bg-muted/30 rounded-lg">
          {trendData.map((day, index) => {
            const value = day[selectedMetric as keyof TrendData] as number;
            const height = (value / maxValue) * 100;
            
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <div 
                  className={`w-full rounded-t transition-all duration-300 ${
                    selectedMetric === 'attendance' ? 'bg-blue-500' :
                    selectedMetric === 'participation' ? 'bg-green-500' : 'bg-purple-500'
                  }`}
                  style={{ height: `${height}%`, minHeight: '4px' }}
                  title={`${new Date(day.date).toLocaleDateString()}: ${Math.round(value)}%`}
                />
                <span className="text-xs text-muted-foreground">
                  {new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}
                </span>
              </div>
            );
          })}
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          {['attendance', 'participation', 'engagement'].map((metric) => {
            const trend = calculateTrend(trendData, metric);
            const currentValue = trendData[trendData.length - 1]?.[metric as keyof TrendData] || 0;
            
            return (
              <div key={metric} className="space-y-1">
                <div className="flex items-center justify-center gap-1">
                  {trend.direction === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
                  {trend.direction === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
                  {trend.direction === 'stable' && <Activity className="h-4 w-4 text-gray-500" />}
                  <span className="text-sm font-medium capitalize">{metric}</span>
                </div>
                <div className={`text-lg font-bold ${getMetricColor(currentValue, metric)}`}>
                  {Math.round(currentValue)}%
                </div>
                {trend.percentage > 0 && (
                  <div className={`text-xs ${
                    trend.direction === 'up' ? 'text-green-600' : 
                    trend.direction === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {trend.direction === 'up' ? '+' : trend.direction === 'down' ? '-' : '±'}
                    {trend.percentage.toFixed(1)}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderPerformanceMetrics = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Overall Attendance</p>
              <p className={`text-2xl font-bold ${getMetricColor(analytics.attendanceRate, 'attendance')}`}>
                {analytics.attendanceRate}%
              </p>
            </div>
            <Calendar className="h-8 w-8 text-blue-600" />
          </div>
          <Progress value={analytics.attendanceRate} className="mt-2" />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Participation Rate</p>
              <p className={`text-2xl font-bold ${getMetricColor(analytics.participationRate, 'participation')}`}>
                {analytics.participationRate}%
              </p>
            </div>
            <Users className="h-8 w-8 text-green-600" />
          </div>
          <Progress value={analytics.participationRate} className="mt-2" />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Sessions Completed</p>
              <p className="text-2xl font-bold text-purple-600">{analytics.sessionMetrics.totalSessions}</p>
            </div>
            <Target className="h-8 w-8 text-purple-600" />
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            {analytics.sessionMetrics.completionRate}% completion rate
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg. Engagement</p>
              <p className={`text-2xl font-bold ${getMetricColor(analytics.sessionMetrics.averageEngagement, 'engagement')}`}>
                {analytics.sessionMetrics.averageEngagement}%
              </p>
            </div>
            <BarChart3 className="h-8 w-8 text-orange-600" />
          </div>
          <Progress value={analytics.sessionMetrics.averageEngagement} className="mt-2" />
        </CardContent>
      </Card>
    </div>
  );

  const renderStudentPerformance = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-5 w-5" />
            Top Performers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.topPerformers.map((student, index) => (
              <div key={student.id} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </div>
                <img 
                  src={student.avatar} 
                  alt={student.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <p className="font-medium">{student.name}</p>
                  <p className="text-sm text-muted-foreground">{student.studentId}</p>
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
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            At-Risk Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.atRiskStudents.map((student) => (
              <div key={student.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <img 
                  src={student.avatar} 
                  alt={student.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <p className="font-medium">{student.name}</p>
                  <p className="text-sm text-muted-foreground">{student.studentId}</p>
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
  );

  const renderBadgeAnalytics = () => (
    <Card>
      <CardHeader>
        <CardTitle>Badge Distribution Analysis</CardTitle>
        <CardDescription>Achievement patterns across all students</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {analytics.badgeDistribution.map((category) => (
            <div key={category.category} className="space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-medium capitalize">{category.category}</h4>
                <span className="text-sm text-muted-foreground">
                  Total: {category.bronze + category.silver + category.gold + category.platinum}
                </span>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">{category.bronze}</div>
                  <div className="text-xs text-muted-foreground">Bronze</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-bold text-gray-600">{category.silver}</div>
                  <div className="text-xs text-muted-foreground">Silver</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <div className="text-lg font-bold text-yellow-600">{category.gold}</div>
                  <div className="text-xs text-muted-foreground">Gold</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">{category.platinum}</div>
                  <div className="text-xs text-muted-foreground">Platinum</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            {mode === 'student' ? 'Your performance insights' : 'Comprehensive system analytics'}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={() => exportData('full')}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Performance Metrics */}
      {renderPerformanceMetrics()}

      {/* Main Analytics */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          {mode === 'admin' && <TabsTrigger value="insights">Insights</TabsTrigger>}
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>
                Track changes in attendance, participation, and engagement over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                renderTrendChart()
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          {mode === 'admin' ? renderStudentPerformance() : (
            <Card>
              <CardHeader>
                <CardTitle>Your Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <Calendar className="mx-auto h-8 w-8 text-blue-500 mb-2" />
                    <p className="text-2xl font-bold">95%</p>
                    <p className="text-sm text-muted-foreground">Attendance Rate</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Users className="mx-auto h-8 w-8 text-green-500 mb-2" />
                    <p className="text-2xl font-bold">88</p>
                    <p className="text-sm text-muted-foreground">Participation Score</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Target className="mx-auto h-8 w-8 text-purple-500 mb-2" />
                    <p className="text-2xl font-bold">7</p>
                    <p className="text-sm text-muted-foreground">Badges Earned</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="badges" className="space-y-4">
          {renderBadgeAnalytics()}
        </TabsContent>

        {mode === 'admin' && (
          <TabsContent value="insights" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Key Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      Attendance has improved by 12% over the last month
                    </AlertDescription>
                  </Alert>
                  
                  <Alert>
                    <Users className="h-4 w-4" />
                    <AlertDescription>
                      Discussion participation is highest on Tuesdays and Thursdays
                    </AlertDescription>
                  </Alert>
                  
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      3 students have attendance rates below 75% threshold
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Engagement Strategy</h4>
                    <p className="text-sm text-blue-700">
                      Consider gamifying Tuesday sessions to maintain high participation
                    </p>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <h4 className="font-medium text-yellow-900">At-Risk Intervention</h4>
                    <p className="text-sm text-yellow-700">
                      Schedule one-on-one meetings with students below 75% attendance
                    </p>
                  </div>
                  
                  <div className="p-3 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Badge Optimization</h4>
                    <p className="text-sm text-green-700">
                      Introduce new collaboration badges to boost team activities
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default Analytics;