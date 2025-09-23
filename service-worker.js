const CACHE_NAME = 'fittrack-v2.0.0';
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/css/enhanced-styles.css',
    '/app.js',
    '/icons.js',
    '/js/modules/barcode-scanner.js',
    '/js/modules/nutrition-database.js',
    '/js/modules/notification-engine.js',
    '/js/modules/analytics-engine.js',
    '/js/modules/module-integration.js',
    '/js/modules/ai-food-recognition.js',
    '/js/modules/social-features.js',
    '/js/modules/meal-planning.js',
    '/js/modules/exercise-video-library.js',
    '/js/demo.js',
    '/manifest.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    'https://unpkg.com/@zxing/library@latest/umd/index.min.js'
];

// Install event
self.addEventListener('install', event => {
    console.log('FitTrack PWA v2.0.0 - Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('All files cached successfully');
                // Force activation of new service worker
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Cache installation failed:', error);
            })
    );
});

// Fetch event with enhanced caching strategies
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    
    // Different caching strategies for different types of requests
    if (request.method !== 'GET') {
        return; // Only cache GET requests
    }
    
    // Handle API requests with network-first strategy
    if (url.pathname.includes('/api/') || url.hostname.includes('api.')) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    // Cache successful API responses for 5 minutes
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME + '-api').then(cache => {
                            cache.put(request, responseClone);
                            // Set TTL for API cache
                            setTimeout(() => {
                                cache.delete(request);
                            }, 5 * 60 * 1000);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Return cached API response if available
                    return caches.match(request);
                })
        );
        return;
    }
    
    // Handle image requests with cache-first strategy
    if (request.destination === 'image') {
        event.respondWith(
            caches.match(request)
                .then(response => {
                    if (response) {
                        return response;
                    }
                    return fetch(request).then(fetchResponse => {
                        const responseClone = fetchResponse.clone();
                        caches.open(CACHE_NAME + '-images').then(cache => {
                            cache.put(request, responseClone);
                        });
                        return fetchResponse;
                    });
                })
        );
        return;
    }
    
    // Handle app shell with cache-first strategy
    event.respondWith(
        caches.match(request)
            .then(response => {
                // Cache hit - return response
                if (response) {
                    // Update cache in background for critical files
                    if (urlsToCache.includes(url.pathname)) {
                        fetch(request).then(fetchResponse => {
                            if (fetchResponse && fetchResponse.status === 200) {
                                caches.open(CACHE_NAME).then(cache => {
                                    cache.put(request, fetchResponse.clone());
                                });
                            }
                        }).catch(() => {
                            // Ignore fetch errors for background updates
                        });
                    }
                    return response;
                }
                
                // No cache hit - fetch from network
                return fetch(request).then(fetchResponse => {
                    // Check if valid response
                    if (!fetchResponse || fetchResponse.status !== 200 || fetchResponse.type !== 'basic') {
                        return fetchResponse;
                    }
                    
                    // Clone the response
                    const responseToCache = fetchResponse.clone();
                    
                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(request, responseToCache);
                        });
                    
                    return fetchResponse;
                });
            })
            .catch(() => {
                // Offline fallback
                if (request.destination === 'document') {
                    return caches.match('/index.html');
                }
                
                // For other requests, return a generic offline response
                return new Response(
                    JSON.stringify({
                        error: 'Offline',
                        message: 'You are offline. Some features may not be available.'
                    }),
                    {
                        headers: { 'Content-Type': 'application/json' },
                        status: 503
                    }
                );
            })
    );
});

// Activate event with enhanced cleanup
self.addEventListener('activate', event => {
    console.log('FitTrack PWA v2.0.0 - Activating...');
    const cacheWhitelist = [CACHE_NAME, CACHE_NAME + '-api', CACHE_NAME + '-images'];
    
    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheWhitelist.indexOf(cacheName) === -1) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // Take control of all pages immediately
            self.clients.claim()
        ]).then(() => {
            console.log('FitTrack PWA v2.0.0 - Activated successfully');
            // Notify all clients about the update
            self.clients.matchAll().then(clients => {
                clients.forEach(client => {
                    client.postMessage({
                        type: 'SW_UPDATED',
                        version: '2.0.0',
                        message: 'FitTrack has been updated with new features!'
                    });
                });
            });
        })
    );
});

// Background sync for offline data
self.addEventListener('sync', event => {
    if (event.tag === 'background-sync-fittrack') {
        event.waitUntil(
            syncOfflineData()
        );
    }
});

// Push notifications
self.addEventListener('push', event => {
    const options = {
        body: event.data ? event.data.text() : 'Stay motivated with FitTrack!',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Open App',
                icon: '/icons/icon-192.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/icons/icon-192.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('FitTrack', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling from main thread
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_NUTRITION_DATA') {
        event.waitUntil(
            cacheNutritionData(event.data.data)
        );
    }
});

// Periodic background sync
self.addEventListener('periodicsync', event => {
    if (event.tag === 'fittrack-daily-sync') {
        event.waitUntil(
            performDailySync()
        );
    }
});

// Helper function to sync offline data
async function syncOfflineData() {
    try {
        // Get offline data from IndexedDB
        const offlineData = await getOfflineData();
        
        if (offlineData.length > 0) {
            // Attempt to sync with server
            const syncResults = await Promise.allSettled(
                offlineData.map(data => syncDataToServer(data))
            );
            
            // Remove successfully synced data
            syncResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    removeOfflineData(offlineData[index].id);
                }
            });
            
            console.log(`Synced ${syncResults.filter(r => r.status === 'fulfilled').length} items`);
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// Helper function to cache nutrition data
async function cacheNutritionData(data) {
    try {
        const cache = await caches.open(CACHE_NAME + '-nutrition');
        const response = new Response(JSON.stringify(data), {
            headers: { 'Content-Type': 'application/json' }
        });
        await cache.put('/nutrition-data/' + data.id, response);
    } catch (error) {
        console.error('Failed to cache nutrition data:', error);
    }
}

// Helper function for daily sync
async function performDailySync() {
    try {
        // Clear old cached images
        const imageCache = await caches.open(CACHE_NAME + '-images');
        const keys = await imageCache.keys();
        const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        for (const request of keys) {
            const response = await imageCache.match(request);
            const dateHeader = response.headers.get('date');
            if (dateHeader && new Date(dateHeader).getTime() < oneWeekAgo) {
                await imageCache.delete(request);
            }
        }
        
        // Prefetch today's workout videos if user has a plan
        await prefetchWorkoutContent();
        
        console.log('Daily sync completed');
    } catch (error) {
        console.error('Daily sync failed:', error);
    }
}

// Helper function to prefetch workout content
async function prefetchWorkoutContent() {
    try {
        // This would fetch and cache workout thumbnails and metadata
        // Based on user's workout plan for today
        console.log('Prefetching workout content...');
    } catch (error) {
        console.error('Failed to prefetch workout content:', error);
    }
}

// Placeholder functions for offline data management
async function getOfflineData() {
    // This would retrieve data from IndexedDB that needs to be synced
    return [];
}

async function syncDataToServer(data) {
    // This would send data to the server
    const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    
    if (!response.ok) {
        throw new Error('Sync failed');
    }
    
    return response.json();
}

async function removeOfflineData(id) {
    // This would remove successfully synced data from IndexedDB
    console.log('Removing synced data:', id);
}