# 📱 JoltCab Mobile Applications

Complete mobile applications for JoltCab ride-sharing platform, built with React Native and Expo.

## 📦 Applications

### 1. User App (`apps/user-app`)
Mobile application for passengers to book and track rides.

**Features**:
- 🚗 Book rides with real-time fare calculation
- 📍 Live trip tracking with Google Maps
- 💳 Multiple payment methods (Card, Wallet, Cash)
- ⭐ Rate and review trips
- 📜 Complete trip history
- 💬 In-app chat with driver
- 🔔 Push notifications
- 👤 Profile management

### 2. Provider App (`apps/provider-app`)
Mobile application for drivers to accept and complete trips.

**Features**:
- 📊 Earnings dashboard with statistics
- 🚦 Online/offline status toggle
- 📱 Accept/reject trip requests
- 🗺️ GPS navigation to pickup/destination
- 💰 Real-time earnings tracking
- 📈 Performance analytics
- 💬 In-app chat with passenger
- 📜 Trip history
- 👤 Driver profile management

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher
- Expo CLI (`npm install -g expo-cli`)
- EAS CLI (`npm install -g eas-cli`)

### Installation

```bash
# Clone the repository
git clone https://github.com/joltcab/mobile-apps.git
cd mobile-apps

# Install User App dependencies
cd apps/user-app
npm install

# Install Provider App dependencies
cd ../provider-app
npm install
```

### Configuration

#### 1. Google Maps API Keys
1. Follow [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md)
2. Update `app.json` in both apps with your API keys

