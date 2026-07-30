import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { API_BASE_URL } from './config';

const TOKEN_KEY = 'ethioxplore.accessToken';

// Kept in memory so request interceptors stay synchronous; AsyncStorage is the source of truth.
let accessToken: string | null = null;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

export async function setToken(token: string | null): Promise<void> {
  accessToken = token;
  if (token) {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }
}

export function getToken(): string | null {
  return accessToken;
}

/** Reload a persisted token into memory on app start. Returns true if a token was restored. */
export async function loadToken(): Promise<boolean> {
  const saved = await AsyncStorage.getItem(TOKEN_KEY);
  accessToken = saved;
  return Boolean(saved);
}

/** Turns an axios failure into a plain, user-facing message from the backend when it has one. */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (message) return message;
    if (error.code === 'ECONNABORTED') return 'The request timed out. Is the backend running?';
    if (!error.response) return 'Cannot reach the server. Check the API URL and that the backend is running.';
  }
  return fallback;
}
