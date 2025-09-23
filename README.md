# FitTrack PWA - Enhanced Fitness & Nutrition Tracker

A Progressive Web App (PWA) for comprehensive fitness and nutrition tracking with advanced features including barcode scanning, smart notifications, and analytics engine.

## 🚀 Enhanced Features (NEW!)

### 📱 Advanced Food Tracking
- **Barcode Scanning**: Point camera at food barcodes for instant nutrition lookup
- **Photo Recognition**: Capture meal photos (framework ready for AI integration)
- **Smart Search**: Real-time food search with comprehensive nutrition database
- **Enhanced Database**: Detailed nutritional information with macronutrient tracking

### 🔔 Smart Notifications
- **Intelligent Reminders**: Hydration, meal, and workout notifications
- **Goal Celebrations**: Achievement notifications and progress updates
- **In-App Alerts**: Beautiful, non-intrusive notification system

### 📊 Advanced Analytics
- **Comprehensive Insights**: Food patterns, workout progress, and weight trends
- **Predictive Analytics**: Calorie burn predictions and goal forecasts
- **Smart Recommendations**: Personalized food and workout suggestions

### 💾 Enhanced Data Management
- **Multiple Storage Systems**: IndexedDB, localStorage, and cache API
- **Offline Support**: Full functionality without internet connection
- **Data Synchronization**: Seamless data consistency across sessions

## Original Features

### 🍽️ Food Logging
- **AI-Powered Food Recognition**: Take photos of your food and let Google Gemini AI identify them automatically
- **Manual Food Entry**: Add foods manually with portion sizes
- **Calorie Calculation**: Automatic calorie calculation based on food type and portion
- **Enhanced Food Database**: Over 40 common foods with accurate calorie data

### 💪 Workout Tracking
- **Exercise Logging**: Track pushups, pullups, squats, and running
- **Camera-Based Rep Counting**: AI-assisted rep counting for bodyweight exercises
- **Calorie Burn Calculation**: Automatic calorie burn estimation based on exercise type and duration

### 👟 Step Tracking
- **Device Motion API**: Real-time step counting using your device's accelerometer
- **Distance & Calorie Tracking**: Automatic calculation of distance walked and calories burned

### 📊 Progress Tracking
- **Weekly Charts**: Visual progress charts showing calories in vs. calories out
- **Data Export**: Export your data as JSON or CSV files
- **Statistics**: Comprehensive stats including total steps, workouts, and net calorie balance

### 🎨 PWA Features
- **Offline Support**: Works offline with service worker caching
- **Installable**: Can be installed on your device like a native app
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Dark/Light Theme**: Toggle between dark and light themes

## Setup Instructions

### 1. Generate PWA Icons
The app includes an icon generator for creating PWA icons:

1. Open `generate-icons.html` in your browser
2. Click "Generate Both Icons" to create 192x192 and 512x512 icons
3. Download the generated icons and place them in the `icons/` folder

### 2. API Configuration
The app uses Google Gemini API for food recognition:

- **API Key**: Already configured with the provided key
- **Endpoint**: Uses Gemini 1.5 Flash model for fast food identification
- **Fallback**: Falls back to manual entry if AI recognition fails

### 3. Running the App

#### Option 1: Local HTTP Server (Recommended)
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .

# Using PHP
php -S localhost:8000
```

#### Option 2: Direct File Access
You can open `index.html` directly in your browser, but some features (like camera access) may be limited.

### 4. Installing as PWA
1. Open the app in Chrome, Edge, or Safari
2. Look for the "Install" button in the address bar
3. Click to install the app on your device
4. The app will appear in your app drawer/start menu

## File Structure

```
FITNESS APP/
├── index.html              # Main app HTML
├── app.js                  # Main application logic
├── style.css              # App styling
├── manifest.json          # PWA manifest
├── service-worker.js      # Service worker for offline support
├── icons.js               # Icon generation script
├── generate-icons.html    # Icon generator interface
├── icons/                 # Generated PWA icons
│   ├── icon-192.png
│   └── icon-512.png
└── README.md              # This file
```

## Browser Compatibility

- **Chrome/Edge**: Full support including PWA installation
- **Safari**: Full support on iOS/macOS
- **Firefox**: Most features supported, limited PWA support
- **Mobile Browsers**: Optimized for mobile use

## Privacy & Data

- **Local Storage**: All data is stored locally on your device
- **No Account Required**: No sign-up or login needed
- **API Usage**: Food photos are sent to Google Gemini API for identification
- **Offline First**: Core functionality works without internet

## Troubleshooting

### Camera Access Issues
- Ensure you're using HTTPS or localhost
- Grant camera permissions when prompted
- Try refreshing the page if camera doesn't load

### Step Tracking Not Working
- Step tracking requires device motion permissions
- Works best on mobile devices with accelerometers
- Keep the app open for accurate tracking

### Food Recognition Errors
- Ensure good lighting and clear photos
- If AI fails, you can always enter food manually
- Check console for API error messages

## Customization

### Adding New Foods
Edit the `foodDatabase` object in `app.js`:
```javascript
foodDatabase: {
    'your_food': calories_per_100g,
    // ... other foods
}
```

### Modifying Exercise Types
Edit the `metValues` object for new exercises:
```javascript
metValues: {
    'your_exercise': met_value,
    // ... other exercises
}
```

## 🎯 Quick Start Guide for Enhanced Features

### 1. Barcode Scanning
1. Go to the Food tab
2. Click "Scan Barcode" 
3. Point camera at food package barcode
4. Review and adjust portion size
5. Add to your daily log

### 2. Smart Notifications
- Allow notifications when prompted
- Notifications will automatically remind you to:
  - Drink water every 2 hours
  - Log meals at appropriate times
  - Stay active with workout reminders

### 3. Enhanced Analytics
- View comprehensive insights in the dashboard
- Check weekly trends and patterns
- Get personalized recommendations

### 4. Offline Usage
- All features work offline after initial setup
- Scanned foods are cached for future use
- Data syncs when connection is restored

## 🛠️ Technical Architecture

The enhanced version uses a modular architecture:

```
js/modules/
├── barcode-scanner.js     # Camera & barcode scanning
├── nutrition-database.js  # Enhanced food database
├── notification-engine.js # Smart notifications
├── analytics-engine.js    # Data insights
└── module-integration.js  # Integration layer
```

### Browser Requirements
- Modern browser with ES6+ support
- Camera access for barcode scanning
- Notification permission for alerts
- IndexedDB support for data storage

## Credits

- **Enhanced Features**: Advanced modular architecture
- **Barcode Scanning**: ZXing library + Open Food Facts API
- **AI Framework**: Ready for future AI food recognition
- **Icons**: Custom generated icons
- **Framework**: Vanilla JavaScript PWA
- **Styling**: Custom CSS with modern design

---

## Version History

- **v1.0**: Initial release with basic tracking
- **v1.1**: Added AI-powered food recognition framework
- **v1.2**: Enhanced PWA features and icon generation
- **v2.0**: 🚀 **MAJOR UPDATE** - Barcode scanning, smart notifications, analytics engine, enhanced nutrition database

Enjoy your enhanced fitness tracking journey! 🏃‍♂️💪📱