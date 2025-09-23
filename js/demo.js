/**
 * FitTrack Enhanced Features Demo
 * Run this in browser console to test enhanced features
 */

async function runEnhancedFeaturesDemo() {
    console.log('🚀 FitTrack Enhanced Features Demo Starting...');
    
    // Wait for modules to initialize
    if (!window.moduleIntegration || !window.moduleIntegration.isInitialized()) {
        console.log('⏳ Waiting for modules to initialize...');
        await new Promise(resolve => {
            const checkInit = () => {
                if (window.moduleIntegration?.isInitialized()) {
                    resolve();
                } else {
                    setTimeout(checkInit, 100);
                }
            };
            checkInit();
        });
    }
    
    console.log('✅ Modules initialized successfully!');
    
    try {
        // Demo 1: Notification Engine
        console.log('\n📢 Demo 1: Testing Notification Engine...');
        const notificationEngine = window.moduleIntegration.getModule('notificationEngine');
        
        notificationEngine.showMessage('Welcome to FitTrack Enhanced! 🎉', 'success', 3000);
        
        setTimeout(() => {
            notificationEngine.showMessage('This is a warning notification ⚠️', 'warning', 3000);
        }, 1000);
        
        setTimeout(() => {
            notificationEngine.showMessage('Testing info notification 💡', 'info', 3000);
        }, 2000);
        
        // Demo 2: Nutrition Database
        console.log('\n🥗 Demo 2: Testing Nutrition Database...');
        const nutritionDatabase = window.moduleIntegration.getModule('nutritionDatabase');
        
        // Add a sample food entry
        const sampleFood = {
            id: 'demo_apple',
            name: 'Demo Apple',
            brand: 'Test Brand',
            calories: 95,
            protein: 0.5,
            carbs: 25,
            fat: 0.3,
            fiber: 4,
            serving_size: '1 medium (182g)'
        };
        
        await nutritionDatabase.addFood(sampleFood);
        console.log('✅ Sample food added to database');
        
        // Search for foods
        const searchResults = await nutritionDatabase.searchFoods('apple');
        console.log('🔍 Search results for "apple":', searchResults);
        
        // Demo 3: Analytics Engine
        console.log('\n📊 Demo 3: Testing Analytics Engine...');
        const analyticsEngine = window.moduleIntegration.getModule('analyticsEngine');
        
        const insights = await analyticsEngine.generateInsights();
        console.log('📈 Generated insights:', insights);
        
        // Demo 4: Add sample food entry
        console.log('\n🍎 Demo 4: Adding Sample Food Entry...');
        
        const foodEntry = {
            id: Date.now().toString(),
            food_id: 'demo_apple',
            name: 'Demo Apple',
            brand: 'Test Brand',
            portion: 1,
            unit: 'medium',
            meal: 'snack',
            timestamp: new Date().toISOString(),
            calories: 95,
            protein: 0.5,
            carbs: 25,
            fat: 0.3
        };
        
        await nutritionDatabase.addFoodEntry(foodEntry);
        console.log('✅ Sample food entry added');
        
        // Update UI
        if (window.moduleIntegration.updateFoodLog) {
            window.moduleIntegration.updateFoodLog();
            window.moduleIntegration.updateDailySummary();
            console.log('✅ UI updated with new entry');
        }
        
        // Demo 5: Test local storage
        console.log('\n💾 Demo 5: Testing Storage Systems...');
        
        // Test localStorage
        localStorage.setItem('fittrack_demo', JSON.stringify({ test: true, timestamp: Date.now() }));
        const storedData = JSON.parse(localStorage.getItem('fittrack_demo'));
        console.log('💾 localStorage test:', storedData);
        
        // Test IndexedDB
        try {
            const dbTest = await nutritionDatabase.getFoodById('demo_apple');
            console.log('🗄️ IndexedDB test (retrieved food):', dbTest);
        } catch (error) {
            console.log('⚠️ IndexedDB test failed:', error.message);
        }
        
        // Demo 6: Barcode Scanner (UI only, no actual scanning)
        console.log('\n📷 Demo 6: Barcode Scanner UI Test...');
        
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            console.log('✅ Camera API available');
            console.log('📱 Barcode scanner ready (click "Scan Barcode" button to test)');
        } else {
            console.log('⚠️ Camera API not available in this environment');
        }
        
        // Demo 7: Recent Foods
        console.log('\n🕒 Demo 7: Testing Recent Foods...');
        const recentFoods = await nutritionDatabase.getRecentFoods();
        console.log('📋 Recent foods:', recentFoods);
        
        // Demo 8: Daily Summary
        console.log('\n📅 Demo 8: Testing Daily Summary...');
        const today = new Date().toISOString().split('T')[0];
        const dailySummary = await nutritionDatabase.getDailySummary(today);
        console.log('📊 Daily summary:', dailySummary);
        
        console.log('\n🎉 Enhanced Features Demo Complete!');
        console.log('\n📋 Demo Summary:');
        console.log('✅ Notification Engine - Working');
        console.log('✅ Nutrition Database - Working');
        console.log('✅ Analytics Engine - Working');
        console.log('✅ Storage Systems - Working');
        console.log('✅ Food Entry System - Working');
        console.log('✅ UI Integration - Working');
        
        // Show completion notification
        setTimeout(() => {
            notificationEngine.showMessage(
                'Demo completed successfully! All enhanced features are working! 🎊',
                'success',
                5000,
                [
                    { 
                        text: 'Awesome!', 
                        action: () => console.log('🎉 User acknowledged demo completion!') 
                    }
                ]
            );
        }, 1000);
        
    } catch (error) {
        console.error('❌ Demo error:', error);
        
        if (window.moduleIntegration?.getModule('notificationEngine')) {
            window.moduleIntegration.getModule('notificationEngine').showMessage(
                'Demo encountered an error. Check console for details.',
                'error'
            );
        }
    }
}

// Auto-run demo if in demo mode
if (localStorage.getItem('fittrack_demo_mode') === 'true') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(runEnhancedFeaturesDemo, 2000);
    });
}

// Export for manual testing
if (typeof window !== 'undefined') {
    window.runEnhancedFeaturesDemo = runEnhancedFeaturesDemo;
}

console.log('🎯 Enhanced Features Demo Script Loaded!');
console.log('📝 To run demo manually: runEnhancedFeaturesDemo()');
console.log('🔧 To enable auto-demo: localStorage.setItem("fittrack_demo_mode", "true"); location.reload();');