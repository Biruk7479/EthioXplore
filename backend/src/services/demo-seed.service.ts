import { randomUUID } from "crypto";

import { env } from "../config/env";
import { demoEvents } from "../data/demo-events";
import { demoHotels } from "../data/demo-hotels";
import { StoredEvent } from "../models/event.model";
import { StoredHotel, StoredRoom } from "../models/hotel.model";
import { SafeUser } from "../models/user.model";
import { authService } from "./auth.service";
import { eventRepository } from "./event.service";
import { hotelRepository } from "./hotel-store";

/**
 * Writes the demo hotels and events once, on stores that have never held one. Everything here is
 * owned by a real admin account, so the partner side can be signed into and edited like any
 * other. It is a no-op when SEED_DEMO_HOTELS=false, in tests, or once anyone has added their own.
 */
export const seedDemoData = async (): Promise<void> => {
  if (!env.seedDemoHotels) {
    return;
  }

  const [hotelsEmpty, eventsEmpty] = await Promise.all([
    hotelRepository.isEmpty(),
    eventRepository.isEmpty()
  ]);

  if (!hotelsEmpty && !eventsEmpty) {
    return;
  }

  const owner = await authService.ensureAdminAccount({
    name: env.demoHotelAdminName,
    email: env.demoHotelAdminEmail,
    password: env.demoHotelAdminPassword
  });

  if (hotelsEmpty) {
    await seedHotels(owner);
  }

  if (eventsEmpty) {
    await seedEvents(owner);
  }

  console.log(
    `Seeded demo hotels and events owned by ${owner.email} (password: ${env.demoHotelAdminPassword}).`
  );
};

const seedHotels = async (owner: SafeUser): Promise<void> => {
  const now = new Date().toISOString();

  for (const demo of demoHotels) {
    const hotelId = randomUUID();

    const hotel: StoredHotel = {
      id: hotelId,
      ownerId: owner.id,
      name: demo.name,
      city: demo.city,
      address: demo.address,
      description: demo.description ?? "",
      rating: demo.rating ?? 0,
      amenities: demo.amenities ?? [],
      imageUrl: demo.imageUrl ?? null,
      isPublished: true,
      createdAt: now,
      updatedAt: now
    };

    const rooms: StoredRoom[] = demo.rooms.map((room) => ({
      id: randomUUID(),
      hotelId,
      name: room.name,
      description: room.description ?? "",
      bedType: room.bedType,
      maxGuests: room.maxGuests,
      pricePerNight: room.pricePerNight,
      quantity: room.quantity ?? 1,
      amenities: room.amenities ?? [],
      imageUrl: room.imageUrl ?? null,
      isActive: true,
      createdAt: now,
      updatedAt: now
    }));

    await hotelRepository.createHotelWithRooms(hotel, rooms);
  }
};

const seedEvents = async (owner: SafeUser): Promise<void> => {
  const now = new Date().toISOString();
  const dayMs = 24 * 60 * 60 * 1000;

  const events: StoredEvent[] = demoEvents.map((demo) => ({
    id: randomUUID(),
    organizerId: owner.id,
    title: demo.title,
    description: demo.description ?? "",
    location: demo.location,
    city: demo.city ?? "",
    date: new Date(Date.now() + demo.daysFromNow * dayMs).toISOString().slice(0, 10),
    time: demo.time ?? "10:00 AM",
    price: demo.price,
    capacity: demo.capacity,
    category: demo.category ?? "Culture",
    organizerName: demo.organizerName ?? owner.name,
    imageUrl: demo.imageUrl ?? null,
    isPublished: true,
    createdAt: now,
    updatedAt: now
  }));

  await eventRepository.createEvents(events);
};
