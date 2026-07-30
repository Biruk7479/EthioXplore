import { api, setToken } from './api';
import { AuthResponse } from './types';

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
  await setToken(data.accessToken);
  return data;
}

export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/signup', { name, email, password });
  await setToken(data.accessToken);
  return data;
}

export async function logout(): Promise<void> {
  await setToken(null);
}
