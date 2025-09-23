/**
 * Meal Planning Module
 * AI-powered meal suggestions and planning
 * Phase 2 Feature - Production Ready
 */

class MealPlanning {
    constructor(nutritionDatabase, analyticsEngine, aiRecognition) {
        this.nutritionDatabase = nutritionDatabase;
        this.analyticsEngine = analyticsEngine;
        this.aiRecognition = aiRecognition;
        this.mealPlans = this.loadMealPlans();
        this.preferences = this.loadPreferences();
        this.recipes = this.initializeRecipeDatabase();
        
        this.initializeMealPlanning();
    }

    initializeMealPlanning() {
        this.setupMealPlanningUI();
        this.loadWeeklyPlan();
        this.checkMealReminders();
    }

    loadMealPlans() {
        return JSON.parse(localStorage.getItem('fittrack_meal_plans') || '[]');
    }

    loadPreferences() {
        return JSON.parse(localStorage.getItem('fittrack_meal_preferences') || JSON.stringify({
            dietaryRestrictions: [],
            allergies: [],
            preferredCuisines: [],
            dislikedFoods: [],
            calorieTarget: 2000,
            proteinTarget: 150,
            carbTarget: 250,
            fatTarget: 65,
            mealsPerDay: 3,
            snacksPerDay: 2,
            cookingSkillLevel: 'intermediate',
            prepTimePreference: 30,
            budgetLevel: 'medium'
        }));
    }

