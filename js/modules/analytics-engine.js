/**
 * Advanced Analytics Engine
 * Provides comprehensive analytics and insights for fitness tracking
 */

class AnalyticsEngine {
    constructor() {
        this.dataPoints = [];
        this.insights = [];
        this.charts = new Map();
        this.initialized = false;
        this.initialize();
    }

    initialize() {
        this.loadStoredData();
        this.calculateInsights();
        this.initialized = true;
        console.log('Analytics engine initialized');
    }

    loadStoredData() {
        // Load historical data from localStorage
        this.foodLog = JSON.parse(localStorage.getItem('foodLog') || '{}');
        this.workoutLog = JSON.parse(localStorage.getItem('workoutLog') || '{}');
        this.stepsData = JSON.parse(localStorage.getItem('stepsData') || '{}');
        this.weightHistory = JSON.parse(localStorage.getItem('weightHistory') || '[]');
        this.userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    }

    trackEvent(eventType, data) {
        const event = {
            type: eventType,
            data: data,
            timestamp: new Date().toISOString(),
            userId: this.getCurrentUserId()
        };
        
        this.dataPoints.push(event);
        this.processEvent(event);
        
        // Store in localStorage for persistence
        this.storeDataPoint(event);
    }

    processEvent(event) {
        // Real-time insight generation
        switch (event.type) {
            case 'food_logged':
                this.analyzeFoodPatterns(event);
                break;
            case 'workout_completed':
                this.analyzeWorkoutProgress(event);
                break;
            case 'weight_updated':
                this.analyzeWeightTrend(event);
                break;
            case 'goal_achieved':
                this.analyzeGoalAchievements(event);
                break;
        }
    }

    storeDataPoint(event) {
        const analytics = JSON.parse(localStorage.getItem('analyticsData') || '[]');
        analytics.push(event);
        
        // Keep only last 1000 events to manage storage
        if (analytics.length > 1000) {
            analytics.splice(0, analytics.length - 1000);
        }
        
        localStorage.setItem('analyticsData', JSON.stringify(analytics));
    }

    getCurrentUserId() {
        return localStorage.getItem('userId') || 'default-user';
    }

    // Food Pattern Analysis
    analyzeFoodPatterns(event) {
        const insights = [];
        const recentFoods = this.getRecentFoodData(7); // Last 7 days
        
        // Analyze calorie trends
        const calorieAnalysis = this.analyzeCalorieTrends(recentFoods);
        if (calorieAnalysis.trend) {
            insights.push({
                type: 'calorie_trend',
                message: calorieAnalysis.message,
                severity: calorieAnalysis.severity,
                data: calorieAnalysis
            });
        }

        // Analyze macronutrient balance
        const macroAnalysis = this.analyzeMacronutrients(recentFoods);
        if (macroAnalysis.recommendations.length > 0) {
            insights.push({
                type: 'macro_balance',
                message: macroAnalysis.summary,
                recommendations: macroAnalysis.recommendations,
                data: macroAnalysis
            });
        }

        // Analyze eating patterns
        const patternAnalysis = this.analyzeEatingPatterns(recentFoods);
        if (patternAnalysis.insights.length > 0) {
            insights.push({
                type: 'eating_patterns',
                message: 'Eating pattern insights available',
                insights: patternAnalysis.insights,
                data: patternAnalysis
            });
        }

        this.addInsights(insights);
    }

