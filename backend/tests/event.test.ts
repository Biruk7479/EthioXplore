import { rm } from "fs/promises";
import os from "os";
import path from "path";

import request from "supertest";
import type { Application } from "express";

const dataDirectory = path.join(os.tmpdir(), "ethioxplore-event-tests");

process.env.NODE_ENV = "test";
process.env.AUTH_JWT_SECRET = "test-secret";
process.env.AUTH_DATA_FILE = path.join(dataDirectory, "users.json");
process.env.EVENT_DATA_FILE = path.join(dataDirectory, "events.json");
process.env.SUPER_ADMIN_NAME = "Root User";
process.env.SUPER_ADMIN_EMAIL = "root@ethioxplore.test";
process.env.SUPER_ADMIN_PASSWORD = "RootPass123";

import { createApp } from "../src/app";

interface EventView {
  id: string;
  title: string;
  date: string;
  price: number;
  capacity: number;
  booked: number;
  spotsLeft: number;
  isSoldOut: boolean;
  isPublished: boolean;
}

interface TicketBooking {
  id: string;
  reference: string;
  eventTitle: string;
  tickets: number;
  totalPrice: number;
  status: string;
  guestEmail: string;
}

let app: Application;
let superAdminToken: string;
let organizerToken: string;
let rivalOrganizerToken: string;
let travellerToken: string;

const day = (daysFromToday: number): string =>
  new Date(Date.now() + daysFromToday * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const signUp = async (email: string): Promise<string> => {
  const response = await request(app).post("/api/v1/auth/signup").send({
    name: "Event Tester",
    email,
    password: "SecurePass123"
  });

  expect(response.status).toBe(201);
  return response.body.accessToken as string;
};

const createOrganizer = async (email: string): Promise<string> => {
  const created = await request(app)
    .post("/api/v1/auth/staff")
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({ name: "Event Organizer", email, password: "AdminPass123", role: "admin" });

  expect(created.status).toBe(201);

  const login = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password: "AdminPass123" });

  expect(login.status).toBe(200);
  return login.body.accessToken as string;
};

const createEvent = async (
  token: string,
  overrides: Record<string, unknown> = {}
): Promise<EventView> => {
  const response = await request(app)
    .post("/api/v1/events")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Timkat Festival",
      description: "Ethiopian Epiphany in Lalibela.",
      location: "Lalibela, Amhara",
      date: day(20),
      time: "08:00 AM",
      price: 500,
      capacity: 10,
      category: "Culture",
      ...overrides
    });

  expect(response.status).toBe(201);
  return response.body.event as EventView;
};

const bookTickets = async (
  token: string,
  eventId: string,
  tickets: number
): Promise<request.Response> =>
  request(app)
    .post(`/api/v1/events/${eventId}/bookings`)
    .set("Authorization", `Bearer ${token}`)
    .send({ tickets });

beforeEach(async () => {
  await rm(dataDirectory, { recursive: true, force: true });
  app = createApp();

  const rootLogin = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: "root@ethioxplore.test", password: "RootPass123" });

  expect(rootLogin.status).toBe(200);
  superAdminToken = rootLogin.body.accessToken as string;

  organizerToken = await createOrganizer("organizer@ethioxplore.test");
  rivalOrganizerToken = await createOrganizer("rival-organizer@ethioxplore.test");
  travellerToken = await signUp("event-traveller@ethioxplore.test");
});

