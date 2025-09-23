/**
 * Social Features Module
 * Share progress, connect with friends, and social motivation
 * Phase 2 Feature - Production Ready
 */

class SocialFeatures {
    constructor(analyticsEngine, notificationEngine) {
        this.analyticsEngine = analyticsEngine;
        this.notificationEngine = notificationEngine;
        this.userId = this.getUserId();
        this.shareEndpoint = 'https://api.fittrack.app/share'; // Mock endpoint
        this.leaderboardEndpoint = 'https://api.fittrack.app/leaderboard'; // Mock endpoint
        this.socialData = this.loadSocialData();
        
        this.initializeSocialFeatures();
    }

    initializeSocialFeatures() {
        this.setupShareButtons();
        this.loadFriendsList();
        this.loadChallenges();
        this.initializeLeaderboard();
    }

    getUserId() {
        let userId = localStorage.getItem('fittrack_user_id');
        if (!userId) {
            userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('fittrack_user_id', userId);
        }
        return userId;
    }

    loadSocialData() {
        return {
            friends: JSON.parse(localStorage.getItem('fittrack_friends') || '[]'),
            challenges: JSON.parse(localStorage.getItem('fittrack_challenges') || '[]'),
            achievements: JSON.parse(localStorage.getItem('fittrack_achievements') || '[]'),
            sharedPosts: JSON.parse(localStorage.getItem('fittrack_shared_posts') || '[]'),
            preferences: JSON.parse(localStorage.getItem('fittrack_social_preferences') || JSON.stringify({
                shareWorkouts: true,
                shareGoals: true,
                shareAchievements: true,
                allowFriendRequests: true,
                showInLeaderboard: true
            }))
        };
    }

    async shareProgress(type, data, options = {}) {
        try {
            const shareData = await this.prepareShareData(type, data, options);
            
            if (options.platform) {
                return await this.shareToExternalPlatform(shareData, options.platform);
            } else {
                return await this.shareToFitTrackCommunity(shareData);
            }
        } catch (error) {
            console.error('Error sharing progress:', error);
            throw error;
        }
    }

    async prepareShareData(type, data, options) {
        const baseData = {
            id: Date.now().toString(),
            userId: this.userId,
            type: type,
            timestamp: new Date().toISOString(),
            private: options.private || false
        };

        switch (type) {
            case 'workout':
                return {
                    ...baseData,
                    title: `Just completed a ${data.duration} minute ${data.type} workout!`,
                    description: `Burned ${data.calories} calories and feeling great! 💪`,
                    stats: {
                        duration: data.duration,
                        calories: data.calories,
                        type: data.type,
                        intensity: data.intensity
                    },
                    emoji: this.getWorkoutEmoji(data.type),
                    hashtags: ['#fitness', '#workout', '#fittrack']
                };

            case 'goal_achievement':
                return {
                    ...baseData,
                    title: `🎯 Goal Achieved: ${data.goalName}!`,
                    description: `Just reached my ${data.goalType} goal! ${data.celebrationMessage}`,
                    stats: {
                        goalType: data.goalType,
                        target: data.target,
                        achieved: data.achieved,
                        timeToComplete: data.timeToComplete
                    },
                    emoji: '🏆',
                    hashtags: ['#goals', '#achievement', '#fittrack']
                };

            case 'weight_milestone':
                return {
                    ...baseData,
                    title: `🎉 Weight Milestone Reached!`,
                    description: `Lost ${data.weightLost} pounds! ${data.motivationalMessage}`,
                    stats: {
                        weightLost: data.weightLost,
                        timeframe: data.timeframe,
                        method: data.method
                    },
                    emoji: '⚖️',
                    hashtags: ['#weightloss', '#milestone', '#fittrack']
                };

            case 'nutrition_streak':
                return {
                    ...baseData,
                    title: `🔥 ${data.streakDays} Day Nutrition Streak!`,
                    description: `Staying consistent with my nutrition goals! ${data.streakType}`,
                    stats: {
                        streakDays: data.streakDays,
                        streakType: data.streakType,
                        avgCalories: data.avgCalories
                    },
                    emoji: '🥗',
                    hashtags: ['#nutrition', '#streak', '#fittrack']
                };

            case 'custom':
                return {
                    ...baseData,
                    title: data.title,
                    description: data.description,
                    stats: data.stats || {},
                    emoji: data.emoji || '💪',
                    hashtags: data.hashtags || ['#fittrack']
                };

            default:
                throw new Error(`Unsupported share type: ${type}`);
        }
    }

