export type AccessMode = "hub" | "flight" | "road" | "flight+road" | "organised-tour";

export interface DestinationAccess {
  mode: AccessMode;
  hours: number;
  costUsd: number;
  note: string;
  /**
   * Set when the leg above starts from another destination rather than Addis Ababa. The planner
   * adds the hub's own leg when a traveller is not already there, in both directions.
   */
  via?: string;
}

export interface Destination {
  id: string;
  name: string;
  region: string;
  summary: string;
  interests: string[];
  /** Days on the ground below which the journey is not worth the transfer. */
  minDays: number;
  idealDays: number;
  access: DestinationAccess;
  requiresGuide: boolean;
  dayTripFromAddis: boolean;
  /**
   * Set when access is conditional or conditions change often. Destinations carrying an
   * advisory are never auto-selected; they are only planned when a traveller names them,
   * and the advisory is always surfaced in the plan's notes.
   */
  advisory: string | null;
}

export const ADDIS_ABABA_ID = "addis-ababa";

export const destinations: Destination[] = [
  {
    id: ADDIS_ABABA_ID,
    name: "Addis Ababa",
    region: "Addis Ababa",
    summary:
      "The arrival and departure hub for almost every Ethiopia trip, with the national museums, coffee culture and the country's widest food scene.",
    interests: ["history", "culture", "food", "coffee", "markets", "music", "museums"],
    minDays: 1,
    idealDays: 2,
    access: {
      mode: "hub",
      hours: 0,
      costUsd: 0,
      note: "Bole International Airport is the entry point for international arrivals."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "lalibela",
    name: "Lalibela",
    region: "Amhara",
    summary:
      "Eleven rock-hewn churches carved below ground level in the 12th and 13th centuries, still in daily use as a living pilgrimage site.",
    interests: ["history", "religion", "architecture", "culture", "photography"],
    minDays: 2,
    idealDays: 2,
    access: {
      mode: "flight",
      hours: 1.2,
      costUsd: 110,
      note: "Domestic flight from Addis Ababa. The road alternative takes two long driving days each way."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "gondar",
    name: "Gondar",
    region: "Amhara",
    summary:
      "The 17th-century imperial capital, built around the Fasil Ghebbi royal enclosure and the painted ceiling of Debre Berhan Selassie.",
    interests: ["history", "architecture", "culture", "religion", "photography"],
    minDays: 2,
    idealDays: 2,
    access: {
      mode: "flight",
      hours: 1.5,
      costUsd: 110,
      note: "Domestic flight from Addis Ababa, or a short road transfer from Bahir Dar."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "bahir-dar",
    name: "Bahir Dar",
    region: "Amhara",
    summary:
      "A relaxed lakeside city on Lake Tana, the base for island monasteries and the Blue Nile Falls.",
    interests: ["nature", "religion", "history", "relaxation", "photography", "food"],
    minDays: 2,
    idealDays: 2,
    access: {
      mode: "flight",
      hours: 1.1,
      costUsd: 105,
      note: "Domestic flight from Addis Ababa. Road transfer to Gondar takes about three hours."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "simien-mountains",
    name: "Simien Mountains",
    region: "Amhara",
    summary:
      "High escarpment trekking above 3,000m with gelada troops, Walia ibex and the Imet Gogo viewpoint.",
    interests: ["nature", "wildlife", "adventure", "trekking", "photography"],
    minDays: 3,
    idealDays: 3,
    access: {
      mode: "road",
      hours: 3,
      costUsd: 70,
      note: "Reached by road from Gondar via Debark, where park permits are issued.",
      via: "gondar"
    },
    requiresGuide: true,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "harar",
    name: "Harar",
    region: "Harari",
    summary:
      "A walled eastern city of narrow lanes, 82 mosques and a nightly hyena feeding tradition outside the old gates.",
    interests: ["culture", "history", "food", "coffee", "markets", "photography", "architecture"],
    minDays: 2,
    idealDays: 2,
    access: {
      mode: "flight+road",
      hours: 2.5,
      costUsd: 130,
      note: "Fly to Dire Dawa, then roughly one hour by road to Harar."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "arba-minch",
    name: "Arba Minch",
    region: "South Ethiopia",
    summary:
      "Gateway to the Rift Valley lakes, Nechisar National Park and the terraced Dorze highlands.",
    interests: ["nature", "wildlife", "culture", "photography", "relaxation"],
    minDays: 3,
    idealDays: 3,
    access: {
      mode: "flight",
      hours: 1.2,
      costUsd: 115,
      note: "Domestic flight from Addis Ababa, or a full driving day by road."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "awash",
    name: "Awash National Park",
    region: "Afar / Oromia",
    summary:
      "Savannah park around the Awash Falls and Fantale crater, reachable as a short road trip east of Addis.",
    interests: ["nature", "wildlife", "adventure", "photography"],
    minDays: 2,
    idealDays: 2,
    access: {
      mode: "road",
      hours: 3.5,
      costUsd: 60,
      note: "Road transfer east of Addis Ababa; a private vehicle is the practical option."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory: null
  },
  {
    id: "debre-libanos",
    name: "Debre Libanos",
    region: "Oromia",
    summary:
      "A cliff-edge monastery above the Jemma gorge, paired with the Portuguese Bridge viewpoint and resident gelada troops.",
    interests: ["religion", "history", "nature", "wildlife", "photography"],
    minDays: 1,
    idealDays: 1,
    access: {
      mode: "road",
      hours: 2.5,
      costUsd: 45,
      note: "Day trip north of Addis Ababa on the Bahir Dar road."
    },
    requiresGuide: false,
    dayTripFromAddis: true,
    advisory: null
  },
  {
    id: "tiya-adadi",
    name: "Tiya and Adadi Mariam",
    region: "South West Shewa",
    summary:
      "A UNESCO-listed field of carved stelae, the rock-hewn church of Adadi Mariam and the Melka Kunture prehistoric site.",
    interests: ["history", "archaeology", "religion", "culture"],
    minDays: 1,
    idealDays: 1,
    access: {
      mode: "road",
      hours: 2,
      costUsd: 45,
      note: "Day trip south of Addis Ababa, usually combined into a single loop."
    },
    requiresGuide: false,
    dayTripFromAddis: true,
    advisory: null
  },
  {
    id: "wenchi",
    name: "Wenchi Crater Lake",
    region: "Oromia",
    summary:
      "A green volcanic crater with a lake, island monastery, hot springs and horseback or walking descents.",
    interests: ["nature", "adventure", "trekking", "photography", "relaxation"],
    minDays: 1,
    idealDays: 1,
    access: {
      mode: "road",
      hours: 3,
      costUsd: 55,
      note: "Long day trip west of Addis Ababa; an early start is required."
    },
    requiresGuide: false,
    dayTripFromAddis: true,
    advisory: null
  },
  {
    id: "axum",
    name: "Axum",
    region: "Tigray",
    summary:
      "Capital of the Aksumite empire, with towering carved stelae, royal tombs and the chapel said to hold the Ark of the Covenant.",
    interests: ["history", "archaeology", "religion", "architecture"],
    minDays: 2,
    idealDays: 2,
    access: {
      mode: "flight",
      hours: 1.6,
      costUsd: 120,
      note: "Domestic flight from Addis Ababa when services are operating."
    },
    requiresGuide: false,
    dayTripFromAddis: false,
    advisory:
      "Access to Tigray has changed repeatedly in recent years. Confirm current flight schedules, security conditions and your government's travel advice before committing to this leg."
  },
  {
    id: "danakil",
    name: "Danakil Depression",
    region: "Afar",
    summary:
      "Sulphur springs at Dallol, salt flats and the Erta Ale lava lake, in one of the hottest inhabited places on earth.",
    interests: ["adventure", "nature", "photography"],
    minDays: 3,
    idealDays: 4,
    access: {
      mode: "organised-tour",
      hours: 10,
      costUsd: 400,
      note: "Only sold as a multi-day organised convoy tour, normally departing from Mekele or Semera."
    },
    requiresGuide: true,
    dayTripFromAddis: false,
    advisory:
      "Danakil runs only as an escorted convoy tour, involves temperatures above 45C and depends on current Afar region conditions. Verify operator licensing and your government's travel advice before booking."
  },
  {
    id: "omo-valley",
    name: "Omo Valley",
    region: "South Ethiopia",
    summary:
      "A cluster of distinct communities and weekly markets across the lower Omo, usually visited as a road circuit from Arba Minch or Jinka.",
    interests: ["culture", "photography", "adventure"],
    minDays: 4,
    idealDays: 5,
    access: {
      mode: "flight+road",
      hours: 6,
      costUsd: 200,
      note: "Fly to Jinka or Arba Minch, then multiple days on rough roads between communities."
    },
    requiresGuide: true,
    dayTripFromAddis: false,
    advisory:
      "Visits to Omo communities raise real consent and payment questions. Book operators with a published community agreement, agree photography terms in advance, and check current road and security conditions."
  }
];

const destinationsById = new Map(destinations.map((destination) => [destination.id, destination]));

export const findDestinationById = (id: string): Destination | undefined =>
  destinationsById.get(id);

/** Resolves a free-text destination name such as "lalibela" or "Simien Mountains" to a catalogue entry. */
export const resolveDestination = (value: string): Destination | undefined => {
  const normalized = value.trim().toLowerCase();

  if (!normalized) {
    return undefined;
  }

  return destinations.find((destination) => {
    if (destination.id === normalized || destination.name.toLowerCase() === normalized) {
      return true;
    }

    const slug = destination.name.toLowerCase().replace(/[^a-z]+/g, "-");
    return slug === normalized.replace(/[^a-z]+/g, "-");
  });
};
