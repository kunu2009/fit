// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => console.log('ServiceWorker registered'))
            .catch(err => console.log('ServiceWorker registration failed'));
    });
}

// App State
const app = {
    currentTab: 'dashboard',
    theme: localStorage.getItem('theme') || 'light',
    userWeight: localStorage.getItem('userWeight') || 70, // kg
    stepCount: 0,
    isTrackingSteps: false,
    stepCalibration: 0.02, // Sensitivity for step detection
    lastAcceleration: { x: 0, y: 0, z: 0 },
    
    // User profile data
    userProfile: {
        name: localStorage.getItem('userName') || '',
        age: parseInt(localStorage.getItem('userAge')) || 25,
        gender: localStorage.getItem('userGender') || '',
        height: parseInt(localStorage.getItem('userHeight')) || 170,
        weight: parseFloat(localStorage.getItem('userWeight')) || 70,
        activityLevel: localStorage.getItem('userActivity') || 'moderate'
    },
    
    // Gemini API configuration
    geminiApiKey: 'AIzaSyB_CG6i5N688hhov17PLLbkZfJfFN218dM',
    geminiApiUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
    
    // Enhanced food database (calories per 100g)
    foodDatabase: {
        'rice': 130,
        'apple': 52,
        'banana': 89,
        'egg': 155,
        'chicken': 239,
        'bread': 265,
        'milk': 42,
        'cheese': 402,
        'potato': 77,
        'pasta': 131,
        'beef': 250,
        'fish': 206,
        'yogurt': 59,
        'orange': 47,
        'tomato': 18,
        'lettuce': 15,
        'carrot': 41,
        'broccoli': 34,
        'pizza': 266,
        'burger': 295,
        'chicken breast': 165,
        'salmon': 208,
        'avocado': 160,
        'quinoa': 120,
        'oatmeal': 68,
        'spinach': 23,
        'sweet potato': 86,
        'almonds': 579,
        'greek yogurt': 59,
        'brown rice': 111,
        'tuna': 144,
        'turkey': 135,
        'cottage cheese': 98,
        'cucumber': 16,
        'bell pepper': 31,
        'strawberries': 32,
        'blueberries': 57,
        'grapes': 69,
        'watermelon': 30,
        'pineapple': 50,
        'mango': 60,
        'kiwi': 61,
        'pear': 57,
        'peach': 39,
        'plum': 46
    },
    
    // Exercise tutorials and instructions
    exerciseTutorials: {
        'pushups': {
            name: 'Push-ups',
            difficulty: 'Beginner',
            duration: '30 seconds',
            calories: 8,
            instructions: [
                'Start in a plank position with hands shoulder-width apart',
                'Keep your body in a straight line from head to heels',
                'Lower your chest to the ground by bending your elbows',
                'Push back up to the starting position',
                'Keep core engaged throughout the movement'
            ],
            tips: [
                'Keep your neck neutral, don\'t crane your head up',
                'If too difficult, do knee push-ups instead',
                'Focus on controlled movement, not speed'
            ],
            muscles: ['Chest', 'Shoulders', 'Triceps', 'Core']
        },
        'pullups': {
            name: 'Pull-ups',
            difficulty: 'Advanced',
            duration: '30 seconds',
            calories: 8,
            instructions: [
                'Hang from a pull-up bar with palms facing away',
                'Grip should be slightly wider than shoulder-width',
                'Pull your body up until your chin clears the bar',
                'Lower yourself back down with control',
                'Keep legs straight and avoid swinging'
            ],
            tips: [
                'Use an assisted pull-up machine if needed',
                'Engage your lats and back muscles',
                'Don\'t use momentum to swing up'
            ],
            muscles: ['Lats', 'Biceps', 'Rhomboids', 'Core']
        },
        'squats': {
            name: 'Squats',
            difficulty: 'Beginner',
            duration: '45 seconds',
            calories: 5,
            instructions: [
                'Stand with feet shoulder-width apart',
                'Keep your chest up and core engaged',
                'Lower down as if sitting back into a chair',
                'Go down until thighs are parallel to the ground',
                'Push through your heels to return to standing'
            ],
            tips: [
                'Keep knees in line with your toes',
                'Don\'t let knees cave inward',
                'Weight should be on your heels, not toes'
            ],
            muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Core']
        },
        'running': {
            name: 'Running',
            difficulty: 'Intermediate',
            duration: '20 minutes',
            calories: 9.8,
            instructions: [
                'Start with a 5-minute warm-up walk',
                'Maintain an upright posture with slight forward lean',
                'Land on the middle of your feet, not your heels',
                'Keep arms at 90-degree angle, swinging naturally',
                'Breathe rhythmically - try 3:3 pattern (3 steps in, 3 steps out)'
            ],
            tips: [
                'Start slow and gradually increase pace',
                'Focus on cadence - aim for 170-180 steps per minute',
                'Listen to your body and take rest days'
            ],
            muscles: ['Legs', 'Glutes', 'Core', 'Cardiovascular']
        },
        'planks': {
            name: 'Planks',
            difficulty: 'Beginner',
            duration: '60 seconds',
            calories: 4,
            instructions: [
                'Start in push-up position on forearms',
                'Keep body in straight line from head to heels',
                'Engage core muscles and hold position',
                'Breathe normally, don\'t hold your breath',
                'Keep hips level, don\'t let them sag or pike up'
            ],
            tips: [
                'Start with shorter holds and build up time',
                'Focus on quality over duration',
                'Keep shoulders directly over elbows'
            ],
            muscles: ['Core', 'Shoulders', 'Glutes', 'Back']
        },
        'burpees': {
            name: 'Burpees',
            difficulty: 'Advanced',
            duration: '30 seconds',
            calories: 10,
            instructions: [
                'Start standing with feet shoulder-width apart',
                'Drop into a squat and place hands on ground',
                'Jump feet back into plank position',
                'Do a push-up (optional for beginners)',
                'Jump feet back to squat position',
                'Explode up with arms overhead'
            ],
            tips: [
                'Modify by stepping back instead of jumping',
                'Keep core tight throughout movement',
                'Land softly to protect joints'
            ],
            muscles: ['Full Body', 'Cardiovascular']
        }
    },
    
    // Workout routine templates
    routineTemplates: {
        beginner: {
            name: 'Beginner Routine',
            duration: 20,
            exercises: [
                { exercise: 'squats', reps: 10, sets: 2 },
                { exercise: 'pushups', reps: 5, sets: 2 },
                { exercise: 'planks', duration: 30, sets: 2 },
                { exercise: 'running', duration: 5, sets: 1 }
            ]
        },
        intermediate: {
            name: 'Intermediate Routine',
            duration: 30,
            exercises: [
                { exercise: 'squats', reps: 15, sets: 3 },
                { exercise: 'pushups', reps: 10, sets: 3 },
                { exercise: 'planks', duration: 45, sets: 3 },
                { exercise: 'burpees', reps: 5, sets: 2 },
                { exercise: 'running', duration: 10, sets: 1 }
            ]
        },
        advanced: {
            name: 'Advanced Routine',
            duration: 45,
            exercises: [
                { exercise: 'squats', reps: 20, sets: 4 },
                { exercise: 'pushups', reps: 15, sets: 4 },
                { exercise: 'pullups', reps: 8, sets: 3 },
                { exercise: 'planks', duration: 60, sets: 3 },
                { exercise: 'burpees', reps: 10, sets: 3 },
                { exercise: 'running', duration: 15, sets: 1 }
            ]
        },
        cardio: {
            name: 'Cardio Focus',
            duration: 35,
            exercises: [
                { exercise: 'running', duration: 20, sets: 1 },
                { exercise: 'burpees', reps: 8, sets: 4 },
                { exercise: 'squats', reps: 20, sets: 3 },
                { exercise: 'planks', duration: 45, sets: 2 }
            ]
        },
        strength: {
            name: 'Strength Focus',
            duration: 40,
            exercises: [
                { exercise: 'pushups', reps: 12, sets: 4 },
                { exercise: 'pullups', reps: 6, sets: 4 },
                { exercise: 'squats', reps: 15, sets: 4 },
                { exercise: 'planks', duration: 60, sets: 3 }
            ]
        }
    },
    
    // MET values for exercises
    metValues: {
        'pushups': 8,
        'pullups': 8,
        'squats': 5,
        'running': 9.8
    }
};

