export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000', // API Gateway
  TIMEOUT: 30000,
  SOCKET_URL: 'http://localhost:3003', // Realtime Service
};

export const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';

export const APP_CONFIG = {
  APP_NAME: 'JoltCab',
  APP_VERSION: '1.0.0',
  SUPPORT_EMAIL: 'support@joltcab.com',
  SUPPORT_PHONE: '+1234567890',
};

export const TRIP_CONFIG = {
  MIN_FARE: 5,
  BASE_FARE: 3,
  PER_KM_RATE: 1.5,
  PER_MINUTE_RATE: 0.5,
  CANCELLATION_FEE: 2,
  SEARCH_RADIUS_KM: 10,
};

export const MAP_CONFIG = {
  DEFAULT_ZOOM: 15,
  DEFAULT_LATITUDE: 37.78825,
  DEFAULT_LONGITUDE: -122.4324,
  LOCATION_UPDATE_INTERVAL: 5000, // 5 seconds
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@joltcab_access_token',
  REFRESH_TOKEN: '@joltcab_refresh_token',
  USER_DATA: '@joltcab_user_data',
  RECENT_LOCATIONS: '@joltcab_recent_locations',
};

export default {
  API_CONFIG,
  GOOGLE_MAPS_API_KEY,
  APP_CONFIG,
  TRIP_CONFIG,
  MAP_CONFIG,
  STORAGE_KEYS,
};