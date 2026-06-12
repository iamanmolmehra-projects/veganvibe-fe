/**
 * API Configuration
 *
 * Environment-specific API settings.
 * In production, pull these from environment variables or expo-constants.
 */

// import Constants from 'expo-constants';

const ENV = __DEV__ ? 'development' : 'production';

const configs = {
  development: {
    baseUrl: 'http://13.202.124.184:3000/api/v1',
    timeout: 15000,
    razorpayKeyId: 'rzp_test_XXXXXXXXXX',
  },
  production: {
    baseUrl: 'http://13.202.124.184:3000/api/v1',
    timeout: 10000,
    razorpayKeyId: 'rzp_live_XXXXXXXXXX',
  },
} as const;

export const API_CONFIG = configs[ENV];
