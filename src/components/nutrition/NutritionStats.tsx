import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Flame, Apple, Droplet, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const NutritionStats = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState([
    { label: "Calories", current: 0, goal: 2000, unit: "kcal", icon: Flame, color: "text-primary" },
    { label: "Protein", current: 0, goal: 120, unit: "g", icon: Apple, color: "text-[hsl(171,53%,56%)]" },
    { label: "Carbs", current: 0, goal: 250, unit: "g", icon: Zap, color: "text-[hsl(265,68%,68%)]" },
    { label: "Water", current: 0, goal: 2.5, unit: "L", icon: Droplet, color: "text-primary-blue" },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNutritionStats = async () => {
      if (!profile?.id) return;

      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];

        console.log('🔍 Fetching nutrition stats:', {
          userId: profile.id,
          date: today,
          table: 'meals'
        });

        // Get today's meals
        const { data: todaysMeals, error } = await supabase
          .from('meals')
          .select('calories, protein_g, carbs_g, fat_g')
          .eq('user_id', profile.id)
          .eq('date', today);

        if (error) {
          // Extract error details properly
          const errorObj = error as any;
          
          const errorMessage = errorObj?.message || 
                             errorObj?.error_description || 
                             errorObj?.details || 
                             (typeof error === 'string' ? error : 'Unknown error');
          
          const errorCode = errorObj?.code || 
                           errorObj?.status || 
                           errorObj?.statusCode;
          
          const errorDetails = errorObj?.details || 
                              errorObj?.error;
          
          const errorHint = errorObj?.hint;

          // Try to get all properties
          const allProps: Record<string, any> = {};
          if (error && typeof error === 'object') {
            try {
              Object.getOwnPropertyNames(error).forEach(key => {
                try {
                  allProps[key] = (error as any)[key];
                } catch (e) {
                  allProps[key] = '[Unable to access]';
                }
              });
            } catch (e) {
              // Ignore
            }
          }

          // Only log if error has meaningful information
          if (errorMessage !== 'Unknown error' || errorCode) {
            console.error('Error fetching nutrition stats:', {
              message: errorMessage,
              code: errorCode,
              details: errorDetails,
              hint: errorHint,
              errorType: typeof error,
              allProperties: allProps,
              fullError: error
            });
          }
          // Continue with empty data instead of returning early
        } else {
          console.log('✅ Successfully fetched nutrition stats:', {
            mealCount: todaysMeals?.length || 0,
            totals: todaysMeals?.reduce((acc, meal) => ({
              calories: acc.calories + (meal.calories || 0),
              protein: acc.protein + (meal.protein_g || 0),
              carbs: acc.carbs + (meal.carbs_g || 0),
              fat: acc.fat + (meal.fat_g || 0)
            }), { calories: 0, protein: 0, carbs: 0, fat: 0 }) || { calories: 0, protein: 0, carbs: 0, fat: 0 }
          });
        }

        // Calculate totals
        const totals = todaysMeals?.reduce(
          (acc, meal) => ({
            calories: acc.calories + (meal.calories || 0),
            protein: acc.protein + (meal.protein_g || 0),
            carbs: acc.carbs + (meal.carbs_g || 0),
            fat: acc.fat + (meal.fat_g || 0)
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        ) || { calories: 0, protein: 0, carbs: 0, fat: 0 };

        // Get user nutrition goals from preferences
        console.log('🔍 Fetching user preferences:', {
          userId: profile.id,
          table: 'user_preferences'
        });

        const { data: preferences, error: preferencesError } = await supabase
          .from('user_preferences')
          .select('nutrition_goals')
          .eq('user_id', profile.id)
          .maybeSingle();

        if (preferencesError) {
          // Extract error details properly
          const errorObj = preferencesError as any;
          
          const errorMessage = errorObj?.message || 
                             errorObj?.error_description || 
                             errorObj?.details || 
                             (typeof preferencesError === 'string' ? preferencesError : 'Unknown error');
          
          const errorCode = errorObj?.code || 
                           errorObj?.status || 
                           errorObj?.statusCode;
          
          const errorDetails = errorObj?.details || 
                              errorObj?.error;
          
          const errorHint = errorObj?.hint;

          // Try to get all properties
          const allProps: Record<string, any> = {};
          if (preferencesError && typeof preferencesError === 'object') {
            try {
              Object.getOwnPropertyNames(preferencesError).forEach(key => {
                try {
                  allProps[key] = (preferencesError as any)[key];
                } catch (e) {
                  allProps[key] = '[Unable to access]';
                }
              });
            } catch (e) {
              // Ignore
            }
          }

          // Only log if error has meaningful information (not just "not found")
          // PGRST116 is "not found" which is expected for new users without preferences
          if (errorCode !== 'PGRST116') {
            console.error('❌ Error fetching user preferences:', {
              message: errorMessage,
              code: errorCode,
              details: errorDetails,
              hint: errorHint,
              errorType: typeof preferencesError,
              allProperties: allProps,
              fullError: preferencesError
            });
          } else {
            console.log('ℹ️ No user preferences found (expected for new users)');
          }
        } else {
          console.log('✅ Successfully fetched user preferences:', {
            hasNutritionGoals: !!preferences?.nutrition_goals,
            nutritionGoals: preferences?.nutrition_goals
          });
        }

        const goals = preferences?.nutrition_goals as any || {};
        const calorieGoal = goals.calories || 2000;
        const proteinGoal = goals.protein || 120;
        const carbsGoal = goals.carbs || 250;
        const waterGoal = goals.water || 2.5;

        setStats([
          { label: "Calories", current: totals.calories, goal: calorieGoal, unit: "kcal", icon: Flame, color: "text-primary" },
          { label: "Protein", current: totals.protein, goal: proteinGoal, unit: "g", icon: Apple, color: "text-[hsl(171,53%,56%)]" },
          { label: "Carbs", current: totals.carbs, goal: carbsGoal, unit: "g", icon: Zap, color: "text-[hsl(265,68%,68%)]" },
          { label: "Water", current: 0, goal: waterGoal, unit: "L", icon: Droplet, color: "text-primary-blue" }, // Water tracking not implemented yet
        ]);

      } catch (error) {
        console.error('Exception fetching nutrition stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNutritionStats();
  }, [profile?.id]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const percentage = stat.goal > 0 ? (stat.current / stat.goal) * 100 : 0;
        const Icon = stat.icon;

        return (
          <Card key={i} className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg bg-background/80 ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-lg font-medium text-foreground">
                  {loading ? "..." : stat.current}
                  <span className="text-xs text-muted-foreground font-normal">/{stat.goal}{stat.unit}</span>
                </p>
              </div>
            </div>
            <Progress value={percentage} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {loading ? "Loading..." : `${Math.round(percentage)}% of daily goal`}
            </p>
          </Card>
        );
      })}
    </div>
  );
};

export default NutritionStats;

