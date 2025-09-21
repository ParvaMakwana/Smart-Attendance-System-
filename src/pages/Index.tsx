import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  Camera, 
  BarChart3, 
  Award, 
  MessageSquare,
  CheckCircle,
  TrendingUp,
  Clock,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AuthProvider, useAuth } from '@/components/Auth/AuthProvider';
import LoginForm from '@/components/Auth/LoginForm';
import RegisterForm from '@/components/Auth/RegisterForm';
import StudentDashboard from '@/components/StudentDashboard';
import AdminDashboard from '@/components/AdminDashboard';
import UserProfile from '@/components/UserProfile';
import Footer from '@/components/Footer';

const AuthenticatedApp: React.FC = () => {
  const { user, logout, users } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'profile'>('dashboard');

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <LandingPage />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navigation Header */}
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <UserCheck className="h-8 w-8 text-blue-600" />
                <span className="text-xl font-bold">Smart Attendance</span>
              </div>
              <Badge variant="outline" className="capitalize">
                {user.role} Dashboard
              </Badge>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <img 
                  src={user.avatar} 
                  alt={user.name}
                  className="w-8 h-8 rounded-full"
                />
                <span className="font-medium">{user.name}</span>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant={currentView === 'dashboard' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('dashboard')}
                >
                  Dashboard
                </Button>
                <Button
                  variant={currentView === 'profile' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('profile')}
                >
                  Profile
                </Button>
                <Button variant="outline" size="sm" onClick={logout}>
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {currentView === 'dashboard' ? (
          user.role === 'student' ? <StudentDashboard /> : <AdminDashboard />
        ) : (
          <div className="container mx-auto px-4 py-8">
            <UserProfile />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

const LandingPage: React.FC = () => {
  const [authMode, setAuthMode] = useState<'landing' | 'student-login' | 'admin-login' | 'student-register' | 'admin-register'>('landing');
  const { users } = useAuth();

  if (authMode === 'student-login') {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <LoginForm 
            role="student" 
            onSwitchToRegister={() => setAuthMode('student-register')} 
          />
        </div>
        <Footer />
      </div>
    );
  }

  if (authMode === 'admin-login') {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <LoginForm 
            role="admin" 
            onSwitchToRegister={() => setAuthMode('admin-register')} 
          />
        </div>
        <Footer />
      </div>
    );
  }

  if (authMode === 'student-register') {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <RegisterForm 
            role="student" 
            onSwitchToLogin={() => setAuthMode('student-login')} 
          />
        </div>
        <Footer />
      </div>
    );
  }

  if (authMode === 'admin-register') {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <RegisterForm 
            role="admin" 
            onSwitchToLogin={() => setAuthMode('admin-login')} 
          />
        </div>
        <Footer />
      </div>
    );
  }

  const studentCount = users.filter(u => u.role === 'student').length;
  const adminCount = users.filter(u => u.role === 'admin').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8 mb-16">
          <div className="flex justify-center">
            <div className="flex items-center gap-3 p-3 bg-white rounded-full shadow-lg">
              <UserCheck className="h-12 w-12 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Smart Attendance</span>
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent leading-tight">
            Smart Attendance & Engagement System
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Advanced attendance tracking with AI-powered facial recognition, real-time participation analysis, 
            and gamified engagement badges. Transform your classroom experience with intelligent insights.
          </p>

          {/* Login Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg"
              onClick={() => setAuthMode('student-login')}
            >
              <Users className="mr-2 h-5 w-5" />
              Student Login
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg"
              onClick={() => setAuthMode('admin-login')}
            >
              <Shield className="mr-2 h-5 w-5" />
              Admin Login
            </Button>
          </div>

          {/* Registration Links */}
          <div className="text-center space-y-2">
            <p className="text-gray-600">Don't have an account?</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="link" 
                className="text-blue-600 hover:text-blue-700"
                onClick={() => setAuthMode('student-register')}
              >
                Register as Student
              </Button>
              <Button 
                variant="link" 
                className="text-blue-600 hover:text-blue-700"
                onClick={() => setAuthMode('admin-register')}
              >
                Register as Admin
              </Button>
            </div>
          </div>

          {/* User Statistics */}
          {(studentCount > 0 || adminCount > 0) && (
            <div className="flex justify-center gap-8 pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{studentCount}</div>
                <div className="text-sm text-gray-600">Registered Students</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{adminCount}</div>
                <div className="text-sm text-gray-600">Registered Admins</div>
              </div>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="space-y-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Experience the future of attendance management with our comprehensive suite of intelligent tools
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow duration-300 border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Camera className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl">Facial Recognition</CardTitle>
                <CardDescription>
                  AI-powered identity verification with 99.5% accuracy and anti-spoofing technology
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Liveness detection
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Real-time processing
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Secure biometric storage
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-300 border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <MessageSquare className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Participation Tracking</CardTitle>
                <CardDescription>
                  Analyze chat logs, speech transcription, and forum interactions for comprehensive engagement metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Sentiment analysis
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Automated scoring
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Multi-modal tracking
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-300 border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-xl">Gamified Engagement Badges</CardTitle>
                <CardDescription>
                  Motivate students with achievement badges across 5 categories and 4 progressive levels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    20+ badge types
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Progress tracking
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Social sharing
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-300 border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="text-xl">Advanced Analytics</CardTitle>
                <CardDescription>
                  Comprehensive dashboards with trend analysis, predictive insights, and performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Real-time trends
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Risk identification
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Export capabilities
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-300 border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-red-600" />
                </div>
                <CardTitle className="text-xl">Performance Monitoring</CardTitle>
                <CardDescription>
                  Track individual and class-wide performance with intelligent alerts and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Smart notifications
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Intervention alerts
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Progress tracking
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-300 border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle className="text-xl">Real-time Updates</CardTitle>
                <CardDescription>
                  Live attendance monitoring with instant notifications and seamless synchronization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Live monitoring
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Instant alerts
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Cross-platform sync
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center py-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Get Started?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of educators and students already using our smart attendance system
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4"
              onClick={() => setAuthMode('student-register')}
            >
              Get Started as Student
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4"
              onClick={() => setAuthMode('admin-register')}
            >
              Get Started as Admin
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Index() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}