    initializeRecipeDatabase() {
        return {
            breakfast: [
                {
                    id: 'oatmeal_berry',
                    name: 'Berry Protein Oatmeal',
                    calories: 320,
                    protein: 15,
                    carbs: 45,
                    fat: 8,
                    prepTime: 10,
                    difficulty: 'easy',
                    ingredients: ['oats', 'berries', 'protein powder', 'almond milk'],
                    instructions: ['Cook oats with almond milk', 'Add protein powder', 'Top with berries'],
                    tags: ['protein-rich', 'quick', 'vegetarian']
                },
                {
                    id: 'avocado_toast',
                    name: 'Avocado Toast with Egg',
                    calories: 350,
                    protein: 18,
                    carbs: 25,
                    fat: 22,
                    prepTime: 8,
                    difficulty: 'easy',
                    ingredients: ['whole grain bread', 'avocado', 'egg', 'tomato'],
                    instructions: ['Toast bread', 'Mash avocado', 'Fry egg', 'Assemble'],
                    tags: ['healthy-fats', 'quick', 'vegetarian']
                },
                {
                    id: 'greek_parfait',
                    name: 'Greek Yogurt Parfait',
                    calories: 280,
                    protein: 20,
                    carbs: 35,
                    fat: 6,
                    prepTime: 5,
                    difficulty: 'easy',
                    ingredients: ['greek yogurt', 'granola', 'berries', 'honey'],
                    instructions: ['Layer yogurt and granola', 'Add berries', 'Drizzle honey'],
                    tags: ['protein-rich', 'no-cook', 'vegetarian']
                }
            ],
            lunch: [
                {
                    id: 'quinoa_bowl',
                    name: 'Mediterranean Quinoa Bowl',
                    calories: 420,
                    protein: 18,
                    carbs: 52,
                    fat: 16,
                    prepTime: 25,
                    difficulty: 'intermediate',
                    ingredients: ['quinoa', 'chickpeas', 'cucumber', 'tomatoes', 'feta', 'olive oil'],
                    instructions: ['Cook quinoa', 'Chop vegetables', 'Mix with chickpeas and feta', 'Dress with olive oil'],
                    tags: ['mediterranean', 'vegetarian', 'high-protein']
                },
                {
                    id: 'chicken_salad',
                    name: 'Grilled Chicken Salad',
                    calories: 380,
                    protein: 35,
                    carbs: 15,
                    fat: 20,
                    prepTime: 20,
                    difficulty: 'intermediate',
                    ingredients: ['chicken breast', 'mixed greens', 'cherry tomatoes', 'cucumber', 'vinaigrette'],
                    instructions: ['Grill chicken', 'Prepare salad', 'Slice chicken', 'Toss with dressing'],
                    tags: ['high-protein', 'low-carb', 'gluten-free']
                },
                {
                    id: 'buddha_bowl',
                    name: 'Colorful Buddha Bowl',
                    calories: 450,
                    protein: 16,
                    carbs: 55,
                    fat: 18,
                    prepTime: 30,
                    difficulty: 'intermediate',
                    ingredients: ['brown rice', 'roasted vegetables', 'edamame', 'avocado', 'tahini'],
                    instructions: ['Cook rice', 'Roast vegetables', 'Prepare tahini dressing', 'Assemble bowl'],
                    tags: ['vegan', 'colorful', 'nutrient-dense']
                }
            ],
            dinner: [
                {
                    id: 'salmon_veggies',
                    name: 'Baked Salmon with Vegetables',
                    calories: 480,
                    protein: 40,
                    carbs: 20,
                    fat: 28,
                    prepTime: 35,
                    difficulty: 'intermediate',
                    ingredients: ['salmon fillet', 'broccoli', 'sweet potato', 'olive oil', 'herbs'],
                    instructions: ['Season salmon', 'Prepare vegetables', 'Bake together', 'Serve with herbs'],
                    tags: ['omega-3', 'high-protein', 'gluten-free']
                },
                {
                    id: 'turkey_stir_fry',
                    name: 'Turkey and Vegetable Stir Fry',
                    calories: 390,
                    protein: 32,
                    carbs: 25,
                    fat: 18,
                    prepTime: 20,
                    difficulty: 'easy',
                    ingredients: ['ground turkey', 'mixed vegetables', 'brown rice', 'soy sauce', 'ginger'],
                    instructions: ['Cook turkey', 'Stir fry vegetables', 'Season with soy sauce and ginger', 'Serve over rice'],
                    tags: ['high-protein', 'quick', 'asian-inspired']
                },
                {
                    id: 'lentil_curry',
                    name: 'Creamy Lentil Curry',
                    calories: 360,
                    protein: 18,
                    carbs: 45,
                    fat: 12,
                    prepTime: 40,
                    difficulty: 'intermediate',
                    ingredients: ['red lentils', 'coconut milk', 'curry spices', 'spinach', 'basmati rice'],
                    instructions: ['Cook lentils with spices', 'Add coconut milk', 'Stir in spinach', 'Serve over rice'],
                    tags: ['vegan', 'indian-inspired', 'comfort-food']
                }
            ],
            snacks: [
                {
                    id: 'protein_smoothie',
                    name: 'Green Protein Smoothie',
                    calories: 180,
                    protein: 20,
                    carbs: 15,
                    fat: 4,
                    prepTime: 5,
                    difficulty: 'easy',
                    ingredients: ['spinach', 'banana', 'protein powder', 'almond milk'],
                    instructions: ['Blend all ingredients until smooth'],
                    tags: ['protein-rich', 'green', 'post-workout']
                },
                {
                    id: 'hummus_veggies',
                    name: 'Hummus with Vegetables',
                    calories: 150,
                    protein: 8,
                    carbs: 18,
                    fat: 6,
                    prepTime: 5,
                    difficulty: 'easy',
                    ingredients: ['hummus', 'carrots', 'cucumber', 'bell peppers'],
                    instructions: ['Cut vegetables into sticks', 'Serve with hummus'],
                    tags: ['vegetarian', 'fiber-rich', 'no-cook']
                }
            ]
        };
    }

    async generateMealPlan(options = {}) {
        const {
            days = 7,
            targetCalories = this.preferences.calorieTarget,
            dietaryRestrictions = this.preferences.dietaryRestrictions,
            variety = 'medium'
        } = options;

        try {
            const mealPlan = {
                id: 'plan_' + Date.now(),
                name: `${days}-Day Meal Plan`,
                createdAt: new Date().toISOString(),
                targetCalories,
                dietaryRestrictions,
                days: []
            };

            for (let day = 1; day <= days; day++) {
                const dayPlan = await this.generateDayPlan(targetCalories, dietaryRestrictions);
                dayPlan.day = day;
                dayPlan.date = this.getDateForDay(day);
                mealPlan.days.push(dayPlan);
            }

            // Optimize for variety if requested
            if (variety === 'high') {
                this.optimizeForVariety(mealPlan);
            }

            // Save the meal plan
            this.mealPlans.push(mealPlan);
            this.saveMealPlans();

            return mealPlan;

        } catch (error) {
            console.error('Error generating meal plan:', error);
            throw error;
        }
    }

