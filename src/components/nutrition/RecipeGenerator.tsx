import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ChefHat, Clock, Users, Star, Sparkles, Target, Brain, Zap, Heart, Scale, Trash2, Apple } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const RecipeGenerator = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [ingredients, setIngredients] = useState("");
  const [cuisineType, setCuisineType] = useState("any");
  const [dietaryRestrictions, setDietaryRestrictions] = useState("none");
  const [goalType, setGoalType] = useState("");
  const [maxCalories, setMaxCalories] = useState("");
  const [proteinTarget, setProteinTarget] = useState("");
  const [cookingSkill, setCookingSkill] = useState("intermediate");
  const [generatedRecipe, setGeneratedRecipe] = useState<any>(null);
  const [recipeSuggestions, setRecipeSuggestions] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);
  // Load saved recipes from localStorage on mount
  const [savedRecipes, setSavedRecipes] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('favoriteRecipes');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Error parsing saved recipes:', e);
          return [];
        }
      }
    }
    return [];
  });

  const cuisineTypes = [
    "Italian", "Mexican", "Asian", "Mediterranean", "American", "French", "Indian", "Thai"
  ];

  const dietaryOptions = [
    "Vegetarian", "Vegan", "Gluten-Free", "Keto", "Paleo", "Low-Carb", "Dairy-Free"
  ];

  // AI Context Detection
  useEffect(() => {
    // Generate smart suggestions based on user profile and goals
    if (profile) {
      generateRecipeSuggestions();
    }
  }, [profile]);

  const generateRecipeSuggestions = () => {
    const suggestions = [
      {
        title: "High-Protein Chicken Stir Fry",
        description: "Quick 25g protein meal",
        goal: "muscle-gain",
        calories: 450,
        protein: 35,
        time: "20 min"
      },
      {
        title: "Mediterranean Quinoa Bowl",
        description: "Balanced macros for recovery",
        goal: "recovery",
        calories: 380,
        protein: 18,
        time: "15 min"
      },
      {
        title: "Keto Salmon Salad",
        description: "Low-carb, high-fat option",
        goal: "weight-loss",
        calories: 320,
        protein: 28,
        time: "10 min"
      },
      {
        title: "Vegan Buddha Bowl",
        description: "Plant-based, nutrient dense",
        goal: "health",
        calories: 420,
        protein: 15,
        time: "25 min"
      }
    ];

    setRecipeSuggestions(suggestions);
    setShowSuggestions(true);
  };

  const parseN8nRecipeResponse = (response: any, defaultCookingSkill: string = 'intermediate', goalType: string = '') => {
    // Handle array response format: [{ output: "markdown text" }]
    let markdownText = '';
    if (Array.isArray(response) && response.length > 0 && response[0].output) {
      markdownText = response[0].output;
    } else if (response.output) {
      markdownText = response.output;
    } else if (typeof response === 'string') {
      markdownText = response;
    } else {
      return null;
    }

    // Helper function to strip markdown formatting
    const stripMarkdown = (text: string): string => {
      return text
        .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold **text**
        .replace(/\*(.+?)\*/g, '$1') // Remove italic *text*
        .replace(/##+\s*/g, '') // Remove headers ##
        .replace(/####\s*/g, '') // Remove headers ####
        .trim();
    };

    // Extract title (format: ## Title or ### **Title** or ### Title or **Title** after ---)
    // First try to find title after --- separator
    const titleAfterSeparator = markdownText.match(/---\s*\n\*\*(.+?)\*\*/);
    const titleMatch = titleAfterSeparator || markdownText.match(/##\s*(.+?)\n|###\s*\*\*(.+?)\*\*|###\s*(.+?)\n/);
    const title = titleMatch ? stripMarkdown(titleMatch[1] || titleMatch[2] || titleMatch[3]) : 'Generated Recipe';

    // Extract description - paragraph after title and before --- or **Goal** or **Yields**
    const afterTitle = markdownText.split(/---\s*\n\*\*.+?\*\*|##\s*.+?\n|###\s*\*\*.+?\*\*|###\s*.+?\n/)[1] || '';
    const beforeMetadata = afterTitle.split(/\n---|\n\*\*Goal|\n\*\*Yields|\n\*\*Prep time|\n\*\*Skill Level/i)[0] || '';
    // Get the first substantial paragraph (not just whitespace or single words)
    const descriptionMatch = beforeMetadata.match(/([^\n]{20,}?)(?=\n\n|\n---|\n\*\*|$)/);
    const description = descriptionMatch ? stripMarkdown(descriptionMatch[1]).replace(/\n/g, ' ') : 'AI-generated recipe';

    // Extract goal (new format: **Goal:** Muscle Gain)
    const goalMatch = markdownText.match(/\*\*Goal:\*\*\s*(.+?)\n/i);
    const extractedGoal = goalMatch ? stripMarkdown(goalMatch[1]) : goalType;

    // Extract difficulty/skill level
    const difficultyMatch = markdownText.match(/\*\*Skill Level:\*\*\s*(.+?)\n|\*\*Difficulty:\*\*\s*(.+?)\n/i);
    const difficulty = difficultyMatch ? stripMarkdown(difficultyMatch[1] || difficultyMatch[2]) : defaultCookingSkill;

    // Extract prep time
    const prepTimeMatch = markdownText.match(/\*\*Prep time:\*\*\s*(.+?)\n/i);
    const prepTime = prepTimeMatch ? stripMarkdown(prepTimeMatch[1]) : '15 mins';

    // Extract cook time
    const cookTimeMatch = markdownText.match(/\*\*Cook time:\*\*\s*(.+?)\n/i);
    const cookTime = cookTimeMatch ? stripMarkdown(cookTimeMatch[1]) : '20 mins';

    // Extract servings/yields (handle "1 serving" or "Serves: 1" format)
    const servesMatch = markdownText.match(/\*\*Serves?:\*\*\s*(.+?)\n/i);
    const yieldsMatch = markdownText.match(/\*\*Yields?:\*\*\s*(.+?)\n/i);
    const servingsText = servesMatch ? servesMatch[1].trim() : (yieldsMatch ? yieldsMatch[1].trim() : '2');
    // Extract number from "1 serving" or just "1"
    const servingsNum = servingsText.match(/(\d+)/);
    const servings = servingsNum ? parseInt(servingsNum[1]) : 2;

    // Extract ingredients (handle #### Ingredients: format - with or without bold)
    // Try multiple patterns to catch different formats
    let ingredientsSection = markdownText.match(/(?:####\s*)?Ingredients?:\s*\n([\s\S]*?)(?=\n---|\n####\s+Instructions|\n####\s+Nutritional|\n\*\*?Instructions|\n\*\*?Nutritional|$)/i);
    if (!ingredientsSection) {
      // Try with bold markers
      ingredientsSection = markdownText.match(/(?:####\s*)?\*\*?Ingredients?:\*\*?\s*\n([\s\S]*?)(?=\n---|\n####\s+Instructions|\n####\s+Nutritional|\n\*\*?Instructions|\n\*\*?Nutritional|$)/i);
    }
    if (!ingredientsSection) {
      // Try without #### header
      ingredientsSection = markdownText.match(/Ingredients?:\s*\n([\s\S]*?)(?=\n---|\n####|\n\*\*?Instructions|\n\*\*?Nutritional|$)/i);
    }
    
    let ingredients: string[] = [];
    if (ingredientsSection) {
      const ingredientsText = ingredientsSection[1];
      console.log('Ingredients section found. Text:', ingredientsText.substring(0, 500));
      
      // Split by lines and process each line
      const lines = ingredientsText.split('\n');
      
      for (const line of lines) {
        let processedLine = line.trim();
        
        // Skip empty lines
        if (!processedLine) continue;
        
        // Skip section headers that are standalone
        if (processedLine.match(/^\*\*.*?\*\*:?\s*$/) || processedLine.match(/^\*.*?\*:?\s*$/)) {
          continue;
        }
        
        // Handle format: *   **129g (approx. 4.5 oz)** Cooked Chicken Breast (about 1 medium fillet), boneless and skinless
        // Match: *   **measurement** ingredient name
        const measurementMatch = processedLine.match(/^\*\s+\*\*(.+?)\*\*\s+(.+)$/);
        if (measurementMatch) {
          processedLine = `${measurementMatch[1]} ${measurementMatch[2]}`;
        } else {
          // Handle format: *   **Item:** Description or *   **Seasoning for Chicken:**
          processedLine = processedLine.replace(/^\*\s+\*\*(.+?)\*\*:?\s*/, '$1: ');
          // Handle nested bullets (indented with 4+ spaces or tabs)
          processedLine = processedLine.replace(/^[\s\t]{4,}[\*\-\•]\s+/, '');
          // Remove top-level bullet points
          processedLine = processedLine.replace(/^[\*\-\•]\s+/, '');
        }
        
        // Remove numbering if present
        processedLine = processedLine.replace(/^\d+\.\s*/, '');
        // Strip all markdown formatting but preserve the content
        processedLine = stripMarkdown(processedLine).trim();
        
        // Only add if it's a meaningful ingredient line
        if (processedLine.length > 0 && 
            !processedLine.match(/^Ingredients?$/i) &&
            !processedLine.match(/^Equipment$/i) &&
            !processedLine.match(/^---/)) {
          ingredients.push(processedLine);
        }
      }
      
      console.log('Extracted ingredients:', ingredients.length, ingredients);
    } else {
      console.log('Ingredients section NOT found in recipe text');
    }

    // Extract instructions (handle #### Instructions: format - with or without bold)
    // Try multiple patterns to catch different formats
    let instructionsSection = markdownText.match(/(?:####\s*)?Instructions?:\s*\n([\s\S]*?)(?=\n---|\n####\s+Nutritional|\n\*\*?Nutritional|\n\*\*?Tips|\n\*\*?Chef|$)/i);
    if (!instructionsSection) {
      // Try with bold markers
      instructionsSection = markdownText.match(/(?:####\s*)?\*\*?Instructions?:\*\*?\s*\n([\s\S]*?)(?=\n---|\n####\s+Nutritional|\n\*\*?Nutritional|\n\*\*?Tips|\n\*\*?Chef|$)/i);
    }
    if (!instructionsSection) {
      // Try without #### header
      instructionsSection = markdownText.match(/Instructions?:\s*\n([\s\S]*?)(?=\n---|\n####|\n\*\*?Nutritional|\n\*\*?Tips|\n\*\*?Chef|$)/i);
    }
    
    let instructions: string[] = [];
    if (instructionsSection) {
      const instructionsText = instructionsSection[1];
      console.log('Instructions section found. Text:', instructionsText.substring(0, 500));
      
      // Split by numbered list items (handle format like "1.  **Prepare the Chicken:** If using raw chicken...")
      // Match lines that start with a number followed by a period
      const instructionLines = instructionsText.split(/\n(?=\d+\.\s)/);
      
      for (const line of instructionLines) {
        let processedLine = line.trim();
        
        // Skip empty lines
        if (!processedLine) continue;
        
        // Handle format: "1.  **Prepare the Chicken:** If using raw chicken breast..."
        // Extract the bold title and the description
        const boldTitleMatch = processedLine.match(/^\d+\.\s+\*\*(.+?)\*\*:?\s*(.+)$/);
        if (boldTitleMatch) {
          // Combine title and description
          processedLine = `${boldTitleMatch[1]}: ${boldTitleMatch[2]}`;
        } else {
          // Handle format without bold title: "1.  Prepare the chicken..."
          processedLine = processedLine.replace(/^\d+\.\s+/, '');
          processedLine = processedLine.replace(/^\d+\.\s*/, '');
        }
        
        // Strip all markdown formatting but preserve content
        processedLine = stripMarkdown(processedLine).trim();
        
        // Clean up any remaining markdown artifacts
        processedLine = processedLine.replace(/\n+/g, ' ').trim();
        
        // Only add if it's a meaningful instruction
        if (processedLine.length > 0 && !processedLine.match(/^---/)) {
          instructions.push(processedLine);
        }
      }
      
      console.log('Extracted instructions:', instructions.length, instructions);
    } else {
      console.log('Instructions section NOT found in recipe text');
    }

    // Extract nutritional information (handle formats like "#### Nutritional Information (per serving):" or "**Nutritional Information (per serving):**")
    // Try multiple patterns to catch different formats
    let nutritionSection = markdownText.match(/(?:####\s*)?[Nn]utritional [Ii]nformation[^:]*:\s*\n([\s\S]*?)(?=\n---|\n####|\n\*\*?Ingredients|\n\*\*?Equipment|\n\*\*?Instructions|\n\*\*?Tips|\n\*\*?Chef|$)/i);
    if (!nutritionSection) {
      // Try with bold markers
      nutritionSection = markdownText.match(/(?:####\s*)?\*\*?[Nn]utritional [Ii]nformation[^:]*:\*\*?\s*\n([\s\S]*?)(?=\n---|\n####|\n\*\*?Ingredients|\n\*\*?Equipment|\n\*\*?Instructions|\n\*\*?Tips|\n\*\*?Chef|$)/i);
    }
    if (!nutritionSection) {
      // Try alternative: "Nutritional Value" or "Nutrition per serving"
      nutritionSection = markdownText.match(/(?:####\s*)?\*\*?[Nn]utritional [Vv]alue[^:]*:\*\*?\s*\n([\s\S]*?)(?=\n---|\n####|\n\*\*?Ingredients|\n\*\*?Equipment|\n\*\*?Instructions|\n\*\*?Tips|\n\*\*?Chef|$)/i);
    }
    let nutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    if (nutritionSection) {
      const nutritionText = nutritionSection[1];
      console.log('Nutrition section found. Text:', nutritionText);
      
      // Extract calories (handle formats like "*   **Calories:** 600 kcal" - with bullet point and spaces)
      // Try multiple patterns to catch different formats
      let caloriesMatch = nutritionText.match(/\*\s+\*\*Calories?:\*\*\s*(\d+)\s*kcal/i) || // "*   **Calories:** 600 kcal"
                         nutritionText.match(/\*\*Calories?:\*\*\s*(\d+)\s*kcal/i) || // "**Calories:** 600 kcal"
                         nutritionText.match(/Calories?:\s*\*\*(\d+)\s*kcal\*\*/i) || // "Calories: **600 kcal**"
                         nutritionText.match(/\*\*Calories?:\*\*\s*(\d+)\s*\([^)]*\)/i) || // "**Calories:** 500 (Exact as supplied)"
                         nutritionText.match(/\*\*Calories?:\*\*\s*Approximately\s*\*\*(\d+)\s*kcal\*\*/i) ||
                         nutritionText.match(/\*\*Calories?:\*\*\s*\*\*(\d+)\s*kcal\*\*/i) ||
                         nutritionText.match(/\*\*Calories?:\*\*\s*~?\s*(\d+)\s*-\s*(\d+)\s*kcal/i) ||
                         nutritionText.match(/\*\*Calories?:\*\*\s*~?\s*(\d+)\s*kcal/i) ||
                         nutritionText.match(/Calories?:\s*~?\s*(\d+)\s*kcal/i);
      if (caloriesMatch) {
        const val1 = parseInt(caloriesMatch[1] || '0');
        const val2 = parseInt(caloriesMatch[2] || '0');
        nutrition.calories = val2 > 0 ? Math.round((val1 + val2) / 2) : val1;
        console.log('Calories extracted:', nutrition.calories);
      } else {
        console.log('Calories not found. Looking in:', nutritionText);
      }

      // Extract protein (handle formats like "*   **Protein:** 50g" - with bullet point and spaces)
      let proteinMatch = nutritionText.match(/\*\s+\*\*Protein:\*\*\s*(\d+\.?\d*)\s*g/i) || // "*   **Protein:** 50g"
                        nutritionText.match(/\*\*Protein:\*\*\s*(\d+\.?\d*)\s*g/i) || // "**Protein:** 50g"
                        nutritionText.match(/Protein:\s*\*\*(\d+\.?\d*)\s*g\*\*/i) || // "Protein: **50g**"
                        nutritionText.match(/\*\*Protein:\*\*\s*(\d+\.?\d*)\s*g\s*\([^)]*\)/i) || // "**Protein:** 30g (Exact as supplied)"
                        nutritionText.match(/\*\*Protein:\*\*\s*Approximately\s*\*\*(\d+\.?\d*)\s*g\*\*/i) ||
                        nutritionText.match(/\*\*Protein:\*\*\s*\*\*(\d+\.?\d*)\s*g\*\*/i) ||
                        nutritionText.match(/\*\*Protein:\*\*\s*~?\s*(\d+)\s*-\s*(\d+)\s*g/i) ||
                        nutritionText.match(/\*\*Protein:\*\*\s*~?\s*(\d+\.?\d*)\s*g/i) ||
                        nutritionText.match(/Protein:\s*~?\s*(\d+\.?\d*)\s*g/i);
      if (proteinMatch) {
        const val1 = parseFloat(proteinMatch[1] || '0');
        const val2 = parseFloat(proteinMatch[2] || '0');
        nutrition.protein = val2 > 0 ? Math.round((val1 + val2) / 2) : Math.round(val1);
        console.log('Protein extracted:', nutrition.protein);
      } else {
        console.log('Protein not found. Looking in:', nutritionText);
      }

      // Extract carbs (handle formats like "*   **Carbohydrates:** 67g" - with bullet point and spaces)
      let carbsMatch = nutritionText.match(/\*\s+\*\*Carbohydrates?:\*\*\s*(\d+\.?\d*)\s*g/i) || // "*   **Carbohydrates:** 67g"
                      nutritionText.match(/\*\*Carbohydrates?:\*\*\s*(\d+\.?\d*)\s*g/i) || // "**Carbohydrates:** 67g"
                      nutritionText.match(/Carbohydrates?:\s*\*\*(\d+\.?\d*)\s*g\*\*/i) || // "Carbohydrates: **67g**"
                      nutritionText.match(/\*\*Carbohydrates?:\*\*\s*(\d+\.?\d*)\s*g\s*\([^)]*\)/i) || // "**Carbohydrates:** 50g (Estimated)"
                      nutritionText.match(/\*\*Carbohydrates?:\*\*\s*Approximately\s*\*\*(\d+\.?\d*)\s*g\*\*/i) ||
                      nutritionText.match(/\*\*Carbohydrates?:\*\*\s*\*\*(\d+\.?\d*)\s*g\*\*/i) ||
                      nutritionText.match(/\*\*Carbohydrates?:\*\*\s*~?\s*(\d+)\s*-\s*(\d+)\s*g/i) ||
                      nutritionText.match(/\*\*Carbohydrates?:\*\*\s*~?\s*(\d+\.?\d*)\s*g/i) ||
                      nutritionText.match(/Carbohydrates?:\s*~?\s*(\d+\.?\d*)\s*g/i);
      if (carbsMatch) {
        const val1 = parseFloat(carbsMatch[1] || '0');
        const val2 = parseFloat(carbsMatch[2] || '0');
        nutrition.carbs = val2 > 0 ? Math.round((val1 + val2) / 2) : Math.round(val1);
        console.log('Carbs extracted:', nutrition.carbs);
      } else {
        console.log('Carbs not found. Looking in:', nutritionText);
      }

      // Extract fat (handle formats like "*   **Fat:** 14g" - with bullet point and spaces)
      let fatMatch = nutritionText.match(/\*\s+\*\*Fat:\*\*\s*(\d+\.?\d*)\s*g/i) || // "*   **Fat:** 14g"
                    nutritionText.match(/\*\*Fat:\*\*\s*(\d+\.?\d*)\s*g/i) || // "**Fat:** 14g"
                    nutritionText.match(/Fat:\s*\*\*(\d+\.?\d*)\s*g\*\*/i) || // "Fat: **14g**"
                    nutritionText.match(/\*\*Fat:\*\*\s*(\d+\.?\d*)\s*g\s*\([^)]*\)/i) || // "**Fat:** 20g (Estimated)"
                    nutritionText.match(/\*\*Fat:\*\*\s*Approximately\s*\*\*(\d+\.?\d*)\s*g\*\*/i) ||
                    nutritionText.match(/\*\*Fat:\*\*\s*\*\*(\d+\.?\d*)\s*g\*\*/i) ||
                    nutritionText.match(/\*\*Fats?:\*\*\s*~?\s*(\d+)\s*-\s*(\d+)\s*g/i) ||
                    nutritionText.match(/\*\*Fats?:\*\*\s*~?\s*(\d+\.?\d*)\s*g/i) ||
                    nutritionText.match(/Fats?:\s*~?\s*(\d+\.?\d*)\s*g/i);
      if (fatMatch) {
        const val1 = parseFloat(fatMatch[1] || '0');
        const val2 = parseFloat(fatMatch[2] || '0');
        nutrition.fat = val2 > 0 ? Math.round((val1 + val2) / 2) : Math.round(val1);
        console.log('Fat extracted:', nutrition.fat);
      } else {
        console.log('Fat not found. Looking in:', nutritionText);
      }
      
      // Debug logging
      console.log('Final nutrition values:', nutrition);
      if (nutrition.calories === 0 && nutrition.protein === 0 && nutrition.carbs === 0 && nutrition.fat === 0) {
        console.log('Nutrition extraction - section found but values are 0. Full nutrition text:', nutritionText);
      }
    } else {
      console.log('Nutrition section not found in recipe text. Searching for:', /(?:####\s*)?\*\*?[Nn]utritional [Ii]nformation[^:]*:\*\*?/i);
      // Try alternative patterns
      const altPatterns = [
        /Nutritional Information/i,
        /Nutrition per serving/i,
        /Nutritional Value/i,
        /Nutrition/i
      ];
      for (const pattern of altPatterns) {
        if (markdownText.match(pattern)) {
          console.log('Found alternative nutrition pattern:', pattern);
        }
      }
    }

    // Extract tips section (like "#### **Chef's Notes for Weight Loss & Variations:**")
    const tipsSection = markdownText.match(/(?:####\s*)?\*\*Tips[^:]*:\*\*\s*\n([\s\S]*?)(?=\n---|$)/i);
    // Extract chef's notes or additional notes
    const notesSection = markdownText.match(/(?:####\s*)?\*\*Chef'?s? Notes[^:]*:\*\*\s*\n([\s\S]*?)(?=\n---|$)/i);
    
    const tipsText = tipsSection ? stripMarkdown(tipsSection[1].trim()) : '';
    const notesText = notesSection ? stripMarkdown(notesSection[1].trim()) : '';
    const combinedTips = tipsText || notesText || description;
    
    let aiInsights = {
      nutritionalOptimization: description,
      cookingEfficiency: `Adapted for ${difficulty} skill level`,
      ingredientUtilization: "AI-optimized ingredient selection",
      healthBenefits: combinedTips.substring(0, 300).replace(/\n/g, ' ')
    };

    // Final validation - ensure we have ingredients and instructions
    if (ingredients.length === 0) {
      console.warn('No ingredients extracted. Raw markdown preview:', markdownText.substring(0, 1000));
    }
    if (instructions.length === 0) {
      console.warn('No instructions extracted. Raw markdown preview:', markdownText.substring(0, 1000));
    }

    return {
      title,
      description,
      nutrition,
      prepTime,
      cookTime,
      servings,
      difficulty: difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
      rating: 4.7,
      ingredients: ingredients.length > 0 ? ingredients : [], // Ensure it's always an array
      instructions: instructions.length > 0 ? instructions : [], // Ensure it's always an array
      tags: extractedGoal ? [extractedGoal.charAt(0).toUpperCase() + extractedGoal.slice(1).replace('-', ' ')] : (goalType ? [goalType.charAt(0).toUpperCase() + goalType.slice(1).replace('-', ' ')] : ['AI-Generated']),
      aiInsights,
      rawMarkdown: markdownText // Keep original for reference
    };
  };

  const handleGenerateRecipe = async () => {
    if (!ingredients.trim() && !goalType) {
      toast({
        title: "Missing information",
        description: "Please provide ingredients or select a goal",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Prepare payload with all form fields
      const payload = {
        recipeGoal: goalType || null,
        maxCalories: maxCalories ? parseInt(maxCalories) : null,
        proteinTarget: proteinTarget ? parseInt(proteinTarget) : null,
        cookingSkillLevel: cookingSkill,
        ingredients: ingredients.trim() || null,
        cuisineType: cuisineType !== "any" ? cuisineType : null,
        dietaryRestrictions: dietaryRestrictions !== "none" ? dietaryRestrictions : null,
        userId: profile?.id || null,
        userProfile: profile || null,
        timestamp: new Date().toISOString(),
      };

      // Call webhook
      const webhookUrl = 'https://senture.app.n8n.cloud/webhook/RecipeGenerator';
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to generate recipe');
      }

      const recipeData = await response.json();
      console.log('Recipe webhook response:', recipeData);

      // Parse the n8n response (expected format: [{ output: "markdown text" }])
      let recipe = parseN8nRecipeResponse(recipeData, cookingSkill, goalType);
      console.log('Parsed recipe:', {
        title: recipe?.title,
        ingredientsCount: recipe?.ingredients?.length || 0,
        instructionsCount: recipe?.instructions?.length || 0,
        nutrition: recipe?.nutrition
      });
      
      // If parsing failed, fall back to mock recipe generation
      if (!recipe) {
        recipe = generateAIRecipe({
          ingredients,
          cuisineType,
          dietaryRestrictions,
          goalType,
          maxCalories: maxCalories ? parseInt(maxCalories) : null,
          proteinTarget: proteinTarget ? parseInt(proteinTarget) : null,
          cookingSkill,
          profile
        });
      }

      setGeneratedRecipe(recipe);
      setIsGenerating(false);

      toast({
        title: "AI Recipe Created! 🧠✨",
        description: `Generated ${recipe?.title || 'recipe'} optimized for your ${goalType || 'goals'}`,
      });
    } catch (error) {
      console.error('Error generating recipe:', error);
      setIsGenerating(false);
      
      // Fallback to mock recipe on error
      const mockRecipe = generateAIRecipe({
        ingredients,
        cuisineType,
        dietaryRestrictions,
        goalType,
        maxCalories: maxCalories ? parseInt(maxCalories) : null,
        proteinTarget: proteinTarget ? parseInt(proteinTarget) : null,
        cookingSkill,
        profile
      });

      setGeneratedRecipe(mockRecipe);

      toast({
        title: "Recipe Generated (Offline)",
        description: `Generated ${mockRecipe.title} - Note: Webhook connection failed, using local generation`,
        variant: "default",
      });
    }
  };

  const generateAIRecipe = (params: any) => {
    const { ingredients, cuisineType, dietaryRestrictions, goalType, maxCalories, proteinTarget, cookingSkill } = params;

    // AI Logic for recipe generation based on parameters
    let baseRecipe: {
      title: string;
      description: string;
      nutrition: { calories: number; protein: number; carbs: number; fat: number };
      focus?: string;
    } = {
      title: "",
      description: "",
      nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0 }
    };

    // Goal-based recipe optimization
    switch (goalType) {
      case "muscle-gain":
        baseRecipe = {
          title: "High-Protein Chicken & Quinoa Bowl",
          description: "Optimized for muscle building with 35g protein and complex carbs",
          nutrition: { calories: 520, protein: 38, carbs: 45, fat: 18 },
          focus: "Muscle building with optimal protein timing"
        };
        break;
      case "weight-loss":
        baseRecipe = {
          title: "Lean Turkey Stir-Fry",
          description: "Calorie-controlled meal with high volume, low energy density",
          nutrition: { calories: 320, protein: 28, carbs: 25, fat: 12 },
          focus: "Satiating meal for weight management"
        };
        break;
      case "recovery":
        baseRecipe = {
          title: "Anti-Inflammatory Salmon Bowl",
          description: "Rich in omega-3s and antioxidants for optimal recovery",
          nutrition: { calories: 410, protein: 32, carbs: 20, fat: 22 },
          focus: "Recovery and inflammation reduction"
        };
        break;
      case "energy":
        baseRecipe = {
          title: "Complex Carb Energy Bowl",
          description: "Sustained energy release with balanced macronutrients",
          nutrition: { calories: 480, protein: 22, carbs: 55, fat: 16 },
          focus: "Long-lasting energy and performance"
        };
        break;
      default:
        baseRecipe = {
          title: "Balanced Mediterranean Bowl",
          description: "Nutritionally complete meal with optimal macro balance",
          nutrition: { calories: 420, protein: 28, carbs: 35, fat: 18 },
          focus: "General health and balanced nutrition"
        };
    }

    // Adjust for calorie/protein targets
    if (maxCalories && baseRecipe.nutrition.calories > maxCalories) {
      const ratio = maxCalories / baseRecipe.nutrition.calories;
      baseRecipe.nutrition = {
        calories: maxCalories,
        protein: Math.round(baseRecipe.nutrition.protein * ratio),
        carbs: Math.round(baseRecipe.nutrition.carbs * ratio),
        fat: Math.round(baseRecipe.nutrition.fat * ratio)
      };
    }

    if (proteinTarget && baseRecipe.nutrition.protein < proteinTarget) {
      // Add protein sources
      baseRecipe.nutrition.protein = proteinTarget;
      baseRecipe.title += " (Protein Boosted)";
    }

    return {
      ...baseRecipe,
      prepTime: "15 mins",
      cookTime: "20 mins",
      servings: 2,
      difficulty: cookingSkill === "beginner" ? "Easy" : cookingSkill === "advanced" ? "Advanced" : "Intermediate",
      rating: 4.7,
      ingredients: [
        "2 chicken breasts (6oz each)",
        "1 cup cooked quinoa",
        "2 cups mixed vegetables",
        "2 tbsp olive oil",
        "1 tbsp lemon juice",
        "Fresh herbs and spices",
        "Salt and pepper to taste"
      ],
      instructions: [
        "Season chicken with salt, pepper, and herbs",
        "Heat olive oil in a pan over medium-high heat",
        "Cook chicken for 6-7 minutes per side until golden",
        "Steam or sauté vegetables until tender-crisp",
        "Cook quinoa according to package directions",
        "Slice chicken and assemble bowls",
        "Drizzle with lemon juice and serve immediately"
      ],
      tags: ["High-Protein", "Gluten-Free", "Meal-Prep Friendly"],
      aiInsights: {
        nutritionalOptimization: `${goalType} optimized with ${baseRecipe.nutrition.protein}g protein`,
        cookingEfficiency: `Adapted for ${cookingSkill} skill level`,
        ingredientUtilization: "85% of provided ingredients used",
        healthBenefits: goalType === "recovery" ? "Anti-inflammatory properties from herbs and spices" :
                      goalType === "muscle-gain" ? "Optimal protein timing for muscle protein synthesis" :
                      "Balanced macronutrients for sustained energy"
      },
      rawMarkdown: "" // Not available for locally generated recipes
    };
  };

  const selectRecipeSuggestion = (suggestion: any) => {
    setGoalType(suggestion.goal);
    setMaxCalories(suggestion.calories.toString());
    setProteinTarget(suggestion.protein.toString());
    setShowSuggestions(false);

    toast({
      title: "Recipe goal selected!",
      description: `Now generating ${suggestion.title}...`,
    });

    // Auto-generate the recipe
    setTimeout(() => {
      handleGenerateRecipe();
    }, 500);
  };

  // Save recipes to localStorage whenever savedRecipes changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('favoriteRecipes', JSON.stringify(savedRecipes));
    }
  }, [savedRecipes]);

  const saveRecipe = () => {
    if (!generatedRecipe) return;

    // Check if recipe is already saved
    const isAlreadySaved = savedRecipes.some(
      recipe => recipe.title === generatedRecipe.title && 
                recipe.description === generatedRecipe.description
    );

    if (isAlreadySaved) {
      toast({
        title: "Recipe Already Saved",
        description: `"${generatedRecipe.title}" is already in your favorites.`,
        variant: "default",
      });
      return;
    }

    // Save complete recipe data
    const savedRecipe = {
      id: `saved-${Date.now()}`,
      title: generatedRecipe.title,
      description: generatedRecipe.description,
      nutrition: generatedRecipe.nutrition,
      tags: generatedRecipe.tags || [],
      savedDate: new Date().toISOString().split('T')[0],
      rating: generatedRecipe.rating || 4,
      prepTime: generatedRecipe.prepTime,
      cookTime: generatedRecipe.cookTime,
      servings: generatedRecipe.servings,
      difficulty: generatedRecipe.difficulty,
      ingredients: generatedRecipe.ingredients || [],
      instructions: generatedRecipe.instructions || [],
      aiInsights: generatedRecipe.aiInsights || null,
      rawMarkdown: generatedRecipe.rawMarkdown || null
    };

    setSavedRecipes(prev => [savedRecipe, ...prev]);

    toast({
      title: "Recipe Saved! ✅",
      description: `"${generatedRecipe.title}" has been added to your favorites.`,
    });
  };

  const removeRecipe = (recipeId: string) => {
    setSavedRecipes(prev => prev.filter(recipe => recipe.id !== recipeId));
    toast({
      title: "Recipe Removed",
      description: "Recipe has been removed from your favorites.",
    });
  };

  return (
    <>
    <Tabs defaultValue="generate" className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-8">
        <TabsTrigger value="generate" className="flex items-center gap-2">
          <ChefHat className="w-4 h-4" />
          Generate Recipe
        </TabsTrigger>
        <TabsTrigger value="library" className="flex items-center gap-2">
          <Heart className="w-4 h-4" />
          Recipe Library ({savedRecipes.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="generate" className="space-y-6">
    <div className="grid md:grid-cols-2 gap-6">
      {/* Input Form */}
          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-[hsl(171,53%,56%)]" />
            AI Recipe Generator
          </CardTitle>
          <CardDescription>Create delicious meals from ingredients you have</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
              {/* AI Recipe Suggestions */}
              {showSuggestions && recipeSuggestions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">AI Recipe Suggestions</span>
                  </div>
                  <div className="grid gap-2">
                    {recipeSuggestions.slice(0, 2).map((suggestion, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        className="h-auto p-3 justify-start"
                        onClick={() => selectRecipeSuggestion(suggestion)}
                      >
                        <div className="text-left">
                          <div className="font-medium text-sm">{suggestion.title}</div>
                          <div className="text-xs text-muted-foreground">{suggestion.description}</div>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">{suggestion.calories} cal</Badge>
                            <Badge variant="secondary" className="text-xs">{suggestion.protein}g protein</Badge>
                            <Badge variant="secondary" className="text-xs">{suggestion.time}</Badge>
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Goal-Based Generation */}
              <div className="space-y-3">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Recipe Goal
                </label>
                <RadioGroup value={goalType} onValueChange={setGoalType}>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="muscle-gain" id="muscle-gain" />
                      <Label htmlFor="muscle-gain" className="text-sm">Muscle Gain</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="weight-loss" id="weight-loss" />
                      <Label htmlFor="weight-loss" className="text-sm">Weight Loss</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="recovery" id="recovery" />
                      <Label htmlFor="recovery" className="text-sm">Recovery</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="energy" id="energy" />
                      <Label htmlFor="energy" className="text-sm">Energy</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Nutritional Targets */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Max Calories</label>
                  <Input
                    type="number"
                    placeholder="500"
                    value={maxCalories}
                    onChange={(e) => setMaxCalories(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block flex items-center gap-1">
                    <Scale className="w-3 h-3" />
                    Protein Target (g)
                  </label>
                  <Input
                    type="number"
                    placeholder="30"
                    value={proteinTarget}
                    onChange={(e) => setProteinTarget(e.target.value)}
                  />
                </div>
              </div>

              {/* Cooking Skill Level */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <ChefHat className="w-4 h-4" />
                  Cooking Skill Level
                </label>
                <RadioGroup value={cookingSkill} onValueChange={setCookingSkill}>
                  <div className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="beginner" id="beginner" />
                      <Label htmlFor="beginner" className="text-sm">Beginner</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="intermediate" id="intermediate" />
                      <Label htmlFor="intermediate" className="text-sm">Intermediate</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="advanced" id="advanced" />
                      <Label htmlFor="advanced" className="text-sm">Advanced</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Advanced Options */}
              <details className="group">
                <summary className="text-sm font-medium cursor-pointer flex items-center gap-2">
                  <span>Advanced Options</span>
                  <span className="text-xs text-muted-foreground">(Optional)</span>
                </summary>
                <div className="mt-3 space-y-3">
          <div>
            <label className="text-sm font-medium mb-2 block">Ingredients you have</label>
            <Textarea
              placeholder="E.g., chicken, tomatoes, rice, onions, garlic, olive oil..."
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
                      className="min-h-[80px] resize-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Cuisine preference</label>
            <Select value={cuisineType} onValueChange={setCuisineType}>
              <SelectTrigger>
                <SelectValue placeholder="Any cuisine" />
              </SelectTrigger>
              <SelectContent>
                        <SelectItem value="any">Any cuisine</SelectItem>
                {cuisineTypes.map((cuisine) => (
                  <SelectItem key={cuisine} value={cuisine.toLowerCase()}>
                    {cuisine}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Dietary restrictions</label>
            <Select value={dietaryRestrictions} onValueChange={setDietaryRestrictions}>
              <SelectTrigger>
                <SelectValue placeholder="No restrictions" />
              </SelectTrigger>
              <SelectContent>
                        <SelectItem value="none">No restrictions</SelectItem>
                {dietaryOptions.map((option) => (
                  <SelectItem key={option} value={option.toLowerCase()}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
                </div>
              </details>

          <Button
            onClick={handleGenerateRecipe}
            disabled={isGenerating}
            className="w-full gradient-primary text-primary-foreground"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                Generating Recipe...
              </>
            ) : (
              <>
                <ChefHat className="w-4 h-4 mr-2" />
                Generate Recipe
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Recipe */}
          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Your Recipe
          </CardTitle>
          <CardDescription>AI-generated recipe based on your ingredients</CardDescription>
        </CardHeader>
        <CardContent>
          {generatedRecipe ? (
            <div className="space-y-6">
              {/* Recipe Header */}
              <div>
                <h3 className="text-2xl font-bold mb-3 text-foreground">{generatedRecipe.title}</h3>
                <p className="text-muted-foreground mb-4 text-base leading-relaxed">{generatedRecipe.description}</p>

                <div className="flex flex-wrap gap-4 mb-4 p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-1.5 text-sm">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="font-medium">{generatedRecipe.prepTime} prep</span>
                  </div>
                  {generatedRecipe.cookTime && (
                    <div className="flex items-center gap-1.5 text-sm">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="font-medium">{generatedRecipe.cookTime} cook</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-sm">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="font-medium">{generatedRecipe.servings} {generatedRecipe.servings === 1 ? 'serving' : 'servings'}</span>
                  </div>
                  {generatedRecipe.difficulty && (
                    <div className="flex items-center gap-1.5 text-sm">
                      <Target className="w-4 h-4 text-primary" />
                      <span className="font-medium">{generatedRecipe.difficulty}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-sm">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{generatedRecipe.rating}/5</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {generatedRecipe.tags.map((tag: string, i: number) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Ingredients */}
              <div className="p-4 bg-muted/20 rounded-lg border border-border/40">
                <h4 className="font-semibold mb-4 text-lg flex items-center gap-2">
                  <Apple className="w-5 h-5 text-[hsl(171,53%,56%)]" />
                  Ingredients
                </h4>
                {generatedRecipe.ingredients && generatedRecipe.ingredients.length > 0 ? (
                <ul className="space-y-2.5">
                  {generatedRecipe.ingredients.map((ingredient: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                      <span className="leading-relaxed text-foreground">{ingredient}</span>
                    </li>
                  ))}
                </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No ingredients found. Check console for parsing details.</p>
                )}
              </div>

              {/* Instructions */}
              <div className="p-4 bg-muted/20 rounded-lg border border-border/40">
                <h4 className="font-semibold mb-4 text-lg flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-primary" />
                  Instructions
                </h4>
                {generatedRecipe.instructions && generatedRecipe.instructions.length > 0 ? (
                <ol className="space-y-4">
                  {generatedRecipe.instructions.map((step: string, i: number) => (
                    <li key={i} className="flex gap-4">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed text-foreground flex-1">{step}</span>
                    </li>
                  ))}
                </ol>
                ) : (
                  <p className="text-sm text-muted-foreground">No instructions found. Check console for parsing details.</p>
                )}
              </div>

              {/* Nutrition */}
              <div className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <h4 className="font-semibold mb-4 text-lg flex items-center gap-2">
                  <Scale className="w-5 h-5 text-primary" />
                  Nutrition per serving
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-4 rounded-lg bg-background/80 backdrop-blur-sm border border-border/40 shadow-sm">
                    <p className="text-2xl font-bold text-primary mb-1">{generatedRecipe.nutrition.calories}</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">calories</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-background/80 backdrop-blur-sm border border-border/40 shadow-sm">
                    <p className="text-2xl font-bold text-[hsl(171,53%,56%)] mb-1">{generatedRecipe.nutrition.protein}g</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">protein</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-background/80 backdrop-blur-sm border border-border/40 shadow-sm">
                    <p className="text-2xl font-bold text-[hsl(265,68%,68%)] mb-1">{generatedRecipe.nutrition.carbs}g</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">carbs</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-background/80 backdrop-blur-sm border border-border/40 shadow-sm">
                    <p className="text-2xl font-bold text-primary-blue mb-1">{generatedRecipe.nutrition.fat}g</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">fat</p>
                  </div>
                </div>
              </div>

                  {/* AI Insights */}
                  {generatedRecipe.aiInsights && (
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Brain className="w-4 h-4 text-blue-600" />
                        AI Recipe Insights
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-blue-800">Nutritional Optimization:</span>
                          <span className="font-medium text-blue-900">{generatedRecipe.aiInsights.nutritionalOptimization}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-800">Cooking Efficiency:</span>
                          <span className="font-medium text-blue-900">{generatedRecipe.aiInsights.cookingEfficiency}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-800">Ingredient Utilization:</span>
                          <span className="font-medium text-blue-900">{generatedRecipe.aiInsights.ingredientUtilization}</span>
                        </div>
                        <div className="mt-3 p-2 bg-white/80 rounded text-xs text-blue-800">
                          <strong>💡 Health Benefits:</strong> {generatedRecipe.aiInsights.healthBenefits}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button 
                      className="flex-1" 
                      onClick={saveRecipe}
                      variant={savedRecipes.some(
                        recipe => recipe.title === generatedRecipe.title && 
                                  recipe.description === generatedRecipe.description
                      ) ? "secondary" : "default"}
                    >
                      <Heart className={`w-4 h-4 mr-2 ${
                        savedRecipes.some(
                          recipe => recipe.title === generatedRecipe.title && 
                                    recipe.description === generatedRecipe.description
                        ) ? "fill-current" : ""
                      }`} />
                      {savedRecipes.some(
                        recipe => recipe.title === generatedRecipe.title && 
                                  recipe.description === generatedRecipe.description
                      ) ? "Saved to Favorites" : "Save to Favorites"}
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Share Recipe
                    </Button>
                  </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <ChefHat className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No recipe yet</h3>
              <p className="text-muted-foreground">
                    Select a goal above or add ingredients to let AI create a personalized recipe for you
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
      </TabsContent>

      <TabsContent value="library" className="space-y-6">
        <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[hsl(171,53%,56%)]" />
              Your Recipe Library
            </CardTitle>
            <CardDescription>Access your saved recipes and meal favorites</CardDescription>
          </CardHeader>
        </Card>

        {savedRecipes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savedRecipes.map((recipe) => (
              <Card key={recipe.id} className="bg-background border border-border/40 rounded-xl shadow-sm">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-sm mb-1">{recipe.title}</h3>
                      <p className="text-xs text-muted-foreground">{recipe.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {recipe.tags.map((tag: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Calories:</span>
                        <span className="font-medium ml-1">{recipe.nutrition.calories}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Protein:</span>
                        <span className="font-medium ml-1">{recipe.nutrition.protein}g</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs">{recipe.rating}/5</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Saved {new Date(recipe.savedDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedRecipe(recipe);
                          setShowRecipeDialog(true);
                        }}
                      >
                        View Recipe
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => removeRecipe(recipe.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
            <CardContent className="p-12 text-center">
              <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No saved recipes yet</h3>
              <p className="text-muted-foreground mb-4">
                Generate and save your favorite recipes to build your personal collection
              </p>
              <Button onClick={() => {
                // Switch to generate tab
                const tabElement = document.querySelector('[value="generate"]') as HTMLElement;
                tabElement?.click();
              }}>
                <ChefHat className="w-4 h-4 mr-2" />
                Generate Your First Recipe
              </Button>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>

    {/* Recipe Details Dialog */}
    <Dialog open={showRecipeDialog} onOpenChange={setShowRecipeDialog}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{selectedRecipe?.title}</DialogTitle>
          <DialogDescription className="text-base">
            {selectedRecipe?.description}
          </DialogDescription>
        </DialogHeader>
        
        {selectedRecipe && (
          <div className="space-y-6 mt-4">
            {/* Nutrition Info */}
            <div className="grid grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
              <div>
                <div className="text-sm text-muted-foreground">Calories</div>
                <div className="text-lg font-medium">{selectedRecipe.nutrition.calories}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Protein</div>
                <div className="text-lg font-medium">{selectedRecipe.nutrition.protein}g</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Carbs</div>
                <div className="text-lg font-medium">{selectedRecipe.nutrition.carbs}g</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Fat</div>
                <div className="text-lg font-medium">{selectedRecipe.nutrition.fat}g</div>
              </div>
            </div>

            {/* Recipe Details */}
            {(selectedRecipe.prepTime || selectedRecipe.cookTime || selectedRecipe.servings) && (
              <div className="grid md:grid-cols-3 gap-6">
                {selectedRecipe.prepTime && (
                  <div>
                    <div className="text-sm font-medium mb-2">Prep Time</div>
                    <div className="text-muted-foreground">{selectedRecipe.prepTime}</div>
                  </div>
                )}
                {selectedRecipe.cookTime && (
                  <div>
                    <div className="text-sm font-medium mb-2">Cook Time</div>
                    <div className="text-muted-foreground">{selectedRecipe.cookTime}</div>
                  </div>
                )}
                {selectedRecipe.servings && (
                  <div>
                    <div className="text-sm font-medium mb-2">Servings</div>
                    <div className="text-muted-foreground">{selectedRecipe.servings}</div>
                  </div>
                )}
              </div>
            )}

            {/* Rating */}
            <div>
              <div className="text-sm font-medium mb-2">Rating</div>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>{selectedRecipe.rating}/5</span>
              </div>
            </div>

            {/* Tags */}
            {selectedRecipe.tags && selectedRecipe.tags.length > 0 && (
              <div>
                <div className="text-sm font-medium mb-2">Tags</div>
                <div className="flex flex-wrap gap-2">
                  {selectedRecipe.tags.map((tag: string, idx: number) => (
                    <Badge key={idx} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredients */}
            {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
              <div>
                <div className="text-sm font-medium mb-3">Ingredients</div>
                <ul className="space-y-2">
                  {selectedRecipe.ingredients.map((ingredient: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span className="text-muted-foreground">{ingredient}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Instructions */}
            {selectedRecipe.instructions && selectedRecipe.instructions.length > 0 && (
              <div>
                <div className="text-sm font-medium mb-3">Instructions</div>
                <ol className="space-y-3">
                  {selectedRecipe.instructions.map((instruction: string, idx: number) => (
                    <li key={idx} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-muted-foreground">{instruction}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
};

export default RecipeGenerator;