// User Profile Management Functions
function initializeUserProfile() {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        app.userProfile = { ...app.userProfile, ...profile };
    }
    updateProfileDisplay();
}

function saveUserProfile() {
    const name = document.getElementById('userName').value.trim();
    const age = parseInt(document.getElementById('userAge').value);
    const gender = document.getElementById('userGender').value;
    const height = parseFloat(document.getElementById('userHeight').value);
    const weight = parseFloat(document.getElementById('userWeight').value);
    const activityLevel = document.getElementById('activityLevel').value;

    if (!name || !age || !height || !weight) {
        alert('Please fill in all required fields');
        return;
    }

    app.userProfile = {
        name,
        age,
        gender,
        height, // in cm
        weight, // in kg
        activityLevel,
        lastUpdated: new Date().toISOString()
    };

    localStorage.setItem('userProfile', JSON.stringify(app.userProfile));
    updateProfileDisplay();
    alert('Profile saved successfully!');
}

function calculateBMI() {
    if (!app.userProfile.height || !app.userProfile.weight) return null;
    const heightInMeters = app.userProfile.height / 100;
    return (app.userProfile.weight / (heightInMeters * heightInMeters)).toFixed(1);
}

function getBMICategory(bmi) {
    if (bmi < 18.5) return { category: 'Underweight', color: '#3498db' };
    if (bmi < 25) return { category: 'Normal', color: '#2ecc71' };
    if (bmi < 30) return { category: 'Overweight', color: '#f39c12' };
    return { category: 'Obese', color: '#e74c3c' };
}

function calculateBMR() {
    if (!app.userProfile.age || !app.userProfile.height || !app.userProfile.weight || !app.userProfile.gender) {
        return null;
    }

    let bmr;
    if (app.userProfile.gender === 'male') {
        // Mifflin-St Jeor Equation for men
        bmr = 10 * app.userProfile.weight + 6.25 * app.userProfile.height - 5 * app.userProfile.age + 5;
    } else {
        // Mifflin-St Jeor Equation for women
        bmr = 10 * app.userProfile.weight + 6.25 * app.userProfile.height - 5 * app.userProfile.age - 161;
    }

    return Math.round(bmr);
}

function calculateTDEE() {
    const bmr = calculateBMR();
    if (!bmr) return null;

    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        veryActive: 1.9
    };

    return Math.round(bmr * activityMultipliers[app.userProfile.activityLevel]);
}

function updateProfileDisplay() {
    // Update BMI display
    const bmi = calculateBMI();
    const bmiElement = document.getElementById('bmiValue');
    const bmiCategoryElement = document.getElementById('bmiCategory');
    
    if (bmi && bmiElement && bmiCategoryElement) {
        bmiElement.textContent = bmi;
        const bmiInfo = getBMICategory(parseFloat(bmi));
        bmiCategoryElement.textContent = bmiInfo.category;
        bmiCategoryElement.style.color = bmiInfo.color;
    }

    // Update BMR display
    const bmr = calculateBMR();
    const bmrElement = document.getElementById('bmrValue');
    if (bmr && bmrElement) {
        bmrElement.textContent = `${bmr} calories/day`;
    }

    // Update TDEE display
    const tdee = calculateTDEE();
    const tdeeElement = document.getElementById('tdeeValue');
    if (tdee && tdeeElement) {
        tdeeElement.textContent = `${tdee} calories/day`;
    }

    // Fill form fields if profile exists
    if (app.userProfile.name && document.getElementById('userName')) {
        document.getElementById('userName').value = app.userProfile.name || '';
        document.getElementById('userAge').value = app.userProfile.age || '';
        document.getElementById('userGender').value = app.userProfile.gender || '';
        document.getElementById('userHeight').value = app.userProfile.height || '';
        document.getElementById('userWeight').value = app.userProfile.weight || '';
        document.getElementById('activityLevel').value = app.userProfile.activityLevel || 'moderate';
    }
}