#### 2. Backend API
Update API endpoints in `src/constants/config.ts`:
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000', // Your backend URL
  SOCKET_URL: 'http://localhost:3003', // Your socket URL
  TIMEOUT: 30000,
};
```

### Running the Apps

#### Development Mode

**User App**:
```bash
cd apps/user-app
npm start
```

**Provider App**:
```bash
cd apps/provider-app
npm start
```

#### On Android Emulator
```bash
npm run android
```

#### On iOS Simulator (macOS only)
```bash
npm run ios
```

#### On Physical Device
1. Install Expo Go app
2. Scan QR code from terminal

---

## 🏗️ Project Structure

```
mobile-apps/
├── apps/
│   ├── user-app/                 # User/Passenger App
│   │   ├── src/
│   │   │   ├── components/       # Reusable components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   └── TripCard.tsx
│   │   │   ├── screens/          # App screens
│   │   │   │   ├── SplashScreen.tsx
│   │   │   │   ├── OnboardingScreen.tsx
│   │   │   │   ├── LoginScreen.tsx
│   │   │   │   ├── RegisterScreen.tsx
│   │   │   │   ├── HomeScreen.tsx
│   │   │   │   ├── BookRideScreen.tsx
│   │   │   │   ├── TripTrackingScreen.tsx
│   │   │   │   ├── TripRatingScreen.tsx
│   │   │   │   ├── HistoryScreen.tsx
│   │   │   │   ├── WalletScreen.tsx
│   │   │   │   ├── ProfileScreen.tsx
│   │   │   │   └── SettingsScreen.tsx
│   │   │   ├── navigation/       # Navigation setup
│   │   │   ├── services/         # API & Socket services
│   │   │   ├── store/            # State management (Zustand)
│   │   │   ├── types/            # TypeScript types
│   │   │   └── constants/        # Colors, config
│   │   ├── assets/               # Images, fonts
│   │   ├── app.json              # Expo configuration
│   │   ├── eas.json              # EAS Build configuration
│   │   └── package.json
│   │
│   └── provider-app/             # Driver/Provider App
│       ├── src/
│       │   ├── components/       # Reusable components
│       │   ├── screens/          # App screens
│       │   │   ├── SplashScreen.tsx
│       │   │   ├── OnboardingScreen.tsx
│       │   │   ├── LoginScreen.tsx
│       │   │   ├── RegisterScreen.tsx
│       │   │   ├── DashboardScreen.tsx
│       │   │   ├── TripRequestsScreen.tsx
│       │   │   ├── ActiveTripScreen.tsx
│       │   │   ├── EarningsScreen.tsx
│       │   │   ├── HistoryScreen.tsx
│       │   │   ├── ProfileScreen.tsx
│       │   │   └── SettingsScreen.tsx
│       │   ├── navigation/
│       │   ├── services/
│       │   ├── store/
│       │   ├── types/
│       │   └── constants/
│       ├── assets/
│       ├── app.json
│       ├── eas.json
│       └── package.json
│
├── docs/                         # Documentation
│   ├── GOOGLE_MAPS_SETUP.md
│   ├── BUILD_INSTRUCTIONS.md
│   ├── DEPLOYMENT.md
│   └── APP_STORE_SUBMISSION.md
│
├── TODO.md                       # Development tasks
└── README.md                     # This file
```

---

## 🛠️ Technology Stack

### Core
- **React Native**: 0.74.5
- **Expo SDK**: 51.0.0
- **TypeScript**: 5.1.3

### Navigation
- **React Navigation**: 6.x
  - Stack Navigator
  - Bottom Tabs Navigator

### State Management
- **Zustand**: 4.4.7

### Networking
- **Axios**: 1.6.2 (REST API)
- **Socket.IO Client**: 4.7.2 (Real-time)

### Maps & Location
- **React Native Maps**: 1.14.0
- **Expo Location**: 17.0.1

### UI Components
- **Expo Vector Icons**: 14.0.0
- **Expo Linear Gradient**: 13.0.2

### Storage
- **AsyncStorage**: 1.23.1

### Notifications
- **Expo Notifications**: 0.28.1

---

## 📱 Features Implementation

### User App Features

#### ✅ Authentication
- Login with email/password
- Registration with validation
- JWT token management
- Auto-refresh tokens
- Session persistence

#### ✅ Booking System
- Interactive map with Google Maps
- Location search with autocomplete
- Pickup/dropoff selection
- Real-time fare calculation
- Multiple payment methods
- Instant booking

#### ✅ Trip Tracking
- Live map with driver location
- Real-time location updates
- ETA calculation
- Route visualization
- Driver information display
- In-app messaging

#### ✅ Trip Management
- Rate completed trips
- View trip history
- Filter trips (all, completed, cancelled)
- Digital receipts
- Trip details

#### ✅ Wallet & Payments
- View balance
- Transaction history
- Add/remove payment methods
- Apply promo codes

#### ✅ Profile & Settings
- Update profile information
- Change password
- Notification preferences
- Privacy settings
- Help & support

### Provider App Features

#### ✅ Driver Dashboard
- Earnings overview
- Online/offline toggle
- Active trip display
- Quick statistics
- Performance metrics

#### ✅ Trip Management
- Receive trip requests
- Accept/reject trips
- View trip details
- Navigate to pickup
- Start/complete trips

#### ✅ Active Trip
- Live map with navigation
- Passenger information
- Trip timer
- ETA to destination
- In-app messaging
- Call passenger

#### ✅ Earnings
- Daily/weekly/monthly earnings
- Earnings breakdown
- Trip statistics
- Performance charts

#### ✅ Profile & Settings
- Update driver information
- Vehicle details
- Document management
- Notification preferences

---

## 🔧 Configuration

### Environment Variables

Create `.env` file in each app:

```env
# API Configuration
API_BASE_URL=http://localhost:3000
SOCKET_URL=http://localhost:3003

# Google Maps
GOOGLE_MAPS_API_KEY_ANDROID=your_android_key
GOOGLE_MAPS_API_KEY_IOS=your_ios_key

