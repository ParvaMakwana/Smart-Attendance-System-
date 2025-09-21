import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Star, 
  Trophy, 
  Medal, 
  Crown,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  Lightbulb,
  Calendar,
  Target,
  Zap,
  Gift
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { mockBadges, getCurrentUser, mockBadgeAPI } from '@/lib/mockData';
import { Badge as BadgeType } from '@/types';

interface BadgeSystemProps {
  mode?: 'student' | 'admin';
  studentId?: string;
}

export const BadgeSystem: React.FC<BadgeSystemProps> = ({ 
  mode = 'student', 
  studentId 
}) => {
  const [studentBadges, setStudentBadges] = useState<BadgeType[]>([]);
  const [availableBadges, setAvailableBadges] = useState<BadgeType[]>(mockBadges);
  const [selectedBadge, setSelectedBadge] = useState<BadgeType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [recentlyEarned, setRecentlyEarned] = useState<BadgeType[]>([]);

  const user = getCurrentUser();
  const currentStudentId = studentId || user.id;

  useEffect(() => {
    loadBadgeData();
  }, [currentStudentId]);

  const loadBadgeData = () => {
    // Load student badges from localStorage
    const badges = JSON.parse(localStorage.getItem('studentBadges') || '{}');
    const earned = badges[currentStudentId] || [];
    setStudentBadges(earned);

    // Check for recently earned badges (last 24 hours)
    const recent = earned.filter((badge: BadgeType) => {
      if (!badge.earnedAt) return false;
      const earnedTime = new Date(badge.earnedAt).getTime();
      const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
      return earnedTime > dayAgo;
    });
    setRecentlyEarned(recent);
  };

  const checkEligibilityAndAward = async () => {
    setIsLoading(true);
    try {
      const eligibleBadges = await mockBadgeAPI.checkBadgeEligibility(currentStudentId);
      
      for (const badge of eligibleBadges) {
        if (!studentBadges.some(b => b.id === badge.id)) {
          await mockBadgeAPI.awardBadge(currentStudentId, badge.id);
        }
      }
      
      loadBadgeData();
    } catch (error) {
      console.error('Error checking badge eligibility:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getBadgeIcon = (category: string, level: string) => {
    const iconMap = {
      attendance: { bronze: Calendar, silver: Clock, gold: CheckCircle, platinum: Crown },
      discussion: { bronze: Users, silver: TrendingUp, gold: Star, platinum: Trophy },
      achievement: { bronze: Target, silver: Award, gold: Medal, platinum: Crown },
      collaboration: { bronze: Users, silver: TrendingUp, gold: Star, platinum: Trophy },
      innovation: { bronze: Lightbulb, silver: Zap, gold: Star, platinum: Crown }
    };
    
    const IconComponent = iconMap[category as keyof typeof iconMap]?.[level as keyof typeof iconMap.attendance] || Award;
    return IconComponent;
  };

  const getBadgeColor = (level: string) => {
    const colorMap = {
      bronze: 'text-orange-600 bg-orange-50 border-orange-200',
      silver: 'text-gray-600 bg-gray-50 border-gray-200',
      gold: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      platinum: 'text-purple-600 bg-purple-50 border-purple-200'
    };
    return colorMap[level as keyof typeof colorMap] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const calculateProgress = (badge: BadgeType) => {
    const user = getCurrentUser();
    let progress = 0;
    let maxProgress = 100;

    switch (badge.category) {
      case 'attendance':
        progress = user.attendanceRate;
        maxProgress = badge.criteria.attendanceRate || 100;
        break;
      case 'discussion':
        progress = user.participationScore;
        maxProgress = badge.criteria.engagementScore || 100;
        break;
      case 'collaboration':
        progress = Math.min(user.participationScore + 10, 100);
        maxProgress = badge.criteria.engagementScore || 100;
        break;
      case 'innovation':
        progress = Math.random() * 80 + 10;
        maxProgress = badge.criteria.qualityThreshold || 100;
        break;
      default:
        progress = Math.random() * 90 + 5;
    }

    return {
      current: Math.min(progress, maxProgress),
      max: maxProgress,
      percentage: Math.min((progress / maxProgress) * 100, 100)
    };
  };

  const getBadgeStats = () => {
    const stats = {
      total: studentBadges.length,
      bronze: studentBadges.filter(b => b.level === 'bronze').length,
      silver: studentBadges.filter(b => b.level === 'silver').length,
      gold: studentBadges.filter(b => b.level === 'gold').length,
      platinum: studentBadges.filter(b => b.level === 'platinum').length,
      categories: {
        attendance: studentBadges.filter(b => b.category === 'attendance').length,
        discussion: studentBadges.filter(b => b.category === 'discussion').length,
        achievement: studentBadges.filter(b => b.category === 'achievement').length,
        collaboration: studentBadges.filter(b => b.category === 'collaboration').length,
        innovation: studentBadges.filter(b => b.category === 'innovation').length,
      }
    };
    return stats;
  };

  const renderBadgeCard = (badge: BadgeType, isEarned: boolean = false) => {
    const IconComponent = getBadgeIcon(badge.category, badge.level);
    const progress = calculateProgress(badge);
    const colorClasses = getBadgeColor(badge.level);

    return (
      <Card 
        key={badge.id} 
        className={`cursor-pointer transition-all hover:shadow-md ${
          isEarned ? `${colorClasses} border-2` : 'opacity-75'
        }`}
        onClick={() => setSelectedBadge(badge)}
      >
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${
              isEarned ? colorClasses : 'bg-gray-100 text-gray-400'
            }`}>
              <IconComponent className="h-8 w-8" />
            </div>
            
            <div>
              <h3 className="font-semibold text-lg">{badge.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{badge.description}</p>
            </div>

            <div className="flex justify-center gap-2">
              <Badge variant={isEarned ? 'default' : 'outline'} className="capitalize">
                {badge.level}
              </Badge>
              <Badge variant="secondary" className="capitalize">
                {badge.category}
              </Badge>
            </div>

            {!isEarned && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{Math.round(progress.current)}/{progress.max}</span>
                </div>
                <Progress value={progress.percentage} className="h-2" />
              </div>
            )}

            {isEarned && badge.earnedAt && (
              <div className="text-xs text-muted-foreground">
                Earned on {new Date(badge.earnedAt).toLocaleDateString()}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const stats = getBadgeStats();

  return (
    <div className="space-y-6">
      {/* Recent Achievements Alert */}
      {recentlyEarned.length > 0 && (
        <Alert className="border-green-200 bg-green-50">
          <Gift className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            🎉 Congratulations! You've earned {recentlyEarned.length} new badge{recentlyEarned.length > 1 ? 's' : ''} recently!
          </AlertDescription>
        </Alert>
      )}

      {/* Badge Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total Badges</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.bronze}</div>
            <div className="text-sm text-muted-foreground">Bronze</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-600">{stats.silver}</div>
            <div className="text-sm text-muted-foreground">Silver</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.gold}</div>
            <div className="text-sm text-muted-foreground">Gold</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.platinum}</div>
            <div className="text-sm text-muted-foreground">Platinum</div>
          </CardContent>
        </Card>
      </div>

      {mode === 'student' && (
        <div className="flex justify-center">
          <Button 
            onClick={checkEligibilityAndAward} 
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <>
                <Clock className="mr-2 h-4 w-4 animate-spin" />
                Checking Eligibility...
              </>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Check for New Badges
              </>
            )}
          </Button>
        </div>
      )}

      {/* Badge Collection */}
      <Tabs defaultValue="earned" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="earned">Earned ({stats.total})</TabsTrigger>
          <TabsTrigger value="available">Available ({availableBadges.length - stats.total})</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="earned" className="space-y-4">
          {studentBadges.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {studentBadges.map((badge) => renderBadgeCard(badge, true))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Award className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Badges Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start participating in classes and activities to earn your first badge!
                </p>
                <Button onClick={checkEligibilityAndAward}>
                  Check Eligibility
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="available" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableBadges
              .filter(badge => !studentBadges.some(earned => earned.id === badge.id))
              .map((badge) => renderBadgeCard(badge, false))
            }
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(stats.categories).map(([category, count]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 capitalize">
                    {category === 'attendance' && <Calendar className="h-5 w-5" />}
                    {category === 'discussion' && <Users className="h-5 w-5" />}
                    {category === 'achievement' && <Trophy className="h-5 w-5" />}
                    {category === 'collaboration' && <Star className="h-5 w-5" />}
                    {category === 'innovation' && <Lightbulb className="h-5 w-5" />}
                    {category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">{count}</div>
                    <div className="text-sm text-muted-foreground">
                      Badges earned in this category
                    </div>
                    <div className="mt-4">
                      <Progress 
                        value={(count / availableBadges.filter(b => b.category === category).length) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Badge Detail Modal */}
      <Dialog open={!!selectedBadge} onOpenChange={() => setSelectedBadge(null)}>
        <DialogContent className="max-w-md">
          {selectedBadge && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  {React.createElement(getBadgeIcon(selectedBadge.category, selectedBadge.level), {
                    className: "h-8 w-8"
                  })}
                  {selectedBadge.name}
                </DialogTitle>
                <DialogDescription>
                  {selectedBadge.description}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="flex justify-center gap-2">
                  <Badge variant="default" className="capitalize">
                    {selectedBadge.level}
                  </Badge>
                  <Badge variant="secondary" className="capitalize">
                    {selectedBadge.category}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">Requirements:</h4>
                  <div className="text-sm space-y-1">
                    {selectedBadge.criteria.attendanceRate && (
                      <div>• Attendance Rate: {selectedBadge.criteria.attendanceRate}%</div>
                    )}
                    {selectedBadge.criteria.participationCount && (
                      <div>• Participation: {selectedBadge.criteria.participationCount} activities</div>
                    )}
                    {selectedBadge.criteria.engagementScore && (
                      <div>• Engagement Score: {selectedBadge.criteria.engagementScore}</div>
                    )}
                    {selectedBadge.criteria.consecutiveDays && (
                      <div>• Consecutive Days: {selectedBadge.criteria.consecutiveDays}</div>
                    )}
                    {selectedBadge.criteria.timeframe && (
                      <div>• Timeframe: {selectedBadge.criteria.timeframe}</div>
                    )}
                  </div>
                </div>

                {!studentBadges.some(b => b.id === selectedBadge.id) && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Your Progress:</h4>
                    {(() => {
                      const progress = calculateProgress(selectedBadge);
                      return (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{Math.round(progress.current)}/{progress.max}</span>
                          </div>
                          <Progress value={progress.percentage} />
                        </div>
                      );
                    })()}
                  </div>
                )}

                {selectedBadge.earnedAt && (
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="mx-auto h-8 w-8 text-green-600 mb-2" />
                    <div className="text-sm text-green-800">
                      Earned on {new Date(selectedBadge.earnedAt).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BadgeSystem;