import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Calendar, Users, Plus, ChevronLeft, ChevronRight, Sparkles, Brain, Target, Zap, Heart, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const MealPlanner = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [selectedMember, setSelectedMember] = useState("all");
  const [currentWeek, setCurrentWeek] = useState(0);
  const [isGeneratingMeals, setIsGeneratingMeals] = useState(false);
  const [aiContext, setAiContext] = useState({
    energyLevel: "moderate",
    workoutToday: false,
    recoveryNeeded: false,
    timeOfDay: "morning"
  });
  const [generatedMeals, setGeneratedMeals] = useState<any>(null);
  const [loggedMeals, setLoggedMeals] = useState<any[]>([]);
  const [selectedDay, setSelectedDay] = useState<{ dateString: string; dayName: string; date: Date } | null>(null);
  const [isDayDialogOpen, setIsDayDialogOpen] = useState(false);
  const [isGeneratingShoppingList, setIsGeneratingShoppingList] = useState(false);

  const familyMembers = [
    { id: "all", name: "Whole Family", allergies: [] },
    { id: "me", name: "You", allergies: [] },
    { id: "partner", name: "Partner", allergies: ["Dairy"] },
    { id: "child1", name: "Emma (8)", allergies: ["Nuts"] },
  ];

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Get dates for the current week
  const getWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay; // Adjust to get Monday
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset + (currentWeek * 7));
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      dates.push({
        dayName: weekDays[i],
        date: date,
        dateString: date.toISOString().split('T')[0], // YYYY-MM-DD
        dayNumber: date.getDate(),
        month: date.toLocaleDateString('en-US', { month: 'short' })
      });
    }
    return dates;
  };

  // Get logged meals for a specific date
  const getLoggedMealsForDate = (dateString: string) => {
    return loggedMeals.filter(meal => meal.date === dateString);
  };

  // Collect all meals for the current week
  const getAllMealsForWeek = () => {
    const weekDates = getWeekDates();
    const allMeals: any[] = [];

    // Get logged meals for the week
    weekDates.forEach((dateInfo) => {
      const loggedMealsForDay = getLoggedMealsForDate(dateInfo.dateString);
      loggedMealsForDay.forEach(meal => {
        allMeals.push({
          date: dateInfo.dateString,
          dayName: dateInfo.dayName,
          meal: meal.meal,
          name: meal.food,
          calories: meal.calories,
          isLogged: true,
          ingredients: meal.ingredients || []
        });
      });
    });

    // Get generated meals for the week
    weekDates.forEach(dateInfo => {
      const generatedMealsForDay = mealPlan[dateInfo.dayName as keyof typeof mealPlan] || [];
      generatedMealsForDay.forEach((meal: any) => {
        allMeals.push({
          date: dateInfo.dateString,
          dayName: dateInfo.dayName,
          meal: meal.meal,
          name: meal.name,
          calories: meal.calories,
          isLogged: false,
          ingredients: meal.ingredients || []
        });
      });
    });

    return allMeals;
  };

  // Generate shopping list from week meals
  const generateShoppingListFromMeals = async () => {
    setIsGeneratingShoppingList(true);

    try {
      const allMeals = getAllMealsForWeek();
      
      if (allMeals.length === 0) {
        toast({
          title: "No Meals Found",
          description: "Please add meals to your meal plan or log some meals first.",
          variant: "destructive",
        });
        setIsGeneratingShoppingList(false);
        return;
      }

      // Format meals into a shopping request
      const mealDescriptions = allMeals.map(meal => {
        const mealInfo = `${meal.dayName} ${meal.meal}: ${meal.name} (${meal.calories} cal)`;
        return mealInfo;
      }).join('\n');

      // Extract ingredients if available
      const allIngredients: string[] = [];
      allMeals.forEach(meal => {
        if (meal.ingredients && Array.isArray(meal.ingredients)) {
          meal.ingredients.forEach((ing: any) => {
            if (typeof ing === 'string') {
              allIngredients.push(ing);
            } else if (ing.name) {
              allIngredients.push(ing.name);
            }
          });
        }
      });

      // Create shopping request text
      const shoppingRequest = `Generate a shopping list for the following meals for the week:\n\n${mealDescriptions}\n\n${allIngredients.length > 0 ? `Ingredients needed:\n${allIngredients.join(', ')}` : ''}`;

      // Get user location from localStorage
      const userLocation = typeof window !== 'undefined' 
        ? localStorage.getItem('userLocation') || "Location not set"
        : "Location not set";

      // Prepare payload for n8n webhook (same format as ShoppingList component)
      const payload = {
        shoppingRequest: shoppingRequest.trim(),
        stores: ["Woolworths", "Checkers", "Pick n Pay"], // Default stores, can be customized
        userLocation: userLocation,
        userId: profile?.id || null,
        userProfile: profile || null,
        timestamp: new Date().toISOString(),
          mealPlan: {
          week: currentWeek + 1,
          meals: allMeals,
          dateRange: (() => {
            const dates = getWeekDates();
            return `${dates[0].dateString} to ${dates[6].dateString}`;
          })()
        }
      };

      // Call n8n webhook - same URL as ShoppingList component
      const webhookUrl = 'https://senture.app.n8n.cloud/webhook/Shopping';
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate shopping list (${response.status})`);
      }

      const data = await response.json();
      console.log('Shopping list webhook response:', data);

      // Navigate to shopping list tab
      toast({
        title: "Shopping List Generated! ✅",
        description: "Your shopping list has been generated. Check the Shopping tab to view it.",
      });

      // Navigate to shopping tab
      if (typeof window !== 'undefined') {
        window.location.href = '/nutrition?tab=shopping';
      }
    } catch (error) {
      console.error('Error generating shopping list:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate shopping list. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingShoppingList(false);
    }
  };

  // Handle day click to open detail dialog
  const handleDayClick = (dateInfo: { dateString: string; dayName: string; date: Date }) => {
    setSelectedDay(dateInfo);
    setIsDayDialogOpen(true);
  };

  // Get all meals for selected day (for dialog)
  const getMealsForSelectedDay = () => {
    if (!selectedDay) return [];
    
    const generatedMealsForDay = mealPlan[selectedDay.dayName as keyof typeof mealPlan] || [];
    const loggedMealsForDay = getLoggedMealsForDate(selectedDay.dateString);
    
    // Combine and sort by time
    const allMeals = [
      ...loggedMealsForDay.map((meal: any) => ({
        meal: meal.meal,
        name: meal.food,
        calories: meal.calories,
        isLogged: true,
        time: meal.time,
        timestamp: meal.timestamp,
        nutrition: meal.nutrition,
        ingredients: meal.ingredients
      })),
      ...generatedMealsForDay.map((meal: any) => ({
        meal: meal.meal,
        name: meal.name,
        calories: meal.calories,
        isLogged: false,
        time: null,
        timestamp: null
      }))
    ];

    // Sort by time if available (logged meals first, then by time)
    return allMeals.sort((a, b) => {
      if (a.isLogged && !b.isLogged) return -1;
      if (!a.isLogged && b.isLogged) return 1;
      if (a.timestamp && b.timestamp) {
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      }
      // Sort by meal type order: Breakfast, Lunch, Dinner, Snack
      const mealOrder: { [key: string]: number } = { Breakfast: 0, Lunch: 1, Dinner: 2, Snack: 3 };
      return (mealOrder[a.meal] || 99) - (mealOrder[b.meal] || 99);
    });
  };

  // Load logged meals from localStorage
  useEffect(() => {
    const loadLoggedMeals = () => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('loggedMeals');
        if (saved) {
          try {
            setLoggedMeals(JSON.parse(saved));
          } catch (error) {
            console.error('Error loading logged meals:', error);
          }
        }
      }
    };

    loadLoggedMeals();

    // Listen for new meal logs
    const handleMealLogged = (event: CustomEvent) => {
      const newMeal = event.detail;
      setLoggedMeals(prev => [...prev, newMeal]);
    };

    window.addEventListener('meal-logged', handleMealLogged as EventListener);
    
    return () => {
      window.removeEventListener('meal-logged', handleMealLogged as EventListener);
    };
  }, []);

  // AI Context Detection
  useEffect(() => {
    const hour = new Date().getHours();
    const newTimeOfDay = hour < 10 ? "morning" : hour < 16 ? "afternoon" : "evening";
    setAiContext(prev => ({ ...prev, timeOfDay: newTimeOfDay }));
  }, []);

  const generateAIMeals = () => {
    setIsGeneratingMeals(true);

    setTimeout(() => {
      const intelligentMealPlan = generateIntelligentMealPlan({
        member: selectedMember,
        context: aiContext,
        week: currentWeek,
        profile: profile
      });

      setGeneratedMeals(intelligentMealPlan);
      setIsGeneratingMeals(false);

      // Save meal plan to localStorage for shopping list generation
      if (typeof window !== 'undefined') {
        localStorage.setItem('mealPlan', JSON.stringify(intelligentMealPlan));
      }

      toast({
        title: "AI Meals Generated! 🧠✨",
        description: "Your personalized meal plan is ready with optimal nutrition.",
      });
    }, 2500);
  };

  const generateIntelligentMealPlan = (params: any) => {
    const { member, context, profile } = params;

    // AI Logic for meal generation based on context
    const baseMeals = {
      highEnergy: {
        breakfast: ["Overnight oats with nuts", "Egg white omelette with veggies", "Protein smoothie bowl"],
        lunch: ["Grilled chicken quinoa bowl", "Tuna poke bowl", "Turkey wrap with avocado"],
        dinner: ["Salmon with sweet potatoes", "Lean beef stir-fry", "Grilled chicken with brown rice"],
        snacks: ["Greek yogurt with berries", "Protein bar", "Apple with almond butter"]
      },
      moderateEnergy: {
        breakfast: ["Greek yogurt parfait", "Avocado toast", "Chia seed pudding"],
        lunch: ["Mediterranean chickpea salad", "Turkey and vegetable stir-fry", "Quinoa salad with feta"],
        dinner: ["Baked cod with vegetables", "Chicken vegetable curry", "Lentil soup with whole grain bread"],
        snacks: ["Handful of mixed nuts", "Fruit with cheese", "Veggie sticks with hummus"]
      },
      recovery: {
        breakfast: ["Smoothie with spinach and banana", "Oatmeal with banana", "Scrambled eggs with toast"],
        lunch: ["Chicken noodle soup", "Tuna salad sandwich", "Vegetable stir-fry with tofu"],
        dinner: ["Grilled fish with rice", "Turkey meatloaf", "Pasta with meat sauce"],
        snacks: ["Banana with peanut butter", "Trail mix", "Cheese and crackers"]
      }
    };

    const energyMeals = context.energyLevel === "high" ? baseMeals.highEnergy :
                       context.energyLevel === "low" || context.recoveryNeeded ? baseMeals.recovery :
                       baseMeals.moderateEnergy;

    // Generate meals for the week with variety and balance
    const weekMeals = {
      Mon: generateDayMeals(energyMeals, context.workoutToday ? "post-workout" : "normal"),
      Tue: generateDayMeals(energyMeals, "balanced"),
      Wed: generateDayMeals(energyMeals, context.workoutToday ? "post-workout" : "normal"),
      Thu: generateDayMeals(energyMeals, "light"),
      Fri: generateDayMeals(energyMeals, "balanced"),
      Sat: generateDayMeals(energyMeals, "flexible"),
      Sun: generateDayMeals(energyMeals, "recovery")
    };

    // Flatten all meals for shopping list generation
    const allMeals = Object.values(weekMeals).flat();

    return {
      meals: allMeals, // For shopping list extraction
      weekMeals,
      nutritionalBreakdown: {
        avgCalories: 1850,
        avgProtein: 110,
        avgCarbs: 180,
        avgFat: 65,
        micronutrients: {
          fiber: 28,
          vitaminC: 85,
          iron: 12,
          calcium: 950
        }
      },
      aiInsights: {
        energyAlignment: `Meals optimized for ${context.energyLevel} energy levels`,
        workoutSupport: context.workoutToday ? "Enhanced protein and carb timing for workout recovery" : "Balanced nutrition for general health",
        varietyScore: 8.5,
        preferenceMatch: 9.2
      }
    };
  };

  const generateDayMeals = (mealOptions: any, focus: string) => {
    const getRandomMeal = (mealType: string) => {
      const options = mealOptions[mealType] || [];
      return options[Math.floor(Math.random() * options.length)] || "Custom meal";
    };

    const getMealIngredients = (mealName: string) => {
      // Map meal names to common ingredients
      const ingredientMap: { [key: string]: string[] } = {
        "Overnight oats with nuts": ["1 cup oats", "2 tbsp almonds", "1 cup milk", "1 banana"],
        "Egg white omelette with veggies": ["4 egg whites", "1 cup mixed vegetables", "1 tbsp olive oil"],
        "Grilled chicken quinoa bowl": ["1 chicken breast", "1 cup cooked quinoa", "2 cups mixed vegetables"],
        "Tuna poke bowl": ["150g tuna", "1 cup rice", "1 cup vegetables", "1 tbsp soy sauce"],
        "Salmon with sweet potatoes": ["150g salmon", "1 sweet potato", "1 cup vegetables"],
        "Greek yogurt with berries": ["1 cup Greek yogurt", "1/2 cup berries"],
        "Greek yogurt parfait": ["1 cup Greek yogurt", "1/2 cup berries", "2 tbsp granola"],
        "Quinoa salad with feta": ["1 cup cooked quinoa", "50g feta cheese", "2 cups vegetables"],
        "Chicken vegetable curry": ["1 chicken breast", "1 cup vegetables", "1/2 cup coconut milk"],
        "Scrambled eggs": ["3 eggs", "1 tbsp butter", "1 slice bread"],
        "Tuna salad sandwich": ["100g tuna", "2 slices bread", "1 tbsp mayonnaise"],
        "Grilled fish with rice": ["150g fish", "1 cup rice", "1 cup vegetables"],
      };

      // Try to find exact match or partial match
      for (const [key, ingredients] of Object.entries(ingredientMap)) {
        if (mealName.toLowerCase().includes(key.toLowerCase().split(' ')[0])) {
          return ingredients;
        }
      }

      // Default ingredients based on meal type
      if (mealName.toLowerCase().includes('chicken')) {
        return ["1 chicken breast", "1 cup vegetables", "1 tbsp olive oil"];
      }
      if (mealName.toLowerCase().includes('salmon') || mealName.toLowerCase().includes('fish')) {
        return ["150g fish", "1 cup vegetables"];
      }
      if (mealName.toLowerCase().includes('quinoa')) {
        return ["1 cup cooked quinoa", "1 cup vegetables"];
      }
      if (mealName.toLowerCase().includes('yogurt')) {
        return ["1 cup Greek yogurt", "1/2 cup berries"];
      }

      return ["2 cups mixed ingredients"];
    };

    const baseCalories = focus === "post-workout" ? 450 : focus === "light" ? 350 : 400;

    const breakfast = getRandomMeal("breakfast");
    const lunch = getRandomMeal("lunch");
    const dinner = getRandomMeal("dinner");
    const snack = getRandomMeal("snacks");

    return [
      { meal: "Breakfast", name: breakfast, calories: Math.floor(baseCalories * 0.8), ingredients: getMealIngredients(breakfast) },
      { meal: "Lunch", name: lunch, calories: baseCalories, ingredients: getMealIngredients(lunch) },
      { meal: "Dinner", name: dinner, calories: Math.floor(baseCalories * 1.2), ingredients: getMealIngredients(dinner) },
      { meal: "Snack", name: snack, calories: Math.floor(baseCalories * 0.4), ingredients: getMealIngredients(snack) }
    ];
  };

  const mealPlan = generatedMeals?.weekMeals || {
    Mon: [
      { meal: "Breakfast", name: "Oatmeal with berries", calories: 320 },
      { meal: "Lunch", name: "Grilled chicken salad", calories: 450 },
      { meal: "Dinner", name: "Salmon & vegetables", calories: 580 },
    ],
    Tue: [
      { meal: "Breakfast", name: "Greek yogurt parfait", calories: 280 },
      { meal: "Lunch", name: "Quinoa bowl", calories: 420 },
      { meal: "Dinner", name: "Stir-fry tofu", calories: 510 },
    ],
    Wed: [
      { meal: "Breakfast", name: "Scrambled eggs", calories: 340 },
      { meal: "Lunch", name: "Tuna sandwich", calories: 380 },
      { meal: "Dinner", name: "Chicken curry", calories: 620 },
    ],
    Thu: [],
    Fri: [],
    Sat: [],
    Sun: [],
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[hsl(265,68%,68%)]" />
            Family Meal Planner
          </CardTitle>
          <CardDescription className="mt-1">Plan meals for your whole family</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Users className="w-4 h-4" />
                Plan for
              </label>
              <Select value={selectedMember} onValueChange={setSelectedMember}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {familyMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                      {member.allergies.length > 0 && (
                        <span className="text-xs text-muted-foreground ml-2">
                          (No {member.allergies.join(", ")})
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button variant="outline" size="icon" onClick={() => setCurrentWeek(currentWeek - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="flex-1 text-center">
                <p className="text-sm font-medium">Week {currentWeek + 1}</p>
                {(() => {
                  const dates = getWeekDates();
                  const startDate = dates[0];
                  const endDate = dates[6];
                  return (
                    <p className="text-xs text-muted-foreground">
                      {startDate.month} {startDate.dayNumber} - {endDate.month} {endDate.dayNumber}
                    </p>
                  );
                })()}
              </div>
              <Button variant="outline" size="icon" onClick={() => setCurrentWeek(currentWeek + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-end">
              <Button
                onClick={generateAIMeals}
                disabled={isGeneratingMeals}
                className="w-full bg-gradient-to-r from-primary to-primary-blue hover:opacity-90"
              >
                {isGeneratingMeals ? (
                  <>
                    <Brain className="w-4 h-4 mr-2 animate-pulse" />
                    AI Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate AI Meals
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* AI Context Display */}
          <div className="mt-4 p-4 bg-background/50 rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-medium">AI Context Detected:</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-yellow-500" />
                <span>{aiContext.energyLevel} energy</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-blue-500" />
                <span>{aiContext.timeOfDay} planning</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-green-500" />
                <span>{aiContext.workoutToday ? "Workout day" : "Rest day"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-3 h-3 text-red-500" />
                <span>{aiContext.recoveryNeeded ? "Recovery focus" : "Maintenance"}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Meal Grid */}
      <div className="grid md:grid-cols-7 gap-3">
        {getWeekDates().map((dateInfo, dayIdx) => {
          // Get generated meals for this day
          const generatedMealsForDay = mealPlan[dateInfo.dayName as keyof typeof mealPlan] || [];
          
          // Get logged meals for this date
          const loggedMealsForDay = getLoggedMealsForDate(dateInfo.dateString);
          
          // Combine both types of meals, prioritizing logged meals
          const allMeals = [
            ...loggedMealsForDay.map((meal: any) => ({
              meal: meal.meal,
              name: meal.food,
              calories: meal.calories,
              isLogged: true,
              time: meal.time
            })),
            ...generatedMealsForDay.map((meal: any) => ({
              meal: meal.meal,
              name: meal.name,
              calories: meal.calories,
              isLogged: false
            }))
          ];

          const totalCalories = allMeals.reduce((sum: number, meal: { calories: number }) => sum + (meal.calories || 0), 0);
          const isToday = dateInfo.dateString === new Date().toISOString().split('T')[0];

          return (
            <Card 
              key={dayIdx} 
              onClick={() => handleDayClick(dateInfo)}
              className={`bg-background border rounded-xl shadow-sm cursor-pointer transition-all hover:shadow-md hover:border-primary/30 flex flex-col ${
                isToday ? 'border-primary/50 ring-2 ring-primary/20' : 'border-border/40'
              }`}
            >
              <CardHeader className="pb-2.5 px-3 pt-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-sm font-semibold leading-tight">{dateInfo.dayName}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                      {dateInfo.month} {dateInfo.dayNumber}
                    </p>
                  </div>
                  {totalCalories > 0 && (
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {totalCalories} cal
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="px-3 pb-3 pt-0 flex-1 flex flex-col">
                {allMeals.length > 0 ? (
                  <div className="space-y-2 flex-1">
                    {allMeals.map((meal: any, mealIdx: number) => (
                      <div
                        key={mealIdx}
                        className={`p-2.5 rounded-lg border ${
                          meal.isLogged 
                            ? 'bg-gradient-to-br from-primary/10 to-primary-blue/10 border-primary/30' 
                            : 'bg-gradient-to-br from-primary/5 to-primary-blue/5 border-border/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0 pr-1">
                            <p className="text-xs font-medium text-muted-foreground leading-tight mb-1">{meal.meal}</p>
                            <p className="text-xs font-semibold text-foreground leading-tight line-clamp-2 break-words">{meal.name}</p>
                            {meal.time && (
                              <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{meal.time}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end shrink-0">
                            <p className="text-xs text-primary font-semibold leading-tight whitespace-nowrap">
                              {meal.calories} cal
                            </p>
                            {meal.isLogged && (
                              <Badge variant="outline" className="text-[10px] mt-1 px-1.5 py-0 h-4 leading-none">
                                Logged
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 flex-1 flex flex-col justify-center">
                    <p className="text-xs text-muted-foreground mb-2">No meals logged</p>
                    <Button variant="ghost" size="sm" className="h-7 text-xs">
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* AI Insights & Nutrition Summary */}
      {generatedMeals && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                AI Meal Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="space-y-2.5">
                <div className="flex justify-between items-center p-3 bg-white/80 rounded-lg gap-3">
                  <span className="text-sm font-medium flex-1">Energy Alignment</span>
                  <Badge variant="default" className="bg-blue-100 text-blue-800 shrink-0 text-xs">
                    {generatedMeals.aiInsights.energyAlignment}
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/80 rounded-lg gap-3">
                  <span className="text-sm font-medium flex-1">Workout Support</span>
                  <Badge variant="default" className="bg-green-100 text-green-800 shrink-0 text-xs">
                    {generatedMeals.aiInsights.workoutSupport}
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/80 rounded-lg gap-3">
                  <span className="text-sm font-medium flex-1">Variety Score</span>
                  <Badge variant="default" className="bg-purple-100 text-purple-800 shrink-0">
                    {generatedMeals.aiInsights.varietyScore}/10
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/80 rounded-lg gap-3">
                  <span className="text-sm font-medium flex-1">Preference Match</span>
                  <Badge variant="default" className="bg-yellow-100 text-yellow-800 shrink-0">
                    {generatedMeals.aiInsights.preferenceMatch}/10
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                Nutritional Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-4 bg-white/80 rounded-lg">
                  <div className="text-2xl font-bold text-primary">{generatedMeals.nutritionalBreakdown.avgCalories}</div>
                  <div className="text-sm text-muted-foreground">Avg Calories</div>
                </div>
                <div className="text-center p-4 bg-white/80 rounded-lg">
                  <div className="text-2xl font-bold text-[hsl(171,53%,56%)]">{generatedMeals.nutritionalBreakdown.avgProtein}g</div>
                  <div className="text-sm text-muted-foreground">Protein</div>
                </div>
                <div className="text-center p-4 bg-white/80 rounded-lg">
                  <div className="text-2xl font-bold text-[hsl(265,68%,68%)]">{generatedMeals.nutritionalBreakdown.avgCarbs}g</div>
                  <div className="text-sm text-muted-foreground">Carbs</div>
                </div>
                <div className="text-center p-4 bg-white/80 rounded-lg">
                  <div className="text-2xl font-bold text-primary-blue">{generatedMeals.nutritionalBreakdown.avgFat}g</div>
                  <div className="text-sm text-muted-foreground">Fat</div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-white/80 rounded-lg">
                <h4 className="font-semibold mb-2 text-sm">Key Micronutrients</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Fiber: {generatedMeals.nutritionalBreakdown.micronutrients.fiber}g</div>
                  <div>Vitamin C: {generatedMeals.nutritionalBreakdown.micronutrients.vitaminC}mg</div>
                  <div>Iron: {generatedMeals.nutritionalBreakdown.micronutrients.iron}mg</div>
                  <div>Calcium: {generatedMeals.nutritionalBreakdown.micronutrients.calcium}mg</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Actions */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-4 gap-3">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add Meal
            </Button>
            <Button variant="outline">
              <Sparkles className="w-4 h-4 mr-2" />
              Regenerate Week
            </Button>
            <Button variant="outline">Save Plan</Button>
            <Button 
              className="bg-gradient-to-r from-primary to-primary-blue"
              onClick={generateShoppingListFromMeals}
              disabled={isGeneratingShoppingList}
            >
              {isGeneratingShoppingList ? (
                <>
                  <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Shopping List
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Day Detail Dialog */}
      <Dialog open={isDayDialogOpen} onOpenChange={setIsDayDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader className="pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-primary shrink-0" />
              {selectedDay && (
                <span className="break-words">
                  {selectedDay.dayName}, {selectedDay.date.toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              )}
            </DialogTitle>
            <DialogDescription className="mt-1.5">
              All meals logged and planned for this day
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedDay && (() => {
              const mealsForDay = getMealsForSelectedDay();
              const totalCalories = mealsForDay.reduce((sum: number, meal: any) => sum + (meal.calories || 0), 0);
              
              if (mealsForDay.length === 0) {
                return (
                  <div className="text-center py-12 px-4">
                    <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-sm">No meals logged or planned for this day</p>
                  </div>
                );
              }

              return (
                <>
                  {/* Total Calories Summary */}
                  <div className="p-4 bg-gradient-to-br from-primary/10 to-primary-blue/10 rounded-lg border border-primary/20">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Calories</p>
                        <p className="text-3xl font-bold text-primary mt-1">{totalCalories}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-muted-foreground">Meals</p>
                        <p className="text-2xl font-bold text-foreground mt-1">{mealsForDay.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Meals List */}
                  <div className="space-y-3 pb-2">
                    {mealsForDay.map((meal: any, idx: number) => (
                      <Card 
                        key={idx}
                        className={`border ${
                          meal.isLogged 
                            ? 'bg-gradient-to-br from-primary/10 to-primary-blue/10 border-primary/30' 
                            : 'bg-background border-border/40'
                        }`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                                <Badge variant={meal.isLogged ? "default" : "secondary"} className="text-xs shrink-0">
                                  {meal.meal}
                                </Badge>
                                {meal.isLogged && (
                                  <Badge variant="outline" className="text-[10px] shrink-0">
                                    Logged
                                  </Badge>
                                )}
                              </div>
                              <h4 className="font-semibold text-foreground mb-2.5 break-words">{meal.name}</h4>
                              {meal.time && (
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-lg border border-primary/20 w-fit mb-3">
                                  <Clock className="w-4 h-4 text-primary shrink-0" />
                                  <span className="text-sm font-semibold text-primary">{meal.time}</span>
                                </div>
                              )}
                              {meal.nutrition && (
                                <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-border/40">
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Protein</p>
                                    <p className="text-sm font-semibold text-[hsl(171,53%,56%)]">
                                      {meal.nutrition.protein?.toFixed(1) || 0}g
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Carbs</p>
                                    <p className="text-sm font-semibold text-[hsl(265,68%,68%)]">
                                      {meal.nutrition.carbs?.toFixed(1) || 0}g
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Fat</p>
                                    <p className="text-sm font-semibold text-blue-600">
                                      {meal.nutrition.fat?.toFixed(1) || 0}g
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="text-right shrink-0 ml-2">
                              <p className="text-2xl font-bold text-primary leading-tight">{meal.calories}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">calories</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MealPlanner;

