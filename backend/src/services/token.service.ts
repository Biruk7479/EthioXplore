import { createHmac, randomUUID, timingSafeEqual } from "crypto";

import { UserRole } from "../models/user.model";
import { HttpError } from "../utils/http-error";

interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: "access";
  iat: number;
  exp: number;
  jti: string;
}

interface AccessTokenResult {
  token: string;
  expiresAt: string;
}

export class TokenService {
  constructor(
    private readonly secret: string,
    private readonly accessTokenTtlSeconds: number
  ) {}

  issueAccessToken(user: { id: string; email: string; role: UserRole }): AccessTokenResult {
    const now = Math.floor(Date.now() / 1000);
    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      type: "access",
      iat: now,
      exp: now + this.accessTokenTtlSeconds,
      jti: randomUUID()
    };

    return {
      token: this.sign(payload),
      expiresAt: new Date(payload.exp * 1000).toISOString()
    };
  }

  verifyAccessToken(token: string): TokenPayload {
    const [encodedHeader, encodedPayload, signature] = token.split(".");

    if (!encodedHeader || !encodedPayload || !signature) {
      throw new HttpError("Invalid authentication token.", 401);
    }

    const expectedSignature = this.createSignature(`${encodedHeader}.${encodedPayload}`);
    const providedSignature = Buffer.from(signature);
    const expectedSignatureBuffer = Buffer.from(expectedSignature);

    if (
      providedSignature.length !== expectedSignatureBuffer.length ||
      !timingSafeEqual(providedSignature, expectedSignatureBuffer)
    ) {
      throw new HttpError("Invalid authentication token.", 401);
    }

    let payload: TokenPayload;

    try {
      payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as TokenPayload;
    } catch {
      throw new HttpError("Invalid authentication token.", 401);
    }

    const now = Math.floor(Date.now() / 1000);

    if (payload.type !== "access" || payload.exp <= now) {
      throw new HttpError("Authentication token has expired.", 401);
    }

    return payload;
  }

  private sign(payload: TokenPayload): string {
    const encodedHeader = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = this.createSignature(`${encodedHeader}.${encodedPayload}`);

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  private createSignature(value: string): string {
    return createHmac("sha256", this.secret).update(value).digest("base64url");
  }
}

export type { TokenPayload };