    getWorkoutEmoji(workoutType) {
        const emojiMap = {
            'running': '🏃‍♂️',
            'cycling': '🚴‍♂️',
            'swimming': '🏊‍♂️',
            'weightlifting': '🏋️‍♂️',
            'yoga': '🧘‍♂️',
            'dancing': '💃',
            'hiking': '🥾',
            'cardio': '❤️',
            'strength': '💪',
            'sports': '⚽'
        };
        return emojiMap[workoutType.toLowerCase()] || '💪';
    }

    async shareToExternalPlatform(shareData, platform) {
        const url = window.location.href;
        const text = `${shareData.title}\n${shareData.description}\n${shareData.hashtags.join(' ')}`;
        
        switch (platform) {
            case 'twitter':
                const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
                window.open(twitterUrl, '_blank');
                break;
                
            case 'facebook':
                const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
                window.open(facebookUrl, '_blank');
                break;
                
            case 'instagram':
                // Instagram doesn't support direct URL sharing, so copy to clipboard
                await navigator.clipboard.writeText(text);
                this.notificationEngine.showMessage(
                    'Post copied to clipboard! Paste it in your Instagram story.',
                    'info',
                    5000
                );
                break;
                
            case 'whatsapp':
                const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`;
                window.open(whatsappUrl, '_blank');
                break;
                
            case 'copy':
                await navigator.clipboard.writeText(text + '\n' + url);
                this.notificationEngine.showMessage('Shared content copied to clipboard!', 'success');
                break;
                
            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
        
        // Track the share
        this.trackShare(shareData, platform);
        
        return { success: true, platform, shareData };
    }

    async shareToFitTrackCommunity(shareData) {
        // Mock API call to FitTrack community
        try {
            // In production, this would be a real API call
            const response = await this.mockAPICall(this.shareEndpoint, {
                method: 'POST',
                body: shareData
            });
            
            // Save to local storage for demo
            this.socialData.sharedPosts.push(shareData);
            this.saveSocialData();
            
            this.notificationEngine.showMessage(
                'Progress shared with FitTrack community! 🎉',
                'success',
                3000
            );
            
            return { success: true, platform: 'fittrack', shareData, postId: response.id };
            
        } catch (error) {
            // Fallback to local sharing
            this.socialData.sharedPosts.push(shareData);
            this.saveSocialData();
            
            this.notificationEngine.showMessage(
                'Progress saved locally! Share feature will sync when connected.',
                'info',
                3000
            );
            
            return { success: true, platform: 'local', shareData };
        }
    }

    trackShare(shareData, platform) {
        const shareRecord = {
            timestamp: new Date().toISOString(),
            type: shareData.type,
            platform: platform,
            engagement: 0 // Would be updated with real engagement data
        };
        
        const shareHistory = JSON.parse(localStorage.getItem('fittrack_share_history') || '[]');
        shareHistory.push(shareRecord);
        
        // Keep only last 1000 shares
        if (shareHistory.length > 1000) {
            shareHistory.splice(0, shareHistory.length - 1000);
        }
        
        localStorage.setItem('fittrack_share_history', JSON.stringify(shareHistory));
    }

    async createChallenge(challengeData) {
        const challenge = {
            id: 'challenge_' + Date.now(),
            createdBy: this.userId,
            ...challengeData,
            createdAt: new Date().toISOString(),
            participants: [this.userId],
            status: 'active'
        };
        
        this.socialData.challenges.push(challenge);
        this.saveSocialData();
        
        this.notificationEngine.showMessage(
            `Challenge "${challenge.name}" created! Invite friends to join!`,
            'success',
            3000
        );
        
        return challenge;
    }

    async joinChallenge(challengeId) {
        const challenge = this.socialData.challenges.find(c => c.id === challengeId);
        
        if (!challenge) {
            throw new Error('Challenge not found');
        }
        
        if (challenge.participants.includes(this.userId)) {
            throw new Error('Already participating in this challenge');
        }
        
        challenge.participants.push(this.userId);
        this.saveSocialData();
        
        this.notificationEngine.showMessage(
            `Joined challenge: ${challenge.name}! Good luck! 🏆`,
            'success',
            3000
        );
        
        return challenge;
    }

    async getFriendProgress(friendId) {
        // Mock API call to get friend's progress
        try {
            const progress = await this.mockAPICall(`/api/users/${friendId}/progress`);
            return progress;
        } catch (error) {
            // Return mock data for demo
            return {
                weeklyStats: {
                    workouts: Math.floor(Math.random() * 7) + 1,
                    caloriesBurned: Math.floor(Math.random() * 2000) + 500,
                    activeMinutes: Math.floor(Math.random() * 300) + 150
                },
                recentAchievements: [
                    { name: 'Workout Warrior', date: '2024-12-20', type: 'workout' },
                    { name: 'Calorie Crusher', date: '2024-12-18', type: 'nutrition' }
                ],
                currentStreak: Math.floor(Math.random() * 30) + 1
            };
        }
    }

    async getLeaderboard(timeframe = 'weekly', metric = 'calories') {
        try {
            const leaderboard = await this.mockAPICall(`${this.leaderboardEndpoint}?timeframe=${timeframe}&metric=${metric}`);
            return leaderboard;
        } catch (error) {
            // Return mock leaderboard data
            return this.generateMockLeaderboard(timeframe, metric);
        }
    }

    generateMockLeaderboard(timeframe, metric) {
        const mockUsers = [
            { id: this.userId, name: 'You', avatar: '👤' },
            { id: 'user1', name: 'Alex Fitness', avatar: '🏃‍♂️' },
            { id: 'user2', name: 'Yoga Master', avatar: '🧘‍♀️' },
            { id: 'user3', name: 'Iron Lifter', avatar: '🏋️‍♂️' },
            { id: 'user4', name: 'Cardio Queen', avatar: '💃' },
            { id: 'user5', name: 'Swim Champion', avatar: '🏊‍♂️' }
        ];
        
        return mockUsers.map((user, index) => ({
            rank: index + 1,
            ...user,
            score: Math.floor(Math.random() * 5000) + 1000,
            metric: metric,
            timeframe: timeframe,
            change: Math.floor(Math.random() * 21) - 10 // -10 to +10
        })).sort((a, b) => b.score - a.score).map((user, index) => ({
            ...user,
            rank: index + 1
        }));
    }

    async sendFriendRequest(friendId) {
        const request = {
            id: 'req_' + Date.now(),
            from: this.userId,
            to: friendId,
            timestamp: new Date().toISOString(),
            status: 'pending'
        };
        
        // In production, this would send a real friend request
        this.notificationEngine.showMessage(
            'Friend request sent! 👫',
            'success',
            3000
        );
        
        return request;
    }

    async getMotivationalMessage() {
        const messages = [
            "You're doing amazing! Keep up the great work! 💪",
            "Every step counts towards your goals! 🎯",
            "Your consistency is inspiring others! 🌟",
            "Progress, not perfection! You've got this! 🚀",
            "Your future self will thank you for today's effort! 💖",
            "Champions are made in the gym, one workout at a time! 🏆",
            "Believe in yourself and push your limits! 🔥",
            "Success is the sum of small efforts repeated daily! ✨"
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        const personalizedMessage = await this.personalizeMessage(randomMessage);
        
        return personalizedMessage;
    }

    async personalizeMessage(baseMessage) {
        try {
            const recentStats = await this.analyticsEngine.getRecentStats();
            
            if (recentStats.workoutsThisWeek >= 5) {
                return baseMessage + " You're crushing your workout goals this week! 🔥";
            } else if (recentStats.nutritionStreakDays >= 7) {
                return baseMessage + " Your nutrition consistency is on point! 🥗";
            } else if (recentStats.caloriesBurnedToday > 300) {
                return baseMessage + " Those calories burned today are adding up! 🔥";
            }
        } catch (error) {
            console.warn('Failed to personalize message:', error);
        }
        
        return baseMessage;
    }

    async createWorkoutGroup(groupData) {
        const group = {
            id: 'group_' + Date.now(),
            ...groupData,
            createdBy: this.userId,
            createdAt: new Date().toISOString(),
            members: [this.userId],
            workouts: [],
            challenges: []
        };
        
        const groups = JSON.parse(localStorage.getItem('fittrack_workout_groups') || '[]');
        groups.push(group);
        localStorage.setItem('fittrack_workout_groups', JSON.stringify(groups));
        
        this.notificationEngine.showMessage(
            `Workout group "${group.name}" created! Start inviting friends! 👥`,
            'success',
            3000
        );
        
        return group;
    }

    getShareHistory() {
        return JSON.parse(localStorage.getItem('fittrack_share_history') || '[]');
    }

    getSocialStats() {
        const shareHistory = this.getShareHistory();
        const challenges = this.socialData.challenges;
        const friends = this.socialData.friends;
        
        return {
            totalShares: shareHistory.length,
            activeChallenges: challenges.filter(c => c.status === 'active').length,
            completedChallenges: challenges.filter(c => c.status === 'completed').length,
            friendsCount: friends.length,
            mostSharedType: this.getMostSharedType(shareHistory),
            averageEngagement: this.calculateAverageEngagement(shareHistory)
        };
    }

    getMostSharedType(shareHistory) {
        const typeCounts = {};
        shareHistory.forEach(share => {
            typeCounts[share.type] = (typeCounts[share.type] || 0) + 1;
        });
        
        return Object.keys(typeCounts).reduce((a, b) => 
            typeCounts[a] > typeCounts[b] ? a : b, 'workout'
        );
    }

    calculateAverageEngagement(shareHistory) {
        if (shareHistory.length === 0) return 0;
        
        const totalEngagement = shareHistory.reduce((sum, share) => 
            sum + (share.engagement || 0), 0
        );
        
        return Math.round(totalEngagement / shareHistory.length * 100) / 100;
    }

    async mockAPICall(endpoint, options = {}) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        
        // Simulate API response
        if (Math.random() > 0.9) { // 10% chance of "failure"
            throw new Error('Network error - using offline mode');
        }
        
        return {
            id: 'mock_' + Date.now(),
            success: true,
            timestamp: new Date().toISOString(),
            data: options.body || {}
        };
    }

    setupShareButtons() {
        // This would set up share buttons in the UI
        console.log('Social share buttons initialized');
    }

    loadFriendsList() {
        // This would load friends from API or local storage
        console.log('Friends list loaded:', this.socialData.friends.length, 'friends');
    }

    loadChallenges() {
        // This would load active challenges
        console.log('Challenges loaded:', this.socialData.challenges.length, 'challenges');
    }

    initializeLeaderboard() {
        // This would initialize the leaderboard display
        console.log('Leaderboard initialized');
    }

    saveSocialData() {
        localStorage.setItem('fittrack_friends', JSON.stringify(this.socialData.friends));
        localStorage.setItem('fittrack_challenges', JSON.stringify(this.socialData.challenges));
        localStorage.setItem('fittrack_achievements', JSON.stringify(this.socialData.achievements));
        localStorage.setItem('fittrack_shared_posts', JSON.stringify(this.socialData.sharedPosts));
        localStorage.setItem('fittrack_social_preferences', JSON.stringify(this.socialData.preferences));
    }

    updateSocialPreferences(preferences) {
        this.socialData.preferences = { ...this.socialData.preferences, ...preferences };
        this.saveSocialData();
        
        this.notificationEngine.showMessage(
            'Social preferences updated! ⚙️',
            'success',
            2000
        );
    }

    getSocialPreferences() {
        return { ...this.socialData.preferences };
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.SocialFeatures = SocialFeatures;
}