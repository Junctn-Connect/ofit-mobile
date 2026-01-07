import { useState, useRef, useEffect } from "react";
import { Camera, Brain, Plus, Zap, Target, TrendingUp, Upload, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert } from "@/integrations/supabase/types";

const FoodLogger = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { profile } = useAuth();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [foodAnalysis, setFoodAnalysis] = useState<any>(null);
  const [cameraMode, setCameraMode] = useState<'upload' | 'capture'>('upload');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [todaysMeals, setTodaysMeals] = useState<any[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(false);
  const { toast } = useToast();

  const webhookUrl = import.meta.env.VITE_FOOD_WEBHOOK_URL || 'https://senture.app.n8n.cloud/webhook/Ofit_food identification';

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Load today's meals on component mount
  useEffect(() => {
    fetchTodaysMeals();
  }, [profile?.id]);

  // Listen for meal logged events to refresh the list
  useEffect(() => {
    const handleMealLogged = () => {
      fetchTodaysMeals();
    };

    window.addEventListener('meal-logged', handleMealLogged);

    return () => {
      window.removeEventListener('meal-logged', handleMealLogged);
    };
  }, [profile?.id]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      setStream(mediaStream);
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera access to take photos",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraActive(false);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw video frame to canvas
      context?.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert canvas to blob, then to File
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `food-photo-${Date.now()}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          setSelectedImage(file);
          
          // Create preview
          const reader = new FileReader();
          reader.onloadend = () => {
            setImagePreview(reader.result as string);
          };
          reader.readAsDataURL(file);

          // Stop camera after capture
          stopCamera();
          setCameraMode('upload');
        }
      }, 'image/jpeg', 0.9);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const switchToCameraMode = () => {
    setCameraMode('capture');
    startCamera();
  };

  const switchToUploadMode = () => {
    stopCamera();
    setCameraMode('upload');
  };

  const handleSubmit = async () => {
    if (!selectedImage) {
      toast({
        title: "No image selected",
        description: "Please upload a photo of your meal",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setFoodAnalysis(null);

    try {
      // Show progress while waiting for response
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      // Create FormData to send image as binary file
      const formData = new FormData();
      formData.append('image', selectedImage);
      formData.append('type', 'photo');
      formData.append('imageFormat', selectedImage.type);
      formData.append('timestamp', new Date().toISOString());
      
      if (profile?.id) {
        formData.append('userId', profile.id);
      }
      if (profile) {
        formData.append('userProfile', JSON.stringify(profile));
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setAnalysisProgress(100);

      if (!response.ok) {
        throw new Error(`Failed to analyze food (${response.status})`);
      }

      const data = await response.json();
      console.log('Food analysis webhook response:', data);

      // Parse the n8n response format
      // Format: [{ "food description": "[{...ingredients...}]", "grams": 215 }]
      let parsedData: any = null;
      
      if (Array.isArray(data) && data.length > 0) {
        const firstItem = data[0];
        
        // Handle both "food description" (with space) and "foodDescription" (camelCase)
        const foodDescField = firstItem['food description'] || firstItem.foodDescription || firstItem.food_description;
        const totalGrams = firstItem.grams || firstItem.totalGrams || 100;
        
        if (foodDescField) {
          let ingredientsArray: any[] = [];
          
          // Check if foodDescField is a JSON string that needs parsing
          if (typeof foodDescField === 'string') {
            try {
              // Try to parse as JSON string
              ingredientsArray = JSON.parse(foodDescField);
            } catch (e) {
              // If not JSON, check if it's already an array in results field
              if (firstItem.results && Array.isArray(firstItem.results)) {
                ingredientsArray = firstItem.results;
              } else {
                // Fallback: treat as description text
                ingredientsArray = [];
              }
            }
          } else if (Array.isArray(foodDescField)) {
            ingredientsArray = foodDescField;
          } else if (firstItem.results && Array.isArray(firstItem.results)) {
            ingredientsArray = firstItem.results;
          }
          
          if (ingredientsArray.length > 0) {
            // Calculate total nutrition based on actual grams consumed
            let totalCalories = 0;
            let totalProtein = 0;
            let totalCarbs = 0;
            let totalFat = 0;
            let totalFiber = 0;

            // Process each ingredient with actual grams
            const processedIngredients = ingredientsArray.map((ingredient: any) => {
              // Get actual grams consumed
              // Priority: ingredient.grams > totalGrams distributed evenly
              let actualGrams: number;
              
              if (ingredient.grams && ingredient.grams > 0) {
                // Use ingredient's own grams value if provided
                actualGrams = ingredient.grams;
              } else {
                // Distribute total grams evenly across all ingredients
                // This handles the case where grams is at the top level (e.g., 215g total)
                actualGrams = totalGrams / ingredientsArray.length;
              }
              
              // Get values per 100g
              const proteinPer100g = ingredient.proteins_100g || 0;
              const carbsPer100g = ingredient.carbohydrates_100g || 0;
              const fatPer100g = ingredient.fat_100g || 0;
              const fiberPer100g = ingredient.fiber_100g ?? 0; // Handle null values
              
              // Calculate actual values: (value_per_100g / 100) * actual_grams
              const protein = (proteinPer100g / 100) * actualGrams;
              const carbs = (carbsPer100g / 100) * actualGrams;
              const fat = (fatPer100g / 100) * actualGrams;
              const fiber = (fiberPer100g / 100) * actualGrams;
              
              // Calculate calories: 4 cal/g protein, 4 cal/g carbs, 9 cal/g fat
              const calories = (protein * 4) + (carbs * 4) + (fat * 9);
              
              // Add to totals
              totalCalories += calories;
              totalProtein += protein;
              totalCarbs += carbs;
              totalFat += fat;
              totalFiber += fiber;
              
              return {
                name: ingredient.ingredient || ingredient.product_name || 'Unknown',
                productName: ingredient.product_name,
                carbohydrates: carbs,
                fiber: fiber,
                protein: protein,
                fat: fat,
                calories: calories,
                grams: actualGrams,
                code: ingredient.code,
                source: ingredient.source,
                // Keep per 100g values for reference
                carbohydratesPer100g: carbsPer100g,
                fiberPer100g: fiberPer100g,
                proteinPer100g: proteinPer100g,
                fatPer100g: fatPer100g,
              };
            });

            // Generate food description from ingredient names
            const foodDescription = processedIngredients.map((ing: any) => ing.name).join(', ');

            parsedData = {
              foodDescription: foodDescription,
              ingredients: processedIngredients,
              totalGrams: totalGrams,
              totalNutrition: {
                calories: Math.round(totalCalories),
                protein: Math.round(totalProtein * 10) / 10,
                carbs: Math.round(totalCarbs * 10) / 10,
                fat: Math.round(totalFat * 10) / 10,
                fiber: Math.round(totalFiber * 10) / 10,
              }
            };
          }
        }
      }

      // Store the parsed data or fallback to raw data
      setFoodAnalysis(parsedData || data);

      toast({
        title: "Food Analyzed! ✅",
        description: parsedData ? `Analyzed ${parsedData.ingredients.length} ingredients` : "Your meal has been analyzed successfully",
      });
    } catch (error) {
      console.error('Error analyzing food:', error);
      setAnalysisProgress(0);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to analyze food. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetForm = () => {
    stopCamera();
    setSelectedImage(null);
    setImagePreview(null);
    setFoodAnalysis(null);
    setAnalysisProgress(0);
    setCameraMode('upload');
    setShowAnalytics(false);
  };

  const fetchTodaysMeals = async () => {
    if (!profile?.id) return;

    try {
      setLoadingMeals(true);
      const today = new Date().toISOString().split('T')[0];

      console.log('🔍 Fetching today\'s meals:', {
        userId: profile.id,
        date: today,
        table: 'meals'
      });

      const { data, error } = await supabase
        .from('meals')
        .select('*')
        .eq('user_id', profile.id)
        .eq('date', today)
        .order('created_at', { ascending: false, nullsFirst: false });

      if (error) {
        // Extract error details - Supabase errors may have non-enumerable properties
        const errorObj = error as any;
        
        // Try multiple methods to extract error information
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

        // Try to get all properties using Object.getOwnPropertyNames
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

        console.error('❌ Error fetching today\'s meals:', {
          message: errorMessage,
          code: errorCode,
          details: errorDetails,
          hint: errorHint,
          errorType: typeof error,
          errorConstructor: error?.constructor?.name,
          allProperties: allProps,
          errorString: String(error),
          errorToString: error?.toString?.(),
          fullError: error
        });
        return;
      }

      console.log('✅ Successfully fetched today\'s meals:', {
        count: data?.length || 0,
        meals: data?.map(m => ({ id: m.id, food_name: m.food_name, calories: m.calories })) || []
      });

      setTodaysMeals(data || []);
    } catch (error) {
      console.error('Exception fetching today\'s meals:', error);
    } finally {
      setLoadingMeals(false);
    }
  };

  // Extract just the main food name (first part before comma or colon)
  const getFoodName = (description: string): string => {
    if (!description) return 'Unknown Food';
    
    // Handle patterns like:
    // "Big Mac: Sesame Seed Bun" -> "Big Mac"
    // "Big Mac, sesame seed bun" -> "Big Mac"
    // "Big Mac with sesame seed bun" -> "Big Mac"
    let name = description.trim();
    
    // Split by comma, colon, or "with" and take first part
    const parts = name.split(/[,:]| with /i);
    name = parts[0].trim();
    
    // Remove any trailing descriptive words
    // Common patterns to clean up
    name = name.replace(/\s+(with|and|plus)\s+.*$/i, '');
    
    return name;
  };

  // Get emoji for ingredient type
  const getIngredientEmoji = (ingredientName: string): string => {
    const name = ingredientName.toLowerCase();
    if (name.includes('bun') || name.includes('bread') || name.includes('roll')) return '🍞';
    if (name.includes('beef') || name.includes('patty') || name.includes('meat')) return '🥩';
    if (name.includes('chicken')) return '🍗';
    if (name.includes('lettuce') || name.includes('salad') || name.includes('greens')) return '🥬';
    if (name.includes('pickle')) return '🥒';
    if (name.includes('cheese')) return '🧀';
    if (name.includes('onion')) return '🧅';
    if (name.includes('sauce') || name.includes('dressing')) return '🍯';
    if (name.includes('tomato')) return '🍅';
    if (name.includes('egg')) return '🥚';
    if (name.includes('fish') || name.includes('salmon') || name.includes('tuna')) return '🐟';
    if (name.includes('rice')) return '🍚';
    if (name.includes('pasta') || name.includes('noodle')) return '🍝';
    if (name.includes('potato') || name.includes('fries')) return '🍟';
    return '🥘'; // Default food emoji
  };

  const logMeal = async () => {
    // Determine meal type based on time of day
    const hour = new Date().getHours();
    let mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' = "Snack";
    if (hour >= 5 && hour < 11) {
      mealType = "Breakfast";
    } else if (hour >= 11 && hour < 15) {
      mealType = "Lunch";
    } else if (hour >= 15 && hour < 21) {
      mealType = "Dinner";
    }

    // Create meal entry
    const foodName = foodAnalysis?.foodDescription
      ? getFoodName(foodAnalysis.foodDescription)
      : 'Unknown Food';

    const now = new Date();
    const totalNutrition = foodAnalysis?.totalNutrition;

    const mealEntry = {
      user_id: profile?.id || '',
      date: now.toISOString().split('T')[0], // YYYY-MM-DD format
      meal_type: mealType,
      food_name: foodName,
      calories: totalNutrition?.calories ?? 0,
      protein_g: totalNutrition?.protein ?? 0,
      carbs_g: totalNutrition?.carbohydrates ?? 0,
      fat_g: totalNutrition?.fat ?? 0,
      fiber_g: totalNutrition?.fiber ?? 0,
      time_logged: now.toTimeString().split(' ')[0], // HH:MM:SS format
      nutrition_data: totalNutrition ?? null,
      ingredients: foodAnalysis?.ingredients ?? null
    };

    try {
      // Save to database
      const { data, error } = await supabase
        .from('meals')
        .insert(mealEntry)
        .select()
        .single();

      if (error) {
        console.error('Error saving meal:', error);
        toast({
          title: "Error",
          description: "Failed to save meal. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Dispatch custom event to notify MealPlanner with the database entry
      window.dispatchEvent(new CustomEvent('meal-logged', { detail: data }));

      toast({
        title: "Meal Logged! ✅",
        description: "Your meal has been added to today's log",
      });
      resetForm();
      // Refresh today's meals list
      fetchTodaysMeals();
    } catch (error) {
      console.error('Exception saving meal:', error);
      toast({
        title: "Error",
        description: "Failed to save meal. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Photo Upload Card */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            Food Logging
          </CardTitle>
          <CardDescription>Upload a photo of your meal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode Selection Buttons */}
          {!imagePreview && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant={cameraMode === 'upload' ? 'default' : 'outline'}
                onClick={switchToUploadMode}
                className="flex-1"
                disabled={isCameraActive}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
              <Button
                type="button"
                variant={cameraMode === 'capture' ? 'default' : 'outline'}
                onClick={switchToCameraMode}
                className="flex-1"
              >
                <Camera className="w-4 h-4 mr-2" />
                Take Photo
              </Button>
            </div>
          )}

          {/* Photo Upload Section */}
          <div className="space-y-3">
            <Label>{cameraMode === 'capture' ? 'Camera' : 'Upload Photo'}</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center bg-background/50">
              {imagePreview ? (
                <div className="space-y-4">
                  <img
                    src={imagePreview}
                    alt="Food preview"
                    className="max-h-48 mx-auto rounded-lg object-cover"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setImagePreview(null);
                      setSelectedImage(null);
                      setFoodAnalysis(null);
                      stopCamera();
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remove Photo
                  </Button>
                </div>
              ) : cameraMode === 'capture' && isCameraActive ? (
                <div className="space-y-4">
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="max-h-64 mx-auto rounded-lg w-full object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>
                  <div className="flex gap-2 justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={stopCamera}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={capturePhoto}
                      className="gradient-primary text-primary-foreground"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Capture
                    </Button>
                  </div>
                </div>
              ) : cameraMode === 'capture' && !isCameraActive ? (
                <div className="space-y-4">
                  <Camera className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Camera is starting...
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={switchToUploadMode}
                  >
                    Switch to Upload
                  </Button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <Camera className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload a photo
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    or use the "Take Photo" button above
                  </p>
                </label>
              )}
            </div>
          </div>

          {/* Progress indicator */}
          {isAnalyzing && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 justify-center">
                <Brain className="w-4 h-4 animate-pulse text-primary" />
                <span className="text-sm font-medium">AI Analyzing...</span>
              </div>
              <Progress value={analysisProgress} className="w-full" />
              <p className="text-xs text-muted-foreground text-center">
                Analyzing your food
              </p>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            onClick={handleSubmit}
            className="w-full"
            disabled={isAnalyzing || !selectedImage}
          >
            <Brain className="w-4 h-4 mr-2" />
            {isAnalyzing ? "Analyzing..." : "Analyze Food"}
          </Button>
        </CardContent>
      </Card>

      {/* Food Analysis Results - Simple Display */}
      {foodAnalysis && !isAnalyzing && (
        <>
          <Card className="bg-gradient-to-br from-primary/5 via-primary/3 to-background border border-primary/20 rounded-xl shadow-lg">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                {/* Food Name - Just the main item */}
                {foodAnalysis.foodDescription && (
                  <div>
                    <h2 className="text-3xl font-bold text-foreground mb-2 capitalize">
                      {getFoodName(foodAnalysis.foodDescription)}
                    </h2>
                  </div>
                )}

                {/* Calories - Large and Prominent */}
                {foodAnalysis.totalNutrition && (
                  <div className="space-y-4">
                    <div className="inline-block">
                      <div className="text-6xl font-extrabold text-primary mb-2">
                        {foodAnalysis.totalNutrition.calories}
                      </div>
                      <div className="text-lg font-medium text-muted-foreground">
                        calories
                      </div>
                    </div>

                    {/* Simple Macro Overview */}
                    <div className="flex items-center justify-center gap-6 pt-4 border-t border-border/40">
                      <div className="text-center">
                        <div className="text-xl font-bold text-[hsl(171,53%,56%)]">
                          {foodAnalysis.totalNutrition.protein.toFixed(1)}g
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Protein</div>
                      </div>
                      <div className="w-px h-12 bg-border/40" />
                      <div className="text-center">
                        <div className="text-xl font-bold text-[hsl(265,68%,68%)]">
                          {foodAnalysis.totalNutrition.carbs.toFixed(1)}g
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Carbs</div>
                      </div>
                      <div className="w-px h-12 bg-border/40" />
                      <div className="text-center">
                        <div className="text-xl font-bold text-blue-600">
                          {foodAnalysis.totalNutrition.fat.toFixed(1)}g
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Fat</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Fallback if no totalNutrition */}
                {!foodAnalysis.totalNutrition && foodAnalysis.foodDescription && (
                  <div className="pt-4">
                    <p className="text-muted-foreground">Nutrition data processing...</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-6">
                  <Button 
                    onClick={resetForm}
                    variant="outline"
                    className="flex-1"
                  >
                    Scan Another
                  </Button>
                  <Button 
                    onClick={() => setShowAnalytics(true)}
                    variant="outline"
                    className="flex-1"
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Show Food Analytics
                  </Button>
                  <Button
                    onClick={logMeal}
                    className="flex-1 gradient-primary text-primary-foreground"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Log Meal
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Food Analytics Dialog */}
          <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Food Analytics
                </DialogTitle>
                <DialogDescription>
                  Detailed ingredient breakdown
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Full Food Description */}
                {foodAnalysis.foodDescription && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm text-foreground">
                      {foodAnalysis.foodDescription}
                    </p>
                  </div>
                )}

                {/* Ingredient Breakdown with Emojis */}
                {foodAnalysis.ingredients && foodAnalysis.ingredients.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-primary" />
                      <h4 className="font-semibold text-sm">Ingredient Breakdown</h4>
                      <Badge variant="secondary" className="ml-auto">
                        {foodAnalysis.ingredients.length} items
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {foodAnalysis.ingredients.map((ingredient: any, idx: number) => (
                        <div 
                          key={idx} 
                          className="p-4 bg-background/50 rounded-lg border border-border/40 hover:border-primary/30 transition-colors"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">
                              {getIngredientEmoji(ingredient.name)}
                            </span>
                            <div className="flex-1">
                              <h5 className="font-semibold text-base text-foreground capitalize">
                                {ingredient.name}
                              </h5>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-primary">
                                {Math.round(ingredient.calories)} cal
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {ingredient.grams ? `${ingredient.grams}g` : 'per 100g'}
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-4 pt-3 border-t border-border/40">
                            <div className="text-center">
                              <div className="text-xs text-muted-foreground mb-1">Protein</div>
                              <div className="text-base font-semibold text-[hsl(171,53%,56%)]">
                                {ingredient.protein.toFixed(1)}g
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-xs text-muted-foreground mb-1">Carbs</div>
                              <div className="text-base font-semibold text-[hsl(265,68%,68%)]">
                                {ingredient.carbohydrates.toFixed(1)}g
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-xs text-muted-foreground mb-1">Fat</div>
                              <div className="text-base font-semibold text-blue-600">
                                {ingredient.fat.toFixed(1)}g
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-xs text-muted-foreground mb-1">Fiber</div>
                              <div className="text-base font-semibold text-green-600">
                                {ingredient.fiber > 0 ? `${ingredient.fiber.toFixed(1)}g` : '—'}
                              </div>
                            </div>
                          </div>
                          {ingredient.grams && (
                            <div className="text-xs text-muted-foreground text-center pt-2">
                              Based on {ingredient.grams}g consumed
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}

      {/* Today's Meals */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle>Today's Log</CardTitle>
          <CardDescription>Your meals tracked today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loadingMeals ? (
              <div className="text-center py-4 text-muted-foreground">
                Loading meals...
              </div>
            ) : todaysMeals.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                No meals logged today yet
              </div>
            ) : (
              todaysMeals.map((meal, i) => (
                <div key={meal.id || i} className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/40">
                  <div>
                    <p className="font-medium text-foreground">{meal.meal_type}</p>
                    <p className="text-sm text-muted-foreground">{meal.food_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">{meal.calories || 0} cal</p>
                    <p className="text-xs text-muted-foreground">
                      {meal.time_logged ? new Date(`2000-01-01T${meal.time_logged}`).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      }) : 'Unknown time'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FoodLogger;