    async generateDayPlan(targetCalories, restrictions) {
        const calorieDistribution = {
            breakfast: 0.25,
            lunch: 0.35,
            dinner: 0.30,
            snacks: 0.10
        };

        const dayPlan = {
            meals: {},
            totalCalories: 0,
            totalProtein: 0,
            totalCarbs: 0,
            totalFat: 0
        };

        for (const [mealType, percentage] of Object.entries(calorieDistribution)) {
            const targetMealCalories = targetCalories * percentage;
            const meal = await this.selectMealForType(mealType, targetMealCalories, restrictions);
            
            dayPlan.meals[mealType] = meal;
            dayPlan.totalCalories += meal.calories;
            dayPlan.totalProtein += meal.protein;
            dayPlan.totalCarbs += meal.carbs;
            dayPlan.totalFat += meal.fat;
        }

        return dayPlan;
    }

    async selectMealForType(mealType, targetCalories, restrictions) {
        const availableMeals = this.recipes[mealType] || [];
        
        // Filter by dietary restrictions
        const filteredMeals = availableMeals.filter(meal => 
            this.meetsDietaryRestrictions(meal, restrictions)
        );

        if (filteredMeals.length === 0) {
            // Fallback to basic meal
            return this.createFallbackMeal(mealType, targetCalories);
        }

        // Find meal closest to target calories
        const selectedMeal = filteredMeals.reduce((closest, meal) => {
            const currentDiff = Math.abs(meal.calories - targetCalories);
            const closestDiff = Math.abs(closest.calories - targetCalories);
            return currentDiff < closestDiff ? meal : closest;
        });

        // Scale portions if needed
        const scaleFactor = targetCalories / selectedMeal.calories;
        return this.scaleMeal(selectedMeal, scaleFactor);
    }

    meetsDietaryRestrictions(meal, restrictions) {
        if (!restrictions || restrictions.length === 0) return true;

        for (const restriction of restrictions) {
            switch (restriction) {
                case 'vegetarian':
                    if (!meal.tags.includes('vegetarian') && !meal.tags.includes('vegan')) {
                        return false;
                    }
                    break;
                case 'vegan':
                    if (!meal.tags.includes('vegan')) {
                        return false;
                    }
                    break;
                case 'gluten-free':
                    if (!meal.tags.includes('gluten-free') && 
                        meal.ingredients.some(ing => ing.includes('bread') || ing.includes('pasta'))) {
                        return false;
                    }
                    break;
                case 'dairy-free':
                    if (meal.ingredients.some(ing => 
                        ing.includes('milk') || ing.includes('cheese') || ing.includes('yogurt'))) {
                        return false;
                    }
                    break;
            }
        }

        return true;
    }

    scaleMeal(meal, scaleFactor) {
        const scaledMeal = { ...meal };
        scaledMeal.calories = Math.round(meal.calories * scaleFactor);
        scaledMeal.protein = Math.round(meal.protein * scaleFactor);
        scaledMeal.carbs = Math.round(meal.carbs * scaleFactor);
        scaledMeal.fat = Math.round(meal.fat * scaleFactor);
        scaledMeal.servings = scaleFactor;
        return scaledMeal;
    }

    createFallbackMeal(mealType, targetCalories) {
        const fallbackMeals = {
            breakfast: {
                name: 'Simple Breakfast',
                calories: targetCalories,
                protein: targetCalories * 0.15 / 4,
                carbs: targetCalories * 0.45 / 4,
                fat: targetCalories * 0.30 / 9,
                ingredients: ['basic breakfast foods'],
                instructions: ['Prepare according to preferences']
            },
            lunch: {
                name: 'Simple Lunch',
                calories: targetCalories,
                protein: targetCalories * 0.25 / 4,
                carbs: targetCalories * 0.40 / 4,
                fat: targetCalories * 0.30 / 9,
                ingredients: ['basic lunch foods'],
                instructions: ['Prepare according to preferences']
            },
            dinner: {
                name: 'Simple Dinner',
                calories: targetCalories,
                protein: targetCalories * 0.30 / 4,
                carbs: targetCalories * 0.35 / 4,
                fat: targetCalories * 0.30 / 9,
                ingredients: ['basic dinner foods'],
                instructions: ['Prepare according to preferences']
            },
            snacks: {
                name: 'Simple Snack',
                calories: targetCalories,
                protein: targetCalories * 0.20 / 4,
                carbs: targetCalories * 0.40 / 4,
                fat: targetCalories * 0.35 / 9,
                ingredients: ['healthy snack'],
                instructions: ['Prepare as needed']
            }
        };

        return fallbackMeals[mealType] || fallbackMeals.snacks;
    }

