import { Activity, Apple, Calendar as CalendarIcon, Dumbbell, Flame, Heart, TrendingUp, Users, Zap, Target, ChevronLeft, ChevronRight, Coins, Gift, Trophy, Star, Camera } from "lucide-react";
import { useRouter } from "../../hooks/useRouter";
import { useState, useEffect } from "react";
import Logo from "@/components/Logo";
import StatCard from "@/components/dashboard/StatCard";
import CalendarWidget from "@/components/dashboard/CalendarWidget";
import ProgressRing from "@/components/dashboard/ProgressRing";
import { SimpleAIChat } from "@/components/dashboard/SimpleAIChat";
import { CommunityActivityFeed } from "@/components/dashboard/CommunityActivityFeed";
import { WearableDataSync } from "@/components/dashboard/WearableDataSync";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { OnboardingDialog } from "@/components/ui/onboarding-dialog";

const Index = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { profile } = useAuth();
  const [currentInsight, setCurrentInsight] = useState(0);
  const [oCoins, setOCoins] = useState(245);
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    workoutsThisWeek: 0,
    caloriesToday: 0,
    activeMinutes: 0,
    currentStreak: 0,
    bodyStats: {
      weight: 0,
      bodyFat: 0,
      muscleMass: 0
    }
  });
  const [userPreferences, setUserPreferences] = useState({
    fitnessDevices: ['Apple Watch', 'MyFitnessPal'],
    preferredSupermarket: 'Whole Foods'
  });
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [hasCheckedOnboarding, setHasCheckedOnboarding] = useState(false);

  const rewards = [
    {
      id: 1,
      name: "OFit Protein Shaker",
      cost: 150,
      image: "/rewards/protein-shaker.jpg",
      category: "Fitness Gear",
      limited: false,
      popular: true
    },
    {
      id: 2,
      name: "Premium Water Bottle",
      cost: 200,
      image: "/rewards/water-bottle.jpg",
      category: "Hydration",
      limited: false,
      popular: false
    },
    {
      id: 3,
      name: "OFit Ambassador Hoodie",
      cost: 500,
      image: "/rewards/hoodie.jpg",
      category: "Apparel",
      limited: true,
      popular: true,
      limitedStock: 25
    },
    {
      id: 4,
      name: "Personal Training Session",
      cost: 300,
      image: "/rewards/training.jpg",
      category: "Services",
      limited: false,
      popular: false
    },
    {
      id: 5,
      name: "Nutrition Consultation",
      cost: 250,
      image: "/rewards/consultation.jpg",
      category: "Services",
      limited: false,
      popular: false
    },
    {
      id: 6,
      name: "OFit Limited Edition Tee",
      cost: 350,
      image: "/rewards/limited-tee.jpg",
      category: "Apparel",
      limited: true,
      popular: false,
      limitedStock: 10
    }
  ];

  const recentEarnings = [
    { action: "Completed workout", coins: 50, time: "2 hours ago" },
    { action: "Logged meals for 7 days", coins: 35, time: "1 day ago" },
    { action: "Hit weekly goal", coins: 100, time: "3 days ago" },
    { action: "Shared achievement", coins: 25, time: "4 days ago" }
  ];

  const redeemReward = (reward: any) => {
    if (oCoins >= reward.cost) {
      setOCoins(prev => prev - reward.cost);
      toast({
        title: "Reward Redeemed! 🎉",
        description: `You've successfully redeemed ${reward.name}`,
      });
    } else {
      toast({
        title: "Not enough O-Coins",
        description: `You need ${reward.cost - oCoins} more coins to redeem this reward.`,
        variant: "destructive",
      });
    }
  };

  const aiInsights = [
    {
      type: "recovery",
      icon: Heart,
      message: "Today your body needs recovery, not intensity. Consider active recovery or rest.",
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      type: "pattern",
      icon: TrendingUp,
      message: "Pattern detected: your consistency spikes on Fridays. Leverage this momentum!",
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      type: "energy",
      icon: Zap,
      message: "Energy forecast: High tomorrow - perfect for that leg day you've been planning.",
      color: "text-yellow-600",
      bgColor: "bg-yellow-50"
    },
    {
      type: "nutrition",
      icon: Apple,
      message: "Your protein intake is 15% below optimal. Consider adding Greek yogurt to breakfast.",
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentInsight(prev => (prev + 1) % aiInsights.length);
    }, 5000); // Rotate every 5 seconds

    return () => clearInterval(interval);
  }, [aiInsights.length]);

  // Check if user needs onboarding
  useEffect(() => {
    const checkOnboarding = async () => {
      if (!profile?.id || hasCheckedOnboarding) return;

      try {
        // Check if user has completed profile setup
        const { data: preferences } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', profile.id)
          .single();

        // Check if onboarding has been shown before
        const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
        
        // Show onboarding if:
        // 1. User hasn't seen it before
        // 2. User doesn't have preferences (new user)
        if (!hasSeenOnboarding && !preferences) {
          setShowOnboarding(true);
        }

        setHasCheckedOnboarding(true);
      } catch (error) {
        console.error('Error checking onboarding:', error);
        setHasCheckedOnboarding(true);
      }
    };

    checkOnboarding();
  }, [profile?.id, hasCheckedOnboarding]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!profile?.id) return;

      try {
        setLoading(true);

        // Get today's date
        const today = new Date().toISOString().split('T')[0];

        // Get workouts this week
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - 7);
        const { data: workoutsThisWeek, error: workoutsError } = await supabase
          .from('workouts')
          .select('id')
          .eq('user_id', profile.id)
          .gte('completed_at', weekStart.toISOString())
          .not('completed_at', 'is', null);

        // Get today's meals for calorie count
        const { data: todaysMeals, error: mealsError } = await supabase
          .from('meals')
          .select('calories')
          .eq('user_id', profile.id)
          .eq('date', today);

        // Get current fitness stats
        const { data: fitnessStats, error: statsError } = await supabase
          .from('user_fitness_stats')
          .select('*')
          .eq('user_id', profile.id)
          .eq('date', today)
          .single();

        // Get workout streak (simplified - count consecutive days with workouts)
        const { data: recentWorkouts, error: streakError } = await supabase
          .from('workouts')
          .select('completed_at')
          .eq('user_id', profile.id)
          .not('completed_at', 'is', null)
          .order('completed_at', { ascending: false })
          .limit(30);

        // Calculate streak
        let currentStreak = 0;
        if (recentWorkouts && recentWorkouts.length > 0) {
          const sortedDates = recentWorkouts
            .map(w => new Date(w.completed_at!).toDateString())
            .filter((date, index, arr) => arr.indexOf(date) === index) // unique dates
            .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

          let checkDate = new Date();
          checkDate.setHours(0, 0, 0, 0);

          for (const workoutDate of sortedDates) {
            const workoutDateObj = new Date(workoutDate);
            workoutDateObj.setHours(0, 0, 0, 0);

            if (workoutDateObj.getTime() === checkDate.getTime()) {
              currentStreak++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else if (workoutDateObj.getTime() < checkDate.getTime()) {
              break; // Gap in streak
            }
          }
        }

        // Get user preferences
        const { data: preferences, error: prefsError } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', profile.id)
          .single();

        if (preferences && !prefsError) {
          setUserPreferences({
            fitnessDevices: preferences.fitness_devices as string[] || ['Apple Watch', 'MyFitnessPal'],
            preferredSupermarket: preferences.preferred_supermarket || 'Whole Foods'
          });
        }

        setDashboardData({
          workoutsThisWeek: workoutsThisWeek?.length || 0,
          caloriesToday: todaysMeals?.reduce((sum, meal) => sum + (meal.calories || 0), 0) || 0,
          activeMinutes: fitnessStats?.active_minutes || 0,
          currentStreak: currentStreak,
          bodyStats: {
            weight: fitnessStats?.weight_kg || 75.2,
            bodyFat: fitnessStats?.body_fat_percentage || 18.5,
            muscleMass: fitnessStats?.muscle_mass_kg || 58.3
          }
        });

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Keep default values on error
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [profile?.id]);

  const currentInsightData = aiInsights[currentInsight];
  const InsightIcon = currentInsightData.icon;

  return (
    <>
      {/* Onboarding Dialog */}
      <OnboardingDialog
        open={showOnboarding}
        onOpenChange={(open) => {
          setShowOnboarding(open);
          if (!open) {
            localStorage.setItem('hasSeenOnboarding', 'true');
          }
        }}
        onComplete={() => {
          localStorage.setItem('hasSeenOnboarding', 'true');
          router.push('/profile');
        }}
      />

      {/* Background Grid Pattern */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="h-full w-full bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:35px_35px] opacity-30 [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      </div>

      {/* Main Content - Centered Layout */}
      <div className="relative flex flex-col items-center w-full">
        {/* Page Header */}
        <div className="space-y-7 text-center mb-10 w-full max-w-6xl">
          <div className="space-y-4">
            <h1 className="text-4xl font-medium md:text-5xl gradient-text">Dashboard</h1>
            <p className="text-muted-foreground text-lg">Good morning, Alex! 👋 • Current streak: 12 days</p>
          </div>
          
          {/* UNCOMMENT THIS LATER */}
          {/* O-Coins Balance */}
          {/* <div className="flex justify-center">
            <Button
              variant="outline"
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-50 border-yellow-200 hover:bg-yellow-100 shadow-sm"
              onClick={() => setShowRewardsModal(true)}
            >
              <Coins className="w-4 h-4 text-yellow-600" />
              <span className="font-semibold text-yellow-800">{oCoins}</span>
              <span className="text-xs text-yellow-700">O-Coins</span>
            </Button>
          </div> */}
        </div>

        {/* AI Micro-Insights Carousel */}
        <div className="w-full max-w-6xl mb-8">
          <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${currentInsightData.bgColor}`}>
                <InsightIcon className={`w-5 h-5 ${currentInsightData.color}`} />
              </div>

              <div className="flex-1">
                <p className="font-medium text-sm text-foreground">{currentInsightData.message}</p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentInsight(prev => (prev - 1 + aiInsights.length) % aiInsights.length)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="flex gap-1">
                  {aiInsights.map((_, idx) => (
                    <div
                      key={idx}
                      className={`w-2 h-2 rounded-full ${
                        idx === currentInsight ? 'bg-primary' : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentInsight(prev => (prev + 1) % aiInsights.length)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
      </div>

      {/* Main Dashboard Content */}
      <div className="w-full max-w-6xl">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard
            title="Workouts This Week"
            value={loading ? "..." : dashboardData.workoutsThisWeek.toString()}
            subtitle="Goal: 5 workouts"
            icon={Dumbbell}
            trend={{ value: 15, positive: true }}
            gradient="primary"
          />
          <StatCard
            title="Calories Today"
            value={loading ? "..." : dashboardData.caloriesToday.toLocaleString()}
            subtitle="Target: 2,000 kcal"
            icon={Flame}
            gradient="mint"
          />
          <StatCard
            title="Active Minutes"
            value={loading ? "..." : dashboardData.activeMinutes.toString()}
            subtitle="This week"
            icon={Activity}
            trend={{ value: 8, positive: true }}
            gradient="lavender"
          />
          <StatCard
            title="Current Streak"
            value={loading ? "..." : `${dashboardData.currentStreak} days`}
            subtitle="Personal best!"
            icon={TrendingUp}
            trend={{ value: 20, positive: true }}
            gradient="primary"
          />
        </div>

        {/* Quick Actions - Food Logging */}
        <div className="w-full max-w-6xl mb-6">
          <Button
            onClick={() => router.push('/nutrition?tab=log')}
            className="w-full gradient-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all h-16 text-lg font-semibold"
          >
            <Camera className="w-5 h-5 mr-2" />
            Log Food with Photo
          </Button>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column - Progress Overview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Weekly Progress Card */}
            <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
              <h2 className="text-xl font-medium mb-6 text-foreground">Weekly Progress</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex flex-col items-center">
                  <ProgressRing progress={80} size={100} label="Workouts" />
                </div>
                <div className="flex flex-col items-center">
                  <ProgressRing progress={92} size={100} label="Nutrition" />
                </div>
                <div className="flex flex-col items-center">
                  <ProgressRing progress={65} size={100} label="Sleep" />
                </div>
                <div className="flex flex-col items-center">
                  <ProgressRing progress={88} size={100} label="Hydration" />
                </div>
              </div>
            </Card>

            {/* AI Smart Goals & Recommendations */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">Smart Goals</h3>
                    <p className="text-sm text-muted-foreground">
                      Based on last 14 days, your recovery trend suggests 3% improvement potential
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Weekly Workouts</span>
                    <span className="text-sm font-medium text-foreground">4/5 → 5/5</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: '80%' }} />
                  </div>
                  <p className="text-xs text-muted-foreground">AI suggests: Add one more session with focus on mobility</p>
                </div>
              </Card>

              <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">Energy Forecast</h3>
                    <p className="text-sm text-muted-foreground">High energy tomorrow - perfect for leg day!</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tomorrow's Energy</span>
                    <Badge className="bg-green-100 text-green-800">High</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Recovery Status</span>
                    <Badge variant="outline" className="text-green-700">Optimal</Badge>
                  </div>
                  <p className="text-xs text-green-600">💡 Consider heavy compound lifts - your body is primed for it</p>
                </div>
              </Card>
            </div>

            {/* Workout & Nutrition Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="overflow-hidden bg-background border border-border/40 rounded-xl shadow-sm">
                <img
                  src="/workout-card.jpg"
                  alt="Workout"
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Dumbbell className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-medium text-foreground">Today's Workout</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upper body strength training - 45 minutes
                  </p>
                  <Button 
                    className="w-full"
                    onClick={() => router.push('/workout')}
                  >
                    Start Workout
                  </Button>
                </div>
              </Card>

              <Card className="overflow-hidden bg-background border border-border/40 rounded-xl shadow-sm">
                <img
                  src="/nutrition-card.jpg"
                  alt="Nutrition"
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Apple className="w-5 h-5 text-[hsl(171,53%,56%)]" />
                    <h3 className="text-lg font-medium text-foreground">Meal Plan</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    3 meals logged, 1 snack remaining
                  </p>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => router.push('/nutrition')}
                  >
                    Log Food
                  </Button>
                </div>
              </Card>
            </div>
          </div>

          {/* Right Column - Calendar & Insights */}
          <div className="space-y-6">
            <CalendarWidget />

            {/* Body Measurements */}
            <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-medium text-foreground">Body Stats</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Weight</span>
                  <span className="font-semibold">
                    {loading ? "..." : `${dashboardData.bodyStats.weight} kg`}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Body Fat</span>
                  <span className="font-semibold">
                    {loading ? "..." : `${dashboardData.bodyStats.bodyFat}%`}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Muscle Mass</span>
                  <span className="font-semibold">
                    {loading ? "..." : `${dashboardData.bodyStats.muscleMass} kg`}
                  </span>
                </div>
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4"
                onClick={() => router.push('/profile?step=7')}
              >
                Update Measurements
              </Button>
            </Card>
          </div>
        </div>

        {/* Progress Analytics */}
        <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm mb-6">
          <h2 className="text-xl font-medium mb-6 flex items-center gap-2 text-foreground">
            <TrendingUp className="w-5 h-5 text-primary" />
            Progress Analytics
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium text-lg text-foreground">Strength Progression</h3>
              <div className="h-32 flex items-center justify-center bg-muted/20 rounded-lg">
                <div className="text-center text-muted-foreground">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">Interactive chart would show here</p>
                  <p className="text-xs">Deadlift: +15lbs this month</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">+12%</div>
                  <div className="text-xs text-muted-foreground">Upper Body</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">+8%</div>
                  <div className="text-xs text-muted-foreground">Lower Body</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-lg text-foreground">Consistency Heatmap</h3>
              <div className="h-32 flex items-center justify-center bg-muted/20 rounded-lg">
                <div className="text-center text-muted-foreground">
                  <CalendarIcon className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">GitHub-style consistency calendar</p>
                  <p className="text-xs">Best days: Tue & Thu</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current Streak</span>
                  <span className="font-semibold">12 days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Longest Streak</span>
                  <span className="font-semibold">18 days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>This Month</span>
                  <span className="font-semibold">22/30 days</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* UNCOMMENT THIS LATER */}
        {/* Community Activity Feed */}
        {/* <CommunityActivityFeed /> */}

        {/* Wearable Data Sync */}
        {/* <WearableDataSync /> */}

        {/* Preferences Section */}
        <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
          <h2 className="text-xl font-medium mb-4 text-foreground">Your Preferences</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">Fitness Devices</h3>
              <div className="flex flex-wrap gap-2">
                {userPreferences.fitnessDevices.map((device, index) => (
                  <span key={index} className="px-3 py-1 rounded-full bg-accent-mint/20 text-sm">
                    {device}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">Supermarket</h3>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-sm">
                  {userPreferences.preferredSupermarket}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
      </div>

      {/* Rewards Modal */}
      <Dialog open={showRewardsModal} onOpenChange={setShowRewardsModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-yellow-600" />
              O-Coins Rewards Store
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="rewards" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="rewards">Rewards</TabsTrigger>
              <TabsTrigger value="earnings">Earnings</TabsTrigger>
              <TabsTrigger value="limited">Limited Drops</TabsTrigger>
            </TabsList>

            <TabsContent value="rewards" className="space-y-6 mt-6">
              {/* Current Balance */}
              <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Coins className="w-8 h-8 text-yellow-600" />
                    <div>
                      <div className="text-2xl font-bold text-yellow-800">{oCoins}</div>
                      <div className="text-sm text-yellow-700">O-Coins Balance</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">Earn more by:</div>
                    <div className="text-xs text-yellow-700">• Completing workouts (+50)</div>
                    <div className="text-xs text-yellow-700">• Logging meals (+10/day)</div>
                    <div className="text-xs text-yellow-700">• Hitting goals (+25-100)</div>
                  </div>
                </div>
              </Card>

              {/* Rewards Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rewards.map((reward) => (
                  <Card key={reward.id} className={`overflow-hidden hover:shadow-lg transition-shadow ${reward.popular ? 'ring-2 ring-yellow-400' : ''}`}>
                    <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative">
                      <Gift className="w-12 h-12 text-gray-400" />
                      {reward.limited && (
                        <Badge className="absolute top-2 right-2 bg-red-500">Limited</Badge>
                      )}
                      {reward.popular && (
                        <Badge className="absolute top-2 left-2 bg-yellow-500">Popular</Badge>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold mb-1">{reward.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{reward.category}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Coins className="w-4 h-4 text-yellow-600" />
                          <span className="font-semibold text-yellow-800">{reward.cost}</span>
                        </div>
                        {reward.limited && reward.limitedStock && (
                          <Badge variant="outline" className="text-xs">
                            {reward.limitedStock} left
                          </Badge>
                        )}
                      </div>
                      <Button
                        className="w-full mt-3"
                        variant={oCoins >= reward.cost ? "default" : "outline"}
                        disabled={oCoins < reward.cost}
                        onClick={() => redeemReward(reward)}
                      >
                        {oCoins >= reward.cost ? "Redeem" : "Not enough coins"}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="earnings" className="space-y-6 mt-6">
              <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-600" />
                  Recent Earnings
                </h3>
                <div className="space-y-3">
                  {recentEarnings.map((earning, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div>
                        <div className="font-medium text-sm">{earning.action}</div>
                        <div className="text-xs text-muted-foreground">{earning.time}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-yellow-600" />
                        <span className="font-semibold text-yellow-800">+{earning.coins}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-2">💡 Ways to Earn More O-Coins</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Complete daily workouts: +50 coins</li>
                    <li>• Log all meals for a week: +35 coins</li>
                    <li>• Hit your weekly goals: +100 coins</li>
                    <li>• Share achievements: +25 coins</li>
                    <li>• Participate in challenges: +75-200 coins</li>
                    <li>• Refer friends: +150 coins</li>
                  </ul>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="limited" className="space-y-6 mt-6">
              <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-purple-600" />
                  Limited Edition Drops
                </h3>
                <div className="space-y-4">
                  <div className="p-4 border-2 border-purple-200 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-purple-800">OFit Ambassador Hoodie</h4>
                      <Badge className="bg-purple-500">Only 25 left!</Badge>
                    </div>
                    <p className="text-sm text-purple-700 mb-3">Exclusive limited edition hoodie for dedicated OFit users</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-yellow-600" />
                        <span className="font-semibold text-yellow-800">500</span>
                      </div>
                      <Button
                        variant={oCoins >= 500 ? "default" : "outline"}
                        disabled={oCoins < 500}
                        onClick={() => redeemReward(rewards.find(r => r.id === 3)!)}
                      >
                        {oCoins >= 500 ? "Redeem Limited Drop" : "Not enough coins"}
                      </Button>
                    </div>
      </div>

                  <div className="p-4 border-2 border-blue-200 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-blue-800">OFit Limited Edition Tee</h4>
                      <Badge className="bg-blue-500">Only 10 left!</Badge>
                    </div>
                    <p className="text-sm text-blue-700 mb-3">Ultra-rare tee celebrating OFit milestones</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-yellow-600" />
                        <span className="font-semibold text-yellow-800">350</span>
                      </div>
                      <Button
                        variant={oCoins >= 350 ? "default" : "outline"}
                        disabled={oCoins < 350}
                        onClick={() => redeemReward(rewards.find(r => r.id === 6)!)}
                      >
                        {oCoins >= 350 ? "Redeem Limited Drop" : "Not enough coins"}
                      </Button>
                    </div>
                  </div>
        </div>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Simple AI Chat */}
      <SimpleAIChat />
    </>
  );
};

export default Index;