// Exercise Tutorial Functions
function showExerciseTutorial(exerciseKey) {
    const exercise = app.exerciseTutorials[exerciseKey];
    if (!exercise) return;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>${exercise.name}</h2>
            <div class="exercise-info">
                <p><strong>Difficulty:</strong> ${exercise.difficulty}</p>
                <p><strong>Duration:</strong> ${exercise.duration}</p>
                <p><strong>Calories:</strong> ~${exercise.calories} per set</p>
                <p><strong>Target Muscles:</strong> ${exercise.muscles.join(', ')}</p>
            </div>
            <h3>Instructions:</h3>
            <ol>
                ${exercise.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
            </ol>
            <h3>Tips:</h3>
            <ul>
                ${exercise.tips.map(tip => `<li>${tip}</li>`).join('')}
            </ul>
        </div>
    `;
    document.body.appendChild(modal);
}

function populateExerciseTutorials() {
    const tutorialsGrid = document.getElementById('exerciseTutorials');
    if (!tutorialsGrid) return;

    tutorialsGrid.innerHTML = '';
    Object.keys(app.exerciseTutorials).forEach(key => {
        const exercise = app.exerciseTutorials[key];
        const exerciseCard = document.createElement('div');
        exerciseCard.className = 'exercise-card';
        exerciseCard.innerHTML = `
            <h3>${exercise.name}</h3>
            <p class="difficulty ${exercise.difficulty.toLowerCase()}">${exercise.difficulty}</p>
            <p>${exercise.duration} • ${exercise.calories} cal</p>
            <button onclick="showExerciseTutorial('${key}')">View Tutorial</button>
        `;
        tutorialsGrid.appendChild(exerciseCard);
    });
}

// Routine Management Functions
function populateRoutineTemplates() {
    const routineSelect = document.getElementById('routineTemplate');
    if (!routineSelect) return;

    routineSelect.innerHTML = '<option value="">Select a template...</option>';
    Object.keys(app.routineTemplates).forEach(key => {
        const routine = app.routineTemplates[key];
        const option = document.createElement('option');
        option.value = key;
        option.textContent = `${routine.name} (${routine.duration} min)`;
        routineSelect.appendChild(option);
    });
}

function addRoutineFromTemplate() {
    const templateKey = document.getElementById('routineTemplate').value;
    if (!templateKey) return;

    const template = app.routineTemplates[templateKey];
    const routineList = document.getElementById('dailyRoutines');
    
    const routineItem = document.createElement('div');
    routineItem.className = 'routine-item';
    routineItem.innerHTML = `
        <h4>${template.name}</h4>
        <p>Duration: ${template.duration} minutes</p>
        <div class="exercise-checklist">
            ${template.exercises.map((ex, index) => `
                <div class="exercise-check">
                    <input type="checkbox" id="ex-${templateKey}-${index}">
                    <label for="ex-${templateKey}-${index}">
                        ${app.exerciseTutorials[ex.exercise]?.name || ex.exercise} - 
                        ${ex.reps ? `${ex.reps} reps` : `${ex.duration} min`} 
                        ${ex.sets ? `x ${ex.sets} sets` : ''}
                    </label>
                </div>
            `).join('')}
        </div>
        <button onclick="this.parentElement.remove()" class="remove-routine">Remove</button>
    `;
    routineList.appendChild(routineItem);
    
    // Reset template selector
    document.getElementById('routineTemplate').value = '';
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeNavigation();
    initializeFoodLog();
    initializeWorkoutLog();
    initializeStepsTracker();
    initializeProgress();
    initializeHistory();
    initializePWA();
    initializeUserProfile();
    populateExerciseTutorials();
    populateRoutineTemplates();
    updateDashboard();
    loadDataFromStorage();
    checkMidnightReset();
});

// Theme Management
function initializeTheme() {
    document.body.setAttribute('data-theme', app.theme);
    
    document.getElementById('themeToggle').addEventListener('click', () => {
        app.theme = app.theme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', app.theme);
        localStorage.setItem('theme', app.theme);
        document.getElementById('themeToggle').textContent = app.theme === 'light' ? '🌙' : '☀️';
    });
}

// Navigation
function initializeNavigation() {
    // Bottom navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;
            switchTab(tab);
        });
    });
    
    // Quick action buttons
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);
        });
    });
}

function switchTab(tabName) {
    // Update active tab
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.tab === tabName) {
            item.classList.add('active');
        }
    });
    
    app.currentTab = tabName;
    
    // Update specific tab data
    if (tabName === 'progress') {
        updateProgressChart();
    } else if (tabName === 'history') {
        displayHistory('today');
        updateHistorySummary();
    }
}

// Food Log
function initializeFoodLog() {
    const cameraBtn = document.getElementById('cameraBtn');
    const captureBtn = document.getElementById('captureBtn');
    const video = document.getElementById('foodVideo');
    const canvas = document.getElementById('foodCanvas');
    const photo = document.getElementById('foodPhoto');
    const cameraStatus = document.getElementById('cameraStatus');
    let stream = null;
    
    // Update camera status
    function updateCameraStatus(message, isError = false) {
        cameraStatus.textContent = message;
        cameraStatus.style.color = isError ? 'var(--danger-color)' : 'var(--text-color)';
        console.log('Camera status:', message);
    }
    
    // Check initial camera availability
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        updateCameraStatus('❌ Camera not supported in this browser', true);
    } else if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        updateCameraStatus('⚠️ Camera requires HTTPS. Use https:// in URL or localhost', true);
    }
    
    // Camera functionality with enhanced error handling
    cameraBtn.addEventListener('click', async () => {
        console.log('Camera button clicked');
        updateCameraStatus('🔄 Requesting camera access...');
        
        // Check if mediaDevices API is available
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            updateCameraStatus('❌ Camera API not supported', true);
            alert('Camera API not supported in this browser. Please use Chrome, Firefox, or Safari.');
            return;
        }
        
        try {
            console.log('Requesting camera access...');
            
            // Request camera permission with fallback options
            const constraints = {
                video: {
                    facingMode: { ideal: 'environment' }, // Prefer back camera
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            
            stream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('Camera access granted');
            updateCameraStatus('✅ Camera active - Position your food and click Capture');
            
            video.srcObject = stream;
            
            // Wait for video to be ready
            video.onloadedmetadata = () => {
                video.play();
                console.log('Video stream started');
            };
            
            video.classList.remove('hidden');
            captureBtn.classList.remove('hidden');
            cameraBtn.classList.add('hidden');
            
        } catch (err) {
            console.error('Camera error:', err);
            
            let errorMessage = 'Camera access failed. ';
            let statusMessage = '❌ Camera access failed';
            
            if (err.name === 'NotAllowedError') {
                errorMessage += 'Please allow camera permissions in your browser settings.';
                statusMessage += ' - Permission denied';
            } else if (err.name === 'NotFoundError') {
                errorMessage += 'No camera found on this device.';
                statusMessage += ' - No camera found';
            } else if (err.name === 'NotSupportedError') {
                errorMessage += 'Camera not supported on this device.';
                statusMessage += ' - Not supported';
            } else if (err.name === 'NotReadableError') {
                errorMessage += 'Camera is being used by another application.';
                statusMessage += ' - Camera in use';
            } else if (err.name === 'SecurityError') {
                errorMessage += 'Camera access requires HTTPS. Try using https:// in the URL.';
                statusMessage += ' - Requires HTTPS';
            } else {
                errorMessage += `Error: ${err.message}`;
                statusMessage += ` - ${err.message}`;
            }
            
            updateCameraStatus(statusMessage, true);
            alert(errorMessage + '\n\nYou can still add food manually below.');
        }
    });
    
    captureBtn.addEventListener('click', async () => {
        console.log('Capture button clicked');
        updateCameraStatus('📸 Capturing photo...');
        
        try {
            // Ensure video is ready
            if (video.videoWidth === 0 || video.videoHeight === 0) {
                updateCameraStatus('⚠️ Video not ready', true);
                alert('Video not ready. Please wait a moment and try again.');
                return;
            }
            
            // Set canvas size to match video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            // Draw the video frame to canvas
            const context = canvas.getContext('2d');
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Convert to data URL with good quality
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            console.log('Photo captured, data URL length:', dataUrl.length);
            
            // Display the captured photo
            photo.src = dataUrl;
            photo.classList.remove('hidden');
            
            // Stop camera stream
            if (stream) {
                stream.getTracks().forEach(track => {
                    track.stop();
                    console.log('Camera track stopped');
                });
                stream = null;
            }
            
            // Hide camera UI
            video.classList.add('hidden');
            captureBtn.classList.add('hidden');
            cameraBtn.classList.remove('hidden');
            
            updateCameraStatus('🤖 AI analyzing your food...');
            
            // Start AI food recognition immediately
            console.log('Starting AI food recognition...');
            await analyzeFood(dataUrl);
            
            updateCameraStatus('✅ Analysis complete! Review the results below.');
            
        } catch (error) {
            console.error('Capture error:', error);
            updateCameraStatus('❌ Capture failed', true);
            alert('Failed to capture photo. Please try again.');
        }
    });
    
    // Add food manually
    document.getElementById('addFoodBtn').addEventListener('click', () => {
        const foodName = document.getElementById('foodName').value.toLowerCase().trim();
        const portion = parseFloat(document.getElementById('foodPortion').value) || 100;
        
        if (!foodName) {
            alert('Please enter a food name');
            return;
        }
        
        const calories = calculateFoodCalories(foodName, portion);
        addFoodItem(foodName, portion, calories);
        
        // Clear inputs
        document.getElementById('foodName').value = '';
        document.getElementById('foodPortion').value = '';
        photo.classList.add('hidden');
    });
}

// AI Food Analysis Function
async function analyzeFood(dataUrl) {
    const foodNameInput = document.getElementById('foodName');
    const foodPortionInput = document.getElementById('foodPortion');
    const originalPlaceholder = foodNameInput.placeholder;
    
    try {
        // Show analysis status
        foodNameInput.placeholder = '🤖 AI is analyzing your food...';
        foodNameInput.disabled = true;
        foodPortionInput.disabled = true;
        
        console.log('Calling Gemini API for food recognition...');
        const detectedFood = await recognizeFoodWithGemini(dataUrl);
        
        if (detectedFood && detectedFood.name) {
            console.log('Food detected:', detectedFood);
            
            // Fill in the detected information
            foodNameInput.value = detectedFood.name;
            foodPortionInput.value = detectedFood.estimatedPortion || 100;
            
            // Calculate calories for the detected food
            const calories = calculateFoodCalories(detectedFood.name, detectedFood.estimatedPortion || 100);
            
            // Show success message with confidence if available
            const confidenceText = detectedFood.confidence ? ` (${detectedFood.confidence}% confidence)` : '';
            const calorieText = ` - Estimated ${calories} calories`;
            
            alert(`✅ Food Detected: ${detectedFood.name}${confidenceText}${calorieText}\n\nYou can adjust the portion size if needed, then click "Add Food".`);
            
        } else {
            console.log('No food detected');
            alert('❌ Could not identify the food in the image.\n\nPlease enter the food name manually below.');
        }
        
    } catch (error) {
        console.error('AI food analysis error:', error);
        
        let errorMessage = '⚠️ Food recognition failed. ';
        if (error.message.includes('API request failed')) {
            errorMessage += 'There was an issue connecting to the AI service. Please check your internet connection.';
        } else if (error.message.includes('quota')) {
            errorMessage += 'AI service quota exceeded. Please try again later.';
        } else {
            errorMessage += 'Please enter the food information manually.';
        }
        
        alert(errorMessage + '\n\nYou can still add food manually below.');
        
    } finally {
        // Restore inputs
        foodNameInput.placeholder = originalPlaceholder;
        foodNameInput.disabled = false;
        foodPortionInput.disabled = false;
        
        // Focus on the food name input for manual entry
        foodNameInput.focus();
    }
}

// Gemini API food recognition
async function recognizeFoodWithGemini(imageDataUrl) {
    try {
        console.log('Processing image for Gemini API...');
        
        // Validate image data
        if (!imageDataUrl || !imageDataUrl.startsWith('data:image/')) {
            throw new Error('Invalid image data');
        }
        
        // Convert data URL to base64
        const base64Image = imageDataUrl.split(',')[1];
        if (!base64Image) {
            throw new Error('Could not extract image data');
        }
        
        console.log('Image data processed, calling Gemini API...');
        
        const prompt = `You are a nutrition expert analyzing food images. Look at this image and identify the food item.

Instructions:
1. Identify the main food item in the image
2. Estimate the portion size in grams
3. Provide your confidence level (1-100%)
4. Focus on common foods like: rice, apple, banana, egg, chicken, bread, milk, cheese, potato, pasta, beef, fish, yogurt, orange, tomato, lettuce, carrot, broccoli, pizza, burger, chicken breast, salmon, avocado, quinoa, oatmeal, spinach, sweet potato, almonds

Respond with ONLY a JSON object in this exact format:
{
    "name": "food_name_in_lowercase",
    "estimatedPortion": number_in_grams,
    "confidence": number_between_1_and_100
}

If you cannot identify the food with reasonable confidence (>30%), respond with:
{"name": null, "estimatedPortion": null, "confidence": 0}`;

        const requestBody = {
            contents: [{
                parts: [
                    { text: prompt },
                    {
                        inline_data: {
                            mime_type: "image/jpeg",
                            data: base64Image
                        }
                    }
                ]
            }],
            generationConfig: {
                temperature: 0.1,
                topK: 1,
                topP: 0.8,
                maxOutputTokens: 200
            }
        };

        console.log('Making API request to Gemini...');
        const response = await fetch(`${app.geminiApiUrl}?key=${app.geminiApiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API response error:', response.status, errorText);
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        console.log('Gemini API response:', data);
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const responseText = data.candidates[0].content.parts[0].text.trim();
            console.log('AI response text:', responseText);
            
            try {
                // Clean up the response text (remove any markdown formatting)
                const cleanedText = responseText.replace(/```json\n?|```\n?/g, '').trim();
                const result = JSON.parse(cleanedText);
                
                console.log('Parsed result:', result);
                
                if (result && result.name && result.confidence > 30) {
                    return {
                        name: result.name.toLowerCase(),
                        estimatedPortion: result.estimatedPortion || 100,
                        confidence: result.confidence
                    };
                } else {
                    console.log('Low confidence or no food detected');
                    return null;
                }
            } catch (parseError) {
                console.error('JSON parsing error:', parseError);
                console.log('Raw response:', responseText);
                
                // Try to extract food name from text if JSON parsing fails
                const foodWords = responseText.toLowerCase().match(/\b(rice|apple|banana|egg|chicken|bread|milk|cheese|potato|pasta|beef|fish|yogurt|orange|tomato|lettuce|carrot|broccoli|pizza|burger|salmon|avocado)\b/);
                if (foodWords) {
                    console.log('Extracted food word:', foodWords[0]);
                    return {
                        name: foodWords[0],
                        estimatedPortion: 100,
                        confidence: 50
                    };
                }
                
                throw new Error('Could not parse AI response');
            }
        } else {
            throw new Error('Invalid API response structure');
        }
        
    } catch (error) {
        console.error('Gemini API error:', error);
        throw error;
    }
}

