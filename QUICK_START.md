# 🚀 JoltCab Mobile Apps - Quick Start Guide

Get up and running with JoltCab mobile apps in minutes!

---

## ⚡ 5-Minute Setup

### 1. Install Dependencies (2 minutes)

```bash
# Install global tools
npm install -g expo-cli eas-cli

# User App
cd apps/user-app
npm install

# Provider App
cd apps/provider-app
npm install
```

### 2. Configure Backend (1 minute)

Update API endpoints in both apps:

**File**: `src/constants/config.ts`
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_BACKEND_IP:3000',
  SOCKET_URL: 'http://YOUR_BACKEND_IP:3003',
  TIMEOUT: 30000,
};
```

💡 **Tip**: Use your computer's IP address, not `localhost`

### 3. Run the Apps (2 minutes)

```bash
# User App
cd apps/user-app
npm start

# Provider App (in another terminal)
cd apps/provider-app
npm start
```

Scan QR code with Expo Go app on your phone!

---

## 📱 Testing Without Backend

The apps work with mock data for testing UI/UX:

1. **Login Screen**: Use any email/password
2. **Book Ride**: Select locations on map
3. **Track Trip**: See simulated driver movement
4. **View History**: See sample trip data

---

## 🗺️ Google Maps Setup (Optional for Testing)

### Quick Setup (5 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project
3. Enable these APIs:
   - Maps SDK for Android
   - Maps SDK for iOS
   - Places API
4. Create API key
5. Update `app.json`:

```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_ANDROID_KEY"
        }
      }
    },
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_IOS_KEY"
      }
    }
  }
}
```

📚 **Detailed Guide**: [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md)

---

## 🧪 Quick Testing Checklist

### User App
- [ ] Open app and see splash screen
- [ ] Navigate through onboarding
- [ ] Login with test credentials
- [ ] View home dashboard
- [ ] Open book ride screen
- [ ] See map (if Google Maps configured)
- [ ] Navigate to other screens

### Provider App
- [ ] Open app and see splash screen
- [ ] Navigate through onboarding
- [ ] Login with test credentials
- [ ] View dashboard
- [ ] Toggle online/offline
- [ ] Navigate to other screens

---

## 🐛 Common Issues & Quick Fixes

### "Cannot connect to Metro"
```bash
# Clear cache and restart
npm start -- --clear
```

### "Maps not loading"
- Check Google Maps API key
- Verify APIs are enabled
- Wait 5-10 minutes for changes to propagate

### "Location not working"
- Grant location permissions in device settings
- Check app.json has location permissions

### "Build failed"
```bash
# Clean and reinstall
rm -rf node_modules
npm install
```

---

## 📚 Next Steps

### For Development
1. Read [README.md](./README.md) for full documentation
2. Explore project structure
3. Customize features
4. Add your branding

### For Production
1. Set up Google Maps API properly
2. Create app assets (icons, screenshots)
3. Test on physical devices
4. Follow [BUILD_INSTRUCTIONS.md](./BUILD_INSTRUCTIONS.md)
5. Deploy using [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## 💡 Pro Tips

### Development
- Use `npm start -- --clear` to clear cache
- Use `r` in terminal to reload app
- Use `m` to toggle menu
- Use Chrome DevTools for debugging

### Testing
- Test on both Android and iOS
- Test on different screen sizes
- Test with poor network connection
- Test location services

### Performance
- Enable Hermes engine for Android
- Optimize images
- Use production builds for testing
- Monitor memory usage

---

## 🎯 Feature Highlights

### User App
✨ Book rides with interactive maps  
✨ Real-time trip tracking  
✨ Multiple payment methods  
✨ Trip history and receipts  
✨ In-app chat with driver  

### Provider App
✨ Earnings dashboard  
✨ Accept/reject trip requests  
✨ GPS navigation  
✨ Real-time location tracking  
✨ Performance analytics  

---

## 📞 Need Help?

### Documentation
- [README.md](./README.md) - Complete documentation
- [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md) - Maps setup
- [BUILD_INSTRUCTIONS.md](./BUILD_INSTRUCTIONS.md) - Build guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide

### Resources
- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Google Maps Platform](https://developers.google.com/maps)

### Community
- [Expo Forums](https://forums.expo.dev)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/expo)

---

## 🎉 You're Ready!

The apps are now running and ready for development or testing. Enjoy building with JoltCab! 🚀

**Quick Commands Reference**:
```bash
# Start development
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Clear cache
npm start -- --clear

# Build for production
eas build --platform all
```

---

**Last Updated**: December 2024  
**Version**: 1.0.0