describe("events", () => {
  it("publishes an organizer's event to the public feed", async () => {
    const event = await createEvent(organizerToken);

    const list = await request(app).get("/api/v1/events");

    expect(list.status).toBe(200);
    expect(list.body.events).toHaveLength(1);
    expect(list.body.events[0]).toMatchObject({
      id: event.id,
      title: "Timkat Festival",
      capacity: 10,
      booked: 0,
      spotsLeft: 10,
      isSoldOut: false
    });
  });

  it("hides unpublished and past events from the feed but not from the organizer", async () => {
    await createEvent(organizerToken, { title: "Draft Event", isPublished: false });
    await createEvent(organizerToken, { title: "Last Year", date: day(-40) });

    const list = await request(app).get("/api/v1/events");

    expect(list.status).toBe(200);
    expect(list.body.events).toHaveLength(0);

    const mine = await request(app)
      .get("/api/v1/events/mine")
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(mine.status).toBe(200);
    expect(mine.body.events).toHaveLength(2);
  });

  it("keeps event management to the organizer that created it", async () => {
    const denied = await request(app)
      .post("/api/v1/events")
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ title: "Traveller Event", location: "Addis", date: day(5), price: 10, capacity: 5 });

    expect(denied.status).toBe(403);

    const event = await createEvent(organizerToken);

    const rivalEdit = await request(app)
      .patch(`/api/v1/events/${event.id}`)
      .set("Authorization", `Bearer ${rivalOrganizerToken}`)
      .send({ title: "Hijacked" });

    expect(rivalEdit.status).toBe(403);

    const rivalBookings = await request(app)
      .get(`/api/v1/events/${event.id}/bookings`)
      .set("Authorization", `Bearer ${rivalOrganizerToken}`);

    expect(rivalBookings.status).toBe(403);

    const ownerEdit = await request(app)
      .patch(`/api/v1/events/${event.id}`)
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({ price: 650 });

    expect(ownerEdit.status).toBe(200);
    expect(ownerEdit.body.event.price).toBe(650);
  });

  it("sells tickets, prices them, and shows them to buyer and organizer", async () => {
    const event = await createEvent(organizerToken, { price: 350, capacity: 20 });

    const response = await bookTickets(travellerToken, event.id, 3);

    expect(response.status).toBe(201);

    const booking = response.body.booking as TicketBooking;
    expect(booking.reference).toMatch(/^EV-\d{6}$/);
    expect(booking.tickets).toBe(3);
    expect(booking.totalPrice).toBe(1050);
    expect(booking.status).toBe("confirmed");
    expect(booking.guestEmail).toBe("event-traveller@ethioxplore.test");

    const mine = await request(app)
      .get("/api/v1/events/bookings/me")
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(mine.status).toBe(200);
    expect(mine.body.bookings).toHaveLength(1);

    const organizerFeed = await request(app)
      .get(`/api/v1/events/${event.id}/bookings`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(organizerFeed.status).toBe(200);
    expect(organizerFeed.body.bookings[0].guestName).toBe("Event Tester");

    const updated = await request(app).get(`/api/v1/events/${event.id}`);
    expect(updated.body.event).toMatchObject({ booked: 3, spotsLeft: 17 });
  });

  it("stops overselling and frees the seats again on cancellation", async () => {
    const event = await createEvent(organizerToken, { capacity: 4 });
    const otherTravellerToken = await signUp("second-event@ethioxplore.test");

    const first = await bookTickets(travellerToken, event.id, 3);
    expect(first.status).toBe(201);

    const oversell = await bookTickets(otherTravellerToken, event.id, 2);
    expect(oversell.status).toBe(409);

    const fits = await bookTickets(otherTravellerToken, event.id, 1);
    expect(fits.status).toBe(201);

    const soldOut = await request(app).get(`/api/v1/events/${event.id}`);
    expect(soldOut.body.event).toMatchObject({ booked: 4, spotsLeft: 0, isSoldOut: true });

    const cancelled = await request(app)
      .post(`/api/v1/events/bookings/${first.body.booking.id}/cancel`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe("cancelled");

    const reopened = await request(app).get(`/api/v1/events/${event.id}`);
    expect(reopened.body.event).toMatchObject({ booked: 1, spotsLeft: 3, isSoldOut: false });
  });

  it("rejects bad event details and impossible ticket counts", async () => {
    const badDate = await request(app)
      .post("/api/v1/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({ title: "No date", location: "Addis Ababa", date: "soon", price: 100, capacity: 10 });

    expect(badDate.status).toBe(400);

    const event = await createEvent(organizerToken, { capacity: 5 });

    const zeroTickets = await bookTickets(travellerToken, event.id, 0);
    expect(zeroTickets.status).toBe(400);

    const anonymous = await request(app)
      .post(`/api/v1/events/${event.id}/bookings`)
      .send({ tickets: 1 });

    expect(anonymous.status).toBe(401);
  });

  it("will not shrink capacity below the tickets already sold", async () => {
    const event = await createEvent(organizerToken, { capacity: 10 });
    await bookTickets(travellerToken, event.id, 4);

    const shrink = await request(app)
      .patch(`/api/v1/events/${event.id}`)
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({ capacity: 2 });

    expect(shrink.status).toBe(409);

    const deletion = await request(app)
      .delete(`/api/v1/events/${event.id}`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(deletion.status).toBe(409);
  });
});
