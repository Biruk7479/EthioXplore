import { rm } from "fs/promises";
import os from "os";
import path from "path";

import request from "supertest";
import type { Application } from "express";

const dataDirectory = path.join(os.tmpdir(), "ethioxplore-hotel-tests");

process.env.NODE_ENV = "test";
process.env.AUTH_JWT_SECRET = "test-secret";
process.env.AUTH_DATA_FILE = path.join(dataDirectory, "users.json");
process.env.TRIP_DATA_FILE = path.join(dataDirectory, "trips.json");
process.env.HOTEL_DATA_FILE = path.join(dataDirectory, "hotels.json");
process.env.BOOKING_DATA_FILE = path.join(dataDirectory, "bookings.json");
process.env.SUPER_ADMIN_NAME = "Root User";
process.env.SUPER_ADMIN_EMAIL = "root@ethioxplore.test";
process.env.SUPER_ADMIN_PASSWORD = "RootPass123";

import { createApp } from "../src/app";

interface Room {
  id: string;
  name: string;
  pricePerNight: number;
  maxGuests: number;
  quantity: number;
  roomsAvailable: number;
  isAvailable: boolean;
}

interface Hotel {
  id: string;
  name: string;
  city: string;
  rating: number;
  pricePerNight: number | null;
  roomTypes: number;
  isPublished: boolean;
  rooms?: Room[];
}

interface Booking {
  id: string;
  reference: string;
  hotelName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  rooms: number;
  pricePerNight: number;
  totalPrice: number;
  currency: string;
  status: string;
  guestEmail: string;
}

let app: Application;
let superAdminToken: string;
let ownerToken: string;
let rivalAdminToken: string;
let travellerToken: string;

/** A date `daysFromToday` in the future, as YYYY-MM-DD. */
const day = (daysFromToday: number): string =>
  new Date(Date.now() + daysFromToday * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const signUp = async (email: string): Promise<string> => {
  const response = await request(app).post("/api/v1/auth/signup").send({
    name: "Hotel Tester",
    email,
    password: "SecurePass123"
  });

  expect(response.status).toBe(201);
  return response.body.accessToken as string;
};

const loginSuperAdmin = async (): Promise<string> => {
  const response = await request(app).post("/api/v1/auth/login").send({
    email: "root@ethioxplore.test",
    password: "RootPass123"
  });

  expect(response.status).toBe(200);
  return response.body.accessToken as string;
};

const createAdmin = async (email: string): Promise<string> => {
  const created = await request(app)
    .post("/api/v1/auth/staff")
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({ name: "Hotel Admin", email, password: "AdminPass123", role: "admin" });

  expect(created.status).toBe(201);

  const login = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password: "AdminPass123" });

  expect(login.status).toBe(200);
  return login.body.accessToken as string;
};

const createHotel = async (
  token: string,
  overrides: Record<string, unknown> = {}
): Promise<Hotel> => {
  const response = await request(app)
    .post("/api/v1/hotels")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Skylight Hotel",
      city: "Addis Ababa",
      address: "Bole Road, Addis Ababa",
      description: "Modern hotel near the airport.",
      rating: 4.5,
      amenities: ["Free Wi-Fi", "Breakfast"],
      imageUrl: "https://example.com/skylight.jpg",
      ...overrides
    });

  expect(response.status).toBe(201);
  return response.body.hotel as Hotel;
};

const addRoom = async (
  token: string,
  hotelId: string,
  overrides: Record<string, unknown> = {}
): Promise<Room> => {
  const response = await request(app)
    .post(`/api/v1/hotels/${hotelId}/rooms`)
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Standard Room",
      bedType: "1 Queen Bed",
      maxGuests: 2,
      pricePerNight: 6430,
      quantity: 1,
      amenities: ["Free WiFi", "Breakfast"],
      ...overrides
    });

  expect(response.status).toBe(201);
  return response.body.room as Room;
};

const book = async (token: string, body: Record<string, unknown>): Promise<request.Response> =>
  request(app).post("/api/v1/bookings").set("Authorization", `Bearer ${token}`).send(body);

beforeEach(async () => {
  await rm(dataDirectory, { recursive: true, force: true });
  app = createApp();
  superAdminToken = await loginSuperAdmin();
  ownerToken = await createAdmin("owner@ethioxplore.test");
  rivalAdminToken = await createAdmin("rival@ethioxplore.test");
  travellerToken = await signUp("traveller@ethioxplore.test");
});

