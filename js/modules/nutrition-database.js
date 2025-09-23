/**
 * Enhanced Nutrition Database Module
 * Provides comprehensive nutrition data with macronutrient tracking
 */

class NutritionDatabase {
    constructor() {
        this.db = null;
        this.isInitialized = false;
        this.apiEndpoints = {
            openFoodFacts: 'https://world.openfoodfacts.org/cgi/search.pl',
            usda: 'https://api.nal.usda.gov/fdc/v1/foods/search'
        };
        this.initializeDatabase();
    }

    async initializeDatabase() {
        try {
            // Initialize IndexedDB for complex nutrition data
            this.db = await this.openDatabase();
            await this.seedInitialData();
            this.isInitialized = true;
            console.log('Nutrition database initialized successfully');
        } catch (error) {
            console.error('Failed to initialize nutrition database:', error);
            // Fallback to localStorage
            this.useFallbackStorage();
        }
    }

    async openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('FitTrackNutrition', 1);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create foods store
                if (!db.objectStoreNames.contains('foods')) {
                    const foodStore = db.createObjectStore('foods', { keyPath: 'id', autoIncrement: true });
                    foodStore.createIndex('name', 'name', { unique: false });
                    foodStore.createIndex('barcode', 'barcode', { unique: false });
                    foodStore.createIndex('category', 'category', { unique: false });
                }
                
                // Create user foods store (custom entries)
                if (!db.objectStoreNames.contains('userFoods')) {
                    const userFoodStore = db.createObjectStore('userFoods', { keyPath: 'id', autoIncrement: true });
                    userFoodStore.createIndex('name', 'name', { unique: false });
                }
                
