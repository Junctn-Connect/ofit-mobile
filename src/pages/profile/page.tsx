'use client';

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "../../hooks/useRouter";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Logo from "@/components/Logo";
import { ChevronRight, ChevronLeft, Check, User, Crown, UserPlus, FileText, Settings, Languages, Users, Target, TrendingUp, Edit, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface ProfileData {
  // Step 2: Core Profile
  age: string;
  height: string;
  weight: string;
  goal: string; // fat loss / maintenance / muscle gain / performance
  experienceLevel: string; // beginner / intermediate / advanced
  gender?: string; // male / female / other

  // Step 3: Training Preferences
  workoutTypes: string[]; // Hyrox/CrossFit/running/gym/home
  daysPerWeek: string;
  sessionLength: string; // duration buckets
  preferredTimeOfDay: string;

  // Step 4: Equipment (especially for home gym)
  equipment: string[]; // kettlebells / pull-up bar / treadmill / dumbbells etc.

  // Step 5: Nutrition Preferences
  dietaryStyle: string[];
  allergies: string;
  fastingWindow: string; // if applicable
  mealsPerDay: string;
  preferredStores: string[]; // Checkers/Woolies etc.

  // Step 6: Household Cooking
  householdSize: string; // cook for 1 / 2 / family
  householdMembers: Array<{
    name: string;
    dietaryConstraints: string;
  }>;
}

function ProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [profileComplete, setProfileComplete] = useState(false);
  const [userName, setUserName] = useState("");
  const [userUsername, setUserUsername] = useState("");
  const [showPersonalDetails, setShowPersonalDetails] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showLanguage, setShowLanguage] = useState(false);
  const [showWeightHistory, setShowWeightHistory] = useState(false);
  const [showNutritionGoals, setShowNutritionGoals] = useState(false);
  const [showEditName, setShowEditName] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const [showBio, setShowBio] = useState(false);
  const [bio, setBio] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [weightHistory, setWeightHistory] = useState<Array<{ date: string; weight: number }>>([]);
  const [newWeight, setNewWeight] = useState("");
  const [newWeightDate, setNewWeightDate] = useState(new Date().toISOString().split('T')[0]);
  const totalSteps = 6; // Updated to 6 steps

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return "U";
    const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email || "";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0]?.toUpperCase() || "U";
  };

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      router.push("/auth");
    } catch (error) {
      console.error("Error signing out:", error);
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle URL parameters to open specific dialogs
  useEffect(() => {
    const dialogParam = searchParams.get('dialog');
    if (dialogParam) {
      switch (dialogParam) {
        case 'personalDetails':
          setShowPersonalDetails(true);
          break;
        case 'preferences':
          setShowPreferences(true);
          break;
        case 'language':
          setShowLanguage(true);
          break;
        case 'weightHistory':
          setShowWeightHistory(true);
          break;
        case 'nutritionGoals':
          setShowNutritionGoals(true);
          break;
        case 'editName':
          setShowEditName(true);
          break;
        case 'editProfile':
          setProfileComplete(false);
          setCurrentStep(1);
          break;
        case 'avatar':
          setShowAvatar(true);
          break;
        case 'bio':
          setShowBio(true);
          break;
        case 'accountSettings':
          setShowPreferences(true);
          break;
        case 'privacySettings':
          setShowPreferences(true);
          break;
        case 'notificationSettings':
          setShowPreferences(true);
          break;
      }
    }
  }, [searchParams]);

  // Load profile data from Supabase
  useEffect(() => {
    const loadProfileData = async () => {
      if (!profile?.id) return;

      try {
        // Load user preferences from Supabase first (primary source)
        const { data: preferences, error: prefsError } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', profile.id)
          .single();

        if (preferences && !prefsError) {
          // Load workout preferences
          const workoutPrefs = preferences.workout_preferences as any;
          if (workoutPrefs) {
            // Load core profile
            const coreProfile = workoutPrefs.core_profile;
            if (coreProfile) {
              setProfileData(prev => ({
                ...prev,
                age: coreProfile.age || '',
                height: coreProfile.height || '',
                weight: coreProfile.weight || '',
                goal: coreProfile.goal || '',
                experienceLevel: coreProfile.experience_level || '',
              }));
            }

            // Load training preferences
            const trainingPrefs = workoutPrefs.training_preferences;
            if (trainingPrefs) {
              setProfileData(prev => ({
                ...prev,
                workoutTypes: trainingPrefs.workout_types || [],
                daysPerWeek: trainingPrefs.days_per_week || '',
                sessionLength: trainingPrefs.session_length || '',
                preferredTimeOfDay: trainingPrefs.preferred_time_of_day || '',
              }));
            }

            // Load equipment
            if (workoutPrefs.equipment) {
              setProfileData(prev => ({
                ...prev,
                equipment: workoutPrefs.equipment || [],
              }));
            }
          }

          // Load dietary preferences
          const dietaryRestrictions = preferences.dietary_restrictions as any;
          if (dietaryRestrictions) {
            setProfileData(prev => ({
              ...prev,
              dietaryStyle: dietaryRestrictions.dietary_style || [],
              allergies: dietaryRestrictions.allergies || '',
              fastingWindow: dietaryRestrictions.fasting_window || '',
              mealsPerDay: dietaryRestrictions.meals_per_day || '',
            }));
          }

          // Load preferred stores
          // Check if preferred_stores exists in workout_preferences or use preferred_supermarket
          if (workoutPrefs?.preferred_stores && Array.isArray(workoutPrefs.preferred_stores)) {
            setProfileData(prev => ({
              ...prev,
              preferredStores: workoutPrefs.preferred_stores.filter((s: any) => s !== null) as string[],
            }));
          } else if (preferences.preferred_supermarket) {
            setProfileData(prev => ({
              ...prev,
              preferredStores: [preferences.preferred_supermarket].filter((s): s is string => s !== null),
            }));
          }

          // Load household cooking from workout_preferences or nutrition_goals
          const householdCooking = workoutPrefs?.household_cooking || 
                                   (preferences.nutrition_goals as any)?.household_cooking;
          if (householdCooking) {
            setProfileData(prev => ({
              ...prev,
              householdSize: householdCooking.household_size || '',
              householdMembers: householdCooking.household_members || [],
            }));
          }

          // Load bio if it exists (stored in workout_preferences or nutrition_goals)
          const bioData = workoutPrefs?.bio || 
                         (preferences.nutrition_goals as any)?.bio;
          if (bioData) {
            setBio(bioData);
          }

          // Mark as complete if we have preferences
          setProfileComplete(true);
        } else {
          // Fallback to localStorage if no Supabase data
          const savedData = localStorage.getItem('profileData');
          if (savedData) {
            const parsed = JSON.parse(savedData);
            setProfileData(parsed);
          }

          const isComplete = localStorage.getItem('profileSetupComplete') === 'true';
    if (isComplete) {
      setProfileComplete(true);
          }
        }

        // Load name and username
        const savedName = localStorage.getItem('profileName') || '';
        const savedUsername = localStorage.getItem('profileUsername') || '';
      setUserName(savedName || profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || '');
      setUserUsername(savedUsername || user?.email?.split('@')[0] || '');

        // Load weight history from user_fitness_stats
        const { data: fitnessStats } = await supabase
          .from('user_fitness_stats')
          .select('date, weight_kg')
          .eq('user_id', profile.id)
          .not('weight_kg', 'is', null)
          .order('date', { ascending: false })
          .limit(30);

        if (fitnessStats) {
          setWeightHistory(fitnessStats.map(stat => ({
            date: stat.date,
            weight: stat.weight_kg || 0
          })));
        }

        // Load selected language
        const savedLanguage = localStorage.getItem('selectedLanguage');
        if (savedLanguage) {
          setSelectedLanguage(savedLanguage);
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
      }
    };

    loadProfileData();
  }, [user, profile]);

  // Check for step parameter in URL
  useEffect(() => {
    const stepParam = searchParams.get('step');
    if (stepParam && !profileComplete) {
      const step = parseInt(stepParam, 10);
      if (step >= 1 && step <= totalSteps) {
        setCurrentStep(step);
      }
    }
  }, [searchParams, totalSteps, profileComplete]);
  const [profileData, setProfileData] = useState<ProfileData>({
    age: "",
    height: "",
    weight: "",
    goal: "",
    experienceLevel: "",
    workoutTypes: [],
    daysPerWeek: "",
    sessionLength: "",
    preferredTimeOfDay: "",
    equipment: [],
    dietaryStyle: [],
    allergies: "",
    fastingWindow: "",
    mealsPerDay: "",
    preferredStores: [],
    householdSize: "",
    householdMembers: [],
  });

  const updateData = (field: string, value: any) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const skipStep = () => {
    nextStep();
  };

  const progress = (currentStep / totalSteps) * 100;

  const equipmentOptions = [
    "Kettlebells", "Pull-up Bar", "Treadmill", "Dumbbells", "Barbell",
    "Resistance Bands", "Bench", "Exercise Mat", "Jump Rope", "Medicine Ball",
    "Rowing Machine", "Bike", "Cable Machine", "Smith Machine"
  ];

  const workoutTypeOptions = [
    "Hyrox", "CrossFit", "Running", "Gym", "Home"
  ];

  const goalOptions = [
    "Fat Loss", "Maintenance", "Muscle Gain", "Performance"
  ];

  const experienceLevelOptions = [
    "Beginner", "Intermediate", "Advanced"
  ];

  const sessionLengthOptions = [
    "15-30 minutes", "30-45 minutes", "45-60 minutes", "60+ minutes"
  ];

  const timeOfDayOptions = [
    "Early Morning (5-7 AM)", "Morning (7-9 AM)", "Mid-Morning (9-11 AM)",
    "Lunch (11 AM-1 PM)", "Afternoon (1-5 PM)", "Evening (5-8 PM)", "Late Evening (8+ PM)"
  ];

  const dietaryStyleOptions = [
    "Vegetarian", "Vegan", "Keto", "Paleo", "Halal", "Kosher", 
    "Gluten-Free", "Dairy-Free", "Mediterranean", "Low-Carb", "Flexitarian"
  ];

  const mealsPerDayOptions = [
    "2 meals", "3 meals", "4 meals", "5+ meals"
  ];

  const householdSizeOptions = [
    "1 person", "2 people", "Family (3+ people)"
  ];

  const deviceOptions = [
    "Apple Watch", "Samsung Galaxy Watch", "Fitbit", "Garmin", "Other", "None"
  ];

  const supermarketOptions = [
    "Woolworths", "Checkers", "Pick n Pay", "Spar", "Other"
  ];

  const dietaryOptions = [
    "Vegetarian", "Vegan", "Keto", "Paleo", "Halal", "Kosher", "Gluten-Free", "Dairy-Free"
  ];

  const addHouseholdMember = () => {
    setProfileData(prev => ({
      ...prev,
      householdMembers: [...prev.householdMembers, { name: "", dietaryConstraints: "" }]
    }));
  };

  const updateHouseholdMember = (index: number, field: string, value: string) => {
    const updated = [...profileData.householdMembers];
    updated[index] = { ...updated[index], [field]: value };
    setProfileData(prev => ({ ...prev, householdMembers: updated }));
  };

  const removeHouseholdMember = (index: number) => {
    setProfileData(prev => ({
      ...prev,
      householdMembers: prev.householdMembers.filter((_, i) => i !== index)
    }));
  };

  const toggleArrayItem = (field: keyof ProfileData, item: string) => {
    const currentArray = profileData[field] as string[];
    if (currentArray.includes(item)) {
      updateData(field, currentArray.filter(i => i !== item));
    } else {
      updateData(field, [...currentArray, item]);
    }
  };

  // Show completed profile view if setup is done
  if (profileComplete) {
    return (
      <>
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="h-full w-full bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:35px_35px] opacity-30 [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
        </div>

        {/* Main Content */}
        <div className="relative flex flex-col w-full max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-medium md:text-5xl gradient-text">Profile</h1>
          </div>

          {/* User Profile Card */}
          <Card className="mb-6 bg-background border border-border/40 rounded-xl shadow-sm">
            <CardContent className="p-6">
              <div 
                className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setShowEditName(true)}
              >
                <Avatar className="h-16 w-16 border-2 border-border">
                  <AvatarImage src={user?.user_metadata?.avatar_url} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <User className="h-8 w-8" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Crown className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-primary">Premium</span>
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {userName || 'Tap to set name'}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {userUsername ? `@${userUsername}` : 'and username'}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          {/* Invite Friends Section */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Invite Friends</h3>
            <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserPlus className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground mb-1">Refer a friend and earn $10</h4>
                    <p className="text-sm text-muted-foreground">
                      Earn $10 per friend that signs up with your promo code.
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Account Section */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Account</h3>
            <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setShowPersonalDetails(true)}>
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium text-foreground">Personal Details</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setShowPreferences(true)}>
                    <div className="flex items-center gap-3">
                      <Settings className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium text-foreground">Preferences</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setShowLanguage(true)}>
                    <div className="flex items-center gap-3">
                      <Languages className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium text-foreground">Language</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{selectedLanguage}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium text-foreground">Upgrade to Family Plan</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors text-destructive"
                    onClick={handleSignOut}
                  >
                    <div className="flex items-center gap-3">
                      <LogOut className="h-5 w-5 text-destructive" />
                      <span className="font-medium text-destructive">Sign Out</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-destructive/60" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Goals & Tracking Section */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Goals & Tracking</h3>
            <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setShowNutritionGoals(true)}>
                    <div className="flex items-center gap-3">
                      <Target className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium text-foreground">Edit Nutrition Goals</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setShowWeightHistory(true)}>
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium text-foreground">Weight History</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {weightHistory.length > 0 && (
                        <span className="text-sm text-muted-foreground">{weightHistory[0]?.weight} kg</span>
                      )}
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Edit Profile Button */}
          <Button
            variant="outline"
            onClick={() => {
              setProfileComplete(false);
              setCurrentStep(1);
            }}
            className="w-full"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>

        {/* Personal Details Dialog */}
        <Dialog open={showPersonalDetails} onOpenChange={setShowPersonalDetails}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Personal Details</DialogTitle>
              <DialogDescription>Update your personal information</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input
                  value={userUsername}
                  onChange={(e) => setUserUsername(e.target.value)}
                  placeholder="Enter username (without @)"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={profileData.gender} onValueChange={(v) => updateData("gender", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    value={profileData.age}
                    onChange={(e) => updateData("age", e.target.value)}
                    placeholder="Age"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input
                    type="number"
                    value={profileData.height}
                    onChange={(e) => updateData("height", e.target.value)}
                    placeholder="Height"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input
                    type="number"
                    value={profileData.weight}
                    onChange={(e) => updateData("weight", e.target.value)}
                    placeholder="Weight"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowPersonalDetails(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (profile?.id) {
                      // Update profile in Supabase
                      const { error } = await supabase
                        .from('profiles')
                        .update({ full_name: userName })
                        .eq('id', profile.id);

                      if (!error) {
                        localStorage.setItem('profileName', userName);
                        localStorage.setItem('profileUsername', userUsername);
                        localStorage.setItem('profileData', JSON.stringify(profileData));
                        toast({
                          title: "Success",
                          description: "Personal details updated successfully.",
                        });
                        setShowPersonalDetails(false);
                      } else {
                        toast({
                          title: "Error",
                          description: "Failed to update personal details.",
                          variant: "destructive",
                        });
                      }
                    }
                  }}
                  className="flex-1"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Preferences Dialog */}
        <Dialog open={showPreferences} onOpenChange={setShowPreferences}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Preferences</DialogTitle>
              <DialogDescription>Customize your workout and nutrition preferences</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-3">
                <Label>Workout Types</Label>
                <div className="grid grid-cols-2 gap-3">
                  {workoutTypeOptions.map(type => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`pref-${type}`}
                        checked={profileData.workoutTypes.includes(type)}
                        onCheckedChange={() => toggleArrayItem("workoutTypes", type)}
                      />
                      <Label htmlFor={`pref-${type}`} className="cursor-pointer text-sm">{type}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Days Per Week</Label>
                <Select value={profileData.daysPerWeek} onValueChange={(v) => updateData("daysPerWeek", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select days per week..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 days</SelectItem>
                    <SelectItem value="3">3 days</SelectItem>
                    <SelectItem value="4">4 days</SelectItem>
                    <SelectItem value="5">5 days</SelectItem>
                    <SelectItem value="6">6 days</SelectItem>
                    <SelectItem value="7">7 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Session Length</Label>
                <Select value={profileData.sessionLength} onValueChange={(v) => updateData("sessionLength", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select session length..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sessionLengthOptions.map(length => (
                      <SelectItem key={length} value={length}>{length}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Preferred Time of Day</Label>
                <Select value={profileData.preferredTimeOfDay} onValueChange={(v) => updateData("preferredTimeOfDay", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select preferred time..." />
                  </SelectTrigger>
                  <SelectContent>
                    {timeOfDayOptions.map(time => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>Dietary Style</Label>
                <div className="grid grid-cols-2 gap-3">
                  {dietaryStyleOptions.map(style => (
                    <div key={style} className="flex items-center space-x-2">
                      <Checkbox
                        id={`diet-${style}`}
                        checked={profileData.dietaryStyle.includes(style)}
                        onCheckedChange={() => toggleArrayItem("dietaryStyle", style)}
                      />
                      <Label htmlFor={`diet-${style}`} className="cursor-pointer text-sm">{style}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Meals Per Day</Label>
                <Select value={profileData.mealsPerDay} onValueChange={(v) => updateData("mealsPerDay", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select meals per day..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mealsPerDayOptions.map(meals => (
                      <SelectItem key={meals} value={meals}>{meals}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>Preferred Stores</Label>
                <div className="grid grid-cols-2 gap-3">
                  {supermarketOptions.map(store => (
                    <div key={store} className="flex items-center space-x-2">
                      <Checkbox
                        id={`store-${store}`}
                        checked={profileData.preferredStores.includes(store)}
                        onCheckedChange={() => toggleArrayItem("preferredStores", store)}
                      />
                      <Label htmlFor={`store-${store}`} className="cursor-pointer text-sm">{store}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Allergies & Food Intolerances</Label>
                <Textarea
                  value={profileData.allergies}
                  onChange={(e) => updateData("allergies", e.target.value)}
                  placeholder="e.g., Peanuts, shellfish, lactose..."
                  rows={3}
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowPreferences(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (!profile?.id) {
                      toast({
                        title: "Error",
                        description: "Please log in to save preferences.",
                        variant: "destructive",
                      });
                      return;
                    }

                    try {
                      // Get existing preferences to preserve other data
                      const { data: existingPrefs } = await supabase
                        .from('user_preferences')
                        .select('*')
                        .eq('user_id', profile.id)
                        .single();

                      const existingWorkoutPrefs = existingPrefs?.workout_preferences as any || {};
                      const existingCoreProfile = existingWorkoutPrefs.core_profile || {};
                      const existingTrainingPrefs = existingWorkoutPrefs.training_preferences || {};

                      // Save preferences to Supabase
                      const { data: savedPrefs, error } = await supabase
                        .from('user_preferences')
                        .upsert({
                          user_id: profile.id,
                          workout_preferences: {
                            ...existingWorkoutPrefs,
                            core_profile: existingCoreProfile, // Preserve existing core profile
                            training_preferences: {
                              ...existingTrainingPrefs,
                              workout_types: profileData.workoutTypes,
                              days_per_week: profileData.daysPerWeek,
                              session_length: profileData.sessionLength,
                              preferred_time_of_day: profileData.preferredTimeOfDay,
                            },
                            equipment: profileData.equipment,
                            preferred_stores: profileData.preferredStores,
                          },
                          preferred_supermarket: profileData.preferredStores.length > 0 ? profileData.preferredStores[0] : null,
                          dietary_restrictions: {
                            dietary_style: profileData.dietaryStyle,
                            allergies: profileData.allergies,
                            fasting_window: profileData.fastingWindow || null,
                            meals_per_day: profileData.mealsPerDay,
                          },
                          updated_at: new Date().toISOString(),
                        }, {
                          onConflict: 'user_id'
                        })
                        .select()
                        .single();

                      if (error) {
                        console.error('Error saving preferences:', {
                          message: error.message,
                          details: error.details,
                          hint: error.hint,
                          code: error.code,
                          fullError: JSON.stringify(error, null, 2)
                        });
                        toast({
                          title: "Error",
                          description: error.message || "Failed to update preferences.",
                          variant: "destructive",
                        });
                        return;
                      }

                      localStorage.setItem('profileData', JSON.stringify(profileData));
                      toast({
                        title: "Success",
                        description: "Preferences updated successfully.",
                      });
                      setShowPreferences(false);
                    } catch (error) {
                      console.error('Exception saving preferences:', error);
                      toast({
                        title: "Error",
                        description: "Failed to update preferences. Please try again.",
                        variant: "destructive",
                      });
                    }
                  }}
                  className="flex-1"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Language Dialog */}
        <Dialog open={showLanguage} onOpenChange={setShowLanguage}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Language</DialogTitle>
              <DialogDescription>Select your preferred language</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Afrikaans">Afrikaans</SelectItem>
                  <SelectItem value="Zulu">Zulu</SelectItem>
                  <SelectItem value="Xhosa">Xhosa</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowLanguage(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    localStorage.setItem('selectedLanguage', selectedLanguage);
                    toast({
                      title: "Success",
                      description: `Language changed to ${selectedLanguage}.`,
                    });
                    setShowLanguage(false);
                  }}
                  className="flex-1"
                >
                  Save
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Weight History Dialog */}
        <Dialog open={showWeightHistory} onOpenChange={setShowWeightHistory}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Weight History</DialogTitle>
              <DialogDescription>Track your weight over time</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input
                    type="number"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    placeholder="Enter weight"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={newWeightDate}
                    onChange={(e) => setNewWeightDate(e.target.value)}
                  />
                </div>
              </div>
              <Button
                onClick={async () => {
                  if (!newWeight || !profile?.id) return;

                  const weight = parseFloat(newWeight);
                  if (isNaN(weight)) {
                    toast({
                      title: "Error",
                      description: "Please enter a valid weight.",
                      variant: "destructive",
                    });
                    return;
                  }

                  // Save to Supabase
                  const { error } = await supabase
                    .from('user_fitness_stats')
                    .upsert({
                      user_id: profile.id,
                      date: newWeightDate,
                      weight_kg: weight,
                      updated_at: new Date().toISOString(),
                    }, {
                      onConflict: 'user_id,date'
                    });

                  if (!error) {
                    setWeightHistory([{ date: newWeightDate, weight }, ...weightHistory]);
                    setNewWeight("");
                    toast({
                      title: "Success",
                      description: "Weight recorded successfully.",
                    });
                  } else {
                    toast({
                      title: "Error",
                      description: "Failed to save weight.",
                      variant: "destructive",
                    });
                  }
                }}
                className="w-full"
              >
                Add Weight Entry
              </Button>
              {weightHistory.length > 0 && (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  <Label>Recent Entries</Label>
                  <div className="space-y-2">
                    {weightHistory.map((entry, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <span className="text-sm">{new Date(entry.date).toLocaleDateString()}</span>
                        <span className="font-semibold">{entry.weight} kg</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Name Dialog */}
        <Dialog open={showEditName} onOpenChange={setShowEditName}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>Update your name and username</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input
                  value={userUsername}
                  onChange={(e) => setUserUsername(e.target.value)}
                  placeholder="Enter username (without @)"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowEditName(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (profile?.id) {
                      const { error } = await supabase
                        .from('profiles')
                        .update({ full_name: userName })
                        .eq('id', profile.id);

                      if (!error) {
                        localStorage.setItem('profileName', userName);
                        localStorage.setItem('profileUsername', userUsername);
                        toast({
                          title: "Success",
                          description: "Profile updated successfully.",
                        });
                        setShowEditName(false);
                      } else {
                        toast({
                          title: "Error",
                          description: "Failed to update profile.",
                          variant: "destructive",
                        });
                      }
                    }
                  }}
                  className="flex-1"
                >
                  Save
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Avatar Change Dialog */}
        <Dialog open={showAvatar} onOpenChange={setShowAvatar}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Change Avatar</DialogTitle>
              <DialogDescription>Update your profile picture</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex flex-col items-center gap-4">
                <Avatar className="h-24 w-24 border-2 border-border">
                  <AvatarImage src={user?.user_metadata?.avatar_url} />
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Avatar upload coming soon. For now, your initials are displayed.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowAvatar(false)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Bio Update Dialog */}
        <Dialog open={showBio} onOpenChange={setShowBio}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Update Bio</DialogTitle>
              <DialogDescription>Tell others about yourself</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write a short bio about yourself..."
                  rows={6}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {bio.length}/500 characters
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowBio(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (profile?.id) {
                      // Get existing preferences to preserve other data
                      const { data: existingPrefs } = await supabase
                        .from('user_preferences')
                        .select('*')
                        .eq('user_id', profile.id)
                        .single();

                      const existingWorkoutPrefs = (existingPrefs?.workout_preferences as any) || {};
                      
                      // Save bio to workout_preferences JSON field
                      const { error } = await supabase
                        .from('user_preferences')
                        .upsert({
                          user_id: profile.id,
                          workout_preferences: {
                            ...existingWorkoutPrefs,
                            bio: bio,
                          },
                          updated_at: new Date().toISOString(),
                        }, {
                          onConflict: 'user_id'
                        });

                      if (!error) {
                        toast({
                          title: "Success",
                          description: "Bio updated successfully.",
                        });
                        setShowBio(false);
                      } else {
                        toast({
                          title: "Error",
                          description: "Failed to update bio.",
                          variant: "destructive",
                        });
                      }
                    }
                  }}
                  className="flex-1"
                >
                  Save Bio
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Nutrition Goals Dialog */}
        <Dialog open={showNutritionGoals} onOpenChange={setShowNutritionGoals}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Nutrition Goals</DialogTitle>
              <DialogDescription>Set your daily nutrition targets</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Daily Calories</Label>
                  <Input type="number" placeholder="e.g., 2000" />
                </div>
                <div className="space-y-2">
                  <Label>Protein (g)</Label>
                  <Input type="number" placeholder="e.g., 150" />
                </div>
                <div className="space-y-2">
                  <Label>Carbs (g)</Label>
                  <Input type="number" placeholder="e.g., 200" />
                </div>
                <div className="space-y-2">
                  <Label>Fats (g)</Label>
                  <Input type="number" placeholder="e.g., 65" />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowNutritionGoals(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    toast({
                      title: "Success",
                      description: "Nutrition goals updated successfully.",
                    });
                    setShowNutritionGoals(false);
                  }}
                  className="flex-1"
                >
                  Save Goals
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="h-full w-full bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:35px_35px] opacity-30 [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      </div>

      {/* Main Content - Centered Layout */}
      <div className="relative flex flex-col items-center w-full">
        {/* Page Header */}
        <div className="space-y-7 text-center mb-10 w-full max-w-6xl">
          <div className="space-y-4">
            <h1 className="text-4xl font-medium md:text-5xl gradient-text">Profile</h1>
            <p className="text-muted-foreground text-lg">Customize your fitness journey and preferences</p>
          </div>
        </div>

      {/* Progress Bar */}
        <div className="w-full max-w-6xl mb-8">
          <div className="bg-background border border-border/40 rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-sm font-medium text-primary">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <main className="w-full max-w-6xl">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Step 1: Welcome */}
          {currentStep === 1 && (
            <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
              <CardHeader className="text-center space-y-4 pb-8">
                <div className="flex justify-center">
                  <Logo size="lg" />
                </div>
                <CardTitle className="text-4xl gradient-text">Welcome to OFit</CardTitle>
                <CardDescription className="text-lg">
                  Elevate your energy. Expand your potential.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-center text-muted-foreground">
                  Let's get you started on your fitness journey! We'll collect some information to personalize your experience and help you achieve your goals.
                </p>
                <div className="bg-muted/50 rounded-lg p-6 space-y-2">
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-primary" />
                    <span className="text-sm">Personalized workout plans</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-primary" />
                    <span className="text-sm">Customized nutrition guidance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-primary" />
                    <span className="text-sm">Progress tracking & analytics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-primary" />
                    <span className="text-sm">Family-friendly features</span>
                  </div>
                </div>
                <Button onClick={nextStep} className="w-full" size="lg">
                  Get Started <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Core Profile */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Core Profile</CardTitle>
                <CardDescription>Tell us about yourself to personalize your fitness journey</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="25"
                      value={profileData.age}
                      onChange={(e) => updateData("age", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="170"
                      value={profileData.height}
                      onChange={(e) => updateData("height", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="70"
                      value={profileData.weight}
                      onChange={(e) => updateData("weight", e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>What's your primary fitness goal?</Label>
                  <RadioGroup value={profileData.goal} onValueChange={(v) => updateData("goal", v)}>
                    <div className="grid grid-cols-2 gap-3">
                      {goalOptions.map(goal => (
                        <div key={goal} className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors">
                          <RadioGroupItem value={goal.toLowerCase().replace(' ', '-')} id={goal} />
                          <Label htmlFor={goal} className="cursor-pointer flex-1">{goal}</Label>
                </div>
                      ))}
                  </div>
                </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>What's your experience level?</Label>
                  <RadioGroup value={profileData.experienceLevel} onValueChange={(v) => updateData("experienceLevel", v)}>
                    <div className="grid grid-cols-3 gap-3">
                      {experienceLevelOptions.map(level => (
                        <div key={level} className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors">
                          <RadioGroupItem value={level.toLowerCase()} id={level} />
                          <Label htmlFor={level} className="cursor-pointer flex-1">{level}</Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                  </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={prevStep} className="flex-1">
                    <ChevronLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep} className="flex-1">
                    Continue <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Training Preferences */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Training Preferences</CardTitle>
                <CardDescription>How do you like to train?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Workout types (select all that apply)</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {workoutTypeOptions.map(type => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                          id={type}
                          checked={profileData.workoutTypes.includes(type)}
                          onCheckedChange={() => toggleArrayItem("workoutTypes", type)}
                        />
                        <Label htmlFor={type} className="cursor-pointer text-sm">{type}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>How many days per week do you want to train?</Label>
                  <Select value={profileData.daysPerWeek} onValueChange={(v) => updateData("daysPerWeek", v)}>
                      <SelectTrigger>
                      <SelectValue placeholder="Select days per week..." />
                      </SelectTrigger>
                      <SelectContent>
                      <SelectItem value="2">2 days</SelectItem>
                      <SelectItem value="3">3 days</SelectItem>
                      <SelectItem value="4">4 days</SelectItem>
                      <SelectItem value="5">5 days</SelectItem>
                      <SelectItem value="6">6 days</SelectItem>
                      <SelectItem value="7">7 days</SelectItem>
                      </SelectContent>
                    </Select>
                </div>

                  <div className="space-y-2">
                  <Label>Preferred session length</Label>
                  <RadioGroup value={profileData.sessionLength} onValueChange={(v) => updateData("sessionLength", v)}>
                    <div className="grid grid-cols-2 gap-3">
                      {sessionLengthOptions.map(length => (
                        <div key={length} className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors">
                          <RadioGroupItem value={length} id={length} />
                          <Label htmlFor={length} className="cursor-pointer flex-1">{length}</Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>Preferred time of day</Label>
                  <Select value={profileData.preferredTimeOfDay} onValueChange={(v) => updateData("preferredTimeOfDay", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select preferred time..." />
                    </SelectTrigger>
                    <SelectContent>
                      {timeOfDayOptions.map(time => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={prevStep} className="flex-1">
                    <ChevronLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep} className="flex-1">
                    Continue <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Equipment Selector */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Available Equipment</CardTitle>
                <CardDescription>Select the equipment you have access to (especially for home gym)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Select your available equipment (select all that apply)</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {equipmentOptions.map(item => (
                      <div key={item} className="flex items-center space-x-2">
                        <Checkbox
                          id={item}
                          checked={profileData.equipment.includes(item)}
                          onCheckedChange={() => toggleArrayItem("equipment", item)}
                        />
                        <Label htmlFor={item} className="cursor-pointer text-sm">{item}</Label>
                  </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={prevStep} className="flex-1">
                    <ChevronLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep} className="flex-1">
                    Continue <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Nutrition Preferences */}
          {currentStep === 5 && (
            <Card>
              <CardHeader>
                <CardTitle>Nutrition Preferences</CardTitle>
                <CardDescription>Tell us about your dietary needs and preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Dietary style (select all that apply)</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {dietaryStyleOptions.map(style => (
                      <div key={style} className="flex items-center space-x-2">
                        <Checkbox
                          id={style}
                          checked={profileData.dietaryStyle.includes(style)}
                          onCheckedChange={() => toggleArrayItem("dietaryStyle", style)}
                        />
                        <Label htmlFor={style} className="cursor-pointer text-sm">{style}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="allergies">Allergies & Food Intolerances</Label>
                  <Textarea
                    id="allergies"
                    placeholder="e.g., Peanuts, shellfish, lactose..."
                    value={profileData.allergies}
                    onChange={(e) => updateData("allergies", e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fastingWindow">Fasting window (if applicable)</Label>
                  <Input
                    id="fastingWindow"
                    placeholder="e.g., 16:8, 18:6, or leave blank if not applicable"
                    value={profileData.fastingWindow}
                    onChange={(e) => updateData("fastingWindow", e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Leave blank if you don't practice intermittent fasting</p>
                </div>

                <div className="space-y-2">
                  <Label>How many meals per day?</Label>
                  <Select value={profileData.mealsPerDay} onValueChange={(v) => updateData("mealsPerDay", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select meals per day..." />
                    </SelectTrigger>
                    <SelectContent>
                      {mealsPerDayOptions.map(meals => (
                        <SelectItem key={meals} value={meals}>{meals}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Preferred stores (select all that apply)</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {supermarketOptions.map(store => (
                      <div key={store} className="flex items-center space-x-2">
                        <Checkbox
                          id={store}
                          checked={profileData.preferredStores.includes(store)}
                          onCheckedChange={() => toggleArrayItem("preferredStores", store)}
                        />
                        <Label htmlFor={store} className="cursor-pointer text-sm">{store}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={prevStep} className="flex-1">
                    <ChevronLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep} className="flex-1">
                    Continue <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 6: Household Cooking */}
          {currentStep === 6 && (
            <Card>
              <CardHeader>
                <CardTitle>Household Cooking</CardTitle>
                <CardDescription>Who are you cooking for?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>How many people are you cooking for?</Label>
                  <RadioGroup value={profileData.householdSize} onValueChange={(v) => updateData("householdSize", v)}>
                    <div className="grid grid-cols-3 gap-3">
                      {householdSizeOptions.map(size => (
                        <div key={size} className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors">
                          <RadioGroupItem value={size} id={size} />
                          <Label htmlFor={size} className="cursor-pointer flex-1">{size}</Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                {profileData.householdSize !== "1 person" && (
                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <Label>Household Members</Label>
                      <Button variant="outline" size="sm" onClick={addHouseholdMember}>
                        + Add Member
                      </Button>
                    </div>
                    {profileData.householdMembers.length === 0 ? (
                      <div className="text-center py-4 text-muted-foreground text-sm">
                        <p>No household members added yet</p>
                        <p className="text-xs mt-1">Click "+ Add Member" to add dietary constraints for each person</p>
                  </div>
                ) : (
                      <div className="space-y-3">
                        {profileData.householdMembers.map((member, index) => (
                      <Card key={index} className="bg-muted/30">
                            <CardContent className="pt-4 space-y-3">
                            <div className="space-y-2">
                              <Label>Name</Label>
                              <Input
                                  placeholder="Member name"
                                value={member.name}
                                  onChange={(e) => updateHouseholdMember(index, "name", e.target.value)}
                              />
                            </div>
                            <div className="space-y-2">
                                <Label>Dietary Constraints</Label>
                                <Textarea
                                  placeholder="e.g., Vegetarian, no nuts, gluten-free..."
                                  value={member.dietaryConstraints}
                                  onChange={(e) => updateHouseholdMember(index, "dietaryConstraints", e.target.value)}
                                  rows={2}
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                                onClick={() => removeHouseholdMember(index)}
                            className="w-full"
                          >
                            Remove
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={prevStep} className="flex-1">
                    <ChevronLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button variant="ghost" onClick={skipStep} className="flex-1">
                    Skip
                  </Button>
                  <Button onClick={async () => {
                    if (!profile?.id) {
                      toast({
                        title: "Error",
                        description: "Please log in to save your profile.",
                        variant: "destructive",
                      });
                      return;
                    }

                    try {
                      // Save ALL profile data to Supabase user_preferences
                      const preferencesToSave = {
                        user_id: profile.id,
                        workout_preferences: {
                          // Core profile
                          core_profile: {
                            age: profileData.age,
                            height: profileData.height,
                            weight: profileData.weight,
                            goal: profileData.goal,
                            experience_level: profileData.experienceLevel,
                          },
                          // Training preferences
                          training_preferences: {
                            workout_types: profileData.workoutTypes,
                            days_per_week: profileData.daysPerWeek,
                            session_length: profileData.sessionLength,
                            preferred_time_of_day: profileData.preferredTimeOfDay,
                          },
                          // Equipment
                          equipment: profileData.equipment,
                          // Preferred stores (stored in workout_preferences as JSON)
                          preferred_stores: profileData.preferredStores,
                          // Household cooking (stored in workout_preferences as JSON)
                          household_cooking: {
                            household_size: profileData.householdSize,
                            household_members: profileData.householdMembers,
                          },
                        },
                        // Nutrition preferences
                        dietary_restrictions: {
                          dietary_style: profileData.dietaryStyle,
                          allergies: profileData.allergies,
                          fasting_window: profileData.fastingWindow || null,
                          meals_per_day: profileData.mealsPerDay,
                        },
                        preferred_supermarket: profileData.preferredStores.length > 0 ? profileData.preferredStores[0] : null,
                        updated_at: new Date().toISOString(),
                      };

                      console.log('Saving preferences:', JSON.stringify(preferencesToSave, null, 2));

                      const { data: savedPrefs, error: prefError } = await supabase
                        .from('user_preferences')
                        .upsert(preferencesToSave, {
                          onConflict: 'user_id'
                        })
                        .select()
                        .single();

                      if (prefError) {
                        console.error('Error saving preferences:', {
                          message: prefError.message,
                          details: prefError.details,
                          hint: prefError.hint,
                          code: prefError.code,
                          fullError: JSON.stringify(prefError, null, 2)
                        });
                        toast({
                          title: "Error Saving Preferences",
                          description: prefError.message || "Failed to save preferences. Please try again.",
                          variant: "destructive",
                        });
                        return;
                      }

                      console.log('Successfully saved preferences:', savedPrefs);

                      // Save fitness stats to user_fitness_stats table
                      if (profileData.weight) {
                        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
                        const weightKg = parseFloat(profileData.weight);
                        
                        // Check if a record exists for today to preserve existing workout data
                        const { data: existingStats } = await supabase
                          .from('user_fitness_stats')
                          .select('*')
                          .eq('user_id', profile.id)
                          .eq('date', today)
                          .maybeSingle();

                        if (existingStats) {
                          // Update only weight, preserve existing workout data
                          const { error: fitnessStatsError } = await supabase
                            .from('user_fitness_stats')
                            .update({
                              weight_kg: weightKg,
                              updated_at: new Date().toISOString(),
                            })
                            .eq('id', existingStats.id);

                          if (fitnessStatsError) {
                            console.error('Error updating fitness stats:', {
                              message: fitnessStatsError.message,
                              details: fitnessStatsError.details,
                              hint: fitnessStatsError.hint,
                              code: fitnessStatsError.code,
                            });
                          } else {
                            console.log('Successfully updated fitness stats weight for today');
                          }
                        } else {
                          // Insert new record with default values
                          const fitnessStatsData = {
                            user_id: profile.id,
                            date: today,
                            weight_kg: weightKg,
                            body_fat_percentage: null, // Not collected in form, can be updated later
                            muscle_mass_kg: null, // Not collected in form, can be updated later
                            workouts_completed: 0,
                            calories_burned: 0,
                            active_minutes: 0,
                            current_streak: 0,
                            weekly_workouts: 0,
                            monthly_workouts: 0,
                            updated_at: new Date().toISOString(),
                          };

                          const { error: fitnessStatsError } = await supabase
                            .from('user_fitness_stats')
                            .insert(fitnessStatsData);

                          if (fitnessStatsError) {
                            console.error('Error saving fitness stats:', {
                              message: fitnessStatsError.message,
                              details: fitnessStatsError.details,
                              hint: fitnessStatsError.hint,
                              code: fitnessStatsError.code,
                            });
                          } else {
                            console.log('Successfully saved fitness stats for today');
                          }
                        }
                      }

                      // Update profile name if needed
                      if (userName && userName !== profile?.full_name) {
                        const { error: profileError } = await supabase
                          .from('profiles')
                          .update({ full_name: userName })
                          .eq('id', profile.id);

                        if (profileError) {
                          console.error('Error updating profile:', profileError);
                        }
                      }

                      // Save to localStorage as backup
                    localStorage.setItem('profileSetupComplete', 'true');
                    localStorage.setItem('profileData', JSON.stringify(profileData));
                      
                    setProfileComplete(true);
                    setUserName(profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'Tap to set name');
                    setUserUsername(user?.email?.split('@')[0] || '');

                      toast({
                        title: "Profile Complete!",
                        description: "Your profile has been saved successfully.",
                      });
                    } catch (error) {
                      console.error('Error completing profile:', error);
                      toast({
                        title: "Error",
                        description: "Failed to save profile. Please try again.",
                        variant: "destructive",
                      });
                    }
                  }} className="flex-1">
                    Complete Setup <Check className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
        </div>
    </>
  );
};

const Profile = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    }>
      <ProfileContent />
    </Suspense>
  );
};

export default Profile;


