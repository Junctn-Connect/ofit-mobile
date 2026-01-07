'use client';

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "../../hooks/useRouter";
import { Upload, Plus, ShoppingCart, Calendar } from "lucide-react";
import Logo from "@/components/Logo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FoodLogger from "@/components/nutrition/FoodLogger";
import RecipeGenerator from "@/components/nutrition/RecipeGenerator";
import ShoppingList from "@/components/nutrition/ShoppingList";
import MealPlanner from "@/components/nutrition/MealPlanner";
import NutritionStats from "@/components/nutrition/NutritionStats";

function NutritionContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("log");

  // Handle tab query parameter
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['log', 'recipes', 'plan', 'shopping'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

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
            <h1 className="text-4xl font-medium md:text-5xl gradient-text">Nutrition Engine</h1>
            <p className="text-muted-foreground text-lg">Track, plan & optimize your meals with AI-powered insights</p>
          </div>
        </div>

      <div className="w-full max-w-6xl">
        {/* Daily Nutrition Stats */}
        <NutritionStats />

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl mx-auto">
            <TabsTrigger value="log" className="gap-2">
              <Plus className="w-4 h-4" />
              Log Food
            </TabsTrigger>
            <TabsTrigger value="recipes" className="gap-2">
              <Upload className="w-4 h-4" />
              Recipes
            </TabsTrigger>
            <TabsTrigger value="plan" className="gap-2">
              <Calendar className="w-4 h-4" />
              Meal Plan
            </TabsTrigger>
            <TabsTrigger value="shopping" className="gap-2">
              <ShoppingCart className="w-4 h-4" />
              Shopping
            </TabsTrigger>
          </TabsList>

          <TabsContent value="log" className="mt-6">
            <FoodLogger />
          </TabsContent>

          <TabsContent value="recipes" className="mt-6">
            <RecipeGenerator />
          </TabsContent>

          <TabsContent value="plan" className="mt-6">
            <MealPlanner />
          </TabsContent>

          <TabsContent value="shopping" className="mt-6">
            <ShoppingList />
          </TabsContent>
        </Tabs>
      </div>
        </div>
    </>
  );
}

const Nutrition = () => {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    }>
      <NutritionContent />
    </Suspense>
  );
};

export default Nutrition;