function mockFoodRecognition() {
    // Fallback function - kept for compatibility
    const foods = Object.keys(app.foodDatabase);
    return foods[Math.floor(Math.random() * foods.length)];
}

function calculateFoodCalories(foodName, portion) {
    const normalizedName = foodName.toLowerCase().trim();
    
    // Direct match
    if (app.foodDatabase[normalizedName]) {
        return Math.round((app.foodDatabase[normalizedName] * portion) / 100);
    }
    
    // Partial match search
    const partialMatches = Object.keys(app.foodDatabase).filter(key => 
        key.includes(normalizedName) || normalizedName.includes(key)
    );
    
    if (partialMatches.length > 0) {
        const bestMatch = partialMatches[0];
        console.log(`Using partial match: ${normalizedName} -> ${bestMatch}`);
        return Math.round((app.foodDatabase[bestMatch] * portion) / 100);
    }
    
    // Default categories based on food type
    const defaults = {
        'meat': 200,
        'fish': 150,
        'fruit': 50,
        'vegetable': 25,
        'grain': 120,
        'dairy': 100,
        'nuts': 500,
        'oil': 800,
        'sauce': 80,
        'sweet': 300
    };
    
    // Try to categorize unknown food
    const meatWords = ['meat', 'beef', 'pork', 'lamb', 'chicken', 'turkey', 'duck'];
    const fishWords = ['fish', 'salmon', 'tuna', 'cod', 'mackerel', 'sardine'];
    const fruitWords = ['fruit', 'berry', 'melon'];
    const vegWords = ['vegetable', 'veggie', 'green'];
    const grainWords = ['grain', 'cereal', 'bread', 'rice', 'pasta', 'oat'];
    const dairyWords = ['milk', 'cheese', 'yogurt', 'cream'];
    const nutWords = ['nut', 'seed', 'almond', 'walnut', 'cashew'];
    
    for (const word of meatWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.meat * portion) / 100);
    }
    for (const word of fishWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.fish * portion) / 100);
    }
    for (const word of fruitWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.fruit * portion) / 100);
    }
    for (const word of vegWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.vegetable * portion) / 100);
    }
    for (const word of grainWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.grain * portion) / 100);
    }
    for (const word of dairyWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.dairy * portion) / 100);
    }
    for (const word of nutWords) {
        if (normalizedName.includes(word)) return Math.round((defaults.nuts * portion) / 100);
    }
    
    // Final fallback
    console.log(`Unknown food: ${normalizedName}, using default 100 cal/100g`);
    return Math.round((100 * portion) / 100);
}

