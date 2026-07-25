import { ADDIS_ABABA_ID } from "./destinations";

export type PoiSlot = "activity" | "meal";
export type PoiTimeOfDay = "morning" | "afternoon" | "evening" | "any";

export interface Poi {
  id: string;
  name: string;
  destinationId: string;
  city: string;
  category: string;
  interests: string[];
  description: string;
  /** Entry or typical spend for one traveller, in USD. Planning estimate, not a quoted price. */
  entryFeeUsd: number;
  durationMinutes: number;
  bestTime: PoiTimeOfDay;
  slot: PoiSlot;
  /** Approximate coordinates, accurate enough for map centring rather than navigation. */
  coordinates: { lat: number; lng: number };
}

export const pois: Poi[] = [
  // Addis Ababa
  {
    id: "poi-addis-national-museum",
    name: "National Museum of Ethiopia",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "museum",
    interests: ["history", "museums", "archaeology", "culture"],
    description:
      "Home of the Lucy hominin fossil alongside Aksumite artefacts and imperial regalia. The clearest single introduction to Ethiopian history.",
    entryFeeUsd: 4,
    durationMinutes: 120,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.0356, lng: 38.7636 }
  },
  {
    id: "poi-addis-ethnological-museum",
    name: "Ethnological Museum",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "museum",
    interests: ["culture", "history", "museums", "music"],
    description:
      "Set in Haile Selassie's former palace on the university campus, arranged around the life cycle and the instruments of Ethiopia's peoples.",
    entryFeeUsd: 6,
    durationMinutes: 120,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.0398, lng: 38.7626 }
  },
  {
    id: "poi-addis-holy-trinity",
    name: "Holy Trinity Cathedral",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "religious",
    interests: ["religion", "history", "architecture"],
    description:
      "The principal cathedral of the Ethiopian Orthodox Tewahedo Church, holding the tombs of Emperor Haile Selassie and Empress Menen.",
    entryFeeUsd: 5,
    durationMinutes: 60,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.0347, lng: 38.7628 }
  },
  {
    id: "poi-addis-unity-park",
    name: "Unity Park",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "heritage",
    interests: ["history", "culture", "architecture", "photography"],
    description:
      "The restored imperial palace grounds, with Menelik II's throne hall, the pavilion of Ethiopia's regions and landscaped gardens.",
    entryFeeUsd: 12,
    durationMinutes: 150,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.0248, lng: 38.7573 }
  },
  {
    id: "poi-addis-red-terror-museum",
    name: "Red Terror Martyrs Memorial Museum",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "museum",
    interests: ["history", "museums"],
    description:
      "A survivor-guided account of the Derg years. Short, sobering, and the context most visitors are missing. Entry is by donation.",
    entryFeeUsd: 3,
    durationMinutes: 60,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 9.0107, lng: 38.7613 }
  },
  {
    id: "poi-addis-entoto",
    name: "Entoto Park and Entoto Maryam",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "viewpoint",
    interests: ["nature", "history", "photography", "religion"],
    description:
      "Eucalyptus ridge above the city with Menelik II's first palace, Entoto Maryam church and the widest view over Addis.",
    entryFeeUsd: 5,
    durationMinutes: 150,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 9.0808, lng: 38.7669 }
  },
  {
    id: "poi-addis-merkato",
    name: "Merkato",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "market",
    interests: ["markets", "culture", "photography", "coffee"],
    description:
      "One of Africa's largest open-air markets, organised into trade quarters. Go with a local guide, travel light and keep valuables out of sight.",
    entryFeeUsd: 0,
    durationMinutes: 120,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.0331, lng: 38.7402 }
  },
  {
    id: "poi-addis-shiro-meda",
    name: "Shiro Meda textile market",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "market",
    interests: ["markets", "culture", "shopping"],
    description:
      "The city's hand-woven cotton market for habesha kemis dresses, netela shawls and tailoring, at the foot of the Entoto road.",
    entryFeeUsd: 0,
    durationMinutes: 90,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 9.0546, lng: 38.7627 }
  },
  {
    id: "poi-addis-tomoca",
    name: "Tomoca Coffee",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "coffee",
    interests: ["coffee", "food", "culture"],
    description:
      "Roasting in the Piassa since 1953, standing room only. The reference point for Addis coffee before you compare anywhere else.",
    entryFeeUsd: 4,
    durationMinutes: 45,
    bestTime: "any",
    slot: "meal",
    coordinates: { lat: 9.0359, lng: 38.7509 }
  },
  {
    id: "poi-addis-coffee-ceremony",
    name: "Traditional coffee ceremony",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "experience",
    interests: ["coffee", "culture", "food"],
    description:
      "Green beans roasted, ground and brewed in a jebena across three rounds. Around an hour, and the social centre of the day.",
    entryFeeUsd: 8,
    durationMinutes: 60,
    bestTime: "afternoon",
    slot: "meal",
    coordinates: { lat: 9.0192, lng: 38.7525 }
  },
  {
    id: "poi-addis-yod-abyssinia",
    name: "Yod Abyssinia cultural dinner",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "food",
    interests: ["food", "music", "culture"],
    description:
      "Shared injera platters with live music and dance from several regions. Touristed, genuinely enjoyable, and worth booking ahead.",
    entryFeeUsd: 22,
    durationMinutes: 150,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 8.9942, lng: 38.7869 }
  },
  {
    id: "poi-addis-kategna-lunch",
    name: "Local injera lunch",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "food",
    interests: ["food", "culture"],
    description:
      "Shiro, tibs or a fasting platter at a neighbourhood restaurant. Wednesdays and Fridays are Orthodox fasting days, so vegan menus are widest.",
    entryFeeUsd: 8,
    durationMinutes: 75,
    bestTime: "any",
    slot: "meal",
    coordinates: { lat: 9.0089, lng: 38.7712 }
  },
  {
    id: "poi-addis-jazz-night",
    name: "Addis jazz and azmari night",
    destinationId: ADDIS_ABABA_ID,
    city: "Addis Ababa",
    category: "music",
    interests: ["music", "culture", "food"],
    description:
      "Ethio-jazz sets and azmari bet improvised singing. Venues rotate their live nights, so confirm the schedule on the day.",
    entryFeeUsd: 15,
    durationMinutes: 150,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 9.0106, lng: 38.7616 }
  },

  // Lalibela
  {
    id: "poi-lalibela-northern-cluster",
    name: "Northern cluster of rock-hewn churches",
    destinationId: "lalibela",
    city: "Lalibela",
    category: "heritage",
    interests: ["history", "religion", "architecture", "photography"],
    description:
      "Bete Medhane Alem, Bete Maryam and their neighbours, cut down into the rock and linked by trenches. One site ticket covers all clusters for several days.",
    entryFeeUsd: 50,
    durationMinutes: 180,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 12.0317, lng: 39.0455 }
  },
  {
    id: "poi-lalibela-bete-giyorgis",
    name: "Bete Giyorgis",
    destinationId: "lalibela",
    city: "Lalibela",
    category: "heritage",
    interests: ["history", "religion", "architecture", "photography"],
    description:
      "The cross-shaped church of St George, carved as a single block and the most photographed structure in the country. Covered by the site ticket.",
    entryFeeUsd: 0,
    durationMinutes: 75,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 12.0316, lng: 39.0413 }
  },
  {
    id: "poi-lalibela-eastern-cluster",
    name: "Eastern cluster and Bete Amanuel",
    destinationId: "lalibela",
    city: "Lalibela",
    category: "heritage",
    interests: ["history", "religion", "architecture"],
    description:
      "Bete Amanuel, Bete Merkorios and the tunnel passage of Bete Gabriel-Rufael. Quieter than the northern group and covered by the same ticket.",
    entryFeeUsd: 0,
    durationMinutes: 120,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 12.0304, lng: 39.0469 }
  },
  {
    id: "poi-lalibela-asheton",
    name: "Asheton Maryam monastery",
    destinationId: "lalibela",
    city: "Lalibela",
    category: "religious",
    interests: ["religion", "trekking", "nature", "photography", "adventure"],
    description:
      "A monastery at roughly 3,150m above the town, reached on foot or by mule in two to three hours return. Start early and pace the altitude.",
    entryFeeUsd: 18,
    durationMinutes: 210,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 12.0472, lng: 39.0611 }
  },
  {
    id: "poi-lalibela-yemrehanna",
    name: "Yemrehanna Kristos",
    destinationId: "lalibela",
    city: "Lalibela",
    category: "heritage",
    interests: ["history", "religion", "architecture"],
    description:
      "An 11th-century church of layered wood and stone, built inside a cave about 42km from town. Half a day including the drive.",
    entryFeeUsd: 15,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 12.1594, lng: 39.1372 }
  },
  {
    id: "poi-lalibela-ben-abeba",
    name: "Clifftop dinner at Ben Abeba",
    destinationId: "lalibela",
    city: "Lalibela",
    category: "food",
    interests: ["food", "photography", "relaxation"],
    description:
      "A spiral terrace restaurant built over the escarpment, best timed for sunset over the Lasta hills.",
    entryFeeUsd: 14,
    durationMinutes: 120,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 12.0281, lng: 39.0397 }
  },

  // Gondar
  {
    id: "poi-gondar-fasil-ghebbi",
    name: "Fasil Ghebbi royal enclosure",
    destinationId: "gondar",
    city: "Gondar",
    category: "heritage",
    interests: ["history", "architecture", "photography"],
    description:
      "Six castles and a banqueting hall inside one walled compound, built by Fasilides and his successors from the 1630s.",
    entryFeeUsd: 10,
    durationMinutes: 150,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 12.6078, lng: 37.4692 }
  },
  {
    id: "poi-gondar-debre-berhan-selassie",
    name: "Debre Berhan Selassie church",
    destinationId: "gondar",
    city: "Gondar",
    category: "religious",
    interests: ["religion", "history", "architecture", "photography"],
    description:
      "Famous for a ceiling of winged angel faces above wall paintings of the saints and the life of Christ.",
    entryFeeUsd: 6,
    durationMinutes: 60,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 12.6156, lng: 37.4728 }
  },
  {
    id: "poi-gondar-fasilides-bath",
    name: "Fasilides Bath",
    destinationId: "gondar",
    city: "Gondar",
    category: "heritage",
    interests: ["history", "architecture", "religion", "photography"],
    description:
      "A stone pavilion in a walled pool wrapped in fig roots, flooded each January for the Timkat celebration.",
    entryFeeUsd: 5,
    durationMinutes: 60,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 12.6194, lng: 37.465 }
  },
  {
    id: "poi-gondar-kuskuam",
    name: "Kuskuam complex",
    destinationId: "gondar",
    city: "Gondar",
    category: "heritage",
    interests: ["history", "architecture"],
    description:
      "Empress Mentewab's hilltop palace and church above the city, less visited and good for late afternoon light.",
    entryFeeUsd: 5,
    durationMinutes: 90,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 12.6242, lng: 37.4444 }
  },
  {
    id: "poi-gondar-cultural-dinner",
    name: "Gondar cultural dinner",
    destinationId: "gondar",
    city: "Gondar",
    category: "food",
    interests: ["food", "music", "culture"],
    description:
      "Amhara dishes with masenqo fiddle and eskista shoulder dancing, usually starting after 19:00.",
    entryFeeUsd: 12,
    durationMinutes: 120,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 12.603, lng: 37.4667 }
  },

  // Bahir Dar
  {
    id: "poi-bahirdar-lake-tana",
    name: "Lake Tana monastery boat trip",
    destinationId: "bahir-dar",
    city: "Bahir Dar",
    category: "religious",
    interests: ["religion", "history", "nature", "photography"],
    description:
      "Boat to the Zege peninsula for Ura Kidane Mehret and Azwa Maryam, round churches painted inside with biblical cycles.",
    entryFeeUsd: 35,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 11.7003, lng: 37.3167 }
  },
  {
    id: "poi-bahirdar-blue-nile-falls",
    name: "Blue Nile Falls",
    destinationId: "bahir-dar",
    city: "Bahir Dar",
    category: "nature",
    interests: ["nature", "photography", "trekking"],
    description:
      "Tis Abay, reached by a 30km drive and a walking loop over the Portuguese bridge. Flow depends on season and upstream release.",
    entryFeeUsd: 20,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 11.4917, lng: 37.5892 }
  },
  {
    id: "poi-bahirdar-bezawit",
    name: "Bezawit Hill viewpoint",
    destinationId: "bahir-dar",
    city: "Bahir Dar",
    category: "viewpoint",
    interests: ["nature", "photography", "relaxation"],
    description:
      "Haile Selassie's former palace hill, looking over the Blue Nile outlet at sunset.",
    entryFeeUsd: 4,
    durationMinutes: 90,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 11.5675, lng: 37.3936 }
  },
  {
    id: "poi-bahirdar-fish-dinner",
    name: "Lakeside fish dinner",
    destinationId: "bahir-dar",
    city: "Bahir Dar",
    category: "food",
    interests: ["food", "relaxation"],
    description:
      "Grilled or fried Lake Tana tilapia at a waterfront terrace, with pelicans working the shallows.",
    entryFeeUsd: 10,
    durationMinutes: 105,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 11.5942, lng: 37.3897 }
  },

  // Simien Mountains
  {
    id: "poi-simien-sankaber",
    name: "Debark permits and Sankaber trek",
    destinationId: "simien-mountains",
    city: "Simien Mountains",
    category: "adventure",
    interests: ["trekking", "nature", "adventure"],
    description:
      "Park office formalities at Debark, then the escarpment walk to Sankaber. A guide and an armed scout are mandatory in the park.",
    entryFeeUsd: 70,
    durationMinutes: 300,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 13.15, lng: 37.89 }
  },
  {
    id: "poi-simien-geladas",
    name: "Gelada troops at Chenek",
    destinationId: "simien-mountains",
    city: "Simien Mountains",
    category: "wildlife",
    interests: ["wildlife", "nature", "photography"],
    description:
      "Hundreds of geladas grazing at close range, with Walia ibex on the cliffs above. Mornings are the reliable window.",
    entryFeeUsd: 45,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 13.2586, lng: 38.2072 }
  },
  {
    id: "poi-simien-imet-gogo",
    name: "Imet Gogo viewpoint",
    destinationId: "simien-mountains",
    city: "Simien Mountains",
    category: "viewpoint",
    interests: ["trekking", "nature", "photography", "adventure"],
    description:
      "A promontory at about 3,926m with a near-360 degree view over the escarpment. Roughly six hours return from Geech.",
    entryFeeUsd: 40,
    durationMinutes: 330,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 13.2394, lng: 38.0464 }
  },
  {
    id: "poi-simien-lodge-dinner",
    name: "Highland lodge dinner",
    destinationId: "simien-mountains",
    city: "Simien Mountains",
    category: "food",
    interests: ["food", "relaxation"],
    description:
      "Hot soup and shiro at altitude after the day's walking. Nights drop close to freezing, so pack layers.",
    entryFeeUsd: 15,
    durationMinutes: 90,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 13.2333, lng: 38.0167 }
  },

  // Harar
  {
    id: "poi-harar-jugol",
    name: "Jugol walled city walk",
    destinationId: "harar",
    city: "Harar",
    category: "heritage",
    interests: ["culture", "history", "architecture", "photography"],
    description:
      "The 16th-century walls, five gates and a lane network of painted Harari houses, mosques and shrines. Best on foot with a local guide.",
    entryFeeUsd: 12,
    durationMinutes: 180,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.3106, lng: 42.1381 }
  },
  {
    id: "poi-harar-rimbaud-house",
    name: "Rimbaud House and Harari cultural museum",
    destinationId: "harar",
    city: "Harar",
    category: "museum",
    interests: ["history", "culture", "museums", "architecture"],
    description:
      "An Indian-merchant timber house with a carved balcony, showing Harar's trading history and the poet's years here.",
    entryFeeUsd: 6,
    durationMinutes: 90,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 9.3111, lng: 42.1372 }
  },
  {
    id: "poi-harar-market",
    name: "Harar markets",
    destinationId: "harar",
    city: "Harar",
    category: "market",
    interests: ["markets", "culture", "food", "photography"],
    description:
      "Shoa Gate spice stalls, the recycling market and the afternoon khat trade. Ask before photographing anyone.",
    entryFeeUsd: 0,
    durationMinutes: 105,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.3117, lng: 42.13 }
  },
  {
    id: "poi-harar-hyena-feeding",
    name: "Hyena feeding outside the walls",
    destinationId: "harar",
    city: "Harar",
    category: "experience",
    interests: ["wildlife", "culture", "photography", "adventure"],
    description:
      "A nightly tradition where hyena men hand-feed wild spotted hyenas after dark. Watch from where the handler directs you.",
    entryFeeUsd: 12,
    durationMinutes: 75,
    bestTime: "evening",
    slot: "activity",
    coordinates: { lat: 9.3086, lng: 42.1444 }
  },
  {
    id: "poi-harar-coffee",
    name: "Harari coffee and hulbat",
    destinationId: "harar",
    city: "Harar",
    category: "coffee",
    interests: ["coffee", "food", "culture"],
    description:
      "Harar is one of the oldest names in Ethiopian coffee. Drink it where it is roasted, with local flatbread and fenugreek dip.",
    entryFeeUsd: 6,
    durationMinutes: 75,
    bestTime: "any",
    slot: "meal",
    coordinates: { lat: 9.31, lng: 42.135 }
  },

  // Arba Minch
  {
    id: "poi-arbaminch-nechisar",
    name: "Nechisar National Park game drive",
    destinationId: "arba-minch",
    city: "Arba Minch",
    category: "wildlife",
    interests: ["wildlife", "nature", "photography", "adventure"],
    description:
      "The Bridge of God between lakes Abaya and Chamo, onto grass plains with zebra, Grant's gazelle and greater kudu.",
    entryFeeUsd: 45,
    durationMinutes: 300,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 5.9833, lng: 37.65 }
  },
  {
    id: "poi-arbaminch-crocodile-market",
    name: "Lake Chamo boat trip",
    destinationId: "arba-minch",
    city: "Arba Minch",
    category: "wildlife",
    interests: ["wildlife", "nature", "photography"],
    description:
      "The crocodile market sandbank, plus hippo pods and pelicans. Two hours on the water, best in the early morning.",
    entryFeeUsd: 35,
    durationMinutes: 150,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 5.8833, lng: 37.55 }
  },
  {
    id: "poi-arbaminch-dorze",
    name: "Dorze highland village",
    destinationId: "arba-minch",
    city: "Arba Minch",
    category: "experience",
    interests: ["culture", "food", "photography"],
    description:
      "Woven bamboo houses shaped like elephant heads, false-banana kocho bread and cotton weaving, an hour up the escarpment.",
    entryFeeUsd: 25,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 6.1833, lng: 37.5833 }
  },
  {
    id: "poi-arbaminch-viewpoint-dinner",
    name: "Rift Valley viewpoint dinner",
    destinationId: "arba-minch",
    city: "Arba Minch",
    category: "food",
    interests: ["food", "relaxation", "photography"],
    description:
      "Dinner on the ridge above the two lakes, with the Bridge of God visible below at dusk.",
    entryFeeUsd: 12,
    durationMinutes: 105,
    bestTime: "evening",
    slot: "meal",
    coordinates: { lat: 6.0333, lng: 37.55 }
  },

  // Awash
  {
    id: "poi-awash-falls",
    name: "Awash Falls and gorge",
    destinationId: "awash",
    city: "Awash",
    category: "nature",
    interests: ["nature", "photography"],
    description: "The Awash river dropping into a basalt gorge at the southern edge of the park.",
    entryFeeUsd: 15,
    durationMinutes: 120,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 8.85, lng: 40.0167 }
  },
  {
    id: "poi-awash-fantale",
    name: "Fantale crater and hot springs",
    destinationId: "awash",
    city: "Awash",
    category: "adventure",
    interests: ["adventure", "nature", "trekking", "photography"],
    description:
      "A rough climb to the caldera rim, and the Filwoha hot springs in the palm groves below.",
    entryFeeUsd: 30,
    durationMinutes: 270,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 8.9667, lng: 39.9333 }
  },
  {
    id: "poi-awash-wildlife-drive",
    name: "Savannah wildlife drive",
    destinationId: "awash",
    city: "Awash",
    category: "wildlife",
    interests: ["wildlife", "nature", "photography"],
    description:
      "Beisa oryx, Soemmerring's gazelle, warthog and baboon troops across the acacia grassland.",
    entryFeeUsd: 25,
    durationMinutes: 180,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 8.9833, lng: 40.0167 }
  },

  // Day trips from Addis
  {
    id: "poi-debre-libanos-monastery",
    name: "Debre Libanos monastery",
    destinationId: "debre-libanos",
    city: "Debre Libanos",
    category: "religious",
    interests: ["religion", "history", "architecture"],
    description:
      "A 13th-century foundation associated with Tekle Haymanot, rebuilt in the 1960s above the Jemma gorge.",
    entryFeeUsd: 8,
    durationMinutes: 90,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 9.7139, lng: 38.8422 }
  },
  {
    id: "poi-debre-libanos-portuguese-bridge",
    name: "Portuguese Bridge and gorge walk",
    destinationId: "debre-libanos",
    city: "Debre Libanos",
    category: "viewpoint",
    interests: ["nature", "wildlife", "trekking", "photography"],
    description:
      "A stone bridge on the gorge rim with resident gelada troops and a short cliff-edge walk.",
    entryFeeUsd: 10,
    durationMinutes: 150,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 9.7194, lng: 38.8511 }
  },
  {
    id: "poi-tiya-stelae",
    name: "Tiya stelae field",
    destinationId: "tiya-adadi",
    city: "Tiya",
    category: "heritage",
    interests: ["history", "archaeology", "culture"],
    description:
      "Thirty-six carved stelae marking burials, listed by UNESCO and still not fully explained.",
    entryFeeUsd: 8,
    durationMinutes: 75,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 8.4344, lng: 38.6117 }
  },
  {
    id: "poi-adadi-mariam",
    name: "Adadi Mariam rock-hewn church",
    destinationId: "tiya-adadi",
    city: "Adadi",
    category: "religious",
    interests: ["religion", "history", "architecture"],
    description:
      "The southernmost rock-hewn church in the country, cut in the Lalibela tradition and still in use.",
    entryFeeUsd: 8,
    durationMinutes: 75,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 8.5333, lng: 38.5167 }
  },
  {
    id: "poi-melka-kunture",
    name: "Melka Kunture prehistoric site",
    destinationId: "tiya-adadi",
    city: "Melka Kunture",
    category: "museum",
    interests: ["archaeology", "history", "museums"],
    description:
      "Excavated Oldowan and Acheulean tool workshops on the Awash river, with a small site museum.",
    entryFeeUsd: 6,
    durationMinutes: 90,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 8.7069, lng: 38.5947 }
  },
  {
    id: "poi-wenchi-crater",
    name: "Wenchi crater descent",
    destinationId: "wenchi",
    city: "Wenchi",
    category: "adventure",
    interests: ["nature", "trekking", "adventure", "photography"],
    description:
      "Down to the lake on foot or horseback, a boat across to the island monastery, and hot springs on the far shore.",
    entryFeeUsd: 40,
    durationMinutes: 330,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 8.8, lng: 37.9167 }
  },

  // Axum
  {
    id: "poi-axum-stelae",
    name: "Northern Stelae Field",
    destinationId: "axum",
    city: "Axum",
    category: "heritage",
    interests: ["history", "archaeology", "architecture", "photography"],
    description:
      "Carved granite obelisks up to 24m tall marking Aksumite royal tombs, including the returned Obelisk of Axum.",
    entryFeeUsd: 10,
    durationMinutes: 150,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 14.1311, lng: 38.7189 }
  },
  {
    id: "poi-axum-st-mary-zion",
    name: "Church of St Mary of Zion",
    destinationId: "axum",
    city: "Axum",
    category: "religious",
    interests: ["religion", "history", "architecture"],
    description:
      "The old and new cathedrals beside the chapel said to hold the Ark of the Covenant, which no visitor may enter.",
    entryFeeUsd: 8,
    durationMinutes: 90,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 14.13, lng: 38.7194 }
  },
  {
    id: "poi-axum-dungur",
    name: "Dungur palace and Ezana Stone",
    destinationId: "axum",
    city: "Axum",
    category: "heritage",
    interests: ["history", "archaeology"],
    description:
      "A large elite residence known locally as the Queen of Sheba's palace, and the trilingual inscription of King Ezana.",
    entryFeeUsd: 6,
    durationMinutes: 120,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 14.1258, lng: 38.7086 }
  },

  // Danakil
  {
    id: "poi-danakil-dallol",
    name: "Dallol sulphur springs",
    destinationId: "danakil",
    city: "Danakil",
    category: "nature",
    interests: ["nature", "photography", "adventure"],
    description:
      "Acid pools and salt terraces in yellow and green, on a crust below sea level. Visits are short and escorted for safety.",
    entryFeeUsd: 120,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 14.2417, lng: 40.3 }
  },
  {
    id: "poi-danakil-salt-flats",
    name: "Lake Assale salt flats",
    destinationId: "danakil",
    city: "Danakil",
    category: "nature",
    interests: ["nature", "photography", "culture"],
    description:
      "Afar salt cutters working slabs by hand and loading camel caravans, best at sunset.",
    entryFeeUsd: 90,
    durationMinutes: 210,
    bestTime: "afternoon",
    slot: "activity",
    coordinates: { lat: 13.9, lng: 40.4 }
  },
  {
    id: "poi-danakil-erta-ale",
    name: "Erta Ale lava lake",
    destinationId: "danakil",
    city: "Danakil",
    category: "adventure",
    interests: ["adventure", "nature", "photography"],
    description:
      "A night hike to one of the few persistent lava lakes on earth, sleeping on the rim. Activity levels vary, so confirm current status.",
    entryFeeUsd: 150,
    durationMinutes: 480,
    bestTime: "evening",
    slot: "activity",
    coordinates: { lat: 13.6, lng: 40.6667 }
  },

  // Omo Valley
  {
    id: "poi-omo-jinka-market",
    name: "Jinka market and museum",
    destinationId: "omo-valley",
    city: "Jinka",
    category: "market",
    interests: ["culture", "markets", "museums"],
    description:
      "The regional hub for the lower Omo, with the South Omo Research Center museum as context before any village visit.",
    entryFeeUsd: 10,
    durationMinutes: 180,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 5.7833, lng: 36.5667 }
  },
  {
    id: "poi-omo-mago",
    name: "Mago National Park drive",
    destinationId: "omo-valley",
    city: "Mago",
    category: "wildlife",
    interests: ["nature", "wildlife", "adventure", "photography"],
    description:
      "Riverine forest and savannah on rough tracks. Wildlife sightings are unpredictable; the landscape is the draw.",
    entryFeeUsd: 45,
    durationMinutes: 300,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 5.4667, lng: 36.2 }
  },
  {
    id: "poi-omo-weekly-market",
    name: "Weekly community market",
    destinationId: "omo-valley",
    city: "Omo Valley",
    category: "market",
    interests: ["culture", "markets", "photography"],
    description:
      "Trading days rotate between Key Afer, Dimeka and Turmi. Agree photography terms and payment through your guide first.",
    entryFeeUsd: 30,
    durationMinutes: 240,
    bestTime: "morning",
    slot: "activity",
    coordinates: { lat: 5.2, lng: 36.4833 }
  }
];

const poisByDestination = new Map<string, Poi[]>();

for (const poi of pois) {
  const bucket = poisByDestination.get(poi.destinationId);

  if (bucket) {
    bucket.push(poi);
  } else {
    poisByDestination.set(poi.destinationId, [poi]);
  }
}

export const findPoisByDestination = (destinationId: string): Poi[] =>
  poisByDestination.get(destinationId) ?? [];

export const findPoiById = (id: string): Poi | undefined => pois.find((poi) => poi.id === id);
