import { rm } from "fs/promises";
import os from "os";
import path from "path";

import request from "supertest";
import type { Application } from "express";

const dataDirectory = path.join(os.tmpdir(), "ethioxplore-trip-tests");

process.env.NODE_ENV = "test";
process.env.AUTH_JWT_SECRET = "test-secret";
process.env.AUTH_DATA_FILE = path.join(dataDirectory, "users.json");
process.env.TRIP_DATA_FILE = path.join(dataDirectory, "trips.json");
delete process.env.SUPER_ADMIN_EMAIL;
delete process.env.SUPER_ADMIN_PASSWORD;

import { createApp } from "../src/app";

interface Activity {
  id: string;
  time: string;
  title: string;
  estimatedCost: number;
}

interface Day {
  day: number;
  date: string | null;
  city: string;
  activities: Activity[];
  estimatedCost: number;
}

interface CostBreakdown {
  activities: number;
  lodging: number;
  transport: number;
  total: number;
}

interface Itinerary {
  tripTitle: string;
  duration: number;
  destinations: string[];
  days: Day[];
  estimatedCost: number;
  costBreakdown: CostBreakdown;
  planningNotes: string[];
}

interface Trip {
  id: string;
  title: string;
  status: string;
  source: string;
  duration: number;
  destinations: string[];
  days: Day[];
  estimatedCost: number;
  costBreakdown: CostBreakdown;
  startedAt: string | null;
  completedAt: string | null;
}

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const sumActivityCost = (days: Day[]): number =>
  days.reduce(
    (total, day) =>
      total + day.activities.reduce((sum, activity) => sum + activity.estimatedCost, 0),
    0
  );

let app: Application;
let travellerToken: string;

const signUp = async (email: string): Promise<string> => {
  const response = await request(app).post("/api/v1/auth/signup").send({
    name: "Trip Tester",
    email,
    password: "SecurePass123"
  });

  expect(response.status).toBe(201);
  return response.body.accessToken as string;
};

const plan = async (token: string, preferences: Record<string, unknown>): Promise<Itinerary> => {
  const response = await request(app)
    .post("/api/v1/trips/plan")
    .set("Authorization", `Bearer ${token}`)
    .send(preferences);

  expect(response.status).toBe(200);
  return response.body.trip as Itinerary;
};

const saveTrip = async (token: string, body: Record<string, unknown>): Promise<Trip> => {
  const response = await request(app)
    .post("/api/v1/trips")
    .set("Authorization", `Bearer ${token}`)
    .send(body);

  expect(response.status).toBe(201);
  return response.body.trip as Trip;
};

beforeEach(async () => {
  await rm(dataDirectory, { recursive: true, force: true });
  app = createApp();
  travellerToken = await signUp("traveller@example.com");
});

