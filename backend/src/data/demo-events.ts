import { CreateEventInput } from "../models/event.model";

const photo = (id: string): string =>
  `https://images.unsplash.com/${id}?q=80&w=800&auto=format&fit=crop`;

/** Dates are written relative to first start so the demo feed is never in the past. */
export const demoEvents: (Omit<CreateEventInput, "date"> & { daysFromNow: number })[] = [
  {
    title: "Timkat Festival",
    description:
      "The Ethiopian Epiphany: processions, chanting and a dawn blessing at the rock-hewn churches.",
    location: "Lalibela, Amhara",
    city: "Lalibela",
    daysFromNow: 21,
    time: "08:00 AM",
    price: 500,
    capacity: 200,
    category: "Culture",
    organizerName: "Lalibela Cultural Board",
    imageUrl: photo("photo-1566438480900-0609be27a4be")
  },
  {
    title: "Simien Mountain Trek",
    description:
      "A guided three-day trek along the escarpment, with gelada troops and a night at Chennek camp.",
    location: "Simien Mountains NP",
    city: "Gondar",
    daysFromNow: 35,
    time: "06:30 AM",
    price: 2500,
    capacity: 30,
    category: "Adventure",
    organizerName: "EthioTreks",
    imageUrl: photo("photo-1533587851505-d119e13fa0d7")
  },
  {
    title: "Addis Jazz Night",
    description: "Ethio-jazz at Fendika, with local and visiting players. Food and drinks on site.",
    location: "Fendika Cultural Center, Addis Ababa",
    city: "Addis Ababa",
    daysFromNow: 9,
    time: "07:00 PM",
    price: 350,
    capacity: 150,
    category: "Music",
    organizerName: "Addis Live",
    imageUrl: photo("photo-1514320291840-2e0a9bf2a9ae")
  },
  {
    title: "Coffee Ceremony Experience",
    description:
      "Roast, grind and brew with a Yirgacheffe host, then taste three washing-station lots.",
    location: "Yirgacheffe, SNNPR",
    city: "Yirgacheffe",
    daysFromNow: 14,
    time: "10:00 AM",
    price: 200,
    capacity: 40,
    category: "Culture",
    organizerName: "Yirga Heritage",
    imageUrl: photo("photo-1447933601403-0c6688de566e")
  },
  {
    title: "Lake Tana Monastery Boat Tour",
    description: "A full day on the lake visiting the island monasteries, with a guide and lunch.",
    location: "Bahir Dar, Amhara",
    city: "Bahir Dar",
    daysFromNow: 28,
    time: "08:30 AM",
    price: 1200,
    capacity: 24,
    category: "Nature",
    organizerName: "Blue Nile Tours",
    imageUrl: photo("photo-1516026672322-bc52d61a55d5")
  }
];
