import { Platform } from 'react-native';

/**
 * Base URL of the EthioXplore backend API.
 *
 * The default points at a backend running on the same machine as the Expo dev server.
 * Override it with EXPO_PUBLIC_API_URL when you run on a real device (use your computer's
 * LAN IP, e.g. http://192.168.1.20:3000/api/v1) since "localhost" on a phone is the phone
 * itself, not your laptop.
 */
const envUrl = process.env.EXPO_PUBLIC_API_URL;

// Android emulators reach the host machine through 10.0.2.2, not localhost.
const localhost = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

export const API_BASE_URL = (envUrl && envUrl.trim()) || `${localhost}/api/v1`;
