# 🚀 JoltCab Mobile Apps - Deployment Guide

## 📋 Overview

This guide covers the complete deployment process for JoltCab mobile applications, from development to production release on Google Play Store and Apple App Store.

---

## 🎯 Deployment Stages

```
Development → Testing → Staging → Production
     ↓           ↓         ↓          ↓
  Local      Internal   Beta      Public
  Testing    Testing   Testing   Release
```

---

## 🔧 Pre-Deployment Setup

### 1. Environment Configuration

#### Backend API Configuration
Update API endpoints in both apps:

**User App** (`apps/user-app/src/constants/config.ts`):
```typescript
export const API_CONFIG = {
  BASE_URL: 'https://api.joltcab.com', // Production API
  SOCKET_URL: 'https://realtime.joltcab.com', // Production Socket
  TIMEOUT: 30000,
};
```

**Provider App** (`apps/provider-app/src/constants/config.ts`):
```typescript
export const API_CONFIG = {
  BASE_URL: 'https://api.joltcab.com',
  SOCKET_URL: 'https://realtime.joltcab.com',
  TIMEOUT: 30000,
};
```

#### Google Maps API Keys
1. Create production API keys (separate from development)
2. Restrict keys by:
   - Package name (Android)
   - Bundle identifier (iOS)
   - Specific APIs only
3. Update in `app.json` for both apps

#### Firebase Configuration
1. Create production Firebase projects:
   - `joltcab-user-prod`
   - `joltcab-provider-prod`
2. Download `google-services.json` (Android)
3. Download `GoogleService-Info.plist` (iOS)
4. Configure FCM for push notifications

### 2. Version Management

#### Semantic Versioning
Follow semantic versioning: `MAJOR.MINOR.PATCH`

Example:
- `1.0.0` - Initial release
- `1.0.1` - Bug fixes
- `1.1.0` - New features
- `2.0.0` - Breaking changes

#### Update Version Numbers

**app.json**:
```json
{
  "expo": {
    "version": "1.0.0",
    "android": {
      "versionCode": 1
    },
    "ios": {
      "buildNumber": "1"
    }
  }
}
```

**Version Code/Build Number Rules**:
- Increment for every build
- Android: Integer (1, 2, 3, ...)
- iOS: String ("1", "2", "3", ...)

---

## 🏗️ Build Process

### Development Builds

#### Purpose
- Local testing
- Internal team testing
- Feature development

#### Commands
```bash
# User App - Development
cd apps/user-app
eas build --profile development --platform android
eas build --profile development --platform ios

# Provider App - Development
cd apps/provider-app
eas build --profile development --platform android
eas build --profile development --platform ios
```

### Preview Builds

#### Purpose
- QA testing
- Stakeholder demos
- Beta testing preparation

#### Commands
```bash
# User App - Preview (APK for easy distribution)
cd apps/user-app
eas build --profile preview --platform android

# Provider App - Preview
cd apps/provider-app
eas build --profile preview --platform android
```

### Production Builds

#### Purpose
- App Store submission
- Public release

#### Pre-Build Checklist
- [ ] All features tested and working
- [ ] No console.log statements in production code
- [ ] API endpoints point to production
- [ ] Google Maps API keys configured
- [ ] Firebase configured for production
- [ ] Version numbers updated
- [ ] Release notes prepared
- [ ] Store assets ready

#### Commands
```bash
# User App - Production
cd apps/user-app
eas build --profile production --platform all

# Provider App - Production
cd apps/provider-app
eas build --profile production --platform all
```

---

## 📱 Platform-Specific Deployment

### Android Deployment (Google Play Store)

#### 1. Initial Setup