describe("trip planning", () => {
  it("requires an account before planning", async () => {
    const response = await request(app)
      .post("/api/v1/trips/plan")
      .send({ duration: 5, budget: 900 });

    expect(response.status).toBe(401);
  });

  it("builds a day-by-day itinerary from structured preferences", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 7,
      budget: 1500,
      interests: ["history", "religion"]
    });

    expect(itinerary.duration).toBe(7);
    expect(itinerary.days).toHaveLength(7);
    expect(itinerary.destinations).toContain("Addis Ababa");
    expect(itinerary.tripTitle).toEqual(expect.any(String));

    itinerary.days.forEach((day, index) => {
      expect(day.day).toBe(index + 1);
      expect(day.city).toEqual(expect.any(String));
      expect(day.activities.length).toBeGreaterThan(0);
    });
  });

  it("keeps every day in chronological order", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 9,
      budget: 2000,
      interests: ["history"]
    });

    for (const day of itinerary.days) {
      const times = day.activities.map((activity) => toMinutes(activity.time));
      const ordered = [...times].sort((a, b) => a - b);

      expect(times).toEqual(ordered);
      expect(new Set(times).size).toBe(times.length);
    }
  });

  it("reports a cost breakdown that adds up", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 6,
      budget: 1200,
      interests: ["culture"]
    });
    const { costBreakdown } = itinerary;

    expect(costBreakdown.activities).toBeCloseTo(sumActivityCost(itinerary.days), 2);
    expect(costBreakdown.total).toBeCloseTo(
      costBreakdown.activities + costBreakdown.lodging + costBreakdown.transport,
      2
    );
    expect(itinerary.estimatedCost).toBeCloseTo(costBreakdown.total, 2);
  });

  it("never schedules an evening-only experience during the day", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 6,
      budget: 1200,
      interests: ["culture", "food"],
      destinations: ["harar"]
    });

    const hyenaFeeding = itinerary.days
      .flatMap((day) => day.activities)
      .find((activity) => activity.title.toLowerCase().includes("hyena"));

    expect(hyenaFeeding).toBeDefined();
    expect(toMinutes(hyenaFeeding!.time)).toBeGreaterThanOrEqual(toMinutes("17:00"));
  });

  it("explains why a destination does not fit the trip length", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 2,
      budget: 400,
      destinations: ["lalibela"]
    });

    expect(itinerary.destinations).not.toContain("Lalibela");
    expect(itinerary.planningNotes.join(" ")).toMatch(/Lalibela needs at least 2 days/i);
  });

  it("surfaces the travel advisory when a restricted region is requested", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 9,
      budget: 3000,
      destinations: ["danakil"]
    });

    expect(itinerary.destinations).toContain("Danakil Depression");
    expect(itinerary.planningNotes.join(" ")).toMatch(/convoy/i);
  });

  it("keeps advisory regions out of routes it chooses on its own", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 12,
      budget: 4000,
      interests: ["adventure", "photography", "culture"]
    });

    expect(itinerary.destinations).not.toContain("Danakil Depression");
    expect(itinerary.destinations).not.toContain("Omo Valley");
    expect(itinerary.destinations).not.toContain("Axum");
  });

  it("says so when a requested place is not covered yet", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 5,
      budget: 900,
      destinations: ["Zanzibar"]
    });

    expect(itinerary.days).toHaveLength(5);
    expect(itinerary.planningNotes.join(" ")).toMatch(/Zanzibar/);
  });

  it("flags a plan that runs past the stated budget", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 6,
      budget: 250,
      interests: ["history"]
    });

    expect(itinerary.estimatedCost).toBeGreaterThan(250);
    expect(itinerary.planningNotes.join(" ")).toMatch(/over/i);
  });

  it("dates every day when a start date is supplied", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 4,
      budget: 800,
      startDate: "2026-09-01"
    });

    expect(itinerary.days.map((day) => day.date)).toEqual([
      "2026-09-01",
      "2026-09-02",
      "2026-09-03",
      "2026-09-04"
    ]);
  });

  it("is reachable at the documented AI planning endpoint", async () => {
    const response = await request(app)
      .post("/api/v1/ai/plan-trip")
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ duration: 3, budget: 500, interests: ["food"] });

    expect(response.status).toBe(200);
    expect(response.body.trip.days).toHaveLength(3);
  });

  it.each([
    ["a duration of zero", { duration: 0, budget: 500 }],
    ["a duration beyond a month", { duration: 45, budget: 500 }],
    ["a fractional duration", { duration: 3.5, budget: 500 }],
    ["a missing budget", { duration: 3 }],
    ["a negative budget", { duration: 3, budget: -100 }],
    ["an unknown pace", { duration: 3, budget: 500, pace: "sprint" }],
    ["interests that are not a list", { duration: 3, budget: 500, interests: "history" }],
    ["an impossible start date", { duration: 3, budget: 500, startDate: "2026-02-31" }],
    ["a malformed start date", { duration: 3, budget: 500, startDate: "01/09/2026" }]
  ])("rejects %s", async (_label, payload) => {
    const response = await request(app)
      .post("/api/v1/trips/plan")
      .set("Authorization", `Bearer ${travellerToken}`)
      .send(payload);

    expect(response.status).toBe(400);
  });
});

describe("trip recommendations", () => {
  it("serves curated trips without an account", async () => {
    const response = await request(app).get("/api/v1/trips/recommendations");

    expect(response.status).toBe(200);
    expect(response.body.recommendations.length).toBeGreaterThan(0);
  });

  it("returns a complete itinerary for every recommendation", async () => {
    const response = await request(app).get("/api/v1/trips/recommendations");

    for (const recommendation of response.body.recommendations) {
      expect(recommendation.id).toEqual(expect.any(String));
      expect(recommendation.tagline).toEqual(expect.any(String));
      expect(recommendation.itinerary.days).toHaveLength(recommendation.itinerary.duration);
      expect(recommendation.itinerary.days.every((day: Day) => day.activities.length > 0)).toBe(
        true
      );
    }
  });
});