    analyzeCalorieTrends(foodData) {
        const dailyCalories = this.calculateDailyCalories(foodData);
        
        if (dailyCalories.length < 3) {
            return { trend: false };
        }

        const avgCalories = dailyCalories.reduce((sum, day) => sum + day.calories, 0) / dailyCalories.length;
        const recentAvg = dailyCalories.slice(-3).reduce((sum, day) => sum + day.calories, 0) / 3;
        const earlyAvg = dailyCalories.slice(0, 3).reduce((sum, day) => sum + day.calories, 0) / 3;

        const trendDirection = recentAvg > earlyAvg ? 'increasing' : 'decreasing';
        const trendMagnitude = Math.abs(recentAvg - earlyAvg) / earlyAvg;

        let message = '';
        let severity = 'info';

        if (trendMagnitude > 0.2) { // 20% change
            if (trendDirection === 'increasing') {
                message = `Your calorie intake has increased by ${Math.round(trendMagnitude * 100)}% recently. Consider monitoring portion sizes.`;
                severity = 'warning';
            } else {
                message = `Your calorie intake has decreased by ${Math.round(trendMagnitude * 100)}% recently. Ensure you're meeting your energy needs.`;
                severity = 'info';
            }
        }

        return {
            trend: true,
            direction: trendDirection,
            magnitude: trendMagnitude,
            avgCalories,
            recentAvg,
            message,
            severity
        };
    }

    analyzeMacronutrients(foodData) {
        const totalMacros = { protein: 0, carbs: 0, fat: 0, calories: 0 };
        let itemCount = 0;

        Object.values(foodData).forEach(dayData => {
            dayData.forEach(item => {
                if (item.nutrition) {
                    totalMacros.protein += item.nutrition.protein || 0;
                    totalMacros.carbs += item.nutrition.carbs || 0;
                    totalMacros.fat += item.nutrition.fat || 0;
                    totalMacros.calories += item.calories || 0;
                    itemCount++;
                }
            });
        });

        if (itemCount === 0) {
            return { recommendations: [] };
        }

        // Calculate percentages
        const proteinCals = totalMacros.protein * 4;
        const carbsCals = totalMacros.carbs * 4;
        const fatCals = totalMacros.fat * 9;
        const totalMacroCals = proteinCals + carbsCals + fatCals;

        const percentages = {
            protein: (proteinCals / totalMacroCals) * 100,
            carbs: (carbsCals / totalMacroCals) * 100,
            fat: (fatCals / totalMacroCals) * 100
        };

        // Ideal ranges (can be customized based on user goals)
        const idealRanges = {
            protein: { min: 15, max: 35 },
            carbs: { min: 45, max: 65 },
            fat: { min: 20, max: 35 }
        };

        const recommendations = [];

        Object.keys(percentages).forEach(macro => {
            const percentage = percentages[macro];
            const range = idealRanges[macro];
            
            if (percentage < range.min) {
                recommendations.push({
                    macro,
                    issue: 'low',
                    current: Math.round(percentage),
                    recommended: `${range.min}-${range.max}%`,
                    suggestion: `Consider adding more ${macro}-rich foods to your diet.`
                });
            } else if (percentage > range.max) {
                recommendations.push({
                    macro,
                    issue: 'high',
                    current: Math.round(percentage),
                    recommended: `${range.min}-${range.max}%`,
                    suggestion: `Consider reducing ${macro} intake and balancing with other macronutrients.`
                });
            }
        });

        const summary = recommendations.length > 0 
            ? `Macronutrient balance could be improved` 
            : `Your macronutrient balance looks good!`;

        return {
            percentages,
            recommendations,
            summary,
            totalMacros
        };
    }

    analyzeEatingPatterns(foodData) {
        const patterns = {
            mealTiming: {},
            frequentFoods: {},
            calorieDistribution: []
        };

        const insights = [];

        // Analyze meal timing
        Object.entries(foodData).forEach(([date, dayData]) => {
            dayData.forEach(item => {
                if (item.time) {
                    const hour = new Date(`2000-01-01 ${item.time}`).getHours();
                    patterns.mealTiming[hour] = (patterns.mealTiming[hour] || 0) + 1;
                }

                // Count frequent foods
                const foodName = item.name.toLowerCase();
                patterns.frequentFoods[foodName] = (patterns.frequentFoods[foodName] || 0) + 1;
            });
        });

        // Find most common eating hours
        const topEatingHours = Object.entries(patterns.mealTiming)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([hour, count]) => ({ hour: parseInt(hour), count }));

