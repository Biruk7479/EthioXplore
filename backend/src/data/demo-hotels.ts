import { CreateHotelInput, CreateRoomInput } from "../models/hotel.model";

export interface DemoHotel extends CreateHotelInput {
  rooms: CreateRoomInput[];
}

const photo = (id: string): string =>
  `https://images.unsplash.com/${id}?q=80&w=800&auto=format&fit=crop`;

const standardRooms = (basePrice: number, roomPhotos: string[]): CreateRoomInput[] => [
  {
    name: "Standard Room",
    description: "Comfortable room with a city view and a work desk.",
    bedType: "1 Queen Bed",
    maxGuests: 2,
    pricePerNight: basePrice,
    quantity: 8,
    amenities: ["Free WiFi", "Breakfast"],
    imageUrl: photo(roomPhotos[0])
  },
  {
    name: "Deluxe Room",
    description: "Extra space, a lounge chair and a wider bathroom.",
    bedType: "1 Queen Bed",
    maxGuests: 2,
    pricePerNight: basePrice + 1000,
    quantity: 6,
    amenities: ["Free WiFi", "Breakfast"],
    imageUrl: photo(roomPhotos[1])
  },
  {
    name: "Executive Room",
    description: "Executive floor with lounge access and late checkout.",
    bedType: "1 King Bed",
    maxGuests: 3,
    pricePerNight: basePrice + 2000,
    quantity: 4,
    amenities: ["Free WiFi", "Breakfast", "Lounge Access"],
    imageUrl: photo(roomPhotos[2])
  },
  {
    name: "Master Room",
    description: "Top-floor suite with a separate living area.",
    bedType: "1 King Bed",
    maxGuests: 4,
    pricePerNight: basePrice + 4000,
    quantity: 2,
    amenities: ["Free WiFi", "Breakfast", "Airport Shuttle"],
    imageUrl: photo(roomPhotos[3])
  }
];

/**
 * Hotels written on first start so the traveller side is not empty before an admin has added
 * anything. They are owned by the demo hotel admin account, which can edit them like any other.
 */
export const demoHotels: DemoHotel[] = [
  {
    name: "Skylight Hotel",
    city: "Addis Ababa",
    address: "Bole Road, Addis Ababa",
    description: "Large modern hotel a few minutes from Bole International Airport.",
    rating: 4.5,
    amenities: ["Free Wi-Fi", "Breakfast", "Airport Shuttle"],
    imageUrl: photo("photo-1566073771259-6a8506099945"),
    rooms: standardRooms(6430, [
      "photo-1611892440504-42a792e24d32",
      "photo-1590490360182-c33d57733427",
      "photo-1631049307264-da0ec9d70304",
      "photo-1582719478250-c89cae4dc85b"
    ])
  },
  {
    name: "Golden Tulip Addis",
    city: "Addis Ababa",
    address: "Bole Road, Addis Ababa",
    description: "Business hotel with a rooftop restaurant and meeting rooms.",
    rating: 4.4,
    amenities: ["Free Wi-Fi", "Breakfast"],
    imageUrl: photo("photo-1551882547-ff40c63fe5fa"),
    rooms: standardRooms(7430, [
      "photo-1631049035182-249067d7618e",
      "photo-1522708323590-d24dbb6b0267",
      "photo-1618773928121-c32242e63f39",
      "photo-1596394516093-501ba68a0ba6"
    ])
  },
  {
    name: "Hyatt Regency Addis",
    city: "Addis Ababa",
    address: "Meskel Square, Addis Ababa",
    description: "On Meskel Square, walking distance from the National Museum.",
    rating: 4.5,
    amenities: ["Free Wi-Fi", "Breakfast", "Pool"],
    imageUrl: photo("photo-1542314831-068cd1dbfeeb"),
    rooms: standardRooms(6430, [
      "photo-1566665797739-1674de7a421a",
      "photo-1584132967334-10e028bd69f7",
      "photo-1595576508898-0ad5c879a061",
      "photo-1618221195710-dd6b41faaea6"
    ])
  },
  {
    name: "Mountain View Lalibela",
    city: "Lalibela",
    address: "Church Road, Lalibela",
    description: "Terrace rooms overlooking the valley, ten minutes from the rock churches.",
    rating: 4.3,
    amenities: ["Free Wi-Fi", "Breakfast", "Guided Tours"],
    imageUrl: photo("photo-1571003123894-1f0594d2b5d9"),
    rooms: standardRooms(4200, [
      "photo-1560448204-e02f11c3d0e2",
      "photo-1560185007-cde436f6a4d0",
      "photo-1505693416388-ac5ce068fe85",
      "photo-1616594039964-ae9021a400a0"
    ])
  },
  {
    name: "Blue Nile Resort",
    city: "Bahir Dar",
    address: "Lake Shore Drive, Bahir Dar",
    description: "Lakeside rooms with boat transfers to the island monasteries.",
    rating: 4.6,
    amenities: ["Free Wi-Fi", "Breakfast", "Pool", "Boat Transfer"],
    imageUrl: photo("photo-1520250497591-112f2f40a3f4"),
    rooms: standardRooms(5200, [
      "photo-1578683010236-d716f9a3f461",
      "photo-1560185009-5bf9f2849488",
      "photo-1522771739844-6a9f6d5f14af",
      "photo-1591088398332-8a7791972843"
    ])
  }
];
