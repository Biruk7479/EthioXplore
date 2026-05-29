import request from "supertest";

import { createApp } from "../src/app";

describe("health endpoint", () => {
  it("returns service health", async () => {
    const response = await request(createApp()).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });
});