describe("saving and reading trips", () => {
  it("generates and stores a trip from preferences", async () => {
    const trip = await saveTrip(travellerToken, {
      duration: 5,
      budget: 1000,
      interests: ["history"]
    });

    expect(trip.id).toEqual(expect.any(String));
    expect(trip.status).toBe("saved");
    expect(trip.source).toBe("ai");
    expect(trip.days).toHaveLength(5);
  });

  it("stores a curated recommendation by id", async () => {
    const trip = await saveTrip(travellerToken, { recommendationId: "historic-route" });

    expect(trip.source).toBe("recommended");
    expect(trip.destinations).toContain("Lalibela");
  });

  it("rejects a recommendation that does not exist", async () => {
    const response = await request(app)
      .post("/api/v1/trips")
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ recommendationId: "nowhere-special" });

    expect(response.status).toBe(404);
  });

  it("stores an itinerary the traveller already holds", async () => {
    const itinerary = await plan(travellerToken, {
      duration: 4,
      budget: 700,
      interests: ["coffee"]
    });
    const trip = await saveTrip(travellerToken, { itinerary, title: "My own plan" });

    expect(trip.title).toBe("My own plan");
    expect(trip.source).toBe("manual");
    expect(trip.days).toHaveLength(4);
  });

  it("refuses an itinerary that is not a valid plan", async () => {
    const response = await request(app)
      .post("/api/v1/trips")
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ itinerary: { tripTitle: "Broken", duration: 2, destinations: [], days: [] } });

    expect(response.status).toBe(400);
  });

  it("recomputes totals so a client cannot inflate the cost of its own plan", async () => {
    const itinerary = await plan(travellerToken, { duration: 3, budget: 600, interests: ["food"] });
    const expectedActivities = sumActivityCost(itinerary.days);

    const trip = await saveTrip(travellerToken, {
      itinerary: {
        ...itinerary,
        estimatedCost: 999999,
        costBreakdown: { ...itinerary.costBreakdown, activities: 999999, total: 999999 }
      }
    });

    expect(trip.costBreakdown.activities).toBeCloseTo(expectedActivities, 2);
    expect(trip.estimatedCost).toBeCloseTo(
      expectedActivities + itinerary.costBreakdown.lodging + itinerary.costBreakdown.transport,
      2
    );
  });

  it("groups trips into active, saved and past", async () => {
    await saveTrip(travellerToken, { duration: 3, budget: 500 });

    const response = await request(app)
      .get("/api/v1/trips")
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.saved).toHaveLength(1);
    expect(response.body.active).toHaveLength(0);
    expect(response.body.past).toHaveLength(0);
  });

  it("requires an account to list trips", async () => {
    const response = await request(app).get("/api/v1/trips");

    expect(response.status).toBe(401);
  });

  it("renames a trip", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });

    const response = await request(app)
      .put(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ title: "Coffee run" });

    expect(response.status).toBe(200);
    expect(response.body.trip.title).toBe("Coffee run");
  });

  it("deletes a trip", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });

    const deleteResponse = await request(app)
      .delete(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(deleteResponse.status).toBe(204);

    const getResponse = await request(app)
      .get(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(getResponse.status).toBe(404);
  });

  it("hides one traveller's trip from another", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    const otherToken = await signUp("someone-else@example.com");

    const readResponse = await request(app)
      .get(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(readResponse.status).toBe(404);

    const deleteResponse = await request(app)
      .delete(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(deleteResponse.status).toBe(404);

    const stillThere = await request(app)
      .get(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(stillThere.status).toBe(200);
  });
});