function addFoodItem(name, portion, calories) {
    const today = new Date().toDateString();
    let foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
    
    if (!foodLog[today]) {
        foodLog[today] = [];
    }
    
    const foodItem = {
        name: name,
        portion: portion,
        calories: calories,
        time: new Date().toLocaleTimeString()
    };
    
    foodLog[today].push(foodItem);
    localStorage.setItem('foodLog', JSON.stringify(foodLog));
    
    // Add to history
    addToHistory('food', `${name} (${portion}g)`, calories, 'Food consumed');
    
    displayFoodItems();
    updateDashboard();
    updateHistorySummary();
}

function displayFoodItems() {
    const today = new Date().toDateString();
    const foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
    const todaysFoods = foodLog[today] || [];
    
    const foodItemsDiv = document.getElementById('foodItems');
    foodItemsDiv.innerHTML = '';
    
    let totalCalories = 0;
    
    todaysFoods.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'food-item';
        div.innerHTML = `
            <div>
                <strong>${item.name}</strong> (${item.portion}g)
                <br><small>${item.time}</small>
            </div>
            <div>
                <strong>${item.calories} cal</strong>
                <button onclick="deleteFoodItem(${index})" style="margin-left: 10px; background: none; border: none; cursor: pointer;">❌</button>
            </div>
        `;
        foodItemsDiv.appendChild(div);
        totalCalories += item.calories;
    });
    
    document.getElementById('totalFoodCalories').textContent = totalCalories;
}

window.deleteFoodItem = function(index) {
    const today = new Date().toDateString();
    let foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
    
    if (foodLog[today] && foodLog[today][index]) {
        const item = foodLog[today][index];
        
        // Add to history (negative calories to reverse the addition)
        addToHistory('food', `Deleted: ${item.name} (${item.portion}g)`, -item.calories, 'Food entry deleted');
        
        foodLog[today].splice(index, 1);
        localStorage.setItem('foodLog', JSON.stringify(foodLog));
        displayFoodItems();
        updateDashboard();
        updateHistorySummary();
    }
};

// Workout Log
function initializeWorkoutLog() {
    const exerciseType = document.getElementById('exerciseType');
    const exerciseInput = document.getElementById('exerciseInput');
    const repsInput = document.getElementById('repsInput');
    const durationInput = document.getElementById('durationInput');
    const workoutCamera = document.getElementById('workoutCamera');
    
    exerciseType.addEventListener('change', () => {
        const type = exerciseType.value;
        
        if (!type) {
            exerciseInput.classList.add('hidden');
            return;
        }
        
        exerciseInput.classList.remove('hidden');
        
        if (type === 'running') {
            repsInput.classList.add('hidden');
            durationInput.classList.remove('hidden');
            workoutCamera.classList.add('hidden');
        } else {
            repsInput.classList.remove('hidden');
            durationInput.classList.add('hidden');
            
            // Show camera for pushups and squats
            if (type === 'pushups' || type === 'squats') {
                workoutCamera.classList.remove('hidden');
                initializeWorkoutCamera();
            } else {
                workoutCamera.classList.add('hidden');
            }
        }
    });
    
    document.getElementById('logWorkoutBtn').addEventListener('click', () => {
        const type = exerciseType.value;
        if (!type) return;
        
        let calories = 0;
        let details = {};
        
        if (type === 'running') {
            const duration = parseFloat(document.getElementById('duration').value) || 0;
            if (duration === 0) {
                alert('Please enter duration');
                return;
            }
            calories = calculateWorkoutCalories(type, duration, 0);
            details = { duration };
        } else {
            const reps = parseInt(document.getElementById('reps').value) || 0;
            if (reps === 0) {
                alert('Please enter reps');
                return;
            }
            // Estimate duration based on reps (2 seconds per rep)
            const estimatedDuration = (reps * 2) / 60;
            calories = calculateWorkoutCalories(type, estimatedDuration, reps);
            details = { reps };
        }
        
        addWorkoutItem(type, details, calories);
        
        // Reset form
        exerciseType.value = '';
        exerciseInput.classList.add('hidden');
        document.getElementById('reps').value = '';
        document.getElementById('duration').value = '';
    });
}

function initializeWorkoutCamera() {
    const startBtn = document.getElementById('startTracking');
    const video = document.getElementById('workoutVideo');
    let isTracking = false;
    let repCount = 0;
    
    startBtn.addEventListener('click', async () => {
        if (!isTracking) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'user' } 
                });
                video.srcObject = stream;
                isTracking = true;
                startBtn.textContent = 'Stop Tracking';
                
                // Mock rep counting
                const interval = setInterval(() => {
                    if (!isTracking) {
                        clearInterval(interval);
                        return;
                    }
                    
                    // Simulate rep detection
                    if (Math.random() > 0.7) {
                        repCount++;
                        document.getElementById('repCount').textContent = repCount;
                        document.getElementById('reps').value = repCount;
                    }
                }, 2000);
                
            } catch (err) {
                alert('Camera access denied');
            }
        } else {
            // Stop tracking
            const stream = video.srcObject;
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            isTracking = false;
            startBtn.textContent = 'Start Tracking';
        }
    });
}

function calculateWorkoutCalories(exercise, duration, reps) {
    const met = app.metValues[exercise] || 5;
    const weight = parseFloat(app.userWeight);
    
    // Calories = MET × weight(kg) × duration(hours)
    const calories = Math.round(met * weight * (duration / 60));
    return calories;
}

function addWorkoutItem(type, details, calories) {
    const today = new Date().toDateString();
    let workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
    
    if (!workoutLog[today]) {
        workoutLog[today] = [];
    }
    
    const workoutItem = {
        type: type,
        details: details,
        calories: calories,
        time: new Date().toLocaleTimeString()
    };
    
    workoutLog[today].push(workoutItem);
    localStorage.setItem('workoutLog', JSON.stringify(workoutLog));
    
    // Add to history (negative calories for burned)
    const detailsText = details.reps ? `${details.reps} reps` : `${details.duration} min`;
    addToHistory('workout', `${type} (${detailsText})`, -calories, 'Workout completed');
    
    displayWorkoutItems();
    updateDashboard();
    updateHistorySummary();
}