# App Configuration
APP_ENV=development
```

### App Configuration (`app.json`)

Key configurations:
- Bundle identifiers
- Version numbers
- Permissions
- Google Maps API keys
- Splash screen
- App icons

---

## 📦 Building for Production

### Prerequisites
1. Install EAS CLI: `npm install -g eas-cli`
2. Login to Expo: `eas login`
3. Configure project: `eas build:configure`

### Build Commands

#### Android APK (for testing)
```bash
cd apps/user-app
eas build --platform android --profile preview
```

#### Android AAB (for Play Store)
```bash
cd apps/user-app
eas build --platform android --profile production
```

#### iOS IPA (for App Store)
```bash
cd apps/user-app
eas build --platform ios --profile production
```

#### Build Both Platforms
```bash
cd apps/user-app
eas build --platform all --profile production
```

### Detailed Instructions
See [BUILD_INSTRUCTIONS.md](./BUILD_INSTRUCTIONS.md) for complete build guide.

---

## 🚀 Deployment

### Google Play Store
1. Create app in Play Console
2. Complete store listing
3. Upload AAB file
4. Submit for review

### Apple App Store
1. Create app in App Store Connect
2. Complete app information
3. Upload IPA file
4. Submit for review

### Detailed Guide
See [DEPLOYMENT.md](./DEPLOYMENT.md) and [APP_STORE_SUBMISSION.md](./APP_STORE_SUBMISSION.md) for complete deployment guides.

---

## 🧪 Testing

### Unit Testing
```bash
npm test
```

### E2E Testing
```bash
npm run test:e2e
```

### Manual Testing Checklist
- [ ] Login/Registration flow
- [ ] Book a ride
- [ ] Track active trip
- [ ] Complete trip and rate
- [ ] View trip history
- [ ] Update profile
- [ ] Test notifications
- [ ] Test offline mode

---

## 📊 Performance

### Optimization Techniques
- Code splitting
- Lazy loading
- Image optimization
- Caching strategies
- Memoization
- Virtual lists

### Monitoring
- Crash reporting (Sentry)
- Analytics (Firebase)
- Performance monitoring
- User feedback

---

## 🔒 Security

### Implemented Security Measures
- JWT authentication
- Secure token storage
- HTTPS only
- Input validation
- XSS prevention
- SQL injection prevention
- Rate limiting
- Encrypted storage

---

## 🐛 Troubleshooting

### Common Issues

#### Maps not loading
**Solution**: Verify Google Maps API key is correct and APIs are enabled

#### Build fails
**Solution**: Clear cache and rebuild
```bash
npm run clean
npm install
eas build --clear-cache
```

#### Location not working
**Solution**: Check permissions in app.json and device settings

#### Socket connection fails
**Solution**: Verify backend is running and SOCKET_URL is correct

### More Help
See [BUILD_INSTRUCTIONS.md](./BUILD_INSTRUCTIONS.md#troubleshooting) for detailed troubleshooting.

---

## 📚 Documentation

- [Google Maps Setup](./GOOGLE_MAPS_SETUP.md)
- [Build Instructions](./BUILD_INSTRUCTIONS.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [App Store Submission](./APP_STORE_SUBMISSION.md)
- [TODO List](./TODO.md)

---

## 🤝 Contributing

### Development Workflow
1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request
5. Code review
6. Merge to main

### Code Style
- Use TypeScript
- Follow ESLint rules
- Write meaningful comments
- Use descriptive variable names
- Keep functions small and focused

---

## 📄 License

Copyright © 2024 JoltCab. All rights reserved.

---

## 📞 Support

### For Users
- Email: support@joltcab.com
- Website: https://joltcab.com/support
- Phone: 1-800-JOLTCAB

### For Developers
- Email: developers@joltcab.com
- Documentation: https://docs.joltcab.com
- GitHub: https://github.com/joltcab

---

## 🎉 Acknowledgments

Built with:
- React Native
- Expo
- Google Maps Platform
- Socket.IO
- And many other amazing open-source projects

---

**Version**: 1.0.0  
**Last Updated**: December 2024  
**Status**: Production Ready ✅