describe("running a trip", () => {
  const start = (token: string, tripId: string) =>
    request(app).post(`/api/v1/trips/${tripId}/start`).set("Authorization", `Bearer ${token}`);

  const timeline = (token: string, tripId: string) =>
    request(app).get(`/api/v1/trips/${tripId}/timeline`).set("Authorization", `Bearer ${token}`);

  const checkIn = (token: string, tripId: string, activityId: string) =>
    request(app)
      .post(`/api/v1/trips/${tripId}/activities/${activityId}/check-in`)
      .set("Authorization", `Bearer ${token}`);

  it("starts a trip and dates the itinerary", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    const response = await start(travellerToken, trip.id);

    expect(response.status).toBe(200);
    expect(response.body.trip.status).toBe("active");
    expect(response.body.trip.startedAt).toEqual(expect.any(String));
    expect(response.body.trip.days[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("refuses to run two trips at once", async () => {
    const first = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    const second = await saveTrip(travellerToken, { duration: 4, budget: 700 });

    expect((await start(travellerToken, first.id)).status).toBe(200);
    expect((await start(travellerToken, second.id)).status).toBe(409);
  });

  it("will not accept a check-in before the trip has started", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    const activityId = trip.days[0].activities[0].id;

    const response = await checkIn(travellerToken, trip.id, activityId);

    expect(response.status).toBe(409);
  });

  it("records a check-in and reports it on the timeline", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    await start(travellerToken, trip.id);

    const before = await timeline(travellerToken, trip.id);
    expect(before.status).toBe(200);
    expect(before.body.timeline.currentDay).toBe(1);
    expect(before.body.timeline.completedActivities).toBe(0);
    expect(before.body.timeline.entries[0].status).toBe("current");

    const activityId = before.body.timeline.entries[0].activity.id;
    expect((await checkIn(travellerToken, trip.id, activityId)).status).toBe(200);

    const after = await timeline(travellerToken, trip.id);
    expect(after.body.timeline.completedActivities).toBe(1);
    expect(after.body.timeline.entries[0].status).toBe("done");
    expect(after.body.timeline.entries[1].status).toBe("current");
  });

  it("treats a repeated check-in as the same check-in", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    await start(travellerToken, trip.id);

    const activityId = trip.days[0].activities[0].id;
    const first = await checkIn(travellerToken, trip.id, activityId);
    const second = await checkIn(travellerToken, trip.id, activityId);

    expect(second.status).toBe(200);

    const firstStamp = first.body.trip.days[0].activities[0].checkedInAt;
    const secondStamp = second.body.trip.days[0].activities[0].checkedInAt;

    expect(firstStamp).toEqual(expect.any(String));
    expect(secondStamp).toBe(firstStamp);

    const after = await timeline(travellerToken, trip.id);
    expect(after.body.timeline.completedActivities).toBe(1);
  });

  it("rejects a check-in for an activity that is not on the trip", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    await start(travellerToken, trip.id);

    const response = await checkIn(travellerToken, trip.id, "not-a-real-activity");

    expect(response.status).toBe(404);
  });

  it("completes a trip and files it under past trips", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    await start(travellerToken, trip.id);

    const completeResponse = await request(app)
      .post(`/api/v1/trips/${trip.id}/complete`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(completeResponse.status).toBe(200);
    expect(completeResponse.body.trip.status).toBe("completed");
    expect(completeResponse.body.trip.completedAt).toEqual(expect.any(String));

    const list = await request(app)
      .get("/api/v1/trips")
      .set("Authorization", `Bearer ${travellerToken}`);
    expect(list.body.past).toHaveLength(1);
    expect(list.body.saved).toHaveLength(0);
  });

  it("will not restart a finished trip", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });
    await start(travellerToken, trip.id);
    await request(app)
      .post(`/api/v1/trips/${trip.id}/complete`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect((await start(travellerToken, trip.id)).status).toBe(409);
  });

  it("cancels a saved trip without starting it", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });

    const response = await request(app)
      .put(`/api/v1/trips/${trip.id}`)
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ status: "cancelled" });

    expect(response.status).toBe(200);
    expect(response.body.trip.status).toBe("cancelled");

    const list = await request(app)
      .get("/api/v1/trips")
      .set("Authorization", `Bearer ${travellerToken}`);
    expect(list.body.past).toHaveLength(1);
  });

  it("will not complete a trip that never started", async () => {
    const trip = await saveTrip(travellerToken, { duration: 3, budget: 500 });

    const response = await request(app)
      .post(`/api/v1/trips/${trip.id}/complete`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(response.status).toBe(409);
  });
});

describe("destination and point of interest catalogue", () => {
  it("lists the destinations the planner can route to", async () => {
    const response = await request(app).get("/api/v1/destinations");

    expect(response.status).toBe(200);
    expect(response.body.destinations.map((entry: { name: string }) => entry.name)).toContain(
      "Lalibela"
    );
  });

  it("returns a destination with its points of interest", async () => {
    const response = await request(app).get("/api/v1/destinations/lalibela");

    expect(response.status).toBe(200);
    expect(response.body.destination.name).toBe("Lalibela");
    expect(response.body.pois.length).toBeGreaterThan(0);
  });

  it("reports an unknown destination as missing", async () => {
    const response = await request(app).get("/api/v1/destinations/atlantis");

    expect(response.status).toBe(404);
  });

  it("filters points of interest by destination", async () => {
    const response = await request(app).get("/api/v1/pois?destination=gondar");

    expect(response.status).toBe(200);
    expect(response.body.pois.length).toBeGreaterThan(0);
    expect(
      response.body.pois.every((poi: { destinationId: string }) => poi.destinationId === "gondar")
    ).toBe(true);
  });

  it("filters points of interest by interest", async () => {
    const response = await request(app).get("/api/v1/pois?interest=coffee");

    expect(response.status).toBe(200);
    expect(response.body.pois.length).toBeGreaterThan(0);
    expect(
      response.body.pois.every((poi: { interests: string[] }) => poi.interests.includes("coffee"))
    ).toBe(true);
  });

  it("returns a single point of interest with its destination", async () => {
    const response = await request(app).get("/api/v1/pois/poi-lalibela-bete-giyorgis");

    expect(response.status).toBe(200);
    expect(response.body.poi.name).toBe("Bete Giyorgis");
    expect(response.body.destination.name).toBe("Lalibela");
  });

  it("reports an unknown point of interest as missing", async () => {
    const response = await request(app).get("/api/v1/pois/poi-does-not-exist");

    expect(response.status).toBe(404);
  });
});
