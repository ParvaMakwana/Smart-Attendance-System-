import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  BookOpen, 
  Building, 
  IdCard,
  Calendar,
  Edit,
  Save,
  X,
  Upload,
  Award,
  TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from './Auth/AuthProvider';

export const UserProfile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    course: user?.course || '',
    program: user?.program || '',
    department: user?.department || '',
    avatar: user?.avatar || ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  if (!user) return null;

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const success = await updateProfile(formData);
      if (success) {
        setMessage('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to update profile. Please try again.');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      course: user.course || '',
      program: user.program || '',
      department: user.department || '',
      avatar: user.avatar || ''
    });
    setIsEditing(false);
    setMessage('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({ ...prev, avatar: e.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {message && (
        <Alert className={message.includes('success') ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          <AlertDescription className={message.includes('success') ? 'text-green-800' : 'text-red-800'}>
            {message}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                  {(isEditing ? formData.avatar : user.avatar) ? (
                    <img 
                      src={isEditing ? formData.avatar : user.avatar} 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <User className="h-10 w-10 text-muted-foreground" />
                  )}
                </div>
                {isEditing && (
                  <div className="absolute -bottom-2 -right-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="profile-upload"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="rounded-full w-8 h-8 p-0"
                      onClick={() => document.getElementById('profile-upload')?.click()}
                    >
                      <Upload className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
              <div>
                <CardTitle className="text-2xl">{user.name}</CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">
                    {user.role}
                  </Badge>
                  {user.role === 'student' ? user.studentId : user.adminId}
                </CardDescription>
              </div>
            </div>
            
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save
                      </>
                    )}
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Basic Information</h3>
              
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                {isEditing ? (
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{user.name}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{user.email}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                {isEditing ? (
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{user.phone || 'Not provided'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Registration Date</Label>
                <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{formatDate(user.registrationDate)}</span>
                </div>
              </div>
            </div>

            {/* Role-specific Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">
                {user.role === 'student' ? 'Academic Information' : 'Professional Information'}
              </h3>
              
              <div className="space-y-2">
                <Label>{user.role === 'student' ? 'Student ID' : 'Admin ID'}</Label>
                <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                  <IdCard className="h-4 w-4 text-muted-foreground" />
                  <span>{user.role === 'student' ? user.studentId : user.adminId}</span>
                </div>
              </div>

              {user.role === 'student' ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="course">Course/Class</Label>
                    {isEditing ? (
                      <Input
                        id="course"
                        value={formData.course}
                        onChange={(e) => setFormData(prev => ({ ...prev, course: e.target.value }))}
                      />
                    ) : (
                      <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span>{user.course || 'Not specified'}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="program">Program</Label>
                    {isEditing ? (
                      <Input
                        id="program"
                        value={formData.program}
                        onChange={(e) => setFormData(prev => ({ ...prev, program: e.target.value }))}
                      />
                    ) : (
                      <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span>{user.program || 'Not specified'}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Academic Year</Label>
                    <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{user.year ? `${user.year}${user.year === 1 ? 'st' : user.year === 2 ? 'nd' : user.year === 3 ? 'rd' : 'th'} Year` : 'Not specified'}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    {isEditing ? (
                      <Input
                        id="department"
                        value={formData.department}
                        onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                      />
                    ) : (
                      <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <span>{user.department || 'Not specified'}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Role Level</Label>
                    <div className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <span className="capitalize">{user.roleLevel || 'Not specified'}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Performance Summary for Students */}
          {user.role === 'student' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Performance Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">95%</div>
                    <div className="text-sm text-muted-foreground">Attendance Rate</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">88</div>
                    <div className="text-sm text-muted-foreground">Participation Score</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">7</div>
                    <div className="text-sm text-muted-foreground">Badges Earned</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProfile;