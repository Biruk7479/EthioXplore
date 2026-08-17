import { rm } from "fs/promises";
import os from "os";
import path from "path";

import request from "supertest";

const authDataDirectory = path.join(os.tmpdir(), "ethioxplore-auth-tests");

process.env.NODE_ENV = "test";
process.env.AUTH_JWT_SECRET = "test-secret";
process.env.AUTH_DATA_FILE = path.join(authDataDirectory, "users.json");
process.env.SUPER_ADMIN_NAME = "Root User";
process.env.SUPER_ADMIN_EMAIL = "root@ethioxplore.test";
process.env.SUPER_ADMIN_PASSWORD = "RootPass123";

import { createApp } from "../src/app";

describe("auth endpoints", () => {
  beforeEach(async () => {
    await rm(authDataDirectory, { recursive: true, force: true });
  });

  it("registers a standard user and returns a bearer token", async () => {
    const response = await request(createApp()).post("/api/v1/auth/signup").send({
      name: "Selam User",
      email: "selam@example.com",
      password: "SecurePass123"
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe("selam@example.com");
    expect(response.body.user.role).toBe("user");
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.tokenType).toBe("Bearer");
  });

  it("does not allow public signup to elevate roles", async () => {
    const response = await request(createApp()).post("/api/v1/auth/signup").send({
      name: "Tesfa User",
      email: "tesfa@example.com",
      password: "SecurePass123",
      role: "super_admin"
    });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe("user");
  });

  it("logs in an existing user and returns the authenticated profile", async () => {
    const app = createApp();

    await request(app).post("/api/v1/auth/signup").send({
      name: "Hanna User",
      email: "hanna@example.com",
      password: "SecurePass123"
    });

    const loginResponse = await request(app).post("/api/v1/auth/login").send({
      email: "HANNA@example.com",
      password: "SecurePass123"
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.user.email).toBe("hanna@example.com");

    const meResponse = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${loginResponse.body.accessToken}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.email).toBe("hanna@example.com");
  });

  it("rejects duplicate registrations", async () => {
    const app = createApp();
    const payload = {
      name: "Duplicate User",
      email: "duplicate@example.com",
      password: "SecurePass123"
    };

    await request(app).post("/api/v1/auth/signup").send(payload);
    const duplicateResponse = await request(app).post("/api/v1/auth/signup").send(payload);

    expect(duplicateResponse.status).toBe(409);
  });

  it("lets a seeded super admin create admin users", async () => {
    const app = createApp();

    const loginResponse = await request(app).post("/api/v1/auth/login").send({
      email: "root@ethioxplore.test",
      password: "RootPass123"
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.user.role).toBe("super_admin");

    const createAdminResponse = await request(app)
      .post("/api/v1/auth/staff")
      .set("Authorization", `Bearer ${loginResponse.body.accessToken}`)
      .send({
        name: "Admin User",
        email: "admin@ethioxplore.test",
        password: "AdminPass123",
        role: "admin"
      });

    expect(createAdminResponse.status).toBe(201);
    expect(createAdminResponse.body.user.role).toBe("admin");
  });

  it("lets a signed-in user edit their own profile but not their role", async () => {
    const app = createApp();

    const signup = await request(app).post("/api/v1/auth/signup").send({
      name: "Profile User",
      email: "profile@example.com",
      password: "SecurePass123"
    });

    const token = signup.body.accessToken as string;

    const updated = await request(app)
      .patch("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Profile Updated",
        bio: "Exploring Ethiopia and beyond",
        location: "Addis Ababa, Ethiopia",
        phone: "+251700000000",
        role: "super_admin"
      });

    expect(updated.status).toBe(200);
    expect(updated.body.user).toMatchObject({
      name: "Profile Updated",
      bio: "Exploring Ethiopia and beyond",
      location: "Addis Ababa, Ethiopia",
      role: "user"
    });

    const me = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`);

    expect(me.body.user.name).toBe("Profile Updated");

    const anonymous = await request(app).patch("/api/v1/auth/me").send({ name: "Nope" });
    expect(anonymous.status).toBe(401);

    const tooLong = await request(app)
      .patch("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ bio: "x".repeat(300) });

    expect(tooLong.status).toBe(400);
  });

  it("rejects tampered bearer tokens", async () => {
    const app = createApp();

    const signupResponse = await request(app).post("/api/v1/auth/signup").send({
      name: "Tamper User",
      email: "tamper@example.com",
      password: "SecurePass123"
    });

    const [, _payload, signature] = signupResponse.body.accessToken.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({
        sub: signupResponse.body.user.id,
        email: "tamper@example.com",
        role: "super_admin",
        type: "access",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
        jti: "forged"
      })
    ).toString("base64url");
    const forgedToken = `x.${forgedPayload}.${signature}`;

    const response = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${forgedToken}`);

    expect(response.status).toBe(401);
  });

  it("prevents regular users from creating staff accounts", async () => {
    const app = createApp();

    const signupResponse = await request(app).post("/api/v1/auth/signup").send({
      name: "Regular User",
      email: "regular@example.com",
      password: "SecurePass123"
    });

    const response = await request(app)
      .post("/api/v1/auth/staff")
      .set("Authorization", `Bearer ${signupResponse.body.accessToken}`)
      .send({
        name: "Denied Admin",
        email: "denied-admin@example.com",
        password: "AdminPass123",
        role: "admin"
      });

    expect(response.status).toBe(403);
  });

  it("blocks login after repeated failed attempts", async () => {
    const app = createApp();

    await request(app).post("/api/v1/auth/signup").send({
      name: "Block User",
      email: "blocked@example.com",
      password: "SecurePass123"
    });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await request(app).post("/api/v1/auth/login").send({
        email: "blocked@example.com",
        password: "WrongPass123"
      });

      expect(response.status).toBe(401);
    }

    const blockedResponse = await request(app).post("/api/v1/auth/login").send({
      email: "blocked@example.com",
      password: "WrongPass123"
    });

    expect(blockedResponse.status).toBe(429);
  });
});