        if (topEatingHours.length > 0) {
            const lateNightEating = topEatingHours.some(({ hour }) => hour >= 22 || hour <= 5);
            if (lateNightEating) {
                insights.push({
                    type: 'late_night_eating',
                    message: 'You tend to eat late at night. Consider earlier meal times for better sleep.',
                    severity: 'warning'
                });
            }
        }

        // Find most frequent foods
        const topFoods = Object.entries(patterns.frequentFoods)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([food, count]) => ({ food, count }));

        if (topFoods.length > 0 && topFoods[0].count > 5) {
            insights.push({
                type: 'food_variety',
                message: `You eat ${topFoods[0].food} frequently. Consider adding more variety to your diet.`,
                topFoods,
                severity: 'info'
            });
        }

        return {
            patterns,
            insights,
            topEatingHours,
            topFoods
        };
    }

    // Workout Analysis
    analyzeWorkoutProgress(event) {
        const recentWorkouts = this.getRecentWorkoutData(14); // Last 14 days
        const insights = [];

        // Analyze workout frequency
        const frequencyAnalysis = this.analyzeWorkoutFrequency(recentWorkouts);
        if (frequencyAnalysis.recommendation) {
            insights.push({
                type: 'workout_frequency',
                message: frequencyAnalysis.message,
                recommendation: frequencyAnalysis.recommendation,
                data: frequencyAnalysis
            });
        }

        // Analyze workout variety
        const varietyAnalysis = this.analyzeWorkoutVariety(recentWorkouts);
        if (varietyAnalysis.suggestion) {
            insights.push({
                type: 'workout_variety',
                message: varietyAnalysis.message,
                suggestion: varietyAnalysis.suggestion,
                data: varietyAnalysis
            });
        }

        // Analyze progress trends
        const progressAnalysis = this.analyzeWorkoutProgress(recentWorkouts);
        if (progressAnalysis.trends.length > 0) {
            insights.push({
                type: 'workout_progress',
                message: 'Workout progress analysis available',
                trends: progressAnalysis.trends,
                data: progressAnalysis
            });
        }

        this.addInsights(insights);
    }

    analyzeWorkoutFrequency(workoutData) {
        const totalDays = Object.keys(workoutData).length;
        const workoutDays = Object.values(workoutData).filter(day => day.length > 0).length;
        const frequency = workoutDays / 14; // 14-day period

        let message = '';
        let recommendation = '';

        if (frequency < 0.2) { // Less than 3 days in 2 weeks
            message = 'Your workout frequency is quite low.';
            recommendation = 'Try to aim for at least 3 workout sessions per week.';
        } else if (frequency < 0.4) { // 3-5 days
            message = 'You\'re maintaining a moderate workout frequency.';
            recommendation = 'Consider adding 1-2 more sessions per week for better results.';
        } else if (frequency > 0.8) { // More than 11 days
            message = 'You\'re working out very frequently!';
            recommendation = 'Make sure to include rest days for proper recovery.';
        }

        return {
            frequency,
            workoutDays,
            totalDays,
            message,
            recommendation: recommendation ? recommendation : null
        };
    }

    analyzeWorkoutVariety(workoutData) {
        const exerciseTypes = new Set();
        let totalWorkouts = 0;

        Object.values(workoutData).forEach(dayData => {
            dayData.forEach(workout => {
                exerciseTypes.add(workout.type);
                totalWorkouts++;
            });
        });

        const varietyScore = exerciseTypes.size / Math.max(totalWorkouts / 3, 1); // Expect variety every 3 workouts

        let message = '';
        let suggestion = '';

        if (varietyScore < 0.5 && exerciseTypes.size < 3) {
            message = 'Your workouts lack variety.';
            suggestion = 'Try incorporating different types of exercises like cardio, strength training, and flexibility work.';
        } else if (varietyScore > 1.5) {
            message = 'You have great workout variety!';
        }

        return {
            varietyScore,
            exerciseTypes: Array.from(exerciseTypes),
            totalWorkouts,
            message,
            suggestion: suggestion || null
        };
    }

    // Weight Trend Analysis
    analyzeWeightTrend(event) {
        const weightHistory = this.weightHistory;
        
        if (weightHistory.length < 3) {
            return;
        }

        const recent = weightHistory.slice(-5); // Last 5 entries
        const trend = this.calculateWeightTrend(recent);
        
        const insights = [];
        
        if (Math.abs(trend.slope) > 0.1) { // Significant trend
            const direction = trend.slope > 0 ? 'gaining' : 'losing';
            const rate = Math.abs(trend.slope * 7); // Per week
            
            insights.push({
                type: 'weight_trend',
                message: `You're ${direction} weight at a rate of ${rate.toFixed(1)} kg/week.`,
                direction,
                rate,
                data: trend
            });
        }

        this.addInsights(insights);
    }

    calculateWeightTrend(weightData) {
        if (weightData.length < 2) return { slope: 0 };

        // Simple linear regression
        const n = weightData.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

        weightData.forEach((point, index) => {
            const x = index;
            const y = point.weight;
            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumXX += x * x;
        });

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        return { slope, intercept, dataPoints: weightData.length };
    }

    // Goal Achievement Analysis
    analyzeGoalAchievements(event) {
        const goalHistory = JSON.parse(localStorage.getItem('goalHistory') || '[]');
        const recentAchievements = goalHistory.filter(goal => {
            const goalDate = new Date(goal.achievedAt);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return goalDate >= weekAgo;
        });

        if (recentAchievements.length >= 3) {
            this.addInsights([{
                type: 'goal_momentum',
                message: `You're on fire! ${recentAchievements.length} goals achieved this week!`,
                achievements: recentAchievements,
                severity: 'success'
            }]);
        }
    }

    // Comprehensive Dashboard Analytics
    generateDashboardInsights() {
        const today = new Date().toDateString();
        const insights = {
            summary: this.generateDailySummary(today),
            trends: this.generateTrendAnalysis(),
            recommendations: this.generateRecommendations(),
            achievements: this.getRecentAchievements(),
            predictions: this.generatePredictions()
        };

        return insights;
    }

    generateDailySummary(date) {
        const foodLog = this.foodLog[date] || [];
        const workoutLog = this.workoutLog[date] || [];
        const steps = this.stepsData[date] || 0;

        const totalCaloriesIn = foodLog.reduce((sum, item) => sum + (item.calories || 0), 0);
        const totalCaloriesOut = workoutLog.reduce((sum, item) => sum + (item.calories || 0), 0) + 
                                Math.round(steps * 0.04);

        return {
            date,
            caloriesIn: totalCaloriesIn,
            caloriesOut: totalCaloriesOut,
            netCalories: totalCaloriesIn - totalCaloriesOut,
            steps,
            workouts: workoutLog.length,
            meals: foodLog.length
        };
    }

    generateTrendAnalysis() {
        const last7Days = this.getLast7DaysData();
        
        return {
            caloriesTrend: this.calculateTrend(last7Days.map(day => day.caloriesIn)),
            activityTrend: this.calculateTrend(last7Days.map(day => day.caloriesOut)),
            stepsTrend: this.calculateTrend(last7Days.map(day => day.steps)),
            consistencyScore: this.calculateConsistencyScore(last7Days)
        };
    }

    getLast7DaysData() {
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toDateString();
            data.push(this.generateDailySummary(dateString));
        }
        return data;
    }

    calculateTrend(values) {
        if (values.length < 2) return 0;
        
        const n = values.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

        values.forEach((value, index) => {
            sumX += index;
            sumY += value;
            sumXY += index * value;
            sumXX += index * index;
        });

        return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX) || 0;
    }

    calculateConsistencyScore(data) {
        const workoutDays = data.filter(day => day.workouts > 0).length;
        const mealLogDays = data.filter(day => day.meals > 0).length;
        const activeDays = data.filter(day => day.steps > 1000).length;

        return {
            workout: workoutDays / 7,
            nutrition: mealLogDays / 7,
            activity: activeDays / 7,
            overall: (workoutDays + mealLogDays + activeDays) / 21
        };
    }

    generateRecommendations() {
        const recommendations = [];
        const recentData = this.getLast7DaysData();
        const avgCaloriesIn = recentData.reduce((sum, day) => sum + day.caloriesIn, 0) / 7;
        const avgCaloriesOut = recentData.reduce((sum, day) => sum + day.caloriesOut, 0) / 7;
        const avgSteps = recentData.reduce((sum, day) => sum + day.steps, 0) / 7;

        // Calorie balance recommendations
        if (avgCaloriesIn > avgCaloriesOut + 500) {
            recommendations.push({
                type: 'calorie_balance',
                priority: 'high',
                message: 'Your calorie intake significantly exceeds your burn rate.',
                action: 'Consider reducing portion sizes or increasing physical activity.'
            });
        }

        // Activity recommendations
        if (avgSteps < 8000) {
            recommendations.push({
                type: 'activity',
                priority: 'medium',
                message: 'Your daily step count is below recommended levels.',
                action: 'Try to walk an additional 10-15 minutes daily.'
            });
        }

        // Consistency recommendations
        const consistency = this.calculateConsistencyScore(recentData);
        if (consistency.overall < 0.5) {
            recommendations.push({
                type: 'consistency',
                priority: 'high',
                message: 'Your tracking consistency could be improved.',
                action: 'Set daily reminders to log your food and activities.'
            });
        }

        return recommendations;
    }

    getRecentAchievements() {
        const achievements = JSON.parse(localStorage.getItem('achievements') || '[]');
        return achievements
            .filter(achievement => {
                const achievedDate = new Date(achievement.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return achievedDate >= weekAgo;
            })
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    generatePredictions() {
        const weightHistory = this.weightHistory;
        const recentData = this.getLast7DaysData();
        
        const predictions = {};

        // Weight prediction
        if (weightHistory.length >= 5) {
            const trend = this.calculateWeightTrend(weightHistory.slice(-5));
            const currentWeight = weightHistory[weightHistory.length - 1].weight;
            predictions.weightIn30Days = currentWeight + (trend.slope * 30);
        }

        // Goal achievement prediction
        const avgCalorieDeficit = recentData.reduce((sum, day) => sum + (day.caloriesOut - day.caloriesIn), 0) / 7;
        if (avgCalorieDeficit > 0) {
            predictions.weightLossRate = (avgCalorieDeficit * 7) / 3500; // 3500 calories per pound
        }

        return predictions;
    }

    // Helper methods
    getRecentFoodData(days) {
        const data = {};
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toDateString();
            data[dateString] = this.foodLog[dateString] || [];
        }
        return data;
    }

    getRecentWorkoutData(days) {
        const data = {};
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toDateString();
            data[dateString] = this.workoutLog[dateString] || [];
        }
        return data;
    }

    calculateDailyCalories(foodData) {
        return Object.entries(foodData).map(([date, items]) => ({
            date,
            calories: items.reduce((sum, item) => sum + (item.calories || 0), 0)
        }));
    }

    addInsights(insights) {
        insights.forEach(insight => {
            insight.id = this.generateId();
            insight.timestamp = new Date().toISOString();
            this.insights.unshift(insight);
        });

        // Keep only recent insights
        if (this.insights.length > 50) {
            this.insights.splice(50);
        }

        // Store insights
        localStorage.setItem('analyticsInsights', JSON.stringify(this.insights));

        // Trigger UI update if callback exists
        if (window.updateInsightsDisplay) {
            window.updateInsightsDisplay(insights);
        }
    }

    getInsights() {
        return this.insights;
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Export data for external analysis
    exportAnalyticsData() {
        return {
            insights: this.insights,
            summary: this.generateDashboardInsights(),
            rawData: {
                foodLog: this.foodLog,
                workoutLog: this.workoutLog,
                stepsData: this.stepsData,
                weightHistory: this.weightHistory
            },
            exportDate: new Date().toISOString()
        };
    }
}

// Initialize and export
window.analyticsEngine = new AnalyticsEngine();
window.AnalyticsEngine = AnalyticsEngine;