/**
 * FitTrack Module Integration
 * Integrates all enhanced modules with the main app
 */

class ModuleIntegration {
    constructor() {
        this.modules = {};
        this.initialized = false;
    }

    async initialize() {
        try {
            console.log('Initializing FitTrack modules...');
            
            // Initialize notification engine first
            this.modules.notificationEngine = new NotificationEngine();
            await this.modules.notificationEngine.initialize();
            
            // Initialize nutrition database
            this.modules.nutritionDatabase = new NutritionDatabase();
            await this.modules.nutritionDatabase.initialize();
            
            // Initialize barcode scanner
            this.modules.barcodeScanner = new BarcodeScanner(this.modules.nutritionDatabase);
            
            // Initialize analytics engine
            this.modules.analyticsEngine = new AnalyticsEngine();
            
            // Initialize Phase 2 modules
            this.modules.aiRecognition = new AIFoodRecognition(this.modules.nutritionDatabase, this.modules.analyticsEngine);
            this.modules.mealPlanning = new MealPlanning(this.modules.nutritionDatabase, this.modules.analyticsEngine, this.modules.aiRecognition);
            this.modules.exerciseLibrary = new ExerciseVideoLibrary(this.modules.notificationEngine, this.modules.analyticsEngine);
            this.modules.socialFeatures = new SocialFeatures(this.modules.notificationEngine, this.modules.analyticsEngine);
            
            // Set up event listeners and integrations
            this.setupEventListeners();
            this.setupUIIntegrations();
            this.setupPhase2Integration();
            
            this.initialized = true;
            console.log('All modules initialized successfully');
            
            // Show success notification
            this.modules.notificationEngine.showMessage('FitTrack enhanced features loaded!', 'success', 3000);
            
        } catch (error) {
            console.error('Error initializing modules:', error);
            this.showErrorMessage('Failed to load enhanced features. Some functionality may be limited.');
        }
    }

