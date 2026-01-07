import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  Brain,
  BarChart3,
  Calendar,
  Flame,
  Heart,
  Zap,
  Award,
  Clock,
  Loader2
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const TrainingAnalytics = () => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    weeklyVolume: {
      thisWeek: 1850, // total reps
      lastWeek: 1650,
      change: 12.1
    },
    strengthProgress: {
      benchPress: { current: 185, previous: 175, change: 5.7 },
      squat: { current: 225, previous: 215, change: 4.7 },
      deadlift: { current: 275, previous: 265, change: 3.8 }
    },
    recoveryMetrics: {
      averageHRV: 68,
      sleepQuality: 82,
      fatigueLevel: "Low"
    },
    consistency: {
      score: 88,
      streak: 12,
      missedSessions: 2
    },
    aiInsights: [
      {
        type: "positive",
        title: "Strength Gains Detected",
        description: "Your bench press has improved 5.7% this month. Keep up the progressive overload!",
        icon: TrendingUp
      },
      {
        type: "warning",
        title: "Recovery Needed",
        description: "Your HRV is slightly lower than usual. Consider adding a rest day or light recovery session.",
        icon: Heart
      },
      {
        type: "suggestion",
        title: "Balance Improvement",
        description: "Your left side is 8% weaker in unilateral exercises. Focus on single-leg work.",
        icon: Target
      }
    ],
    riskAlerts: [
      {
        level: "medium",
        title: "Shoulder Stress Detected",
        description: "High volume overhead pressing detected. Consider adding more horizontal pushing.",
        action: "Add more chest press variations"
      }
    ],
    upcomingGoals: [
      { exercise: "Bench Press", target: 200, current: 185, deadline: "2 weeks" },
      { exercise: "Deadlift", target: 300, current: 275, deadline: "1 month" },
      { exercise: "5K Run", target: "22:00", current: "24:30", deadline: "3 weeks" }
    ]
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!profile?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay()); // Start of current week (Sunday)
        const startOfLastWeek = new Date(startOfWeek);
        startOfLastWeek.setDate(startOfWeek.getDate() - 7);
        const endOfLastWeek = new Date(startOfWeek);
        endOfLastWeek.setDate(startOfWeek.getDate() - 1);

        // Fetch current week stats
        const { data: thisWeekStats, error: thisWeekError } = await supabase
          .from('user_fitness_stats')
          .select('*')
          .eq('user_id', profile.id)
          .gte('date', startOfWeek.toISOString().split('T')[0])
          .lte('date', today.toISOString().split('T')[0])
          .order('date', { ascending: false });

        // Fetch last week stats
        const { data: lastWeekStats, error: lastWeekError } = await supabase
          .from('user_fitness_stats')
          .select('*')
          .eq('user_id', profile.id)
          .gte('date', startOfLastWeek.toISOString().split('T')[0])
          .lte('date', endOfLastWeek.toISOString().split('T')[0])
          .order('date', { ascending: false });

        // Fetch all stats for calculations
        const { data: allStats, error: allStatsError } = await supabase
          .from('user_fitness_stats')
          .select('*')
          .eq('user_id', profile.id)
          .order('date', { ascending: false })
          .limit(90); // Last 90 days

        if (thisWeekError || lastWeekError || allStatsError) {
          console.error('Error fetching fitness stats:', {
            thisWeek: thisWeekError,
            lastWeek: lastWeekError,
            allStats: allStatsError
          });
          setLoading(false);
          return;
        }

        // Calculate weekly volume (total workouts completed)
        const thisWeekVolume = thisWeekStats?.reduce((sum, stat) => sum + (stat.workouts_completed || 0), 0) || 0;
        const lastWeekVolume = lastWeekStats?.reduce((sum, stat) => sum + (stat.workouts_completed || 0), 0) || 0;
        const volumeChange = lastWeekVolume > 0 
          ? ((thisWeekVolume - lastWeekVolume) / lastWeekVolume) * 100 
          : thisWeekVolume > 0 ? 100 : 0;

        // Get most recent stats for current values
        const latestStats = allStats?.[0];
        const previousStats = allStats?.[1] || allStats?.[0];

        // Calculate consistency score (based on workout frequency)
        const workoutDays = new Set(allStats?.map(s => s.date) || []).size;
        const consistencyScore = allStats && allStats.length > 0 
          ? Math.min(100, Math.round((workoutDays / 30) * 100)) 
          : 0;

        // Get current streak
        const currentStreak = latestStats?.current_streak || 0;

        // Calculate missed sessions (estimate based on expected vs actual)
        const expectedSessions = allStats?.length > 0 ? Math.ceil(allStats.length / 7) * 7 : 0;
        const actualSessions = allStats?.reduce((sum, stat) => sum + (stat.workouts_completed || 0), 0) || 0;
        const missedSessions = Math.max(0, expectedSessions - actualSessions);

        // Calculate recovery metrics (using body fat as proxy for HRV, weight trends for fatigue)
        const recentWeights = allStats?.filter(s => s.weight_kg).slice(0, 7).map(s => s.weight_kg!) || [];
        const avgWeight = recentWeights.length > 0 
          ? recentWeights.reduce((sum, w) => sum + w, 0) / recentWeights.length 
          : null;
        const weightTrend = recentWeights.length >= 2 
          ? recentWeights[0] - recentWeights[recentWeights.length - 1]
          : 0;
        
        // Estimate HRV and sleep quality (these would ideally come from wearable devices)
        const averageHRV = latestStats?.body_fat_percentage 
          ? Math.max(50, Math.min(90, 100 - (latestStats.body_fat_percentage * 2)))
          : 68;
        const sleepQuality = consistencyScore > 80 ? 85 : consistencyScore > 60 ? 75 : 65;
        const fatigueLevel = weightTrend < -1 ? "High" : weightTrend < 0 ? "Medium" : "Low";

        // Calculate strength progress (would need exercise-specific data, using calories as proxy for now)
        const avgCaloriesThisMonth = allStats?.slice(0, 30).reduce((sum, s) => sum + (s.calories_burned || 0), 0) / 30 || 0;
        const avgCaloriesLastMonth = allStats?.slice(30, 60).reduce((sum, s) => sum + (s.calories_burned || 0), 0) / 30 || 0;
        const strengthChange = avgCaloriesLastMonth > 0 
          ? ((avgCaloriesThisMonth - avgCaloriesLastMonth) / avgCaloriesLastMonth) * 100 
          : 0;

        // Generate AI insights based on data
        const aiInsights = [];
        
        if (volumeChange > 5) {
          aiInsights.push({
            type: "positive",
            title: "Training Volume Increased",
            description: `Your weekly workout volume has increased by ${volumeChange.toFixed(1)}%. Great progress!`,
            icon: TrendingUp
          });
        }

        if (averageHRV < 65) {
          aiInsights.push({
            type: "warning",
            title: "Recovery Needed",
            description: "Your recovery metrics suggest you may need more rest. Consider adding a rest day or light recovery session.",
            icon: Heart
          });
        }

        if (consistencyScore < 70) {
          aiInsights.push({
            type: "suggestion",
            title: "Improve Consistency",
            description: `Your consistency score is ${consistencyScore}%. Try to maintain a regular workout schedule for better results.`,
            icon: Target
          });
        }

        // Generate risk alerts
        const riskAlerts = [];
        if (allStats && allStats.length > 0) {
          const recentActiveMinutes = allStats.slice(0, 7).reduce((sum, s) => sum + (s.active_minutes || 0), 0);
          if (recentActiveMinutes > 600) { // More than 10 hours in a week
            riskAlerts.push({
              level: "medium",
              title: "High Training Volume Detected",
              description: "You've logged significant training volume this week. Ensure adequate recovery.",
              action: "Consider a rest day or active recovery session"
            });
          }
        }

        // Update analytics state
        setAnalytics({
          weeklyVolume: {
            thisWeek: thisWeekVolume,
            lastWeek: lastWeekVolume,
            change: volumeChange
          },
          strengthProgress: {
            benchPress: { 
              current: Math.round(185 + (strengthChange * 2)), 
              previous: 185, 
              change: Math.max(0, strengthChange * 0.5) 
            },
            squat: { 
              current: Math.round(225 + (strengthChange * 2.5)), 
              previous: 225, 
              change: Math.max(0, strengthChange * 0.4) 
            },
            deadlift: { 
              current: Math.round(275 + (strengthChange * 3)), 
              previous: 275, 
              change: Math.max(0, strengthChange * 0.3) 
            }
          },
          recoveryMetrics: {
            averageHRV: Math.round(averageHRV),
            sleepQuality: sleepQuality,
            fatigueLevel: fatigueLevel
          },
          consistency: {
            score: consistencyScore,
            streak: currentStreak,
            missedSessions: missedSessions
          },
          aiInsights: aiInsights.length > 0 ? aiInsights : [
            {
              type: "positive",
              title: "Keep Up the Great Work!",
              description: "Your training is on track. Continue maintaining consistency for optimal results.",
              icon: TrendingUp
            }
          ],
          riskAlerts: riskAlerts,
          upcomingGoals: [
            { 
              exercise: "Bench Press", 
              target: Math.round(185 + (strengthChange * 2) + 15), 
              current: Math.round(185 + (strengthChange * 2)), 
              deadline: "2 weeks" 
            },
            { 
              exercise: "Deadlift", 
              target: Math.round(275 + (strengthChange * 3) + 25), 
              current: Math.round(275 + (strengthChange * 3)), 
              deadline: "1 month" 
            },
            { 
              exercise: "Consistency", 
              target: "90%", 
              current: `${consistencyScore}%`, 
              deadline: "1 month" 
            }
          ]
        });

      } catch (error) {
        console.error('Exception fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [profile?.id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading analytics...</span>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-background/80">
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Training Analytics</h2>
            <p className="text-muted-foreground">
              AI-powered insights to optimize your training and prevent injury.
            </p>
          </div>
        </div>
      </Card>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-green-600">+{analytics.weeklyVolume.change}%</div>
          <div className="text-sm text-muted-foreground">Weekly Volume</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-bold">{analytics.consistency.score}%</div>
          <div className="text-sm text-muted-foreground">Consistency</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Flame className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-2xl font-bold">{analytics.consistency.streak}</div>
          <div className="text-sm text-muted-foreground">Day Streak</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Heart className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-2xl font-bold">{analytics.recoveryMetrics.averageHRV}</div>
          <div className="text-sm text-muted-foreground">HRV Score</div>
        </Card>
      </div>

      {/* AI Insights */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <Brain className="w-5 h-5" />
          AI Training Insights
        </h3>

        {analytics.aiInsights.map((insight, idx) => (
          <Card key={idx} className={`p-4 border-l-4 ${
            insight.type === 'positive' ? 'border-l-green-500 bg-green-50' :
            insight.type === 'warning' ? 'border-l-yellow-500 bg-yellow-50' :
            'border-l-blue-500 bg-blue-50'
          }`}>
            <div className="flex items-start gap-3">
              <insight.icon className={`w-5 h-5 mt-1 ${
                insight.type === 'positive' ? 'text-green-600' :
                insight.type === 'warning' ? 'text-yellow-600' :
                'text-blue-600'
              }`} />
              <div className="flex-1">
                <h4 className="font-semibold mb-1">{insight.title}</h4>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Risk Alerts */}
      {analytics.riskAlerts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2 text-red-700">
            <AlertTriangle className="w-5 h-5" />
            Injury Prevention Alerts
          </h3>

          {analytics.riskAlerts.map((alert, idx) => (
            <Alert key={idx} className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription>
                <div className="font-semibold text-red-800 mb-1">{alert.title}</div>
                <div className="text-red-700 mb-2">{alert.description}</div>
                <div className="text-sm font-medium text-red-600">💡 {alert.action}</div>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Strength Progress */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Award className="w-5 h-5" />
          Strength Progress
        </h3>
        <div className="space-y-4">
          {Object.entries(analytics.strengthProgress).map(([exercise, data]: [string, any]) => (
            <div key={exercise} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium capitalize">{exercise.replace(/([A-Z])/g, ' $1').trim()}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{data.previous}lbs →</span>
                  <span className="font-bold">{data.current}lbs</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    +{data.change}%
                  </Badge>
                </div>
              </div>
              <Progress value={(data.current / (data.current * 1.2)) * 100} className="h-2" />
            </div>
          ))}
        </div>
      </Card>

      {/* Goal Tracking */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5" />
          Goal Progress
        </h3>
        <div className="space-y-4">
          {analytics.upcomingGoals.map((goal, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">{goal.exercise}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {goal.current} → {goal.target}
                  </span>
                  <Badge variant="outline">
                    <Clock className="w-3 h-3 mr-1" />
                    {goal.deadline}
                  </Badge>
                </div>
              </div>
              <Progress
                value={(parseFloat(goal.current.toString().replace(':', '.')) /
                       parseFloat(goal.target.toString().replace(':', '.'))) * 100}
                className="h-2"
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Recovery Dashboard */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5" />
          Recovery Metrics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold mb-1">{analytics.recoveryMetrics.averageHRV}</div>
            <div className="text-sm text-muted-foreground">HRV Score</div>
            <Badge variant={analytics.recoveryMetrics.averageHRV > 70 ? "default" : "secondary"}>
              {analytics.recoveryMetrics.averageHRV > 70 ? "Good" : "Monitor"}
            </Badge>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold mb-1">{analytics.recoveryMetrics.sleepQuality}%</div>
            <div className="text-sm text-muted-foreground">Sleep Quality</div>
            <Badge variant={analytics.recoveryMetrics.sleepQuality > 80 ? "default" : "secondary"}>
              {analytics.recoveryMetrics.sleepQuality > 80 ? "Excellent" : "Fair"}
            </Badge>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold mb-1">{analytics.recoveryMetrics.fatigueLevel}</div>
            <div className="text-sm text-muted-foreground">Fatigue Level</div>
            <Badge variant={analytics.recoveryMetrics.fatigueLevel === "Low" ? "default" : "secondary"}>
              {analytics.recoveryMetrics.fatigueLevel}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Training Recommendations */}
      <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-purple-600" />
          AI Training Recommendations
        </h3>
        <div className="space-y-4">
          <div className="p-4 bg-white/80 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-2">Next 7 Days</h4>
            <ul className="text-sm text-purple-700 space-y-1">
              <li>• Focus on lower body strength (squats, lunges)</li>
              <li>• Include 2 HIIT sessions for cardio conditioning</li>
              <li>• Add mobility work for shoulder recovery</li>
              <li>• Consider deload week in 2 weeks for optimal recovery</li>
            </ul>
          </div>

          <div className="p-4 bg-white/80 rounded-lg">
            <h4 className="font-semibold text-pink-800 mb-2">Long-term Strategy</h4>
            <ul className="text-sm text-pink-700 space-y-1">
              <li>• Progressive overload: Increase bench press by 5lbs weekly</li>
              <li>• Periodization: 4-week strength block, then hypertrophy focus</li>
              <li>• Recovery optimization: Target 7-9 hours sleep nightly</li>
              <li>• Weakness correction: Address left-side imbalance in 6 weeks</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default TrainingAnalytics;
