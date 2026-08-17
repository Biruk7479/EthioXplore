import { api, setToken } from './api';
import { AuthResponse, AuthUser, ProfileInput } from './types';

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

/** The account behind the stored token. Used to restore a session on app start. */
export async function fetchMe(): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me');
  return data.user;
}

/** Saves the fields the traveller owns; email and role are fixed server-side. */
export async function updateProfile(input: ProfileInput): Promise<AuthUser> {
  const { data } = await api.patch<{ user: AuthUser }>('/auth/me', input);
  return data.user;
}

export async function logout(): Promise<void> {
  await setToken(null);
}
