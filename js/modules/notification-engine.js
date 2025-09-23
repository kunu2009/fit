/**
 * Smart Notification Engine
 * Provides intelligent notifications and reminders for fitness tracking
 */

class NotificationEngine {
    constructor() {
        this.notifications = [];
        this.preferences = this.loadPreferences();
        this.schedules = new Map();
        this.permissionGranted = false;
        this.initialize();
    }

    async initialize() {
        await this.requestPermission();
        this.setupDefaultSchedules();
        this.startBackgroundChecks();
    }

    async requestPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            this.permissionGranted = permission === 'granted';
            
            if (this.permissionGranted) {
                console.log('Notification permission granted');
                this.showWelcomeNotification();
            } else {
                console.log('Notification permission denied');
                // Still allow in-app notifications
                this.showInAppMessage('Enable notifications for better fitness reminders!', 'info');
            }
        } else {
            console.log('Notifications not supported');
            this.permissionGranted = false;
        }

        return this.permissionGranted;
    }

    loadPreferences() {
        const defaultPreferences = {
            mealReminders: true,
            workoutReminders: true,
            hydrationReminders: true,
            goalCelebrations: true,
            dailySummary: true,
            motivationalMessages: true,
            quietHours: {
                enabled: true,
                start: '22:00',
                end: '07:00'
            },
            frequency: {
                hydration: 60, // minutes
                meals: 180, // minutes
                workout: 24 * 60 // minutes (daily)
            }
        };

        const saved = localStorage.getItem('notificationPreferences');
        return saved ? { ...defaultPreferences, ...JSON.parse(saved) } : defaultPreferences;
    }

    savePreferences() {
        localStorage.setItem('notificationPreferences', JSON.stringify(this.preferences));
    }

    setupDefaultSchedules() {
        // Schedule hydration reminders
        if (this.preferences.hydrationReminders) {
            this.scheduleHydrationReminders();
        }

        // Schedule meal reminders
        if (this.preferences.mealReminders) {
            this.scheduleMealReminders();
        }

        // Schedule workout reminders
        if (this.preferences.workoutReminders) {
            this.scheduleWorkoutReminders();
        }

        // Schedule daily summary
        if (this.preferences.dailySummary) {
            this.scheduleDailySummary();
        }
    }

    scheduleHydrationReminders() {
        const interval = this.preferences.frequency.hydration * 60 * 1000; // Convert to milliseconds
        
        setInterval(() => {
            if (this.shouldShowNotification('hydration')) {
                this.showNotification({
                    title: '💧 Stay Hydrated!',
                    body: 'Time for a glass of water. Your body will thank you!',
                    icon: '/icons/water.png',
                    tag: 'hydration',
                    actions: [
                        { action: 'logged', title: 'Logged Water' },
                        { action: 'snooze', title: 'Remind Later' }
                    ]
                });
            }
        }, interval);
    }

    scheduleMealReminders() {
        const mealTimes = [
            { time: '08:00', meal: 'Breakfast', emoji: '🍳' },
            { time: '12:30', meal: 'Lunch', emoji: '🥗' },
            { time: '18:00', meal: 'Dinner', emoji: '🍽️' }
        ];

        mealTimes.forEach(({ time, meal, emoji }) => {
            this.scheduleTimeBasedNotification(time, {
                title: `${emoji} Time for ${meal}!`,
                body: `Don't forget to log your ${meal.toLowerCase()} and track your nutrition.`,
                tag: `meal-${meal.toLowerCase()}`,
                actions: [
                    { action: 'log-food', title: 'Log Food' },
                    { action: 'snooze', title: 'Remind Later' }
                ]
            });
        });
    }

    scheduleWorkoutReminders() {
        // Get user's preferred workout time (default to 6 PM)
        const workoutTime = localStorage.getItem('preferredWorkoutTime') || '18:00';
        
        this.scheduleTimeBasedNotification(workoutTime, {
            title: '💪 Workout Time!',
            body: 'Ready to crush your fitness goals? Let\'s get moving!',
            tag: 'workout-reminder',
            actions: [
                { action: 'start-workout', title: 'Start Workout' },
                { action: 'snooze', title: 'Remind Later' }
            ]
        });
    }

    scheduleDailySummary() {
        this.scheduleTimeBasedNotification('21:00', {
            title: '📊 Daily Summary Ready',
            body: 'Check out your fitness progress for today!',
            tag: 'daily-summary',
            actions: [
                { action: 'view-summary', title: 'View Summary' }
            ]
        });
    }

    scheduleTimeBasedNotification(time, notificationData) {
        const [hours, minutes] = time.split(':').map(Number);
        
        const scheduleNext = () => {
            const now = new Date();
            const scheduledTime = new Date();
            scheduledTime.setHours(hours, minutes, 0, 0);
            
            // If time has passed today, schedule for tomorrow
            if (scheduledTime <= now) {
                scheduledTime.setDate(scheduledTime.getDate() + 1);
            }
            
            const delay = scheduledTime.getTime() - now.getTime();
            
            setTimeout(() => {
                if (this.shouldShowNotification(notificationData.tag)) {
                    this.showNotification(notificationData);
                }
                scheduleNext(); // Schedule for next day
            }, delay);
        };
        
        scheduleNext();
    }

    shouldShowNotification(tag) {
        // Check if in quiet hours
        if (this.preferences.quietHours.enabled && this.isQuietHours()) {
            return false;
        }

        // Check if notification was recently shown
        const lastShown = localStorage.getItem(`lastNotification_${tag}`);
        if (lastShown) {
            const timeSince = Date.now() - parseInt(lastShown);
            const minInterval = 30 * 60 * 1000; // 30 minutes minimum
            
            if (timeSince < minInterval) {
                return false;
            }
        }

        return true;
    }

    isQuietHours() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const [startHour, startMin] = this.preferences.quietHours.start.split(':').map(Number);
        const [endHour, endMin] = this.preferences.quietHours.end.split(':').map(Number);
        
        const startTime = startHour * 60 + startMin;
        const endTime = endHour * 60 + endMin;
        
        if (startTime > endTime) {
            // Quiet hours span midnight
            return currentTime >= startTime || currentTime <= endTime;
        } else {
            // Quiet hours within same day
            return currentTime >= startTime && currentTime <= endTime;
        }
    }

    async showNotification(notificationData) {
        const notification = {
            id: this.generateId(),
            ...notificationData,
            timestamp: new Date().toISOString()
        };

        // Record notification
        localStorage.setItem(`lastNotification_${notification.tag}`, Date.now().toString());

        if (this.permissionGranted && 'Notification' in window) {
            // Show system notification
            const systemNotification = new Notification(notification.title, {
                body: notification.body,
                icon: notification.icon || '/icons/icon-192.png',
                tag: notification.tag,
                badge: '/icons/badge.png',
                actions: notification.actions || [],
                data: notification.data || {},
                requireInteraction: notification.requireInteraction || false
            });

            // Handle notification clicks
            systemNotification.onclick = () => {
                this.handleNotificationClick(notification);
                systemNotification.close();
            };

            // Auto-close after delay (if not require interaction)
            if (!notification.requireInteraction) {
                setTimeout(() => {
                    systemNotification.close();
                }, 10000);
            }
        }

        // Always show in-app notification as backup
        this.showInAppNotification(notification);

        // Store notification history
        this.storeNotificationHistory(notification);
    }

    showInAppNotification(notification) {
        const container = this.getOrCreateNotificationContainer();
        
        const notificationEl = document.createElement('div');
        notificationEl.className = 'in-app-notification';
        notificationEl.innerHTML = `
            <div class="notification-header">
                <strong>${notification.title}</strong>
                <button class="close-btn" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="notification-body">${notification.body}</div>
            ${notification.actions ? this.renderNotificationActions(notification.actions, notification) : ''}
        `;

        container.appendChild(notificationEl);

        // Auto-remove after 8 seconds if no actions
        if (!notification.actions || notification.actions.length === 0) {
            setTimeout(() => {
                if (notificationEl.parentNode) {
                    notificationEl.remove();
                }
            }, 8000);
        }

        // Animate in
        setTimeout(() => {
            notificationEl.classList.add('show');
        }, 100);
    }

    getOrCreateNotificationContainer() {
        let container = document.getElementById('notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
        return container;
    }

    renderNotificationActions(actions, notification) {
        return `
            <div class="notification-actions">
                ${actions.map(action => 
                    `<button class="notification-action-btn" 
                             onclick="window.notificationEngine.handleActionClick('${action.action}', '${notification.id}')">
                        ${action.title}
                    </button>`
                ).join('')}
            </div>
        `;
    }

    handleActionClick(action, notificationId) {
        switch (action) {
            case 'logged':
                // Handle water logging
                this.showInAppMessage('Water logged! 💧', 'success');
                break;
            case 'log-food':
                // Switch to food tab
                if (window.app && window.app.switchTab) {
                    window.app.switchTab('food');
                }
                break;
            case 'start-workout':
                // Switch to workout tab
                if (window.app && window.app.switchTab) {
                    window.app.switchTab('workout');
                }
                break;
            case 'view-summary':
                // Switch to progress tab
                if (window.app && window.app.switchTab) {
                    window.app.switchTab('progress');
                }
                break;
            case 'snooze':
                // Snooze for 30 minutes
                setTimeout(() => {
                    this.showInAppMessage('Reminder snoozed for 30 minutes', 'info');
                }, 30 * 60 * 1000);
                break;
        }

        // Remove the notification
        this.removeNotification(notificationId);
    }

    removeNotification(notificationId) {
        const notification = document.querySelector(`[data-id="${notificationId}"]`);
        if (notification) {
            notification.remove();
        }
    }

    showInAppMessage(message, type = 'info', duration = 3000) {
        const container = this.getOrCreateNotificationContainer();
        
        const messageEl = document.createElement('div');
        messageEl.className = `in-app-message ${type}`;
        messageEl.textContent = message;
        
        container.appendChild(messageEl);
        
        setTimeout(() => {
            messageEl.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            messageEl.classList.remove('show');
            setTimeout(() => {
                if (messageEl.parentNode) {
                    messageEl.remove();
                }
            }, 300);
        }, duration);
    }

    // Goal achievement notifications
    celebrateGoalAchievement(goalType, value) {
        const celebrations = {
            steps: {
                title: '🎉 Step Goal Achieved!',
                body: `Amazing! You've reached ${value.toLocaleString()} steps today!`,
                celebration: true
            },
            calories: {
                title: '🔥 Calorie Goal Achieved!',
                body: `Fantastic! You've burned ${value} calories today!`,
                celebration: true
            },
            water: {
                title: '💧 Hydration Goal Complete!',
                body: `Excellent! You've stayed perfectly hydrated today!`,
                celebration: true
            },
            workout: {
                title: '💪 Workout Streak!',
                body: `Incredible! ${value} days of consistent workouts!`,
                celebration: true
            }
        };

        const celebration = celebrations[goalType];
        if (celebration && this.preferences.goalCelebrations) {
            this.showNotification({
                ...celebration,
                tag: `celebration-${goalType}`,
                requireInteraction: true,
                actions: [
                    { action: 'view-progress', title: 'View Progress' },
                    { action: 'share', title: 'Share Achievement' }
                ]
            });
        }
    }

    // Motivational notifications
    showMotivationalMessage() {
        if (!this.preferences.motivationalMessages) return;

        const messages = [
            { title: '💪 Keep Going!', body: 'Every step counts towards your fitness journey!' },
            { title: '🌟 You\'re Amazing!', body: 'Your consistency is building a healthier you!' },
            { title: '🔥 On Fire!', body: 'Your dedication is inspiring. Keep pushing forward!' },
            { title: '🎯 Goal Crusher!', body: 'You\'re closer to your goals than you think!' },
            { title: '💚 Healthy Habits!', body: 'Small daily actions lead to big results!' }
        ];

        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        
        this.showNotification({
            ...randomMessage,
            tag: 'motivation',
            icon: '/icons/motivation.png'
        });
    }

    startBackgroundChecks() {
        // Check for milestone achievements every minute
        setInterval(() => {
            this.checkForMilestones();
        }, 60000);

        // Show random motivational message (once per day)
        const lastMotivation = localStorage.getItem('lastMotivationDate');
        const today = new Date().toDateString();
        
        if (lastMotivation !== today && Math.random() < 0.3) {
            setTimeout(() => {
                this.showMotivationalMessage();
                localStorage.setItem('lastMotivationDate', today);
            }, Math.random() * 60000); // Random time within first hour
        }
    }

    checkForMilestones() {
        // Check step milestones
        const todaySteps = parseInt(localStorage.getItem('todaySteps') || '0');
        const stepMilestones = [5000, 10000, 15000, 20000];
        
        stepMilestones.forEach(milestone => {
            const achieved = localStorage.getItem(`stepMilestone_${milestone}`);
            if (todaySteps >= milestone && !achieved) {
                this.celebrateGoalAchievement('steps', milestone);
                localStorage.setItem(`stepMilestone_${milestone}`, 'true');
            }
        });

        // Check calorie burn milestones
        const todayCaloriesBurned = parseInt(localStorage.getItem('todayCaloriesBurned') || '0');
        const calorieMilestones = [200, 500, 800, 1000];
        
        calorieMilestones.forEach(milestone => {
            const achieved = localStorage.getItem(`calorieMilestone_${milestone}`);
            if (todayCaloriesBurned >= milestone && !achieved) {
                this.celebrateGoalAchievement('calories', milestone);
                localStorage.setItem(`calorieMilestone_${milestone}`, 'true');
            }
        });
    }

    updatePreferences(newPreferences) {
        this.preferences = { ...this.preferences, ...newPreferences };
        this.savePreferences();
        
        // Restart schedules with new preferences
        this.setupDefaultSchedules();
    }

    storeNotificationHistory(notification) {
        const history = JSON.parse(localStorage.getItem('notificationHistory') || '[]');
        history.unshift(notification);
        
        // Keep only last 50 notifications
        if (history.length > 50) {
            history.splice(50);
        }
        
        localStorage.setItem('notificationHistory', JSON.stringify(history));
    }

    getNotificationHistory() {
        return JSON.parse(localStorage.getItem('notificationHistory') || '[]');
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    handleNotificationClick(notification) {
        // Bring app to focus
        window.focus();
        
        // Handle specific notification types
        switch (notification.tag) {
            case 'meal-breakfast':
            case 'meal-lunch':
            case 'meal-dinner':
                if (window.app && window.app.switchTab) {
                    window.app.switchTab('food');
                }
                break;
            case 'workout-reminder':
                if (window.app && window.app.switchTab) {
                    window.app.switchTab('workout');
                }
                break;
            case 'daily-summary':
                if (window.app && window.app.switchTab) {
                    window.app.switchTab('progress');
                }
                break;
        }
    }
}

// Initialize and export
window.notificationEngine = new NotificationEngine();
window.NotificationEngine = NotificationEngine;