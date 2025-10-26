# 🗺️ Google Maps Setup Guide

## Overview
This guide explains how to set up Google Maps API for JoltCab mobile apps.

## Prerequisites
- Google Cloud Platform account
- Billing enabled on GCP project

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Note your Project ID

## Step 2: Enable Required APIs

Enable the following APIs in your GCP project:

1. **Maps SDK for Android**
   - Go to APIs & Services > Library
   - Search "Maps SDK for Android"
   - Click Enable

2. **Maps SDK for iOS**
   - Search "Maps SDK for iOS"
   - Click Enable

3. **Places API**
   - Search "Places API"
   - Click Enable

4. **Directions API**
   - Search "Directions API"
   - Click Enable

5. **Distance Matrix API**
   - Search "Distance Matrix API"
   - Click Enable

6. **Geocoding API**
   - Search "Geocoding API"
   - Click Enable

## Step 3: Create API Keys

### For Android:
1. Go to APIs & Services > Credentials
2. Click "Create Credentials" > "API Key"
3. Click "Restrict Key"
4. Under "Application restrictions", select "Android apps"
5. Add your package name: `com.joltcab.user` or `com.joltcab.provider`
6. Add SHA-1 fingerprint (get from: `keytool -list -v -keystore ~/.android/debug.keystore`)
7. Under "API restrictions", select "Restrict key"
8. Select the APIs enabled above
9. Save and copy the API key

### For iOS:
1. Create another API key
2. Under "Application restrictions", select "iOS apps"
3. Add your bundle identifier: `com.joltcab.user` or `com.joltcab.provider`
4. Restrict to the same APIs
5. Save and copy the API key

### For Development (Unrestricted):
1. Create a third API key for development
2. Leave unrestricted or restrict by IP
3. Use this key during development

## Step 4: Configure Apps

### User App Configuration

1. Create `.env` file in `apps/user-app/`:
```env
GOOGLE_MAPS_API_KEY_ANDROID=your_android_key_here
GOOGLE_MAPS_API_KEY_IOS=your_ios_key_here
GOOGLE_MAPS_API_KEY=your_dev_key_here
```

2. Update `app.json`:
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

### Provider App Configuration

Same steps as User App but with provider-specific keys.

## Step 5: Test Configuration

1. Run the app: `npm start`
2. Open on device/emulator
3. Navigate to map screen
4. Verify map loads correctly
5. Test location search
6. Test directions

## API Usage Limits

### Free Tier (Monthly):
- Maps SDK: $200 credit (≈28,000 map loads)
- Places API: $200 credit (≈17,000 requests)
- Directions API: $200 credit (≈40,000 requests)
- Geocoding API: $200 credit (≈40,000 requests)

### Cost Optimization:
1. Enable billing alerts
2. Set usage quotas
3. Cache API responses
4. Use static maps where possible
5. Implement request throttling

## Security Best Practices

1. **Never commit API keys to Git**
   - Add `.env` to `.gitignore`
   - Use environment variables

2. **Restrict API keys**
   - Always restrict by app package/bundle
   - Restrict to specific APIs
   - Add SHA-1 fingerprints

3. **Monitor usage**
   - Set up billing alerts
   - Review API usage regularly
   - Implement rate limiting

4. **Rotate keys regularly**
   - Change keys every 90 days
   - Use different keys for dev/prod

## Troubleshooting

### Map not loading:
- Verify API key is correct
- Check if APIs are enabled
- Verify package name matches
- Check SHA-1 fingerprint

### "This API project is not authorized":
- Enable required APIs in GCP
- Wait 5-10 minutes for changes to propagate
- Verify API restrictions

### "OVER_QUERY_LIMIT":
- Check billing is enabled
- Verify usage limits
- Implement caching
- Add request throttling

## Additional Resources

- [Google Maps Platform Documentation](https://developers.google.com/maps/documentation)
- [React Native Maps Documentation](https://github.com/react-native-maps/react-native-maps)
- [Expo Location Documentation](https://docs.expo.dev/versions/latest/sdk/location/)

## Support

For issues with Google Maps setup:
1. Check GCP Console for errors
2. Review API usage logs
3. Verify billing status
4. Contact Google Cloud Support