function displayWorkoutItems() {
    const today = new Date().toDateString();
    const workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
    const todaysWorkouts = workoutLog[today] || [];
    
    const workoutItemsDiv = document.getElementById('workoutItems');
    workoutItemsDiv.innerHTML = '';
    
    let totalCalories = 0;
    
    todaysWorkouts.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'workout-item';
        
        let detailsText = '';
        if (item.details.reps) {
            detailsText = `${item.details.reps} reps`;
        } else if (item.details.duration) {
            detailsText = `${item.details.duration} min`;
        }
        
        div.innerHTML = `
            <div>
                <strong>${item.type}</strong> (${detailsText})
                <br><small>${item.time}</small>
            </div>
            <div>
                <strong>${item.calories} cal</strong>
                <button onclick="deleteWorkoutItem(${index})" style="margin-left: 10px; background: none; border: none; cursor: pointer;">❌</button>
            </div>
        `;
        workoutItemsDiv.appendChild(div);
        totalCalories += item.calories;
    });
    
    document.getElementById('totalWorkoutCalories').textContent = totalCalories;
}

window.deleteWorkoutItem = function(index) {
    const today = new Date().toDateString();
    let workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
    
    if (workoutLog[today] && workoutLog[today][index]) {
        const item = workoutLog[today][index];
        
        // Add to history (positive calories to reverse the burn)
        const detailsText = item.details.reps ? `${item.details.reps} reps` : `${item.details.duration} min`;
        addToHistory('workout', `Deleted: ${item.type} (${detailsText})`, item.calories, 'Workout entry deleted');
        
        workoutLog[today].splice(index, 1);
        localStorage.setItem('workoutLog', JSON.stringify(workoutLog));
        displayWorkoutItems();
        updateDashboard();
        updateHistorySummary();
    }
};

// Steps Tracker
function initializeStepsTracker() {
    const startBtn = document.getElementById('startSteps');
    const stopBtn = document.getElementById('stopSteps');
    const manualStepsInput = document.getElementById('manualSteps');
    const addManualStepsBtn = document.getElementById('addManualSteps');
    
    startBtn.addEventListener('click', () => {
        startStepTracking();
        startBtn.classList.add('hidden');
        stopBtn.classList.remove('hidden');
    });
    
    stopBtn.addEventListener('click', () => {
        stopStepTracking();
        stopBtn.classList.add('hidden');
        startBtn.classList.remove('hidden');
    });
    
    // Manual step entry with real-time calorie preview
    manualStepsInput.addEventListener('input', () => {
        const steps = parseInt(manualStepsInput.value) || 0;
        const calories = Math.round(steps * 0.04);
        document.getElementById('stepCaloriePreview').textContent = calories;
    });
    
    addManualStepsBtn.addEventListener('click', () => {
        const steps = parseInt(manualStepsInput.value) || 0;
        if (steps <= 0) {
            alert('Please enter a valid number of steps');
            return;
        }
        
        const calories = Math.round(steps * 0.04);
        addManualStepEntry(steps, calories);
        
        // Clear input
        manualStepsInput.value = '';
        document.getElementById('stepCaloriePreview').textContent = '0';
    });
    
    // Load today's steps
    loadTodaysSteps();
}

function startStepTracking() {
    if (!window.DeviceMotionEvent) {
        alert('Device motion not supported on this device');
        return;
    }
    
    app.isTrackingSteps = true;
    
    // Request permission for iOS 13+
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
        DeviceMotionEvent.requestPermission()
            .then(response => {
                if (response === 'granted') {
                    window.addEventListener('devicemotion', handleMotion);
                }
            })
            .catch(console.error);
    } else {
        window.addEventListener('devicemotion', handleMotion);
    }
}

function stopStepTracking() {
    app.isTrackingSteps = false;
    window.removeEventListener('devicemotion', handleMotion);
    saveStepsToStorage();
}

function handleMotion(event) {
    if (!app.isTrackingSteps) return;
    
    const acceleration = event.accelerationIncludingGravity;
    if (!acceleration) return;
    
    // Calculate magnitude of acceleration
    const magnitude = Math.sqrt(
        Math.pow(acceleration.x - app.lastAcceleration.x, 2) +
        Math.pow(acceleration.y - app.lastAcceleration.y, 2) +
        Math.pow(acceleration.z - app.lastAcceleration.z, 2)
    );
    
    // Detect step (simple threshold-based detection)
    if (magnitude > 15 && Date.now() - app.lastStepTime > 300) {
        app.stepCount++;
        app.lastStepTime = Date.now();
        updateStepDisplay();
        
        // Save every 10 steps
        if (app.stepCount % 10 === 0) {
            saveStepsToStorage();
        }
    }
    
    app.lastAcceleration = {
        x: acceleration.x,
        y: acceleration.y,
        z: acceleration.z
    };
}

function updateStepDisplay() {
    document.getElementById('stepCount').textContent = app.stepCount;
    
    // Calculate calories (approximately 0.04 cal per step)
    const stepCalories = Math.round(app.stepCount * 0.04);
    document.getElementById('stepCalories').textContent = stepCalories;
    
    // Calculate distance (approximately 0.75 meters per step)
    const distance = (app.stepCount * 0.75 / 1000).toFixed(2);
    document.getElementById('stepDistance').textContent = distance;
    
    // Update dashboard
    document.getElementById('stepsToday').textContent = app.stepCount;
}

function loadTodaysSteps() {
    const today = new Date().toDateString();
    const stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
    app.stepCount = stepsData[today] || 0;
    app.lastStepTime = 0;
    updateStepDisplay();
    displayStepEntries();
}

function addManualStepEntry(steps, calories) {
    const today = new Date().toDateString();
    
    // Add to total step count
    app.stepCount += steps;
    
    // Save to storage
    let stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
    stepsData[today] = app.stepCount;
    localStorage.setItem('stepsData', JSON.stringify(stepsData));
    
    // Add to step entries for detailed tracking
    let stepEntries = JSON.parse(localStorage.getItem('stepEntries')) || {};
    if (!stepEntries[today]) {
        stepEntries[today] = [];
    }
    
    stepEntries[today].push({
        steps: steps,
        calories: calories,
        time: new Date().toLocaleTimeString(),
        type: 'manual',
        timestamp: Date.now()
    });
    
    localStorage.setItem('stepEntries', JSON.stringify(stepEntries));
    
    // Add to history tracking
    addToHistory('steps', `${steps} steps (manual entry)`, -calories, 'Manual step entry');
    
    // Update displays
    updateStepDisplay();
    displayStepEntries();
    updateDashboard();
}

function displayStepEntries() {
    const today = new Date().toDateString();
    const stepEntries = JSON.parse(localStorage.getItem('stepEntries')) || {};
    const todaysEntries = stepEntries[today] || [];
    
    const stepEntriesDiv = document.getElementById('stepEntries');
    stepEntriesDiv.innerHTML = '';
    
    if (todaysEntries.length === 0) {
        stepEntriesDiv.innerHTML = '<p class="empty-state">No step entries yet today</p>';
        return;
    }
    
    todaysEntries.forEach((entry, index) => {
        const div = document.createElement('div');
        div.className = 'step-entry';
        div.innerHTML = `
            <div class="entry-info">
                <strong>${entry.steps} steps</strong> (${entry.type})
                <br><small>${entry.time}</small>
            </div>
            <div class="entry-calories">
                <strong>-${entry.calories} cal</strong>
                <button onclick="deleteStepEntry(${index})" class="delete-btn">❌</button>
            </div>
        `;
        stepEntriesDiv.appendChild(div);
    });
}

