import { randomUUID } from "crypto";

import { env } from "../config/env";
import { demoHotels } from "../data/demo-hotels";
import { StoredHotel, StoredRoom } from "../models/hotel.model";
import { authService } from "./auth.service";
import { hotelRepository } from "./hotel-store";

/**
 * Writes the demo hotels once, on a store that has never held a hotel. It is a no-op when
 * SEED_DEMO_HOTELS=false, in tests, or as soon as anyone has created a hotel of their own.
 */
export const seedDemoHotels = async (): Promise<void> => {
  if (!env.seedDemoHotels || !(await hotelRepository.isEmpty())) {
    return;
  }

  const owner = await authService.ensureAdminAccount({
    name: env.demoHotelAdminName,
    email: env.demoHotelAdminEmail,
    password: env.demoHotelAdminPassword
  });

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

  console.log(
    `Seeded ${demoHotels.length} demo hotels owned by ${owner.email} (password: ${env.demoHotelAdminPassword}).`
  );
};