                // Create recent foods store
                if (!db.objectStoreNames.contains('recentFoods')) {
                    const recentStore = db.createObjectStore('recentFoods', { keyPath: 'foodId' });
                    recentStore.createIndex('lastUsed', 'lastUsed', { unique: false });
                }
            };
        });
    }

    useFallbackStorage() {
        console.log('Using localStorage fallback for nutrition database');
        this.isInitialized = true;
    }

    async seedInitialData() {
        // Enhanced food database with macronutrients
        const enhancedFoods = [
            {
                name: 'chicken breast',
                category: 'protein',
                nutrition: {
                    calories: 165,
                    protein: 31,
                    carbs: 0,
                    fat: 3.6,
                    fiber: 0,
                    sugar: 0,
                    sodium: 74
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'brown rice',
                category: 'grain',
                nutrition: {
                    calories: 123,
                    protein: 2.6,
                    carbs: 23,
                    fat: 0.9,
                    fiber: 1.8,
                    sugar: 0.4,
                    sodium: 1
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'salmon',
                category: 'protein',
                nutrition: {
                    calories: 208,
                    protein: 25.4,
                    carbs: 0,
                    fat: 12.4,
                    fiber: 0,
                    sugar: 0,
                    sodium: 93
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'avocado',
                category: 'fruit',
                nutrition: {
                    calories: 160,
                    protein: 2,
                    carbs: 8.5,
                    fat: 14.7,
                    fiber: 6.7,
                    sugar: 0.7,
                    sodium: 7
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'quinoa',
                category: 'grain',
                nutrition: {
                    calories: 120,
                    protein: 4.4,
                    carbs: 21.3,
                    fat: 1.9,
                    fiber: 2.8,
                    sugar: 0.9,
                    sodium: 7
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'greek yogurt',
                category: 'dairy',
                nutrition: {
                    calories: 59,
                    protein: 10,
                    carbs: 3.6,
                    fat: 0.4,
                    fiber: 0,
                    sugar: 3.2,
                    sodium: 36
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'almonds',
                category: 'nuts',
                nutrition: {
                    calories: 579,
                    protein: 21.2,
                    carbs: 21.6,
                    fat: 49.9,
                    fiber: 12.5,
                    sugar: 4.4,
                    sodium: 1
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'spinach',
                category: 'vegetable',
                nutrition: {
                    calories: 23,
                    protein: 2.9,
                    carbs: 3.6,
                    fat: 0.4,
                    fiber: 2.2,
                    sugar: 0.4,
                    sodium: 79
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'sweet potato',
                category: 'vegetable',
                nutrition: {
                    calories: 86,
                    protein: 1.6,
                    carbs: 20.1,
                    fat: 0.1,
                    fiber: 3,
                    sugar: 4.2,
                    sodium: 5
                },
                servingSize: 100,
                unit: 'g'
            },
            {
                name: 'banana',
                category: 'fruit',
                nutrition: {
                    calories: 89,
                    protein: 1.1,
                    carbs: 22.8,
                    fat: 0.3,
                    fiber: 2.6,
                    sugar: 12.2,
                    sodium: 1
                },
                servingSize: 100,
                unit: 'g'
            }
        ];

        // Store in IndexedDB if available
        if (this.db) {
            const transaction = this.db.transaction(['foods'], 'readwrite');
            const store = transaction.objectStore('foods');
            
            for (const food of enhancedFoods) {
                try {
                    await new Promise((resolve, reject) => {
                        const request = store.add(food);
                        request.onsuccess = () => resolve();
                        request.onerror = () => {
                            // Food might already exist, update it
                            const updateRequest = store.put(food);
                            updateRequest.onsuccess = () => resolve();
                            updateRequest.onerror = () => reject(updateRequest.error);
                        };
                    });
                } catch (error) {
                    console.log('Food already exists or update failed:', food.name);
                }
            }
        } else {
            // Fallback to localStorage
            const existingFoods = JSON.parse(localStorage.getItem('nutritionDatabase') || '{}');
            enhancedFoods.forEach(food => {
                existingFoods[food.name] = food;
            });
            localStorage.setItem('nutritionDatabase', JSON.stringify(existingFoods));
        }
    }

    async searchFoods(query, limit = 10) {
        const results = [];
        
        if (this.db) {
            // Search in IndexedDB
            const transaction = this.db.transaction(['foods', 'userFoods'], 'readonly');
            const foodStore = transaction.objectStore('foods');
            const userStore = transaction.objectStore('userFoods');
            
            // Search both stores
            const [foodResults, userResults] = await Promise.all([
                this.searchInStore(foodStore, query, limit),
                this.searchInStore(userStore, query, limit)
            ]);
            
            results.push(...foodResults, ...userResults);
        } else {
            // Fallback search in localStorage
            const foods = JSON.parse(localStorage.getItem('nutritionDatabase') || '{}');
            const userFoods = JSON.parse(localStorage.getItem('userNutritionFoods') || '{}');
            
            const allFoods = { ...foods, ...userFoods };
            
            Object.values(allFoods).forEach(food => {
                if (food.name.toLowerCase().includes(query.toLowerCase())) {
                    results.push(food);
                }
            });
        }

        // Sort by relevance and limit results
        return results
            .sort((a, b) => {
                const aIndex = a.name.toLowerCase().indexOf(query.toLowerCase());
                const bIndex = b.name.toLowerCase().indexOf(query.toLowerCase());
                return aIndex - bIndex;
            })
            .slice(0, limit);
    }

    async searchInStore(store, query, limit) {
        return new Promise((resolve) => {
            const results = [];
            const request = store.openCursor();
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor && results.length < limit) {
                    const food = cursor.value;
                    if (food.name.toLowerCase().includes(query.toLowerCase())) {
                        results.push(food);
                    }
                    cursor.continue();
                } else {
                    resolve(results);
                }
            };
            
            request.onerror = () => resolve([]);
        });
    }

    async getFoodById(id) {
        if (this.db) {
            const transaction = this.db.transaction(['foods'], 'readonly');
            const store = transaction.objectStore('foods');
            
            return new Promise((resolve) => {
                const request = store.get(id);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => resolve(null);
            });
        } else {
            const foods = JSON.parse(localStorage.getItem('nutritionDatabase') || '{}');
            return foods[id] || null;
        }
    }

    async addCustomFood(foodData) {
        const customFood = {
            ...foodData,
            isCustom: true,
            dateAdded: new Date().toISOString()
        };

        if (this.db) {
            const transaction = this.db.transaction(['userFoods'], 'readwrite');
            const store = transaction.objectStore('userFoods');
            
            return new Promise((resolve, reject) => {
                const request = store.add(customFood);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        } else {
            const userFoods = JSON.parse(localStorage.getItem('userNutritionFoods') || '{}');
            const id = Date.now().toString();
            userFoods[id] = { ...customFood, id };
            localStorage.setItem('userNutritionFoods', JSON.stringify(userFoods));
            return id;
        }
    }

    async addToRecentFoods(foodId) {
        const recentData = {
            foodId: foodId,
            lastUsed: new Date().toISOString(),
            useCount: 1
        };

        if (this.db) {
            const transaction = this.db.transaction(['recentFoods'], 'readwrite');
            const store = transaction.objectStore('recentFoods');
            
            // Check if already exists
            const getRequest = store.get(foodId);
            getRequest.onsuccess = () => {
                const existing = getRequest.result;
                if (existing) {
                    // Update existing entry
                    existing.lastUsed = recentData.lastUsed;
                    existing.useCount = (existing.useCount || 0) + 1;
                    store.put(existing);
                } else {
                    // Add new entry
                    store.add(recentData);
                }
            };
        } else {
            const recent = JSON.parse(localStorage.getItem('recentNutritionFoods') || '{}');
            if (recent[foodId]) {
                recent[foodId].useCount = (recent[foodId].useCount || 0) + 1;
                recent[foodId].lastUsed = recentData.lastUsed;
            } else {
                recent[foodId] = recentData;
            }
            localStorage.setItem('recentNutritionFoods', JSON.stringify(recent));
        }
    }

    async getRecentFoods(limit = 10) {
        if (this.db) {
            const transaction = this.db.transaction(['recentFoods', 'foods'], 'readonly');
            const recentStore = transaction.objectStore('recentFoods');
            const foodStore = transaction.objectStore('foods');
            
            const index = recentStore.index('lastUsed');
            const results = [];
            
            return new Promise((resolve) => {
                const request = index.openCursor(null, 'prev'); // Most recent first
                
                request.onsuccess = async (event) => {
                    const cursor = event.target.result;
                    if (cursor && results.length < limit) {
                        // Get the actual food data
                        const food = await this.getFoodById(cursor.value.foodId);
                        if (food) {
                            results.push({
                                ...food,
                                lastUsed: cursor.value.lastUsed,
                                useCount: cursor.value.useCount
                            });
                        }
                        cursor.continue();
                    } else {
                        resolve(results);
                    }
                };
                
                request.onerror = () => resolve([]);
            });
        } else {
            const recent = JSON.parse(localStorage.getItem('recentNutritionFoods') || '{}');
            const foods = JSON.parse(localStorage.getItem('nutritionDatabase') || '{}');
            
            return Object.entries(recent)
                .sort(([,a], [,b]) => new Date(b.lastUsed) - new Date(a.lastUsed))
                .slice(0, limit)
                .map(([foodId, recentData]) => ({
                    ...foods[foodId],
                    ...recentData
                }))
                .filter(food => food.name); // Filter out undefined foods
        }
    }

    calculateNutrition(food, portionSize) {
        const multiplier = portionSize / food.servingSize;
        
        return {
            calories: Math.round(food.nutrition.calories * multiplier),
            protein: Math.round(food.nutrition.protein * multiplier * 10) / 10,
            carbs: Math.round(food.nutrition.carbs * multiplier * 10) / 10,
            fat: Math.round(food.nutrition.fat * multiplier * 10) / 10,
            fiber: Math.round(food.nutrition.fiber * multiplier * 10) / 10,
            sugar: Math.round(food.nutrition.sugar * multiplier * 10) / 10,
            sodium: Math.round(food.nutrition.sodium * multiplier * 10) / 10
        };
    }

    async searchOnlineDatabase(query) {
        try {
            // Search Open Food Facts
            const response = await fetch(
                `${this.apiEndpoints.openFoodFacts}?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=5`
            );
            
            if (response.ok) {
                const data = await response.json();
                return data.products.map(product => this.parseOpenFoodFactsProduct(product));
            }
        } catch (error) {
            console.error('Online search failed:', error);
        }
        
        return [];
    }

    parseOpenFoodFactsProduct(product) {
        return {
            name: product.product_name || 'Unknown Product',
            category: product.categories_tags?.[0]?.replace('en:', '') || 'unknown',
            nutrition: {
                calories: product.nutriments?.['energy-kcal_100g'] || 0,
                protein: product.nutriments?.['proteins_100g'] || 0,
                carbs: product.nutriments?.['carbohydrates_100g'] || 0,
                fat: product.nutriments?.['fat_100g'] || 0,
                fiber: product.nutriments?.['fiber_100g'] || 0,
                sugar: product.nutriments?.['sugars_100g'] || 0,
                sodium: product.nutriments?.['sodium_100g'] || 0
            },
            servingSize: 100,
            unit: 'g',
            source: 'openfoodfacts',
            barcode: product.code
        };
    }
}

// Export for global use
window.NutritionDatabase = NutritionDatabase;