describe("hotel management", () => {
  it("lets an admin publish a hotel with rooms that travellers can then browse", async () => {
    const hotel = await createHotel(ownerToken);
    await addRoom(ownerToken, hotel.id, { name: "Standard Room", pricePerNight: 6430 });
    await addRoom(ownerToken, hotel.id, { name: "Master Room", pricePerNight: 10430 });

    const list = await request(app).get("/api/v1/hotels");

    expect(list.status).toBe(200);
    expect(list.body.hotels).toHaveLength(1);
    // The card shows the cheapest bookable room.
    expect(list.body.hotels[0]).toMatchObject({
      name: "Skylight Hotel",
      city: "Addis Ababa",
      rating: 4.5,
      pricePerNight: 6430,
      roomTypes: 2
    });

    const detail = await request(app).get(`/api/v1/hotels/${hotel.id}`);

    expect(detail.status).toBe(200);
    expect(detail.body.hotel.rooms.map((room: Room) => room.name)).toEqual([
      "Standard Room",
      "Master Room"
    ]);
  });

  it("hides unpublished hotels and hotels without rooms from travellers", async () => {
    const unpublished = await createHotel(ownerToken, {
      name: "Draft Hotel",
      isPublished: false
    });
    await addRoom(ownerToken, unpublished.id);
    await createHotel(ownerToken, { name: "Empty Hotel" });

    const list = await request(app).get("/api/v1/hotels");

    expect(list.status).toBe(200);
    expect(list.body.hotels).toHaveLength(0);

    // The owner still sees both of them on the admin side.
    const owned = await request(app)
      .get("/api/v1/hotels/mine")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(owned.status).toBe(200);
    expect(owned.body.hotels).toHaveLength(2);
  });

  it("keeps a fully booked hotel in the results, marked as unavailable", async () => {
    const hotel = await createHotel(ownerToken, { name: "One Room Inn" });
    const room = await addRoom(ownerToken, hotel.id, { quantity: 1 });

    const booked = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(6),
      checkOut: day(7),
      guests: 2
    });

    expect(booked.status).toBe(201);

    const list = await request(app)
      .get("/api/v1/hotels")
      .query({ checkIn: day(6), checkOut: day(7), guests: 2 });

    expect(list.status).toBe(200);
    // Still listed with its price, so the traveller can see it and shift their dates.
    expect(list.body.hotels[0]).toMatchObject({
      name: "One Room Inn",
      pricePerNight: 6430,
      hasAvailability: false
    });

    const freeDates = await request(app)
      .get("/api/v1/hotels")
      .query({ checkIn: day(20), checkOut: day(21), guests: 2 });

    expect(freeDates.body.hotels[0].hasAvailability).toBe(true);
  });

  it("lists hotels from every city when no city is given", async () => {
    const addis = await createHotel(ownerToken, { name: "Addis Inn", city: "Addis Ababa" });
    await addRoom(ownerToken, addis.id);
    const gondar = await createHotel(ownerToken, { name: "Gondar Lodge", city: "Gondar" });
    await addRoom(ownerToken, gondar.id);

    const all = await request(app).get("/api/v1/hotels");
    expect(all.body.hotels.map((hotel: Hotel) => hotel.name).sort()).toEqual([
      "Addis Inn",
      "Gondar Lodge"
    ]);

    const filtered = await request(app).get("/api/v1/hotels").query({ city: "Gondar" });
    expect(filtered.body.hotels).toHaveLength(1);
    expect(filtered.body.hotels[0].name).toBe("Gondar Lodge");
  });

  it("refuses hotel creation for travellers and edits from other admins", async () => {
    const denied = await request(app)
      .post("/api/v1/hotels")
      .set("Authorization", `Bearer ${travellerToken}`)
      .send({ name: "Traveller Hotel", city: "Addis Ababa", address: "Somewhere" });

    expect(denied.status).toBe(403);

    const hotel = await createHotel(ownerToken);

    const rivalEdit = await request(app)
      .patch(`/api/v1/hotels/${hotel.id}`)
      .set("Authorization", `Bearer ${rivalAdminToken}`)
      .send({ name: "Hijacked" });

    expect(rivalEdit.status).toBe(403);

    const rivalRoom = await request(app)
      .post(`/api/v1/hotels/${hotel.id}/rooms`)
      .set("Authorization", `Bearer ${rivalAdminToken}`)
      .send({ name: "Rival Room", bedType: "1 Bed", maxGuests: 2, pricePerNight: 100 });

    expect(rivalRoom.status).toBe(403);

    // A super admin may still step in.
    const superEdit = await request(app)
      .patch(`/api/v1/hotels/${hotel.id}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ rating: 4.9 });

    expect(superEdit.status).toBe(200);
    expect(superEdit.body.hotel.rating).toBe(4.9);
  });

  it("rejects invalid hotel and room details", async () => {
    const badHotel = await request(app)
      .post("/api/v1/hotels")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "X", city: "Addis Ababa", address: "Bole Road" });

    expect(badHotel.status).toBe(400);

    const hotel = await createHotel(ownerToken);

    const badRoom = await request(app)
      .post(`/api/v1/hotels/${hotel.id}/rooms`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Standard Room", bedType: "1 Queen Bed", maxGuests: 2, pricePerNight: -5 });

    expect(badRoom.status).toBe(400);
  });

  it("keeps room edits on the owning hotel and applies them to the traveller view", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id);

    const updated = await request(app)
      .patch(`/api/v1/hotels/${hotel.id}/rooms/${room.id}`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ pricePerNight: 7200, quantity: 4 });

    expect(updated.status).toBe(200);
    expect(updated.body.room).toMatchObject({ pricePerNight: 7200, quantity: 4 });

    const rooms = await request(app).get(`/api/v1/hotels/${hotel.id}/rooms`);

    expect(rooms.status).toBe(200);
    expect(rooms.body.rooms[0].pricePerNight).toBe(7200);
  });
});

describe("bookings", () => {
  it("books a room, prices the stay by night and lists it for the traveller", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id, { quantity: 2, pricePerNight: 6430 });

    const response = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(10),
      checkOut: day(12),
      guests: 2
    });

    expect(response.status).toBe(201);

    const booking = response.body.booking as Booking;
    expect(booking.reference).toMatch(/^EX-\d{6}$/);
    expect(booking.nights).toBe(2);
    expect(booking.totalPrice).toBe(6430 * 2);
    expect(booking.currency).toBe("ETB");
    expect(booking.status).toBe("confirmed");
    expect(booking.guestEmail).toBe("traveller@ethioxplore.test");

    const mine = await request(app)
      .get("/api/v1/bookings")
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(mine.status).toBe(200);
    expect(mine.body.bookings).toHaveLength(1);
    expect(mine.body.bookings[0].reference).toBe(booking.reference);

    const ownerFeed = await request(app)
      .get(`/api/v1/hotels/${hotel.id}/bookings`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(ownerFeed.status).toBe(200);
    expect(ownerFeed.body.bookings[0].guestName).toBe("Hotel Tester");
  });

  it("stops overbooking a room and frees it again after a cancellation", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id, { quantity: 1 });
    const otherTravellerToken = await signUp("second@ethioxplore.test");

    const first = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(5),
      checkOut: day(7),
      guests: 2
    });

    expect(first.status).toBe(201);

    const clash = await book(otherTravellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(6),
      checkOut: day(8),
      guests: 1
    });

    expect(clash.status).toBe(409);

    // Checkout day is not a clash: the room is free again from day 7.
    const backToBack = await book(otherTravellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(7),
      checkOut: day(9),
      guests: 1
    });

    expect(backToBack.status).toBe(201);

    const cancelled = await request(app)
      .post(`/api/v1/bookings/${first.body.booking.id}/cancel`)
      .set("Authorization", `Bearer ${travellerToken}`);

    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe("cancelled");

    const retry = await book(otherTravellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(5),
      checkOut: day(7),
      guests: 1
    });

    expect(retry.status).toBe(201);
  });

  it("reports remaining rooms for the requested dates", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id, { quantity: 2 });

    await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(3),
      checkOut: day(4),
      guests: 2
    });

    const rooms = await request(app)
      .get(`/api/v1/hotels/${hotel.id}/rooms`)
      .query({ checkIn: day(3), checkOut: day(4) });

    expect(rooms.status).toBe(200);
    expect(rooms.body.rooms[0]).toMatchObject({
      quantity: 2,
      roomsAvailable: 1,
      isAvailable: true
    });

    const laterRooms = await request(app)
      .get(`/api/v1/hotels/${hotel.id}/rooms`)
      .query({ checkIn: day(20), checkOut: day(21) });

    expect(laterRooms.body.rooms[0].roomsAvailable).toBe(2);
  });

  it("rejects impossible stays", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id, { maxGuests: 2 });

    const reversed = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(9),
      checkOut: day(8),
      guests: 1
    });

    expect(reversed.status).toBe(400);

    const past = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(-3),
      checkOut: day(-1),
      guests: 1
    });

    expect(past.status).toBe(400);

    const tooManyGuests = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(4),
      checkOut: day(5),
      guests: 5
    });

    expect(tooManyGuests.status).toBe(400);
  });

  it("keeps bookings private to the traveller and the hotel owner", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id);

    const created = await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(2),
      checkOut: day(3),
      guests: 1
    });

    const bookingId = created.body.booking.id as string;

    const asOwner = await request(app)
      .get(`/api/v1/bookings/${bookingId}`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(asOwner.status).toBe(200);

    const asRival = await request(app)
      .get(`/api/v1/bookings/${bookingId}`)
      .set("Authorization", `Bearer ${rivalAdminToken}`);

    expect(asRival.status).toBe(404);

    const anonymous = await request(app).get(`/api/v1/bookings/${bookingId}`);

    expect(anonymous.status).toBe(401);
  });

  it("blocks deleting a hotel that still has confirmed bookings", async () => {
    const hotel = await createHotel(ownerToken);
    const room = await addRoom(ownerToken, hotel.id);

    await book(travellerToken, {
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: day(15),
      checkOut: day(16),
      guests: 1
    });

    const response = await request(app)
      .delete(`/api/v1/hotels/${hotel.id}`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(409);
  });
});
