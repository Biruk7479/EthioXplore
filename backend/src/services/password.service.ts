import { randomBytes, scrypt, timingSafeEqual } from "crypto";

const PASSWORD_HASH_PREFIX = "scrypt";
const PASSWORD_KEY_LENGTH = 64;
const SCRYPT_OPTIONS = {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 32 * 1024 * 1024
};
const DUMMY_SALT = "ethioxplore-dummy-salt";

export class PasswordService {
  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("base64url");
    const derivedKey = await this.deriveKey(password, salt);

    return [PASSWORD_HASH_PREFIX, salt, derivedKey.toString("base64url")].join("$");
  }

  async verifyPassword(password: string, encodedHash: string): Promise<boolean> {
    const [prefix, salt, expectedHash] = encodedHash.split("$");

    if (prefix !== PASSWORD_HASH_PREFIX || !salt || !expectedHash) {
      return false;
    }

    const derivedKey = await this.deriveKey(password, salt);
    const expectedBuffer = Buffer.from(expectedHash, "base64url");

    if (derivedKey.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(derivedKey, expectedBuffer);
  }

  async simulateVerification(password: string): Promise<void> {
    await this.deriveKey(password, DUMMY_SALT);
  }

  private async deriveKey(password: string, salt: string): Promise<Buffer> {
    return new Promise<Buffer>((resolve, reject) => {
      scrypt(password, salt, PASSWORD_KEY_LENGTH, SCRYPT_OPTIONS, (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      });
    });
  }
}

export const passwordService = new PasswordService();
