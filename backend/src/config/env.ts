import path from "path";

import dotenv from "dotenv";

dotenv.config();

const toPort = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const toPositiveInteger = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const optionalValue = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const nodeEnv = process.env.NODE_ENV ?? "development";
const authJwtSecret = optionalValue(process.env.AUTH_JWT_SECRET);
const superAdminEmail = optionalValue(process.env.SUPER_ADMIN_EMAIL);
const superAdminPassword = optionalValue(process.env.SUPER_ADMIN_PASSWORD);

if (nodeEnv === "production" && !authJwtSecret) {
  throw new Error("AUTH_JWT_SECRET must be configured in production.");
}

if (Boolean(superAdminEmail) !== Boolean(superAdminPassword)) {
  throw new Error("SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be provided together.");
}

export const env = {
  nodeEnv,
  port: toPort(process.env.PORT, 3000),
  databaseUrl: process.env.DATABASE_URL,
  authJwtSecret: authJwtSecret ?? "dev-only-change-this-secret",
  authAccessTokenTtlSeconds: toPositiveInteger(process.env.AUTH_ACCESS_TOKEN_TTL_SECONDS, 60 * 60),
  authDataFile: optionalValue(process.env.AUTH_DATA_FILE) ?? path.join(process.cwd(), "data", "users.json"),
  tripDataFile: optionalValue(process.env.TRIP_DATA_FILE) ?? path.join(process.cwd(), "data", "trips.json"),
  superAdminName: optionalValue(process.env.SUPER_ADMIN_NAME) ?? "Super Admin",
  superAdminEmail,
  superAdminPassword
};
