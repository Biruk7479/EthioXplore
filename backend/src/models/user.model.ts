export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin"
}

/** Optional details a traveller fills in on the Edit Profile screen. */
export interface UserProfile {
  bio: string;
  location: string;
  phone: string;
  avatarUrl: string | null;
}

export interface StoredUser extends UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface SafeUser extends UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface UpdateProfileInput {
  name?: string;
  bio?: string;
  location?: string;
  phone?: string;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  user: SafeUser;
  accessToken: string;
  tokenType: "Bearer";
  expiresAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface CreatePrivilegedUserInput extends RegisterInput {
  role: UserRole.ADMIN | UserRole.SUPER_ADMIN;
}