**Create App in Play Console**:
1. Go to [Google Play Console](https://play.google.com/console)
2. Click "Create app"
3. Fill in app details:
   - App name: "JoltCab" or "JoltCab Driver"
   - Default language: English (US)
   - App or game: App
   - Free or paid: Free
4. Accept declarations

#### 2. Store Listing

**Main Store Listing**:
```
App Name: JoltCab (or JoltCab Driver)
Short Description (80 chars):
"Book rides instantly with JoltCab - Fast, safe, and affordable"

Full Description (4000 chars):
"JoltCab is your reliable ride-sharing companion...
[Include features, benefits, and call-to-action]"

App Icon: 512x512 PNG
Feature Graphic: 1024x500 PNG
Screenshots: Minimum 2, maximum 8
  - Phone: 1080x1920 or 1080x2340
  - 7-inch tablet: 1536x2048 (optional)
  - 10-inch tablet: 2048x1536 (optional)
```

**App Category**:
- Category: Maps & Navigation
- Tags: ride-sharing, transportation, taxi

**Contact Details**:
- Email: support@joltcab.com
- Phone: +1-XXX-XXX-XXXX (optional)
- Website: https://joltcab.com

**Privacy Policy**:
- URL: https://joltcab.com/privacy

#### 3. Content Rating

Complete the questionnaire:
- Violence: None
- Sexual content: None
- Language: None
- Controlled substances: None
- Gambling: None
- Location sharing: Yes (for ride-sharing)

Expected Rating: Everyone

#### 4. App Content

**Privacy & Security**:
- Data safety section
- Declare data collection:
  - Location (precise)
  - Personal info (name, email, phone)
  - Financial info (payment methods)
  - Photos (profile picture)
- Data sharing: With service providers
- Data deletion: Available on request

**Government Apps**: No

**Financial Features**: No (payments handled by third party)

**Ads**: No

#### 5. Release Management

**Production Track**:
1. Upload AAB file
2. Release name: "Version 1.0.0"
3. Release notes:
```
What's new in version 1.0.0:
• Initial release
• Book rides instantly
• Real-time tracking
• Multiple payment methods
• In-app chat with driver
• Trip history and receipts
```

**Rollout Percentage**:
- Start with 10% rollout
- Monitor for crashes/issues
- Increase to 50% after 24 hours
- Full rollout after 48 hours

#### 6. Review & Publish

1. Review all sections
2. Submit for review
3. Review time: 1-3 days
4. Address any feedback
5. Publish when approved

### iOS Deployment (Apple App Store)

#### 1. Initial Setup

**Create App in App Store Connect**:
1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Click "My Apps" → "+"
3. Select "New App"
4. Fill in details:
   - Platform: iOS
   - Name: "JoltCab" or "JoltCab Driver"
   - Primary Language: English (US)
   - Bundle ID: com.joltcab.user (or provider)
   - SKU: joltcab-user-001

#### 2. App Information

**General Information**:
```
App Name: JoltCab
Subtitle (30 chars): Fast & Reliable Rides
Category: Navigation
Secondary Category: Travel

Privacy Policy URL: https://joltcab.com/privacy
```

**Age Rating**:
- Complete questionnaire
- Expected rating: 4+

**App Review Information**:
```
Contact Information:
- First Name: [Your Name]
- Last Name: [Your Name]
- Phone: +1-XXX-XXX-XXXX
- Email: review@joltcab.com

Demo Account (if required):
- Username: demo@joltcab.com
- Password: Demo123!
- Notes: Test account for app review
```

#### 3. Pricing and Availability

- Price: Free
- Availability: All countries
- Pre-order: No

#### 4. App Privacy

**Data Collection**:
- Location: Yes (for ride-sharing)
- Contact Info: Yes (name, email, phone)
- Financial Info: Yes (payment methods)
- User Content: Yes (profile photo)

**Data Usage**:
- App functionality
- Analytics
- Product personalization

**Data Linking**: Linked to user identity

**Tracking**: No

#### 5. Prepare for Submission

**App Store Screenshots**:
Required sizes:
- 6.7" Display (iPhone 14 Pro Max): 1290x2796
- 6.5" Display (iPhone 11 Pro Max): 1242x2688
- 5.5" Display (iPhone 8 Plus): 1242x2208
- 12.9" iPad Pro: 2048x2732

Minimum: 1 screenshot per size
Maximum: 10 screenshots per size

**App Preview Video** (optional):
- Length: 15-30 seconds
- Same sizes as screenshots
- Show key features

**Promotional Text** (170 chars):
```
Book your ride in seconds! Real-time tracking, multiple payment options, and 24/7 support. Download now and get moving!
```

**Description** (4000 chars):
```
JoltCab - Your Reliable Ride-Sharing Partner

[Detailed description with features, benefits, and call-to-action]
```

**Keywords** (100 chars):
```
ride,taxi,cab,transport,driver,uber,lyft,travel,navigation,maps
```

**Support URL**: https://joltcab.com/support

**Marketing URL**: https://joltcab.com

#### 6. Build Upload

**Via EAS**:
```bash
cd apps/user-app
eas build --platform ios --profile production
```

**Via Xcode** (alternative):
1. Open project in Xcode
2. Select "Any iOS Device"
3. Product → Archive
4. Upload to App Store Connect

#### 7. TestFlight (Optional)

**Internal Testing**:
1. Add internal testers
2. Testers receive email
3. Install via TestFlight app
4. Collect feedback

**External Testing**:
1. Add external testers
2. Submit for beta review
3. Distribute to testers
4. Collect feedback

#### 8. Submit for Review

1. Select build
2. Add version information
3. Add release notes
4. Submit for review
5. Review time: 24-48 hours
6. Address any feedback
7. Release when approved

---

## 🔄 Update Deployment

### Minor Updates (Bug Fixes)

**Version**: 1.0.0 → 1.0.1

**Process**:
1. Fix bugs in code
2. Update version numbers
3. Build new version
4. Submit to stores
5. Expedited review (if critical)

**Release Notes**:
```
Bug fixes and improvements:
• Fixed crash on trip completion
• Improved map performance
• Minor UI improvements
```

### Feature Updates

**Version**: 1.0.0 → 1.1.0

**Process**:
1. Develop and test new features
2. Update version numbers
3. Update screenshots (if UI changed)
4. Build new version
5. Submit to stores
6. Standard review process

**Release Notes**:
```
New features in version 1.1.0:
• Schedule rides in advance
• Favorite locations
• Split fare with friends
• Enhanced trip history
```

### Major Updates

**Version**: 1.0.0 → 2.0.0

**Process**:
1. Complete redesign/major changes
2. Extensive testing
3. Update all store assets
4. Build new version
5. Marketing campaign
6. Submit to stores
7. Phased rollout

**Release Notes**:
```
JoltCab 2.0 - Completely Redesigned!
• Brand new user interface
• Faster booking process
• Enhanced safety features
• Improved driver matching
• And much more!
```

---

## 📊 Post-Deployment Monitoring

### Metrics to Track

**App Performance**:
- Crash rate (target: <1%)
- ANR rate (Android, target: <0.5%)
- App startup time
- API response times
- Battery usage

**User Engagement**:
- Daily active users (DAU)
- Monthly active users (MAU)
- Session duration
- Retention rate (Day 1, 7, 30)
- Conversion rate (installs → bookings)

**Business Metrics**:
- Total rides booked
- Revenue per user
- Driver acceptance rate
- Trip completion rate
- User ratings

### Monitoring Tools

**Crash Reporting**:
- Sentry
- Firebase Crashlytics
- Bugsnag

**Analytics**:
- Google Analytics
- Firebase Analytics
- Mixpanel
- Amplitude

**Performance**:
- Firebase Performance Monitoring
- New Relic
- Datadog

### Alert Configuration

**Critical Alerts**:
- Crash rate > 2%
- API error rate > 5%
- Payment failures > 1%
- App not responding > 1%

**Warning Alerts**:
- Crash rate > 1%
- API response time > 3s
- Low user ratings (< 4.0)

---

## 🐛 Rollback Procedure

### When to Rollback

- Critical bugs affecting core functionality
- Crash rate > 5%
- Payment processing failures
- Security vulnerabilities
- Negative user feedback spike

### Rollback Steps

**Android**:
1. Go to Play Console
2. Navigate to Production track
3. Click "Create new release"
4. Select previous APK/AAB
5. Publish immediately

**iOS**:
1. Go to App Store Connect
2. Select previous version
3. Click "Submit for Review"
4. Request expedited review
5. Explain critical issue

### Post-Rollback

1. Notify users via in-app message
2. Fix issues in development
3. Test thoroughly
4. Redeploy fixed version
5. Monitor closely

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] Code reviewed and approved
- [ ] All tests passing
- [ ] No console.log in production
- [ ] API endpoints configured
- [ ] Google Maps keys configured
- [ ] Firebase configured
- [ ] Version numbers updated
- [ ] Release notes prepared
- [ ] Store assets ready
- [ ] Privacy policy updated
- [ ] Terms of service updated

