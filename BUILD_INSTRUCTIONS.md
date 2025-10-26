# 📱 JoltCab Mobile Apps - Build Instructions

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Development Build](#development-build)
4. [Production Build](#production-build)
5. [App Store Submission](#app-store-submission)
6. [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

### Required Software
- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **Expo CLI**: Latest version
- **EAS CLI**: Latest version
- **Git**: Latest version

### For Android Development
- **Android Studio**: Latest version
- **Java JDK**: 11 or higher
- **Android SDK**: API Level 33 or higher

### For iOS Development (macOS only)
- **Xcode**: 14.x or higher
- **CocoaPods**: Latest version
- **iOS Simulator**: iOS 13.0 or higher

### Accounts Required
- **Expo Account**: [Sign up here](https://expo.dev/signup)
- **Google Cloud Platform**: For Google Maps API
- **Apple Developer Account**: For iOS builds ($99/year)
- **Google Play Console**: For Android builds ($25 one-time)

---

## 🌍 Environment Setup

### 1. Install Global Dependencies

```bash
# Install Expo CLI
npm install -g expo-cli

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login
```

### 2. Configure Google Maps API

Follow the [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md) guide to:
1. Create Google Cloud project
2. Enable required APIs
3. Generate API keys
4. Configure restrictions

### 3. Update Configuration Files

#### User App (`apps/user-app/app.json`):
```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_ANDROID_API_KEY"
        }
      }
    },
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_IOS_API_KEY"
      }
    }
  }
}
```

#### Provider App (`apps/provider-app/app.json`):
Same as User App but with provider-specific keys.

### 4. Install Dependencies

```bash
# User App
cd apps/user-app
npm install

# Provider App
cd ../provider-app
npm install
```

---

## 🚀 Development Build

### Running on Emulator/Simulator

#### Android Emulator
```bash
cd apps/user-app
npm run android

# Or for Provider App
cd apps/provider-app
npm run android
```

#### iOS Simulator (macOS only)
```bash
cd apps/user-app
npm run ios

# Or for Provider App
cd apps/provider-app
npm run ios
```

### Running on Physical Device

1. Install Expo Go app on your device:
   - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS](https://apps.apple.com/app/expo-go/id982107779)

2. Start development server:
```bash
cd apps/user-app
npm start
```

3. Scan QR code with:
   - **Android**: Expo Go app
   - **iOS**: Camera app

---

## 📦 Production Build

### Initial Setup

1. **Configure EAS Project**:
```bash
cd apps/user-app
eas build:configure
```

2. **Update app.json** with your EAS project ID:
```json
{
  "expo": {
    "extra": {
      "eas": {
        "projectId": "your-project-id-here"
      }
    }
  }
}
```

### Android Build (APK)

#### Build APK for Testing
```bash
cd apps/user-app
eas build --platform android --profile preview
```

This will:
- Build an APK file
- Provide download link when complete
- APK can be installed on any Android device

#### Build AAB for Play Store
```bash
cd apps/user-app
eas build --platform android --profile production
```

This will:
- Build an Android App Bundle (AAB)
- Optimized for Google Play Store
- Requires signing key

### iOS Build (IPA)

#### Build for TestFlight
```bash
cd apps/user-app
eas build --platform ios --profile preview
```

Requirements:
- Apple Developer Account
- Distribution certificate
- Provisioning profile

#### Build for App Store
```bash
cd apps/user-app
eas build --platform ios --profile production
```

### Build Both Platforms
```bash
cd apps/user-app
eas build --platform all --profile production
```

---

## 🎨 App Assets

### App Icons

#### Requirements:
- **Size**: 1024x1024 pixels
- **Format**: PNG (no transparency for iOS)
- **Location**: `assets/icon.png`

#### Generate Adaptive Icons (Android):
- **Size**: 1024x1024 pixels
- **Format**: PNG with transparency
- **Location**: `assets/adaptive-icon.png`

### Splash Screen

#### Requirements:
- **Size**: 1242x2436 pixels (minimum)
- **Format**: PNG
- **Location**: `assets/splash.png`
- **Background Color**: Set in app.json

### Notification Icon (Android)

#### Requirements:
- **Size**: 96x96 pixels
- **Format**: PNG (white icon, transparent background)
- **Location**: `assets/notification-icon.png`

---

## 📱 App Store Submission

### Google Play Store (Android)

#### 1. Prepare Store Listing

**Required Assets**:
- App icon (512x512 PNG)
- Feature graphic (1024x500 PNG)
- Screenshots (at least 2):
  - Phone: 1080x1920 or 1080x2340
  - Tablet: 1536x2048 (optional)
- Privacy policy URL
- App description (short & full)

**App Information**:
```
App Name: JoltCab (User/Driver)
Category: Maps & Navigation
Content Rating: Everyone
Price: Free
In-app Purchases: No
Ads: No
```

#### 2. Upload AAB

1. Go to [Google Play Console](https://play.google.com/console)
2. Create new app
3. Complete store listing
4. Upload AAB file
5. Complete content rating questionnaire
6. Set pricing & distribution
7. Submit for review

**Review Time**: 1-3 days

### Apple App Store (iOS)

#### 1. Prepare Store Listing

**Required Assets**:
- App icon (1024x1024 PNG)
- Screenshots (at least 1 per device):
  - iPhone 6.7": 1290x2796
  - iPhone 6.5": 1242x2688
  - iPhone 5.5": 1242x2208
  - iPad Pro 12.9": 2048x2732
- App preview video (optional)
- Privacy policy URL
- Support URL

**App Information**:
```
App Name: JoltCab (User/Driver)
Category: Navigation
Age Rating: 4+
Price: Free
In-App Purchases: No
```

#### 2. Upload to App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Create new app
3. Complete app information
4. Upload IPA via EAS or Xcode
5. Complete App Privacy details
6. Submit for review

**Review Time**: 1-3 days (can be longer)

---

## 🔐 Code Signing

### Android Signing

#### Generate Keystore
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore joltcab-user.keystore \
  -alias joltcab-user \
  -keyalg RSA -keysize 2048 -validity 10000
```

#### Configure EAS
EAS handles signing automatically. Store credentials securely:
```bash
eas credentials
```

### iOS Signing

#### Requirements:
- Apple Developer Account
- Distribution Certificate
- Provisioning Profile

#### Configure with EAS
```bash
eas credentials
```

EAS will guide you through:
1. Creating distribution certificate
2. Creating provisioning profile
3. Storing credentials securely

---

## 🧪 Testing Builds

### Internal Testing

#### Android (APK)
1. Download APK from EAS build
2. Enable "Install from Unknown Sources"
3. Install APK on device
4. Test all features

#### iOS (TestFlight)
1. Upload IPA to App Store Connect
2. Add internal testers
3. Testers receive TestFlight invitation
4. Install and test via TestFlight app

### Beta Testing

#### Android (Google Play)
1. Create closed/open testing track
2. Upload AAB
3. Add testers by email
4. Testers join via Play Store link

#### iOS (TestFlight)
1. Add external testers
2. Submit for beta review
3. Testers receive invitation
4. Install via TestFlight

---

## 🐛 Troubleshooting

### Common Build Errors

#### "Google Maps API key not found"
**Solution**: Verify API key in app.json and ensure it's not restricted

#### "Build failed: Gradle error"
**Solution**: 
```bash
cd android
./gradlew clean
cd ..
eas build --platform android --clear-cache
```

#### "iOS build failed: Provisioning profile"
**Solution**:
```bash
eas credentials
# Select "Remove all credentials"
# Then rebuild
```

#### "Expo SDK version mismatch"
**Solution**:
```bash
npm install expo@latest
expo upgrade
```

### Performance Issues

#### Large Bundle Size
**Solutions**:
- Enable Hermes engine (Android)
- Use production build
- Optimize images
- Remove unused dependencies

#### Slow Map Loading
**Solutions**:
- Verify Google Maps API key
- Check network connectivity
- Reduce initial map region size
- Enable map caching

### Debugging

#### View Build Logs
```bash
eas build:list
eas build:view [build-id]
```

#### Local Debugging
```bash
# Android
adb logcat

# iOS
xcrun simctl spawn booted log stream --predicate 'processImagePath endswith "JoltCab"'
```

---

## 📊 Build Checklist

### Pre-Build
- [ ] Update version number in app.json
- [ ] Update build number (iOS) / versionCode (Android)
- [ ] Configure Google Maps API keys
- [ ] Test on emulator/simulator
- [ ] Test on physical device
- [ ] Review app permissions
- [ ] Update privacy policy
- [ ] Prepare store assets

### Build
- [ ] Run production build
- [ ] Download and test APK/IPA
- [ ] Verify all features work
- [ ] Check app size
- [ ] Test on multiple devices
- [ ] Verify deep links
- [ ] Test push notifications

### Post-Build
- [ ] Upload to stores
- [ ] Complete store listings
- [ ] Submit for review
- [ ] Monitor review status
- [ ] Respond to review feedback
- [ ] Release to production

---

## 📞 Support

### Resources
- [Expo Documentation](https://docs.expo.dev)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
- [Google Maps Platform](https://developers.google.com/maps)

### Community
- [Expo Forums](https://forums.expo.dev)
- [React Native Community](https://reactnative.dev/community/overview)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/expo)

### Contact
For JoltCab-specific issues:
- Email: support@joltcab.com
- GitHub: [JoltCab Repository](https://github.com/joltcab)

---

**Last Updated**: December 2024  
**Version**: 1.0.0