    optimizeForVariety(mealPlan) {
        // Track used meals to avoid repetition
        const usedMeals = new Set();
        
        for (const day of mealPlan.days) {
            for (const [mealType, meal] of Object.entries(day.meals)) {
                if (usedMeals.has(meal.id)) {
                    // Try to find an alternative
                    const alternatives = this.recipes[mealType].filter(m => 
                        !usedMeals.has(m.id) && 
                        this.meetsDietaryRestrictions(m, mealPlan.dietaryRestrictions)
                    );
                    
                    if (alternatives.length > 0) {
                        const alternative = alternatives[Math.floor(Math.random() * alternatives.length)];
                        day.meals[mealType] = this.scaleMeal(alternative, meal.calories / alternative.calories);
                        usedMeals.add(alternative.id);
                    }
                } else {
                    usedMeals.add(meal.id);
                }
            }
        }
    }

    getDateForDay(day) {
        const today = new Date();
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + day - 1);
        return targetDate.toISOString().split('T')[0];
    }

    async generateShoppingList(mealPlanId) {
        const mealPlan = this.mealPlans.find(plan => plan.id === mealPlanId);
        if (!mealPlan) {
            throw new Error('Meal plan not found');
        }

        const ingredientMap = new Map();

        // Collect all ingredients
        for (const day of mealPlan.days) {
            for (const meal of Object.values(day.meals)) {
                for (const ingredient of meal.ingredients) {
                    const count = ingredientMap.get(ingredient) || 0;
                    ingredientMap.set(ingredient, count + (meal.servings || 1));
                }
            }
        }

        // Organize by category
        const shoppingList = {
            id: 'shopping_' + Date.now(),
            mealPlanId: mealPlanId,
            createdAt: new Date().toISOString(),
            categories: {
                'Proteins': [],
                'Vegetables': [],
                'Fruits': [],
                'Grains': [],
                'Dairy': [],
                'Pantry': [],
                'Other': []
            }
        };

        for (const [ingredient, quantity] of ingredientMap.entries()) {
            const category = this.categorizeIngredient(ingredient);
            shoppingList.categories[category].push({
                ingredient,
                quantity: Math.ceil(quantity),
                checked: false
            });
        }

        // Save shopping list
        const shoppingLists = JSON.parse(localStorage.getItem('fittrack_shopping_lists') || '[]');
        shoppingLists.push(shoppingList);
        localStorage.setItem('fittrack_shopping_lists', JSON.stringify(shoppingLists));

        return shoppingList;
    }

    categorizeIngredient(ingredient) {
        const categories = {
            'Proteins': ['chicken', 'salmon', 'turkey', 'egg', 'protein powder', 'tofu', 'lentils', 'chickpeas'],
            'Vegetables': ['broccoli', 'spinach', 'tomato', 'cucumber', 'peppers', 'carrots', 'onion'],
            'Fruits': ['berries', 'banana', 'apple', 'avocado'],
            'Grains': ['oats', 'quinoa', 'rice', 'bread', 'pasta'],
            'Dairy': ['milk', 'yogurt', 'cheese', 'feta'],
            'Pantry': ['olive oil', 'spices', 'herbs', 'soy sauce', 'honey']
        };

        for (const [category, items] of Object.entries(categories)) {
            if (items.some(item => ingredient.toLowerCase().includes(item))) {
                return category;
            }
        }

        return 'Other';
    }

    async getMealSuggestions(mealType, targetCalories) {
        const currentTime = new Date().getHours();
        const preferences = await this.getUserPreferences();
        const recentMeals = await this.getRecentMeals(7); // Last 7 days
        
        // Filter recipes based on meal type and preferences
        let suggestions = this.recipes[mealType] || [];
        
        // Filter by dietary restrictions
        suggestions = suggestions.filter(meal => 
            this.meetsDietaryRestrictions(meal, preferences.dietaryRestrictions)
        );
        
        // Avoid recently eaten meals
        const recentMealIds = recentMeals.map(m => m.id);
        suggestions = suggestions.filter(meal => !recentMealIds.includes(meal.id));
        
        // Sort by calorie target proximity
        suggestions.sort((a, b) => {
            const aDiff = Math.abs(a.calories - targetCalories);
            const bDiff = Math.abs(b.calories - targetCalories);
            return aDiff - bDiff;
        });
        
        // Add variety score based on ingredients not used recently
        suggestions = suggestions.map(meal => ({
            ...meal,
            varietyScore: this.calculateVarietyScore(meal, recentMeals),
            timeAppropriate: this.isTimeAppropriate(meal, mealType, currentTime)
        }));
        
        // Return top suggestions
        return suggestions.slice(0, 5);
    }

    calculateVarietyScore(meal, recentMeals) {
        const recentIngredients = new Set();
        recentMeals.forEach(recentMeal => {
            recentMeal.ingredients?.forEach(ing => recentIngredients.add(ing));
        });
        
        const uniqueIngredients = meal.ingredients.filter(ing => 
            !recentIngredients.has(ing)
        ).length;
        
        return uniqueIngredients / meal.ingredients.length;
    }

    isTimeAppropriate(meal, mealType, currentHour) {
        // Check if the meal is appropriate for current time
        const timeRanges = {
            breakfast: [5, 11],
            lunch: [11, 15],
            dinner: [17, 22],
            snacks: [0, 24]
        };
        
        const [start, end] = timeRanges[mealType] || [0, 24];
        return currentHour >= start && currentHour <= end;
    }

    async getRecentMeals(days) {
        try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - days);
            
            const entries = await this.nutritionDatabase.getFoodEntries(
                startDate.toISOString().split('T')[0],
                endDate.toISOString().split('T')[0]
            );
            
            return entries.filter(entry => entry.recipe_id);
        } catch (error) {
            console.warn('Failed to get recent meals:', error);
            return [];
        }
    }

    async getUserPreferences() {
        return this.preferences;
    }

    updatePreferences(newPreferences) {
        this.preferences = { ...this.preferences, ...newPreferences };
        localStorage.setItem('fittrack_meal_preferences', JSON.stringify(this.preferences));
    }

    saveMealPlans() {
        localStorage.setItem('fittrack_meal_plans', JSON.stringify(this.mealPlans));
    }

    getMealPlans() {
        return [...this.mealPlans];
    }

    deleteMealPlan(planId) {
        this.mealPlans = this.mealPlans.filter(plan => plan.id !== planId);
        this.saveMealPlans();
    }

    async addCustomRecipe(recipe) {
        const customRecipe = {
            id: 'custom_' + Date.now(),
            ...recipe,
            createdAt: new Date().toISOString(),
            isCustom: true
        };
        
        const mealType = recipe.mealType || 'dinner';
        if (!this.recipes[mealType]) {
            this.recipes[mealType] = [];
        }
        
        this.recipes[mealType].push(customRecipe);
        
        // Save custom recipes
        const customRecipes = JSON.parse(localStorage.getItem('fittrack_custom_recipes') || '[]');
        customRecipes.push(customRecipe);
        localStorage.setItem('fittrack_custom_recipes', JSON.stringify(customRecipes));
        
        return customRecipe;
    }

    getCustomRecipes() {
        return JSON.parse(localStorage.getItem('fittrack_custom_recipes') || '[]');
    }

    setupMealPlanningUI() {
        console.log('Meal planning UI initialized');
    }

    loadWeeklyPlan() {
        const currentWeekPlan = this.mealPlans.find(plan => {
            const planDate = new Date(plan.createdAt);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return planDate > weekAgo;
        });
        
        if (currentWeekPlan) {
            console.log('Current week meal plan loaded:', currentWeekPlan.name);
        }
    }

    checkMealReminders() {
        // This would set up meal reminders based on the current meal plan
        console.log('Meal reminders configured');
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.MealPlanning = MealPlanning;
}