window.deleteStepEntry = function(index) {
    const today = new Date().toDateString();
    let stepEntries = JSON.parse(localStorage.getItem('stepEntries')) || {};
    
    if (stepEntries[today] && stepEntries[today][index]) {
        const entry = stepEntries[today][index];
        
        // Remove steps from total
        app.stepCount -= entry.steps;
        
        // Update storage
        let stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
        stepsData[today] = Math.max(0, app.stepCount);
        localStorage.setItem('stepsData', JSON.stringify(stepsData));
        
        // Remove from entries
        stepEntries[today].splice(index, 1);
        localStorage.setItem('stepEntries', JSON.stringify(stepEntries));
        
        // Add to history
        addToHistory('steps', `Deleted: ${entry.steps} steps`, entry.calories, 'Step entry deleted');
        
        // Update displays
        updateStepDisplay();
        displayStepEntries();
        updateDashboard();
    }
};

function saveStepsToStorage() {
    const today = new Date().toDateString();
    let stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
    const previousSteps = stepsData[today] || 0;
    const newSteps = app.stepCount - previousSteps;
    
    stepsData[today] = app.stepCount;
    localStorage.setItem('stepsData', JSON.stringify(stepsData));
    
    // Add to history if there are new steps
    if (newSteps > 0) {
        const calories = Math.round(newSteps * 0.04);
        addToHistory('steps', `${newSteps} steps (auto-tracked)`, -calories, 'Automatic step tracking');
    }
    
    updateDashboard();
    updateHistorySummary();
}

// History Tracking System
function addToHistory(type, description, calories, reason) {
    const today = new Date().toDateString();
    let history = JSON.parse(localStorage.getItem('calorieHistory')) || {};
    
    if (!history[today]) {
        history[today] = [];
    }
    
    history[today].push({
        type: type, // 'food', 'workout', 'steps'
        description: description,
        calories: calories, // positive for consumed, negative for burned
        reason: reason,
        time: new Date().toLocaleTimeString(),
        timestamp: Date.now()
    });
    
    localStorage.setItem('calorieHistory', JSON.stringify(history));
}

function initializeHistory() {
    // Initialize history filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active filter
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Display filtered history
            const filter = btn.dataset.filter;
            displayHistory(filter);
        });
    });
    
    // Load initial history
    displayHistory('today');
    updateHistorySummary();
}

function displayHistory(filter = 'today') {
    const history = JSON.parse(localStorage.getItem('calorieHistory')) || {};
    const historyDiv = document.getElementById('historyEntries');
    
    let entries = [];
    const now = new Date();
    
    // Collect entries based on filter
    Object.entries(history).forEach(([date, dayEntries]) => {
        const entryDate = new Date(date);
        let includeDate = false;
        
        switch (filter) {
            case 'today':
                includeDate = date === now.toDateString();
                break;
            case 'week':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - 7);
                includeDate = entryDate >= weekStart;
                break;
            case 'month':
                const monthStart = new Date(now);
                monthStart.setDate(now.getDate() - 30);
                includeDate = entryDate >= monthStart;
                break;
            case 'all':
                includeDate = true;
                break;
        }
        
        if (includeDate) {
            dayEntries.forEach(entry => {
                entries.push({ ...entry, date: date });
            });
        }
    });
    
    // Sort by timestamp (newest first)
    entries.sort((a, b) => b.timestamp - a.timestamp);
    
    // Display entries
    historyDiv.innerHTML = '';
    
    if (entries.length === 0) {
        historyDiv.innerHTML = '<p class="empty-state">No activity found for this period</p>';
        return;
    }
    
    let currentDate = '';
    entries.forEach(entry => {
        // Add date header if needed
        if (entry.date !== currentDate) {
            currentDate = entry.date;
            const dateHeader = document.createElement('div');
            dateHeader.className = 'date-header';
            dateHeader.textContent = formatDateHeader(currentDate);
            historyDiv.appendChild(dateHeader);
        }
        
        // Add entry
        const entryDiv = document.createElement('div');
        entryDiv.className = `history-entry ${entry.type}`;
        
        const typeIcon = {
            food: '🍽️',
            workout: '💪',
            steps: '👟'
        };
        
        const calorieClass = entry.calories > 0 ? 'calories-in' : 'calories-out';
        const calorieText = entry.calories > 0 ? `+${entry.calories}` : entry.calories;
        
        entryDiv.innerHTML = `
            <div class="entry-icon">${typeIcon[entry.type] || '📝'}</div>
            <div class="entry-details">
                <div class="entry-description">${entry.description}</div>
                <div class="entry-reason">${entry.reason}</div>
                <div class="entry-time">${entry.time}</div>
            </div>
            <div class="entry-calories ${calorieClass}">${calorieText} cal</div>
        `;
        
        historyDiv.appendChild(entryDiv);
    });
}

function formatDateHeader(dateString) {
    const date = new Date(dateString);
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (dateString === today) {
        return 'Today';
    } else if (dateString === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en', { 
            weekday: 'long', 
            month: 'short', 
            day: 'numeric' 
        });
    }
}

function updateHistorySummary() {
    const today = new Date().toDateString();
    const history = JSON.parse(localStorage.getItem('calorieHistory')) || {};
    const todaysHistory = history[today] || [];
    
    let caloriesIn = 0;
    let caloriesOut = 0;
    
    todaysHistory.forEach(entry => {
        if (entry.calories > 0) {
            caloriesIn += entry.calories;
        } else {
            caloriesOut += Math.abs(entry.calories);
        }
    });
    
    document.getElementById('historyCaloriesIn').textContent = caloriesIn;
    document.getElementById('historyCaloriesOut').textContent = caloriesOut;
    document.getElementById('historyNetBalance').textContent = caloriesIn - caloriesOut;
}

// Progress
function initializeProgress() {
    document.getElementById('exportJSON').addEventListener('click', exportJSON);
    document.getElementById('exportCSV').addEventListener('click', exportCSV);
    document.getElementById('clearData').addEventListener('click', clearAllData);
}