### Build
- [ ] Production build successful
- [ ] APK/IPA downloaded
- [ ] Build tested on devices
- [ ] All features working
- [ ] No crashes or errors
- [ ] Performance acceptable
- [ ] Battery usage normal

### Store Submission
- [ ] Store listing complete
- [ ] Screenshots uploaded
- [ ] Description accurate
- [ ] Keywords optimized
- [ ] Privacy policy linked
- [ ] Contact info correct
- [ ] Build uploaded
- [ ] Submitted for review

### Post-Deployment
- [ ] Monitor crash reports
- [ ] Check user reviews
- [ ] Track key metrics
- [ ] Respond to feedback
- [ ] Plan next update

---

## 🆘 Emergency Procedures

### Critical Bug Discovered

**Immediate Actions**:
1. Assess severity and impact
2. Notify team and stakeholders
3. Create hotfix branch
4. Fix and test thoroughly
5. Build emergency update
6. Request expedited review
7. Monitor deployment

### Security Vulnerability

**Immediate Actions**:
1. Assess vulnerability severity
2. Disable affected features (if possible)
3. Notify security team
4. Create security patch
5. Test extensively
6. Deploy emergency update
7. Notify users if data compromised

### Server Outage

**Immediate Actions**:
1. Display maintenance message in app
2. Disable booking features
3. Notify users via push notification
4. Update status page
5. Restore service
6. Test thoroughly
7. Resume normal operations

---

## 📞 Support Contacts

### Platform Support
- **Google Play**: [Play Console Help](https://support.google.com/googleplay/android-developer)
- **Apple**: [App Store Connect Support](https://developer.apple.com/contact/)
- **Expo**: [Expo Support](https://expo.dev/support)

### Internal Team
- **Engineering**: engineering@joltcab.com
- **Product**: product@joltcab.com
- **Support**: support@joltcab.com
- **Emergency**: emergency@joltcab.com

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Maintained by**: JoltCab Engineering Team