import { randomUUID } from "crypto";

import { env } from "../config/env";
import {
  AuthResponse,
  CreatePrivilegedUserInput,
  RegisterInput,
  SafeUser,
  StoredUser,
  UpdateProfileInput,
  UserRole
} from "../models/user.model";
import { HttpError } from "../utils/http-error";
import { loginAttemptService } from "./login-attempt.service";
import { passwordService } from "./password.service";
import { TokenService } from "./token.service";
import { UserRepository } from "./user.repository";

interface LoginInput {
  email: string;
  password: string;
  ipAddress: string;
}

const emptyProfile = (): { bio: string; location: string; phone: string; avatarUrl: null } => ({
  bio: "",
  location: "",
  phone: "",
  avatarUrl: null
});

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService
  ) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    await this.ensureSeededSuperAdmin();

    const name = this.validateName(input.name);
    const email = this.validateEmail(input.email);
    const password = this.validatePassword(input.password);

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new HttpError("An account with that email already exists.", 409);
    }

    const now = new Date().toISOString();
    const user: StoredUser = {
      id: randomUUID(),
      name,
      email,
      passwordHash: await passwordService.hashPassword(password),
      role: UserRole.USER,
      ...emptyProfile(),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now
    };

    await this.userRepository.create(user);

    return this.buildAuthResponse(user);
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    await this.ensureSeededSuperAdmin();

    const email = this.validateEmail(input.email);
    const password = this.validatePassword(input.password, { requireStrongPassword: false });
    const rateLimitKey = `${input.ipAddress}:${email}`;

    loginAttemptService.assertCanAttempt(rateLimitKey);

    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      await passwordService.simulateVerification(password);
      loginAttemptService.recordFailure(rateLimitKey);
      throw new HttpError("Invalid email or password.", 401);
    }

    const passwordMatches = await passwordService.verifyPassword(password, user.passwordHash);

    if (!passwordMatches) {
      loginAttemptService.recordFailure(rateLimitKey);
      throw new HttpError("Invalid email or password.", 401);
    }

    loginAttemptService.recordSuccess(rateLimitKey);

    const updatedUser: StoredUser = {
      ...user,
      lastLoginAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await this.userRepository.update(updatedUser);

    return this.buildAuthResponse(updatedUser);
  }

  async getSafeUserById(userId: string): Promise<SafeUser> {
    await this.ensureSeededSuperAdmin();

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new HttpError("User not found.", 404);
    }

    return this.toSafeUser(user);
  }

  /** Updates the fields a traveller owns. Email and role are deliberately not editable here. */
  async updateProfile(userId: string, input: UpdateProfileInput): Promise<SafeUser> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new HttpError("User not found.", 404);
    }

    const updated: StoredUser = {
      ...user,
      name: input.name === undefined ? user.name : this.validateName(input.name),
      bio: input.bio === undefined ? user.bio : this.validateProfileText(input.bio, "Bio", 200),
      location:
        input.location === undefined
          ? user.location
          : this.validateProfileText(input.location, "Location", 80),
      phone:
        input.phone === undefined ? user.phone : this.validateProfileText(input.phone, "Phone", 30),
      avatarUrl:
        input.avatarUrl === undefined ? user.avatarUrl : this.validateAvatarUrl(input.avatarUrl),
      updatedAt: new Date().toISOString()
    };

    await this.userRepository.update(updated);

    return this.toSafeUser(updated);
  }

  async createPrivilegedUser(input: CreatePrivilegedUserInput): Promise<SafeUser> {
    await this.ensureSeededSuperAdmin();

    const name = this.validateName(input.name);
    const email = this.validateEmail(input.email);
    const password = this.validatePassword(input.password);

    if (![UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(input.role)) {
      throw new HttpError("Only admin and super_admin roles can be created here.", 400);
    }

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new HttpError("An account with that email already exists.", 409);
    }

    const now = new Date().toISOString();
    const user: StoredUser = {
      id: randomUUID(),
      name,
      email,
      passwordHash: await passwordService.hashPassword(password),
      role: input.role,
      ...emptyProfile(),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null
    };

    await this.userRepository.create(user);

    return this.toSafeUser(user);
  }

  /**
   * Returns the admin account for an email, creating it when it does not exist yet. Used to give
   * seeded demo hotels a real owner that can sign in and manage them.
   */
  async ensureAdminAccount(input: RegisterInput): Promise<SafeUser> {
    const email = this.validateEmail(input.email);
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      return this.toSafeUser(existingUser);
    }

    return this.createPrivilegedUser({ ...input, email, role: UserRole.ADMIN });
  }

  private async ensureSeededSuperAdmin(): Promise<void> {
    if (!env.superAdminEmail || !env.superAdminPassword) {
      return;
    }

    const normalizedEmail = this.validateEmail(env.superAdminEmail);
    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      return;
    }

    const now = new Date().toISOString();
    const seededUser: StoredUser = {
      id: randomUUID(),
      name: this.validateName(env.superAdminName),
      email: normalizedEmail,
      passwordHash: await passwordService.hashPassword(env.superAdminPassword),
      role: UserRole.SUPER_ADMIN,
      ...emptyProfile(),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null
    };

    await this.userRepository.create(seededUser);
  }

  private buildAuthResponse(user: StoredUser): AuthResponse {
    const token = this.tokenService.issueAccessToken(user);

    return {
      user: this.toSafeUser(user),
      accessToken: token.token,
      tokenType: "Bearer",
      expiresAt: token.expiresAt
    };
  }

  private toSafeUser(user: StoredUser): SafeUser {
    const { passwordHash: _passwordHash, ...safeUser } = user;

    // Accounts created before profiles existed have no such fields on disk.
    return {
      ...safeUser,
      bio: user.bio ?? "",
      location: user.location ?? "",
      phone: user.phone ?? "",
      avatarUrl: user.avatarUrl ?? null
    };
  }

  private validateProfileText(value: unknown, label: string, max: number): string {
    if (value === null || value === undefined) {
      return "";
    }

    if (typeof value !== "string") {
      throw new HttpError(`${label} must be text.`, 400);
    }

    const text = value.trim();

    if (text.length > max) {
      throw new HttpError(`${label} must be at most ${max} characters long.`, 400);
    }

    return text;
  }

  private validateAvatarUrl(value: unknown): string | null {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    if (
      typeof value !== "string" ||
      !/^https?:\/\/\S+$/i.test(value.trim()) ||
      value.length > 500
    ) {
      throw new HttpError("Avatar URL must be a valid http(s) link.", 400);
    }

    return value.trim();
  }

  private validateName(value: string): string {
    const name = value?.trim();

    if (!name) {
      throw new HttpError("Name is required.", 400);
    }

    if (name.length < 2 || name.length > 80) {
      throw new HttpError("Name must be between 2 and 80 characters long.", 400);
    }

    return name;
  }

  private validateEmail(value: string): string {
    const email = value?.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailPattern.test(email)) {
      throw new HttpError("A valid email address is required.", 400);
    }

    return email;
  }

  private validatePassword(
    value: string,
    options: { requireStrongPassword: boolean } = { requireStrongPassword: true }
  ): string {
    if (typeof value !== "string" || value.length < 8 || value.length > 128) {
      throw new HttpError("Password must be between 8 and 128 characters long.", 400);
    }

    if (options.requireStrongPassword) {
      const hasLowercase = /[a-z]/.test(value);
      const hasUppercase = /[A-Z]/.test(value);
      const hasDigit = /\d/.test(value);

      if (!hasLowercase || !hasUppercase || !hasDigit) {
        throw new HttpError(
          "Password must include at least one uppercase letter, one lowercase letter, and one number.",
          400
        );
      }
    }

    return value;
  }
}

const userRepository = new UserRepository(env.authDataFile);
const tokenService = new TokenService(env.authJwtSecret, env.authAccessTokenTtlSeconds);

export const authService = new AuthService(userRepository, tokenService);