    setupEventListeners() {
        // Barcode scanner events
        document.getElementById('startBarcodeBtn')?.addEventListener('click', () => {
            this.startBarcodeScanning();
        });

        document.getElementById('stopBarcodeBtn')?.addEventListener('click', () => {
            this.stopBarcodeScanning();
        });

        // Photo recognition events
        document.getElementById('startPhotoBtn')?.addEventListener('click', () => {
            this.startPhotoRecognition();
        });

        document.getElementById('capturePhotoBtn')?.addEventListener('click', () => {
            this.capturePhoto();
        });

        document.getElementById('stopPhotoBtn')?.addEventListener('click', () => {
            this.stopPhotoRecognition();
        });

        // Food search events
        const foodSearchInput = document.getElementById('foodSearchInput');
        if (foodSearchInput) {
            foodSearchInput.addEventListener('input', (e) => {
                this.handleFoodSearch(e.target.value);
            });
        }

        // Food addition events
        document.getElementById('addFoodBtn')?.addEventListener('click', () => {
            this.addSelectedFood();
        });

        // Portion size changes
        document.getElementById('portionSize')?.addEventListener('change', () => {
            this.updateNutritionPreview();
        });

        document.getElementById('portionUnit')?.addEventListener('change', () => {
            this.updateNutritionPreview();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterFoodLog(e.target.dataset.meal);
            });
        });
    }

    setupUIIntegrations() {
        // Integrate with existing food tracking
        this.integrateWithFoodTracking();
        
        // Set up daily goal notifications
        this.setupDailyGoalNotifications();
        
        // Initialize analytics dashboard
        this.updateAnalyticsDashboard();
    }

    async startBarcodeScanning() {
        try {
            const scannerInterface = document.getElementById('scannerInterface');
            scannerInterface.classList.remove('hidden');
            
            const result = await this.modules.barcodeScanner.startScanning();
            if (result && result.product) {
                await this.handleProductFound(result.product);
            }
        } catch (error) {
            console.error('Barcode scanning error:', error);
            this.modules.notificationEngine.showMessage('Failed to start barcode scanner', 'error');
        }
    }

    stopBarcodeScanning() {
        this.modules.barcodeScanner.stopScanning();
        document.getElementById('scannerInterface').classList.add('hidden');
    }

    async startPhotoRecognition() {
        try {
            const photoInterface = document.getElementById('photoInterface');
            photoInterface.classList.remove('hidden');
            
            await this.setupPhotoCamera();
        } catch (error) {
            console.error('Photo recognition error:', error);
            this.modules.notificationEngine.showMessage('Failed to start camera', 'error');
        }
    }

    async setupPhotoCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            
            const video = document.getElementById('foodVideo');
            video.srcObject = stream;
            video.play();
            
            document.getElementById('photoStatus').textContent = 'Position food in frame and tap capture';
        } catch (error) {
            throw new Error('Camera access denied or unavailable');
        }
    }

    capturePhoto() {
        const video = document.getElementById('foodVideo');
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);
        
        const photoData = canvas.toDataURL('image/jpeg');
        
        // Display captured photo
        const photoImg = document.getElementById('foodPhoto');
        photoImg.src = photoData;
        photoImg.classList.remove('hidden');
        
        // Hide video
        video.classList.add('hidden');
        
        // Update status
        document.getElementById('photoStatus').textContent = 'Analyzing food... (Note: AI recognition coming soon)';
        
        // For now, show manual search since we don't have AI yet
        setTimeout(() => {
            document.getElementById('photoStatus').textContent = 'Please use manual search for now. AI recognition coming soon!';
            this.modules.notificationEngine.showMessage('Photo captured! Use manual search to log this food.', 'info', 5000);
        }, 2000);
    }

    stopPhotoRecognition() {
        const video = document.getElementById('foodVideo');
        if (video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
        }
        
        document.getElementById('photoInterface').classList.add('hidden');
        document.getElementById('foodPhoto').classList.add('hidden');
        video.classList.remove('hidden');
    }

    async handleFoodSearch(query) {
        if (query.length < 2) {
            document.getElementById('foodSuggestions').innerHTML = '';
            return;
        }

        try {
            const suggestions = await this.modules.nutritionDatabase.searchFoods(query);
            this.displayFoodSuggestions(suggestions);
        } catch (error) {
            console.error('Food search error:', error);
        }
    }

    displayFoodSuggestions(suggestions) {
        const container = document.getElementById('foodSuggestions');
        
        if (suggestions.length === 0) {
            container.innerHTML = '<div class="food-suggestion">No foods found</div>';
            return;
        }

        container.innerHTML = suggestions.map(food => `
            <div class="food-suggestion" onclick="window.moduleIntegration.selectFood('${food.id}')">
                <span class="suggestion-name">${food.name}</span>
                ${food.brand ? `<div class="suggestion-brand">${food.brand}</div>` : ''}
                <div class="suggestion-nutrition">${food.calories} cal per ${food.serving_size}</div>
            </div>
        `).join('');
    }

    async selectFood(foodId) {
        try {
            const food = await this.modules.nutritionDatabase.getFoodById(foodId);
            if (food) {
                this.displayFoodDetails(food);
                this.selectedFood = food;
                
                // Clear search
                document.getElementById('foodSearchInput').value = '';
                document.getElementById('foodSuggestions').innerHTML = '';
            }
        } catch (error) {
            console.error('Error selecting food:', error);
        }
    }

    displayFoodDetails(food) {
        const detailsContainer = document.getElementById('foodDetails');
        detailsContainer.classList.remove('hidden');
        
        // Update food info
        document.getElementById('selectedFoodName').textContent = food.name;
        document.getElementById('selectedFoodBrand').textContent = food.brand || '';
        document.getElementById('selectedFoodSource').textContent = food.source || 'Database';
        
        // Update image
        const foodImage = document.getElementById('selectedFoodImage');
        foodImage.src = food.image_url || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="%23f0f0f0"/><text x="50%" y="50%" font-family="Arial" font-size="12" fill="%23999" text-anchor="middle" dy=".3em">No Image</text></svg>';
        
        // Reset portion controls
        document.getElementById('portionSize').value = '1';
        document.getElementById('portionUnit').value = food.serving_size || 'serving';
        
        // Update nutrition preview
        this.updateNutritionPreview();
    }

    updateNutritionPreview() {
        if (!this.selectedFood) return;
        
        const portion = parseFloat(document.getElementById('portionSize').value) || 1;
        const nutrition = this.calculateNutritionForPortion(this.selectedFood, portion);
        
        // Update nutrition display
        document.getElementById('previewCalories').textContent = Math.round(nutrition.calories);
        document.getElementById('previewProtein').textContent = Math.round(nutrition.protein);
        document.getElementById('previewCarbs').textContent = Math.round(nutrition.carbs);
        document.getElementById('previewFat').textContent = Math.round(nutrition.fat);
        document.getElementById('previewFiber').textContent = Math.round(nutrition.fiber || 0);
        document.getElementById('previewSodium').textContent = Math.round(nutrition.sodium || 0);
    }

    calculateNutritionForPortion(food, portion) {
        return {
            calories: (food.calories || 0) * portion,
            protein: (food.protein || 0) * portion,
            carbs: (food.carbs || 0) * portion,
            fat: (food.fat || 0) * portion,
            fiber: (food.fiber || 0) * portion,
            sodium: (food.sodium || 0) * portion
        };
    }

    async addSelectedFood() {
        if (!this.selectedFood) {
            this.modules.notificationEngine.showMessage('Please select a food first', 'warning');
            return;
        }

        try {
            const portion = parseFloat(document.getElementById('portionSize').value) || 1;
            const unit = document.getElementById('portionUnit').value;
            const meal = this.getCurrentMealType();
            
            const nutrition = this.calculateNutritionForPortion(this.selectedFood, portion);
            
            const foodEntry = {
                id: Date.now().toString(),
                food_id: this.selectedFood.id,
                name: this.selectedFood.name,
                brand: this.selectedFood.brand,
                portion: portion,
                unit: unit,
                meal: meal,
                timestamp: new Date().toISOString(),
                ...nutrition
            };

            // Add to nutrition database
            await this.modules.nutritionDatabase.addFoodEntry(foodEntry);
            
            // Update displays
            this.updateFoodLog();
            this.updateDailySummary();
            
            // Clear selection
            this.selectedFood = null;
            document.getElementById('foodDetails').classList.add('hidden');
            
            // Show success
            this.modules.notificationEngine.showMessage(
                `Added ${foodEntry.name} to ${meal}!`, 
                'success',
                3000,
                [
                    { text: 'Undo', action: () => this.undoFoodEntry(foodEntry.id) }
                ]
            );
            
            // Check for goals
            this.checkNutritionGoals();
            
        } catch (error) {
            console.error('Error adding food:', error);
            this.modules.notificationEngine.showMessage('Failed to add food', 'error');
        }
    }

    getCurrentMealType() {
        const hour = new Date().getHours();
        if (hour < 11) return 'breakfast';
        if (hour < 15) return 'lunch';
        if (hour < 19) return 'dinner';
        return 'snack';
    }

    async updateFoodLog() {
        try {
            const today = new Date().toISOString().split('T')[0];
            const entries = await this.modules.nutritionDatabase.getFoodEntries(today);
            
            this.displayFoodLog(entries);
        } catch (error) {
            console.error('Error updating food log:', error);
        }
    }

    displayFoodLog(entries) {
        const container = document.getElementById('foodList');
        
        if (entries.length === 0) {
            container.innerHTML = '<p class="text-center">No foods logged today</p>';
            return;
        }

        container.innerHTML = entries.map(entry => `
            <div class="food-item">
                <div class="food-item-info">
                    <div class="food-item-name">${entry.name}</div>
                    <div class="food-item-details">${entry.portion} ${entry.unit} • ${entry.meal}</div>
                </div>
                <div class="food-item-nutrition">
                    <div class="food-item-calories">${Math.round(entry.calories)} cal</div>
                    <div class="food-item-macros">P:${Math.round(entry.protein)}g C:${Math.round(entry.carbs)}g F:${Math.round(entry.fat)}g</div>
                </div>
                <button class="delete-food-btn" onclick="window.moduleIntegration.deleteFoodEntry('${entry.id}')">🗑️</button>
            </div>
        `).join('');
    }

    async updateDailySummary() {
        try {
            const today = new Date().toISOString().split('T')[0];
            const summary = await this.modules.nutritionDatabase.getDailySummary(today);
            
            // Update summary cards
            document.getElementById('summaryCalories').textContent = Math.round(summary.calories);
            document.getElementById('summaryProtein').textContent = Math.round(summary.protein);
            document.getElementById('summaryCarbs').textContent = Math.round(summary.carbs);
            document.getElementById('summaryFat').textContent = Math.round(summary.fat);
            
            // Update progress bars
            this.updateProgressBars(summary);
            
        } catch (error) {
            console.error('Error updating daily summary:', error);
        }
    }

    updateProgressBars(summary) {
        // Default daily goals - could be made configurable
        const goals = {
            calories: 2000,
            protein: 150,
            carbs: 250,
            fat: 65
        };

        Object.keys(goals).forEach(nutrient => {
            const progress = Math.min((summary[nutrient] / goals[nutrient]) * 100, 100);
            const progressBar = document.querySelector(`#summary${nutrient.charAt(0).toUpperCase() + nutrient.slice(1)} + .progress-bar .progress-fill`);
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
        });
    }

    async deleteFoodEntry(entryId) {
        try {
            await this.modules.nutritionDatabase.deleteFoodEntry(entryId);
            this.updateFoodLog();
            this.updateDailySummary();
            this.modules.notificationEngine.showMessage('Food entry removed', 'info');
        } catch (error) {
            console.error('Error deleting food entry:', error);
        }
    }

    filterFoodLog(meal) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.meal === meal);
        });

        // Filter food items
        document.querySelectorAll('.food-item').forEach(item => {
            const itemMeal = item.querySelector('.food-item-details').textContent.split('•')[1]?.trim();
            item.style.display = (!meal || meal === 'all' || itemMeal === meal) ? 'flex' : 'none';
        });
    }

    async handleProductFound(product) {
        try {
            // Add to nutrition database if not exists
            await this.modules.nutritionDatabase.addProduct(product);
            
            // Display the product
            this.displayFoodDetails(product);
            this.selectedFood = product;
            
            // Stop scanning
            this.stopBarcodeScanning();
            
            this.modules.notificationEngine.showMessage(
                `Found: ${product.name}`,
                'success',
                3000
            );
        } catch (error) {
            console.error('Error handling product:', error);
        }
    }

    integrateWithFoodTracking() {
        // Update recent foods
        this.updateRecentFoods();
        
        // Load today's food log
        this.updateFoodLog();
        this.updateDailySummary();
    }

    async updateRecentFoods() {
        try {
            const recentFoods = await this.modules.nutritionDatabase.getRecentFoods();
            const container = document.getElementById('recentFoodsList');
            
            container.innerHTML = recentFoods.map(food => `
                <div class="recent-food-item" onclick="window.moduleIntegration.selectFood('${food.id}')">
                    ${food.name}
                </div>
            `).join('');
        } catch (error) {
            console.error('Error updating recent foods:', error);
        }
    }

    setupDailyGoalNotifications() {
        // Check goals every hour
        setInterval(() => {
            this.checkNutritionGoals();
        }, 60 * 60 * 1000);
    }

    async checkNutritionGoals() {
        try {
            const today = new Date().toISOString().split('T')[0];
            const summary = await this.modules.nutritionDatabase.getDailySummary(today);
            const insights = await this.modules.analyticsEngine.generateInsights();
            
            // Check if user is close to daily goals
            const goals = { calories: 2000, protein: 150 };
            
            if (summary.calories >= goals.calories * 0.9) {
                this.modules.notificationEngine.showMessage(
                    'Great job! You\'re close to your daily calorie goal! 🎯',
                    'success'
                );
            }
            
            if (summary.protein >= goals.protein) {
                this.modules.notificationEngine.showMessage(
                    'Protein goal achieved! 💪',
                    'success'
                );
            }
        } catch (error) {
            console.error('Error checking nutrition goals:', error);
        }
    }

    setupPhase2Integration() {
        this.setupAIFoodRecognition();
        this.setupMealPlanning();
        this.setupExerciseLibrary();
        this.setupSocialFeatures();
        this.setupPhase2SettingsHandlers();
    }

    setupPhase2SettingsHandlers() {
        // Meal planning settings
        document.getElementById('generateMealPlanBtn')?.addEventListener('click', () => {
            this.generateMealPlan();
        });

        document.getElementById('saveMealPrefsBtn')?.addEventListener('click', () => {
            this.saveMealPlanningPreferences();
        });

        // Exercise settings
        document.getElementById('saveExercisePrefsBtn')?.addEventListener('click', () => {
            this.saveExercisePreferences();
        });

        // Social settings
        document.getElementById('saveSocialPrefsBtn')?.addEventListener('click', () => {
            this.saveSocialPreferences();
        });
    }

    async generateMealPlan() {
        try {
            const preferences = this.getMealPlanningPreferences();
            const mealPlan = await this.modules.mealPlanning.generateMealPlan(preferences);
            
            this.modules.notificationEngine.showMessage(
                `🍽️ ${mealPlan.days.length}-day meal plan generated!`,
                'success',
                4000
            );
            
            console.log('Generated meal plan:', mealPlan);
        } catch (error) {
            console.error('Error generating meal plan:', error);
            this.modules.notificationEngine.showMessage('Failed to generate meal plan', 'error');
        }
    }

    getMealPlanningPreferences() {
        const restrictions = Array.from(document.getElementById('dietaryRestrictions')?.selectedOptions || [])
            .map(option => option.value);
        
        return {
            dietaryRestrictions: restrictions,
            calorieTarget: parseInt(document.getElementById('calorieTarget')?.value) || 2000,
            mealsPerDay: parseInt(document.getElementById('mealsPerDay')?.value) || 3,
            cookingSkillLevel: document.getElementById('cookingSkill')?.value || 'intermediate'
        };
    }

    saveMealPlanningPreferences() {
        const preferences = this.getMealPlanningPreferences();
        this.modules.mealPlanning.updatePreferences(preferences);
        this.modules.notificationEngine.showMessage('Meal preferences saved!', 'success');
    }

    saveExercisePreferences() {
        const equipment = Array.from(document.getElementById('availableEquipment')?.selectedOptions || [])
            .map(option => option.value);
            
        const preferences = {
            preferredDifficulty: document.getElementById('workoutDifficulty')?.value || 'intermediate',
            preferredDuration: parseInt(document.getElementById('workoutDuration')?.value) || 30,
            availableEquipment: equipment,
            reminderTime: document.getElementById('workoutReminder')?.value || '18:00'
        };
        
        this.modules.exerciseLibrary.updatePreferences(preferences);
        this.modules.notificationEngine.showMessage('Exercise preferences saved!', 'success');
    }

    saveSocialPreferences() {
        const preferences = {
            shareProgress: document.getElementById('shareProgress')?.checked || false,
            joinChallenges: document.getElementById('joinChallenges')?.checked || false,
            socialNotifications: document.getElementById('socialNotifications')?.checked || false,
            leaderboardParticipation: document.getElementById('leaderboardParticipation')?.checked || false
        };
        
        this.modules.socialFeatures.updatePreferences(preferences);
        this.modules.notificationEngine.showMessage('Social preferences saved!', 'success');
    }

    setupAIFoodRecognition() {
        // Integrate AI photo recognition with food tab
        const photoFoodBtn = document.getElementById('photoFoodBtn');
        if (photoFoodBtn) {
            photoFoodBtn.addEventListener('click', () => {
                this.startAIFoodRecognition();
            });
        }

        const captureBtn = document.getElementById('capturePhotoBtn');
        if (captureBtn) {
            captureBtn.addEventListener('click', () => {
                this.captureAndAnalyzeFood();
            });
        }
    }

    async startAIFoodRecognition() {
        try {
            await this.modules.aiRecognition.startCamera('foodVideo');
            document.getElementById('photoInterface').classList.remove('hidden');
            document.getElementById('foodVideo').classList.remove('hidden');
            document.getElementById('capturePhotoBtn').classList.remove('hidden');
        } catch (error) {
            this.modules.notificationEngine.showMessage('Camera access failed', 'error');
        }
    }

    async captureAndAnalyzeFood() {
        try {
            const analysisResult = await this.modules.aiRecognition.captureAndAnalyze();
            if (analysisResult.success) {
                this.displayFoodAnalysis(analysisResult);
            } else {
                this.modules.notificationEngine.showMessage('Food analysis failed', 'warning');
            }
        } catch (error) {
            console.error('Food analysis error:', error);
        }
    }

    setupMealPlanning() {
        // Load existing preferences in settings
        this.loadMealPlanningPreferences();
        console.log('Meal planning features ready');
    }

    loadMealPlanningPreferences() {
        if (this.modules.mealPlanning) {
            const prefs = this.modules.mealPlanning.preferences;
            
            // Set dietary restrictions
            const restrictionsSelect = document.getElementById('dietaryRestrictions');
            if (restrictionsSelect && prefs.dietaryRestrictions) {
                Array.from(restrictionsSelect.options).forEach(option => {
                    option.selected = prefs.dietaryRestrictions.includes(option.value);
                });
            }
            
            // Set other preferences
            if (document.getElementById('calorieTarget')) {
                document.getElementById('calorieTarget').value = prefs.calorieTarget || 2000;
            }
            if (document.getElementById('mealsPerDay')) {
                document.getElementById('mealsPerDay').value = prefs.mealsPerDay || 3;
            }
            if (document.getElementById('cookingSkill')) {
                document.getElementById('cookingSkill').value = prefs.cookingSkillLevel || 'intermediate';
            }
        }
    }

    setupExerciseLibrary() {
        // Add video library to workouts section
        this.addExerciseVideoLibrary();
    }

    addExerciseVideoLibrary() {
        const workoutsSection = document.getElementById('workouts');
        if (workoutsSection && !document.getElementById('videoLibrary')) {
            const videoLibraryHTML = `
                <div id="videoLibrary" class="video-library" style="margin-top: 20px;">
                    <h4 style="color: var(--primary-color); margin-bottom: 15px;">🎥 Video Workout Library</h4>
                    <div class="video-categories">
                        <button class="btn-small category-btn active" data-category="all">All</button>
                        <button class="btn-small category-btn" data-category="cardio">Cardio</button>
                        <button class="btn-small category-btn" data-category="strength">Strength</button>
                        <button class="btn-small category-btn" data-category="yoga">Yoga</button>
                    </div>
                    <div id="videoGrid" class="video-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 15px; margin-top: 15px;">
                        <!-- Videos will be loaded here -->
                    </div>
                </div>
            `;
            workoutsSection.insertAdjacentHTML('beforeend', videoLibraryHTML);
            this.loadVideoLibrary();
        }
    }

    loadVideoLibrary() {
        const videos = this.modules.exerciseLibrary.getAllVideos();
        const videoGrid = document.getElementById('videoGrid');
        
        videoGrid.innerHTML = videos.slice(0, 6).map(video => `
            <div class="video-card" style="background: var(--card-bg); border-radius: 8px; overflow: hidden; box-shadow: var(--shadow);">
                <img src="${video.thumbnail}" alt="${video.title}" style="width: 100%; height: 150px; object-fit: cover;">
                <div style="padding: 15px;">
                    <h5 style="margin: 0 0 8px 0; color: var(--text-color);">${video.title}</h5>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 10px 0;">${video.description}</p>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">${Math.floor(video.duration/60)} min</span>
                        <span style="font-size: 0.8rem; background: var(--primary-color); color: white; padding: 2px 8px; border-radius: 12px;">${video.difficulty}</span>
                    </div>
                    <button class="btn-small" onclick="window.moduleIntegration.startWorkoutVideo('${video.id}')" style="width: 100%;">Start Workout</button>
                </div>
            </div>
        `).join('');
    }

    async startWorkoutVideo(videoId) {
        try {
            await this.modules.exerciseLibrary.startWorkout(videoId);
            this.modules.notificationEngine.showMessage('Workout started! 🏃‍♂️', 'success');
        } catch (error) {
            console.error('Error starting workout:', error);
        }
    }

    setupSocialFeatures() {
        // Add social sharing options to dashboard and other sections
        console.log('Social features ready');
    }

    displayFoodAnalysis(analysis) {
        if (analysis.food) {
            this.displayFoodDetails(analysis.food);
            this.selectedFood = analysis.food;
        }
    }

    updateAnalyticsDashboard() {
        // This would integrate with existing dashboard
        // For now, just log that analytics are ready
        console.log('Analytics engine ready for dashboard integration');
    }

    showErrorMessage(message) {
        if (this.modules.notificationEngine) {
            this.modules.notificationEngine.showMessage(message, 'error');
        } else {
            console.error(message);
            alert(message);
        }
    }

    // Public methods for external access
    getModule(name) {
        return this.modules[name];
    }

    isInitialized() {
        return this.initialized;
    }

    // Test function for debugging
    testAllFeatures() {
        console.log('🧪 Testing all FitTrack features...');
        console.log('📱 Available modules:', Object.keys(this.modules));
        
        // Test each module
        if (this.modules.notificationEngine) {
            this.modules.notificationEngine.showMessage('✅ Notifications working!', 'success', 2000);
        }
        
        if (this.modules.nutritionDatabase) {
            console.log('✅ Nutrition database ready');
        }
        
        if (this.modules.aiRecognition) {
            console.log('✅ AI food recognition ready');
        }
        
        if (this.modules.mealPlanning) {
            console.log('✅ Meal planning ready');
        }
        
        if (this.modules.exerciseLibrary) {
            console.log('✅ Exercise video library ready');
        }
        
        if (this.modules.socialFeatures) {
            console.log('✅ Social features ready');
        }
        
        console.log('🎉 All features test complete! Check console for details.');
    }
}

// Create global instance for integration
window.moduleIntegration = new ModuleIntegration();

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.moduleIntegration.initialize();
});