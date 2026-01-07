import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { ShoppingCart, Store, Download, Plus, Sparkles, Package, TrendingDown, AlertCircle, MapPin, Truck, Clock, Star, Loader2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/use-toast";
import { supabase } from "../../integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../../components/ui/dialog";
import { Textarea } from "../../components/ui/textarea";

interface ShoppingItem {
  name: string;
  category: string;
  section: string; // Store section (Produce, Meat, Dairy, etc.)
  price: number;
  quantity: string;
  unit?: string;
  inInventory?: boolean;
  inventoryCount?: number;
  alternative?: { name: string; price: number };
}

interface StoreList {
  store: string;
  items: ShoppingItem[];
}

interface AvailableStore {
  id: string;
  name: string;
  distance: number; // in km
  address: string;
  deliveryAvailable: boolean;
  deliveryTime?: string;
  pickupAvailable: boolean;
  rating: number;
  image?: string;
  categories: string[];
  openHours: string;
  phone?: string;
}

const ShoppingList = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [shoppingList, setShoppingList] = useState<StoreList[]>([]);
  const [inventory, setInventory] = useState<Map<string, number>>(new Map());
  const [activeTab, setActiveTab] = useState("stores");
  const [selectedStores, setSelectedStores] = useState<Set<string>>(new Set());
  const [userLocation, setUserLocation] = useState<string>("");
  const [availableStores, setAvailableStores] = useState<AvailableStore[]>([]);
  const [showShoppingDialog, setShowShoppingDialog] = useState(false);
  const [shoppingRequest, setShoppingRequest] = useState("");
  const [isGeneratingShoppingList, setIsGeneratingShoppingList] = useState(false);
  const [isFetchingList, setIsFetchingList] = useState(false);

  // Store sections for optimized shopping
  const storeSections = [
    "Produce",
    "Meat & Seafood",
    "Dairy & Eggs",
    "Bakery",
    "Pantry",
    "Frozen",
    "Beverages",
    "Health & Beauty"
  ];

  // Load user location and available stores
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Get location from localStorage or profile
      const savedLocation = localStorage.getItem('userLocation');
      if (savedLocation) {
        setUserLocation(savedLocation);
      } else {
        // Try to get location from browser
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              // In a real app, you'd reverse geocode this to get address
              setUserLocation("Your current location");
              localStorage.setItem('userLocation', "Your current location");
            },
            () => {
              setUserLocation("");
            }
          );
        }
      }

      // Load available stores (mock data for now - in production, this would come from an API)
      loadAvailableStores();
    }
  }, []);

  const loadAvailableStores = () => {
    // Mock data for available stores in South Africa
    const stores: AvailableStore[] = [
      {
        id: "woolworths-1",
        name: "Woolworths",
        distance: 2.3,
        address: "123 Main Street, Cape Town",
        deliveryAvailable: true,
        deliveryTime: "2-4 hours",
        pickupAvailable: true,
        rating: 4.7,
        categories: ["Groceries", "Fresh Produce", "Organic"],
        openHours: "Mon-Sun: 8:00 AM - 8:00 PM",
        phone: "+27 21 123 4567"
      },
      {
        id: "checkers-1",
        name: "Checkers",
        distance: 1.8,
        address: "456 High Street, Cape Town",
        deliveryAvailable: true,
        deliveryTime: "1-3 hours",
        pickupAvailable: true,
        rating: 4.5,
        categories: ["Groceries", "Value", "Fresh"],
        openHours: "Mon-Sun: 7:00 AM - 9:00 PM",
        phone: "+27 21 234 5678"
      },
      {
        id: "picknpay-1",
        name: "Pick n Pay",
        distance: 3.1,
        address: "789 Market Road, Cape Town",
        deliveryAvailable: true,
        deliveryTime: "2-5 hours",
        pickupAvailable: true,
        rating: 4.3,
        categories: ["Groceries", "Everyday Value"],
        openHours: "Mon-Sun: 7:00 AM - 8:00 PM",
        phone: "+27 21 345 6789"
      },
      {
        id: "spar-1",
        name: "SPAR",
        distance: 0.9,
        address: "321 Corner Street, Cape Town",
        deliveryAvailable: false,
        pickupAvailable: true,
        rating: 4.2,
        categories: ["Groceries", "Convenience"],
        openHours: "Mon-Sun: 6:00 AM - 10:00 PM",
        phone: "+27 21 456 7890"
      },
      {
        id: "woolworths-2",
        name: "Woolworths Express",
        distance: 1.2,
        address: "654 Quick Lane, Cape Town",
        deliveryAvailable: true,
        deliveryTime: "1-2 hours",
        pickupAvailable: true,
        rating: 4.6,
        categories: ["Groceries", "Express", "Fresh"],
        openHours: "Mon-Sun: 7:00 AM - 9:00 PM",
        phone: "+27 21 567 8901"
      },
      {
        id: "checkers-2",
        name: "Checkers Hyper",
        distance: 4.5,
        address: "987 Mega Boulevard, Cape Town",
        deliveryAvailable: true,
        deliveryTime: "3-6 hours",
        pickupAvailable: true,
        rating: 4.4,
        categories: ["Groceries", "Hypermarket", "Everything"],
        openHours: "Mon-Sun: 6:00 AM - 10:00 PM",
        phone: "+27 21 678 9012"
      }
    ];

    setAvailableStores(stores);
  };

  const toggleStoreSelection = (storeId: string) => {
    setSelectedStores(prev => {
      const newSet = new Set(prev);
      if (newSet.has(storeId)) {
        newSet.delete(storeId);
      } else {
        newSet.add(storeId);
      }
      return newSet;
    });
  };


  // Load shopping list and inventory from localStorage, then fetch from Supabase
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedList = localStorage.getItem('shoppingList');
      const savedInventory = localStorage.getItem('inventory');
      const savedChecked = localStorage.getItem('checkedItems');
      
      if (savedList) {
        try {
          const parsed = JSON.parse(savedList);
          if (parsed && parsed.length > 0) {
            setShoppingList(parsed);
          } else {
            initializeShoppingList();
          }
        } catch (e) {
          console.error('Error parsing shopping list:', e);
          initializeShoppingList();
        }
      } else {
        // Initialize with empty list or default
        initializeShoppingList();
      }

      if (savedInventory) {
        try {
          const parsedInventory = JSON.parse(savedInventory);
          const invMap = new Map<string, number>(Object.entries(parsedInventory));
          setInventory(invMap);
        } catch (e) {
          console.error('Error parsing inventory:', e);
        }
      }

      if (savedChecked) {
        try {
          setCheckedItems(new Set(JSON.parse(savedChecked)));
        } catch (e) {
          console.error('Error parsing checked items:', e);
        }
      }
    }
  }, []);

  // Fetch shopping list from Supabase when component mounts and user is available
  useEffect(() => {
    if (profile?.id && activeTab === 'list') {
      console.log('Fetching shopping list from Supabase for user:', profile.id);
      fetchMostRecentShoppingListFromSupabase().catch(error => {
        console.error('Failed to fetch shopping list on mount:', error);
        // Don't show error toast on initial load - user might not have a list yet
      });
    }
  }, [profile?.id, activeTab]);

  // Save to localStorage whenever shopping list changes
  useEffect(() => {
    if (typeof window !== 'undefined' && shoppingList.length > 0) {
      localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
    }
  }, [shoppingList]);

  // Save checked items
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('checkedItems', JSON.stringify(Array.from(checkedItems)));
    }
  }, [checkedItems]);

  // Save inventory
  useEffect(() => {
    if (typeof window !== 'undefined' && inventory.size > 0) {
      localStorage.setItem('inventory', JSON.stringify(Array.from(inventory.entries())));
    }
  }, [inventory]);

  const initializeShoppingList = () => {
    // Get user's preferred supermarket from localStorage or profile
    const savedSupermarket = localStorage.getItem('preferredSupermarket');
    const preferredStore = savedSupermarket || (profile as any)?.supermarket || "Woolworths";
    
    setShoppingList([
      {
        store: preferredStore,
        items: []
      }
    ]);
  };

  // Fetch the most recent shopping list from Supabase by user_id
  const fetchMostRecentShoppingListFromSupabase = async () => {
    setIsFetchingList(true);
    try {
      if (!profile?.id) {
        throw new Error('User ID not found');
      }

      // Fetch the most recent shopping list directly from Supabase
      const { data, error } = await supabase
        .from('shopping_lists')
        .select('id, items, created_at, retailer, currency_code, total_amount, user_id')
        .eq('user_id', profile.id)
        .not('items', 'is', null) // Exclude lists with null items
        .order('created_at', { ascending: false, nullsFirst: false })
        .order('id', { ascending: false }) // Secondary sort by ID for consistency
        .limit(1)
        .maybeSingle(); // Use maybeSingle() instead of single() to handle no rows gracefully

      if (error) {
        console.error('Error fetching shopping list:', error);
        throw new Error('Failed to fetch shopping list');
      }

      if (!data) {
        toast({
          title: "Shopping List Not Ready Yet",
          description: "The shopping list hasn't been created yet. Please wait a bit longer and try again.",
          variant: "default",
        });
        throw new Error('No shopping list found');
      }

      if (!data.items) {
        throw new Error('No shopping list found or items field is empty');
      }

      console.log('Shopping list data received:', {
        id: data.id,
        retailer: data.retailer,
        itemsType: typeof data.items,
        itemsIsArray: Array.isArray(data.items),
        itemsPreview: typeof data.items === 'string' ? data.items.substring(0, 200) : JSON.stringify(data.items).substring(0, 200)
      });

      // Parse the items JSON field
      let parsedItems: StoreList[] = [];
      
      // The items field is JSON, so we need to parse it
      if (typeof data.items === 'string') {
        console.log('Items is a string, parsing JSON...');
        // If it's a string, parse it first
        const parsed = JSON.parse(data.items);
        if (Array.isArray(parsed)) {
          // Check if it's in StoreList format (array of objects with 'store' and 'items')
          if (parsed.length > 0 && 'store' in parsed[0] && 'items' in parsed[0]) {
            parsedItems = parsed as StoreList[];
          } else {
            // Flat array of items - group by retailer
            parsedItems = [{
              store: data.retailer || 'Store',
              items: parsed.map((item: any) => ({
                name: item.name || item.item || String(item),
                category: item.category || categorizeIngredient(item.name || item.item || String(item)).category,
                section: item.section || categorizeIngredient(item.name || item.item || String(item)).section,
                price: item.price || item.cost || 0,
                quantity: item.quantity || item.amount || "1",
                unit: item.unit || "",
              }))
            }];
          }
        } else if (typeof parsed === 'object' && parsed !== null) {
          // Object structure - try to extract items
          const itemsArray = Object.values(parsed).flat() as any[];
          parsedItems = [{
            store: data.retailer || 'Store',
            items: itemsArray.map((item: any) => ({
              name: item.name || item.item || String(item),
              category: item.category || categorizeIngredient(item.name || item.item || String(item)).category,
              section: item.section || categorizeIngredient(item.name || item.item || String(item)).section,
              price: item.price || item.cost || 0,
              quantity: item.quantity || item.amount || "1",
              unit: item.unit || "",
            }))
          }];
        }
      } else if (Array.isArray(data.items)) {
        // If it's already an array, check if it's in the StoreList format
        if (data.items.length > 0 && 'store' in data.items[0] && 'items' in data.items[0]) {
          parsedItems = data.items as StoreList[];
        } else {
          // If it's a flat array of items, we need to group them by store
          // Use the retailer field as the store name
          parsedItems = [{
            store: data.retailer || 'Store',
            items: data.items.map((item: any) => ({
              name: item.name || item.item || String(item),
              category: item.category || categorizeIngredient(item.name || item.item || String(item)).category,
              section: item.section || categorizeIngredient(item.name || item.item || String(item)).section,
              price: item.price || item.cost || 0,
              quantity: item.quantity || item.amount || "1",
              unit: item.unit || "",
            }))
          }];
        }
      } else if (typeof data.items === 'object' && data.items !== null) {
        // If it's an object (not an array), try to extract items from the object structure
        const itemsArray = Object.values(data.items).flat() as any[];
        parsedItems = [{
          store: data.retailer || 'Store',
          items: itemsArray.map((item: any) => ({
            name: item.name || item.item || String(item),
            category: item.category || categorizeIngredient(item.name || item.item || String(item)).category,
            section: item.section || categorizeIngredient(item.name || item.item || String(item)).section,
            price: item.price || item.cost || 0,
            quantity: item.quantity || item.amount || "1",
            unit: item.unit || "",
          }))
        }];
      }

      console.log('Parsed items result:', {
        storeCount: parsedItems.length,
        totalItems: parsedItems.reduce((acc, store) => acc + store.items.length, 0),
        stores: parsedItems.map(s => ({ store: s.store, itemCount: s.items.length }))
      });

      if (parsedItems.length === 0 || parsedItems.reduce((acc, store) => acc + store.items.length, 0) === 0) {
        console.warn('Shopping list is empty after parsing');
        throw new Error('Shopping list is empty');
      }

      setShoppingList(parsedItems);
      console.log('Shopping list set successfully:', parsedItems);
          
          // Save to localStorage
          if (typeof window !== 'undefined') {
        localStorage.setItem('shoppingList', JSON.stringify(parsedItems));
          }
          
          toast({
            title: "Shopping List Loaded! ✅",
        description: `Loaded shopping list with ${parsedItems.reduce((acc: number, store: StoreList) => acc + store.items.length, 0)} items.`,
          });
    } catch (error) {
      console.error('Error fetching shopping list:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch shopping list. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsFetchingList(false);
    }
  };


  // Generate shopping list from meal plan
  const generateShoppingListFromWebhook = async () => {
    if (!shoppingRequest.trim()) {
      toast({
        title: "Shopping Request Required",
        description: "Please describe what you want to shop for.",
        variant: "destructive",
      });
      return;
    }

    if (selectedStores.size === 0) {
      toast({
        title: "No Store Selected",
        description: "Please select at least one store.",
        variant: "destructive",
      });
      return;
    }

    if (!profile?.id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to generate a shopping list.",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingShoppingList(true);

    try {
      // Get selected store names
      const selectedStoreNames = Array.from(selectedStores).map(id => {
        const store = availableStores.find(s => s.id === id);
        return store?.name || id;
      });

      // Prepare payload for n8n webhook
      const payload = {
        shoppingRequest: shoppingRequest.trim(),
        stores: selectedStoreNames,
        userLocation: userLocation,
        userId: profile.id,
        userProfile: profile || null,
        timestamp: new Date().toISOString(),
      };

      // Call n8n webhook - n8n will save to Supabase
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

      // Check if response has content before parsing JSON
      const responseText = await response.text();
      let data: any = null;
      
      if (responseText && responseText.trim().length > 0) {
        try {
          data = JSON.parse(responseText);
      console.log('Shopping list webhook response:', data);
        } catch (parseError) {
          console.warn('Response is not valid JSON, treating as empty:', parseError);
          // If it's not JSON, that's okay - the webhook might just return a success message
          data = { success: true, message: responseText || 'Shopping list generation started' };
        }
      } else {
        // Empty response is fine - webhook might just return status code
        console.log('Shopping list webhook returned empty response (this is okay)');
        data = { success: true, message: 'Shopping list generation started' };
      }

      // Show toast that generation has started
      toast({
        title: "Shopping List Generation Started",
        description: "Please wait 1 minute while we generate your shopping list...",
      });

      // Close the dialog
          setShowShoppingDialog(false);
          setShoppingRequest("");
          setActiveTab("list");

      // Wait 1 minute (60 seconds) before fetching from Supabase
      await new Promise(resolve => setTimeout(resolve, 60000));

      // Now fetch the most recent shopping list from Supabase with retry logic
      let retries = 3;
      let lastError: Error | null = null;
      
      while (retries > 0) {
        try {
          await fetchMostRecentShoppingListFromSupabase();
          return; // Success, exit the function
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          retries--;
          
          if (retries > 0) {
            // Wait 10 seconds before retrying
          toast({
              title: "Retrying...",
              description: `Shopping list not ready yet. Retrying in 10 seconds... (${retries} attempts left)`,
              variant: "default",
          });
            await new Promise(resolve => setTimeout(resolve, 10000));
          }
        }
      }

      // If all retries failed, show final error
      if (lastError) {
        throw lastError;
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


  const generateFromMealPlan = () => {
    // Get meal plan from localStorage or generate from saved meals
    const mealPlan = localStorage.getItem('mealPlan');
    if (!mealPlan) {
      toast({
        title: "No Meal Plan Found",
        description: "Please generate a meal plan first in the Meal Plan tab.",
        variant: "destructive",
      });
      return;
    }

    try {
      const plan = JSON.parse(mealPlan);
      const ingredients = extractIngredientsFromMealPlan(plan);
      const newList = organizeByStore(ingredients);
      setShoppingList(newList);
      
      toast({
        title: "Shopping List Generated! ✅",
        description: `Generated ${ingredients.length} items from your meal plan.`,
      });
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to generate shopping list from meal plan.",
        variant: "destructive",
      });
    }
  };

  // Generate shopping list from saved recipes
  const generateFromRecipes = () => {
    const savedRecipes = localStorage.getItem('favoriteRecipes');
    if (!savedRecipes) {
      toast({
        title: "No Saved Recipes",
        description: "Please save some recipes first in the Recipes tab.",
        variant: "destructive",
      });
      return;
    }

    try {
      const recipes = JSON.parse(savedRecipes);
      const ingredients = extractIngredientsFromRecipes(recipes);
      const newList = organizeByStore(ingredients);
      setShoppingList(newList);
      
      toast({
        title: "Shopping List Generated! ✅",
        description: `Generated ${ingredients.length} items from your saved recipes.`,
      });
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to generate shopping list from recipes.",
        variant: "destructive",
      });
    }
  };

  const extractIngredientsFromMealPlan = (plan: any): ShoppingItem[] => {
    const ingredients: ShoppingItem[] = [];
    const ingredientMap = new Map<string, { quantity: number; unit: string }>();

    // Extract ingredients from all meals in the plan
    if (plan.meals) {
      plan.meals.forEach((meal: any) => {
        if (meal.ingredients) {
          meal.ingredients.forEach((ing: string) => {
            const parsed = parseIngredient(ing);
            const key = parsed.name.toLowerCase();
            if (ingredientMap.has(key)) {
              const existing = ingredientMap.get(key)!;
              ingredientMap.set(key, {
                quantity: existing.quantity + parsed.quantity,
                unit: existing.unit || parsed.unit
              });
            } else {
              ingredientMap.set(key, { quantity: parsed.quantity, unit: parsed.unit });
            }
          });
        }
      });
    }

    // Convert to ShoppingItem array
    ingredientMap.forEach((value, key) => {
      const item = categorizeIngredient(key);
      ingredients.push({
        name: key,
        category: item.category,
        section: item.section,
        price: estimatePrice(key, value.quantity),
        quantity: `${value.quantity}${value.unit ? ' ' + value.unit : ''}`,
        unit: value.unit,
        inInventory: inventory.has(key),
        inventoryCount: inventory.get(key)
      });
    });

    return ingredients;
  };

  const extractIngredientsFromRecipes = (recipes: any[]): ShoppingItem[] => {
    const ingredients: ShoppingItem[] = [];
    const ingredientMap = new Map<string, { quantity: number; unit: string }>();

    recipes.forEach(recipe => {
      if (recipe.ingredients && Array.isArray(recipe.ingredients)) {
        recipe.ingredients.forEach((ing: string) => {
          const parsed = parseIngredient(ing);
          const key = parsed.name.toLowerCase();
          if (ingredientMap.has(key)) {
            const existing = ingredientMap.get(key)!;
            ingredientMap.set(key, {
              quantity: existing.quantity + parsed.quantity,
              unit: existing.unit || parsed.unit
            });
          } else {
            ingredientMap.set(key, { quantity: parsed.quantity, unit: parsed.unit });
          }
        });
      }
    });

    ingredientMap.forEach((value, key) => {
      const item = categorizeIngredient(key);
      ingredients.push({
        name: key,
        category: item.category,
        section: item.section,
        price: estimatePrice(key, value.quantity),
        quantity: `${value.quantity}${value.unit ? ' ' + value.unit : ''}`,
        unit: value.unit,
        inInventory: inventory.has(key),
        inventoryCount: inventory.get(key)
      });
    });

    return ingredients;
  };

  const parseMarkdownShoppingList = (markdownText: string): ShoppingItem[] => {
    const items: ShoppingItem[] = [];
    
    console.log('Parsing markdown shopping list, text length:', markdownText.length);
    
    // Split by lines
    const lines = markdownText.split('\n');
    console.log('Total lines:', lines.length);
    
    let currentItem: Partial<ShoppingItem> | null = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      
      // Skip empty lines, headers, and total cost lines
      if (!trimmedLine || 
          trimmedLine.startsWith('#') || 
          (trimmedLine.includes('Shopping List') && trimmedLine.includes('**')) ||
          trimmedLine.includes('Total Estimated Cost') ||
          trimmedLine.includes('Enjoy making') ||
          trimmedLine.includes('Please note')) {
        continue;
      }
      
      // Check if this is an item name line
      // Pattern: *   **Item Name** or * **Item Name** (with varying whitespace)
      const itemMatch = trimmedLine.match(/^\*\s+\*\*(.+?)\*\*/);
      if (itemMatch) {
        console.log('Found item line:', trimmedLine);
        // Save previous item if exists
        if (currentItem && currentItem.name) {
          const itemName = currentItem.name;
          const categorized = categorizeIngredient(itemName);
          items.push({
            name: itemName,
            category: categorized.category,
            section: categorized.section,
            price: currentItem.price || 0,
            quantity: currentItem.quantity || extractQuantityFromName(itemName),
            unit: currentItem.unit || extractUnitFromName(itemName),
          });
        }
        
        // Start new item
        const fullName = itemMatch[1].trim();
        currentItem = {
          name: fullName,
          price: 0,
          quantity: extractQuantityFromName(fullName),
          unit: extractUnitFromName(fullName),
        };
      }
      
      // Check if this is a price line (indented line after item name)
      // Pattern: *   Estimated Price: **$X.XX** or *   Estimated Price: **RXX.XX**
      // Also handle: *   Estimated Price: **$X.XX** ($X.XX per unit)
      // Check if line is indented (starts with spaces/tabs) or is a bullet point
      const isIndented = line.length > trimmedLine.length && (line.startsWith('    ') || line.startsWith('\t'));
      if (currentItem && (isIndented || trimmedLine.startsWith('*'))) {
        // Look for "Estimated Price: **$X.XX**" or "Estimated Price: **RXX.XX**" pattern
        const priceMatch = trimmedLine.match(/Estimated\s+Price:\s*\*\*([R$]?)([\d,]+\.?\d*)\*\*/i);
        if (priceMatch) {
          const currency = priceMatch[1];
          const priceStr = priceMatch[2].replace(/,/g, '');
          let price = parseFloat(priceStr);
          
          console.log(`Found price for ${currentItem.name}: ${currency}${priceStr} -> ${price}`);
          
          // Convert USD ($) to ZAR (R) - approximate rate 1 USD = 18 ZAR
          if (currency === '$' || currency.toLowerCase() === 'usd') {
            price = price * 18; // Convert to ZAR
            console.log(`Converted to ZAR: R${price}`);
          }
          
          currentItem.price = isNaN(price) ? 0 : price;
        } else {
          // Alternative: look for any bold price on this line (if it's indented)
          if (isIndented) {
            const altPriceMatch = trimmedLine.match(/\*\*([R$]?)([\d,]+\.?\d*)\*\*/);
            if (altPriceMatch && currentItem.price === 0) {
              const currency = altPriceMatch[1];
              const priceStr = altPriceMatch[2].replace(/,/g, '');
              let price = parseFloat(priceStr);
              
              console.log(`Found alternative price for ${currentItem.name}: ${currency}${priceStr}`);
              
              // Convert USD to ZAR if needed
              if (currency === '$' || currency.toLowerCase() === 'usd') {
                price = price * 18;
              }
              
              currentItem.price = isNaN(price) ? 0 : price;
            }
          }
        }
      }
    }
    
    // Don't forget the last item
    if (currentItem && currentItem.name) {
      const itemName = currentItem.name;
      const categorized = categorizeIngredient(itemName);
      items.push({
        name: itemName,
        category: categorized.category,
        section: categorized.section,
        price: currentItem.price || 0,
        quantity: currentItem.quantity || extractQuantityFromName(itemName),
        unit: currentItem.unit || extractUnitFromName(itemName),
      });
    }
    
    // Filter out items with $0.00 price (like "Salt & Black Pepper" with no price)
    const filteredItems = items.filter(item => item.price > 0 || item.name.toLowerCase().includes('salt') || item.name.toLowerCase().includes('pepper'));
    
    console.log('Parsed items from markdown:', filteredItems.length);
    console.log('Sample items:', filteredItems.slice(0, 3));
    
    return filteredItems;
  };

  const extractQuantityFromName = (name: string): string => {
    // Extract quantity like "500g", "400g x 2", "1 large", etc.
    const quantityMatch = name.match(/(\d+(?:\.\d+)?)\s*(?:x\s*\d+)?\s*(g|kg|ml|l|oz|lb|cans?|pack|large|small|medium)/i);
    if (quantityMatch) {
      return quantityMatch[0].trim();
    }
    
    // Check for "x 2 cans" pattern
    const multiplierMatch = name.match(/x\s*(\d+)\s*(cans?|pack)/i);
    if (multiplierMatch) {
      return multiplierMatch[0].trim();
    }
    
    return "1";
  };

  const extractUnitFromName = (name: string): string => {
    // Extract unit from name
    const unitMatch = name.match(/(\d+(?:\.\d+)?)\s*(g|kg|ml|l|oz|lb|cans?|pack|large|small|medium|head|cloves?)/i);
    if (unitMatch && unitMatch[2]) {
      return unitMatch[2].toLowerCase();
    }
    return "";
  };

  const parseIngredient = (ingredient: string): { name: string; quantity: number; unit: string } => {
    // Parse "2 chicken breasts (6oz each)" or "1 cup quinoa"
    const match = ingredient.match(/(\d+(?:\.\d+)?)\s*(\w+)?\s*(.+)/);
    if (match) {
      return {
        name: match[3].trim(),
        quantity: parseFloat(match[1]),
        unit: match[2] || ''
      };
    }
    return { name: ingredient.trim(), quantity: 1, unit: '' };
  };

  const categorizeIngredient = (name: string): { category: string; section: string } => {
    const lower = name.toLowerCase();
    
    // Categorize by food type
    if (lower.includes('chicken') || lower.includes('beef') || lower.includes('pork') || 
        lower.includes('salmon') || lower.includes('fish') || lower.includes('turkey')) {
      return { category: "Protein", section: "Meat & Seafood" };
    }
    if (lower.includes('milk') || lower.includes('yogurt') || lower.includes('cheese') || 
        lower.includes('egg')) {
      return { category: "Dairy", section: "Dairy & Eggs" };
    }
    if (lower.includes('vegetable') || lower.includes('spinach') || lower.includes('broccoli') || 
        lower.includes('tomato') || lower.includes('lettuce') || lower.includes('onion')) {
      return { category: "Produce", section: "Produce" };
    }
    if (lower.includes('rice') || lower.includes('quinoa') || lower.includes('pasta') || 
        lower.includes('bread') || lower.includes('flour')) {
      return { category: "Grains", section: "Pantry" };
    }
    if (lower.includes('oil') || lower.includes('butter') || lower.includes('avocado')) {
      return { category: "Fats", section: "Pantry" };
    }
    
    return { category: "Other", section: "Pantry" };
  };

  const estimatePrice = (name: string, quantity: number): number => {
    // Basic price estimation (in ZAR)
    const priceMap: { [key: string]: number } = {
      'chicken': 89.99,
      'beef': 120.00,
      'salmon': 150.00,
      'quinoa': 54.99,
      'rice': 35.99,
      'vegetable': 32.50,
      'spinach': 24.99,
      'yogurt': 45.99,
      'egg': 45.00,
      'oil': 78.99,
    };

    for (const [key, price] of Object.entries(priceMap)) {
      if (name.toLowerCase().includes(key)) {
        return price * quantity;
      }
    }

    return 50.00 * quantity; // Default estimate
  };

  const organizeByStore = (ingredients: ShoppingItem[]): StoreList[] => {
    // Use selected stores, or fall back to preferred store from localStorage or profile
    const storesToUse = selectedStores.size > 0 
      ? Array.from(selectedStores).map(id => {
          const store = availableStores.find(s => s.id === id);
          return store?.name || id;
        })
      : [localStorage.getItem('preferredSupermarket') || (profile as any)?.supermarket || "Woolworths"];
    
    // Group by store section for optimized shopping
    const sectionMap = new Map<string, ShoppingItem[]>();
    
    ingredients.forEach(item => {
      if (!item.inInventory || (item.inventoryCount && item.inventoryCount === 0)) {
        const section = item.section || "Pantry";
        if (!sectionMap.has(section)) {
          sectionMap.set(section, []);
        }
        sectionMap.get(section)!.push(item);
      }
    });

    const sortedItems = Array.from(sectionMap.entries())
      .sort(([a], [b]) => {
        const order = storeSections.indexOf(a) - storeSections.indexOf(b);
        return order !== -1 ? order : 1;
      })
      .flatMap(([_, items]) => items);

    // Distribute items across selected stores or use single store
    if (storesToUse.length === 1) {
      return [{
        store: storesToUse[0],
        items: sortedItems
      }];
    } else {
      // Distribute items across multiple stores (simple round-robin for now)
      return storesToUse.map((storeName, index) => {
        const itemsPerStore = Math.ceil(sortedItems.length / storesToUse.length);
        const startIndex = index * itemsPerStore;
        const endIndex = Math.min(startIndex + itemsPerStore, sortedItems.length);
        return {
          store: storeName,
          items: sortedItems.slice(startIndex, endIndex)
        };
      });
    }
  };

  const toggleItem = (itemName: string) => {
    setCheckedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemName)) {
        newSet.delete(itemName);
      } else {
        newSet.add(itemName);
      }
      return newSet;
    });
  };

  const addToInventory = (itemName: string, count: number) => {
    setInventory(prev => {
      const newMap = new Map(prev);
      newMap.set(itemName.toLowerCase(), count);
      return newMap;
    });
  };

  const removeFromInventory = (itemName: string) => {
    setInventory(prev => {
      const newMap = new Map(prev);
      newMap.delete(itemName.toLowerCase());
      return newMap;
    });
  };

  const exportList = () => {
    const listText = shoppingList.map(store => {
      const items = store.items
        .filter(item => !checkedItems.has(item.name))
        .map(item => `- ${item.name} (${item.quantity}) - R${item.price.toFixed(2)}`)
        .join('\n');
      return `${store.store}:\n${items}`;
    }).join('\n\n');

    const blob = new Blob([listText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopping-list-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "List Exported! ✅",
      description: "Your shopping list has been downloaded.",
    });
  };

  const groupItemsBySection = (items: ShoppingItem[]) => {
    const grouped = new Map<string, ShoppingItem[]>();
    items.forEach(item => {
      const section = item.section || "Pantry";
      if (!grouped.has(section)) {
        grouped.set(section, []);
      }
      grouped.get(section)!.push(item);
    });
    return grouped;
  };

  const totalItems = shoppingList.reduce((acc, store) => acc + store.items.length, 0);
  const checkedCount = checkedItems.size;
  const totalPrice = shoppingList.reduce((acc, store) => 
    acc + store.items
      .filter(item => !checkedItems.has(item.name))
      .reduce((sum, item) => sum + item.price, 0), 0
  );

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="stores" className="flex items-center gap-2">
            <Store className="w-4 h-4" />
            Available Shops
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" />
            Shopping List
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stores" className="space-y-6">
          {/* Available Stores */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Stores Near You</h3>
              <Badge variant="secondary">{availableStores.length} stores found</Badge>
            </div>

            {availableStores.length === 0 ? (
              <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
                <CardContent className="p-12 text-center">
                  <Store className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No stores found</h3>
                  <p className="text-muted-foreground mb-4">
                    No stores available at this time
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableStores.map((store) => (
                  <Card
                    key={store.id}
                    className={`bg-background border rounded-xl shadow-sm transition-all cursor-pointer hover:shadow-md ${
                      selectedStores.has(store.id)
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-border/40"
                    }`}
                    onClick={() => toggleStoreSelection(store.id)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Store className="w-5 h-5 text-primary" />
                            {store.name}
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-2">
                            <MapPin className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {store.distance} km away
                            </span>
                          </div>
                        </div>
                        <Checkbox
                          checked={selectedStores.has(store.id)}
                          onCheckedChange={() => toggleStoreSelection(store.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{store.rating}</span>
                        <span className="text-xs text-muted-foreground">rating</span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">{store.address}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {store.openHours}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {store.deliveryAvailable && (
                          <Badge variant="secondary" className="text-xs">
                            <Truck className="w-3 h-3 mr-1" />
                            Delivery {store.deliveryTime}
                          </Badge>
                        )}
                        {store.pickupAvailable && (
                          <Badge variant="outline" className="text-xs">
                            Pickup Available
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 pt-2">
                        {store.categories.slice(0, 2).map((cat, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Generate List Button */}
          {selectedStores.size > 0 && (
            <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Selected Stores ({selectedStores.size})</h3>
                    <p className="text-sm text-muted-foreground">
                      Generate your shopping list for the selected stores
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Array.from(selectedStores).map(storeId => {
                        const store = availableStores.find(s => s.id === storeId);
                        return store ? (
                          <Badge key={storeId} variant="secondary" className="text-xs">
                            {store.name}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </div>
                  <Button 
                    onClick={() => setShowShoppingDialog(true)}
                    className="w-full gradient-primary text-primary-foreground"
                    size="lg"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Generate Shopping List
                  </Button>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        generateFromMealPlan();
                        setActiveTab("list");
                      }}
                      className="w-full"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      From Meal Plan
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        generateFromRecipes();
                        setActiveTab("list");
                      }}
                      className="w-full"
                    >
                      <Package className="w-4 h-4 mr-2" />
                      From Recipes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="list" className="space-y-6">
          {/* Generation Buttons */}
          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Generate Shopping List
              </CardTitle>
              <CardDescription>Auto-generate your shopping list from meal plans or recipes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  onClick={generateFromMealPlan}
                  className="w-full"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  From Meal Plan
                </Button>
                <Button 
                  variant="outline" 
                  onClick={generateFromRecipes}
                  className="w-full"
                >
                  <Package className="w-4 h-4 mr-2" />
                  From Saved Recipes
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    if (profile?.id) {
                      fetchMostRecentShoppingListFromSupabase();
                    } else {
                      toast({
                        title: "Not Logged In",
                        description: "Please log in to fetch your shopping list.",
                        variant: "destructive",
                      });
                    }
                  }}
                  disabled={isFetchingList || !profile?.id}
                  className="w-full"
                >
                  {isFetchingList ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Refresh List
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Header Stats */}
          <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-3xl font-medium text-foreground">{totalItems - checkedCount}</p>
                  <p className="text-sm text-muted-foreground">Items remaining</p>
                </div>
                <div>
                  <p className="text-3xl font-medium text-foreground">{checkedCount}</p>
                  <p className="text-sm text-muted-foreground">Items collected</p>
                </div>
                <div>
                  <p className="text-3xl font-medium text-primary">
                    R{totalPrice.toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground">Estimated total</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shopping Lists by Store with Section Grouping */}
          {isFetchingList && shoppingList.length === 0 ? (
        <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
          <CardContent className="p-12 text-center">
            <Sparkles className="w-16 h-16 mx-auto mb-4 text-primary animate-spin" />
            <h3 className="text-lg font-semibold mb-2">Loading your shopping list...</h3>
            <p className="text-muted-foreground mb-4">
              Please wait while we fetch your generated shopping list
            </p>
          </CardContent>
        </Card>
      ) : shoppingList.length === 0 ? (
        <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
          <CardContent className="p-12 text-center">
            <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No shopping list yet</h3>
            <p className="text-muted-foreground mb-4">
              Generate a shopping list from your meal plan or saved recipes, or click below to load from Supabase
            </p>
            {profile?.id && (
              <Button 
                variant="outline" 
                onClick={() => fetchMostRecentShoppingListFromSupabase()}
                disabled={isFetchingList}
                className="mt-4"
              >
                {isFetchingList ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Load from Supabase
                  </>
                )}
              </Button>
            )}
            {profile?.id && (
              <Button 
                variant="outline" 
                onClick={() => fetchMostRecentShoppingListFromSupabase()}
                disabled={isFetchingList}
                className="mt-4"
              >
                {isFetchingList ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Load from Supabase
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        shoppingList.map((storeList, storeIdx) => {
          const groupedItems = groupItemsBySection(storeList.items);
          const sections = Array.from(groupedItems.keys()).sort((a, b) => {
            const orderA = storeSections.indexOf(a);
            const orderB = storeSections.indexOf(b);
            return (orderA === -1 ? 999 : orderA) - (orderB === -1 ? 999 : orderB);
          });

          return (
            <Card key={storeIdx} className="bg-background border border-border/40 rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-primary" />
                  {storeList.store}
                </CardTitle>
                <CardDescription>
                  {storeList.items.filter((item) => !checkedItems.has(item.name)).length} items to collect
                  {storeList.items.some(item => item.inInventory) && (
                    <span className="ml-2 text-primary">
                      • {storeList.items.filter(item => item.inInventory && item.inventoryCount && item.inventoryCount > 0).length} items in inventory
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {sections.map((section) => {
                    const sectionItems = groupedItems.get(section)!.filter(item => !checkedItems.has(item.name));
                    if (sectionItems.length === 0) return null;

                    return (
                      <div key={section} className="space-y-3">
                        <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                          <div className="w-1 h-4 bg-primary rounded" />
                          {section}
                        </h4>
                        {sectionItems.map((item, itemIdx) => (
                          <div
                            key={itemIdx}
                            className="flex items-center justify-between p-4 rounded-lg border border-border/40 transition-all bg-background/50 hover:border-primary/30"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <Checkbox
                                checked={checkedItems.has(item.name)}
                                onCheckedChange={() => toggleItem(item.name)}
                              />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-medium text-foreground capitalize">
                                    {item.name}
                                  </p>
                                  {item.inInventory && item.inventoryCount && item.inventoryCount > 0 && (
                                    <Badge variant="outline" className="text-xs">
                                      <Package className="w-3 h-3 mr-1" />
                                      {item.inventoryCount} in stock
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {item.category}
                                  </Badge>
                                  {item.quantity && (
                                    <span className="text-xs text-muted-foreground">
                                      {item.quantity}
                                    </span>
                                  )}
                                  {item.alternative && (
                                    <Badge variant="secondary" className="text-xs">
                                      <TrendingDown className="w-3 h-3 mr-1" />
                                      Save R{(item.price - item.alternative.price).toFixed(2)}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-primary">R{item.price.toFixed(2)}</p>
                              {item.alternative && (
                                <p className="text-xs text-muted-foreground line-through">
                                  R{item.alternative.price.toFixed(2)}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })
      )}

          {/* Action Buttons */}
          <div className="grid md:grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full"
              onClick={exportList}
              disabled={shoppingList.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export List
            </Button>
            <Button 
              size="lg" 
              className="w-full"
              disabled={shoppingList.length === 0}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Start Shopping
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Shopping List Generation Dialog */}
      <Dialog open={showShoppingDialog} onOpenChange={setShowShoppingDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              Generate Shopping List
            </DialogTitle>
            <DialogDescription>
              Describe what you want to shop for. Our AI will create a complete shopping list with prices for your selected stores.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            {/* Selected Stores Display */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Selected Stores</Label>
              <div className="flex flex-wrap gap-2">
                {Array.from(selectedStores).map(storeId => {
                  const store = availableStores.find(s => s.id === storeId);
                  return store ? (
                    <Badge key={storeId} variant="secondary" className="text-sm">
                      <Store className="w-3 h-3 mr-1" />
                      {store.name}
                    </Badge>
                  ) : null;
                })}
              </div>
            </div>

            {/* Shopping Request Input */}
            <div className="space-y-2">
              <Label htmlFor="shopping-request">What do you want to shop for?</Label>
              <Textarea
                id="shopping-request"
                placeholder="E.g., Ingredients for a high-protein meal plan for the week, or ingredients for making chicken stir-fry and quinoa bowls..."
                value={shoppingRequest}
                onChange={(e) => setShoppingRequest(e.target.value)}
                className="min-h-[120px] resize-none"
                disabled={isGeneratingShoppingList}
              />
              <p className="text-xs text-muted-foreground">
                Be as specific as possible. Include meal types, dietary preferences, or specific ingredients you need.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowShoppingDialog(false);
                  setShoppingRequest("");
                }}
                disabled={isGeneratingShoppingList}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={generateShoppingListFromWebhook}
                disabled={isGeneratingShoppingList || !shoppingRequest.trim()}
                className="flex-1 gradient-primary text-primary-foreground"
              >
                {isGeneratingShoppingList || isFetchingList ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                    {isGeneratingShoppingList ? 'Generating...' : 'Loading...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate List
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ShoppingList;