function updateProgressChart() {
    const canvas = document.getElementById('progressChart');
    const ctx = canvas.getContext('2d');
    
    // Get last 7 days data
    const days = [];
    const caloriesIn = [];
    const caloriesOut = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        
        days.push(date.toLocaleDateString('en', { weekday: 'short' }));
        
        const foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
        const workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
        const stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
        
        // Calculate calories in
        let dayCaloriesIn = 0;
        if (foodLog[dateString]) {
            dayCaloriesIn = foodLog[dateString].reduce((sum, item) => sum + item.calories, 0);
        }
        caloriesIn.push(dayCaloriesIn);
        
        // Calculate calories out
        let dayCaloriesOut = 0;
        if (workoutLog[dateString]) {
            dayCaloriesOut = workoutLog[dateString].reduce((sum, item) => sum + item.calories, 0);
        }
        // Add step calories
        const steps = stepsData[dateString] || 0;
        dayCaloriesOut += Math.round(steps * 0.04);
        caloriesOut.push(dayCaloriesOut);
    }
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw chart
    const padding = 40;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    const barWidth = chartWidth / (days.length * 2 + days.length);
    const maxValue = Math.max(...caloriesIn, ...caloriesOut, 100);
    
    // Draw axes
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--text-secondary');
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();
    
    // Draw bars
    days.forEach((day, index) => {
        const x = padding + index * (barWidth * 2 + barWidth);
        
        // Calories In bar
        const heightIn = (caloriesIn[index] / maxValue) * chartHeight;
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(x, canvas.height - padding - heightIn, barWidth, heightIn);
        
        // Calories Out bar
        const heightOut = (caloriesOut[index] / maxValue) * chartHeight;
        ctx.fillStyle = '#2196F3';
        ctx.fillRect(x + barWidth, canvas.height - padding - heightOut, barWidth, heightOut);
        
        // Day label
        ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-color');
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(day, x + barWidth, canvas.height - padding + 20);
    });
    
    // Legend
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(padding, 10, 15, 15);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-color');
    ctx.fillText('Calories In', padding + 20, 22);
    
    ctx.fillStyle = '#2196F3';
    ctx.fillRect(padding + 100, 10, 15, 15);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-color');
    ctx.fillText('Calories Out', padding + 120, 22);
    
    // Update stats
    updateProgressStats();
}

function updateProgressStats() {
    // Calculate totals
    const stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
    const workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
    const foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
    
    let totalSteps = 0;
    let totalWorkouts = 0;
    let totalCaloriesIn = 0;
    let totalCaloriesOut = 0;
    
    // Last 7 days
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        
        totalSteps += stepsData[dateString] || 0;
        
        if (workoutLog[dateString]) {
            totalWorkouts += workoutLog[dateString].length;
            totalCaloriesOut += workoutLog[dateString].reduce((sum, item) => sum + item.calories, 0);
        }
        
        if (foodLog[dateString]) {
            totalCaloriesIn += foodLog[dateString].reduce((sum, item) => sum + item.calories, 0);
        }
        
        // Add step calories to total out
        totalCaloriesOut += Math.round((stepsData[dateString] || 0) * 0.04);
    }
    
    document.getElementById('totalSteps').textContent = totalSteps.toLocaleString();
    document.getElementById('totalWorkouts').textContent = totalWorkouts;
    document.getElementById('netBalance').textContent = (totalCaloriesIn - totalCaloriesOut).toLocaleString();
}

// Data Export/Import
function exportJSON() {
    const data = {
        foodLog: JSON.parse(localStorage.getItem('foodLog')) || {},
        workoutLog: JSON.parse(localStorage.getItem('workoutLog')) || {},
        stepsData: JSON.parse(localStorage.getItem('stepsData')) || {},
        userWeight: app.userWeight,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fittrack-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function exportCSV() {
    const foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
    const workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
    const stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
    
    let csv = 'Date,Type,Details,Calories\n';
    
    // Add food entries
    Object.entries(foodLog).forEach(([date, items]) => {
        items.forEach(item => {
            csv += `${date},Food,"${item.name} (${item.portion}g)",${item.calories}\n`;
        });
    });
    
    // Add workout entries
    Object.entries(workoutLog).forEach(([date, items]) => {
        items.forEach(item => {
            const details = item.details.reps ? `${item.details.reps} reps` : `${item.details.duration} min`;
            csv += `${date},Workout,"${item.type} (${details})",${item.calories}\n`;
        });
    });
    
    // Add steps
    Object.entries(stepsData).forEach(([date, steps]) => {
        const calories = Math.round(steps * 0.04);
        csv += `${date},Steps,${steps} steps,${calories}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fittrack-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        localStorage.removeItem('foodLog');
        localStorage.removeItem('workoutLog');
        localStorage.removeItem('stepsData');
        app.stepCount = 0;
        
        // Reload displays
        displayFoodItems();
        displayWorkoutItems();
        updateStepDisplay();
        updateDashboard();
        updateProgressChart();
        
        alert('All data has been cleared');
    }
}

// Dashboard Update
function updateDashboard() {
    const today = new Date().toDateString();
    const foodLog = JSON.parse(localStorage.getItem('foodLog')) || {};
    const workoutLog = JSON.parse(localStorage.getItem('workoutLog')) || {};
    const stepsData = JSON.parse(localStorage.getItem('stepsData')) || {};
    
    // Calculate calories consumed from food
    let caloriesConsumed = 0;
    if (foodLog[today]) {
        caloriesConsumed = foodLog[today].reduce((sum, item) => sum + item.calories, 0);
    }
    
    // Calculate calories burned from workouts
    let workoutCaloriesBurned = 0;
    if (workoutLog[today]) {
        workoutCaloriesBurned = workoutLog[today].reduce((sum, item) => sum + item.calories, 0);
    }
    
    // Calculate calories burned from steps
    const steps = stepsData[today] || 0;
    const stepCaloriesBurned = Math.round(steps * 0.04);
    
    // Total calories burned
    const totalCaloriesBurned = workoutCaloriesBurned + stepCaloriesBurned;
    
    // Net balance
    const netCalories = caloriesConsumed - totalCaloriesBurned;
    
    // Update main dashboard stats
    document.getElementById('caloriesConsumed').textContent = caloriesConsumed;
    document.getElementById('caloriesBurned').textContent = totalCaloriesBurned;
    document.getElementById('netCalories').textContent = netCalories;
    document.getElementById('stepsToday').textContent = steps.toLocaleString();
    
    // Update detailed breakdown
    document.getElementById('foodCalories').textContent = `${caloriesConsumed} cal`;
    document.getElementById('workoutCalories').textContent = `${workoutCaloriesBurned} cal`;
    document.getElementById('stepsBurnedCalories').textContent = `${stepCaloriesBurned} cal`;
    
    // Update net status
    const netStatusElement = document.getElementById('netStatus');
    if (netCalories > 500) {
        netStatusElement.textContent = 'surplus';
        netStatusElement.style.color = 'var(--danger-color)';
    } else if (netCalories < -500) {
        netStatusElement.textContent = 'deficit';
        netStatusElement.style.color = 'var(--secondary-color)';
    } else {
        netStatusElement.textContent = 'balanced';
        netStatusElement.style.color = 'var(--primary-color)';
    }
}

// Load data from storage
function loadDataFromStorage() {
    displayFoodItems();
    displayWorkoutItems();
    displayStepEntries();
    loadTodaysSteps();
    updateHistorySummary();
}

// Reset data at midnight
function checkMidnightReset() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const msUntilMidnight = tomorrow - now;
    
    setTimeout(() => {
        // Reset step counter
        app.stepCount = 0;
        updateStepDisplay();
        updateDashboard();
        
        // Set up next midnight check
        checkMidnightReset();
    }, msUntilMidnight);
}

// PWA Install
function initializePWA() {
    let deferredPrompt;
    const installBtn = document.getElementById('installBtn');
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.classList.remove('hidden');
    });
    
    installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
        }
        
        deferredPrompt = null;
        installBtn.classList.add('hidden');
    });
    
    window.addEventListener('appinstalled', () => {
        console.log('PWA was installed');
    });
}