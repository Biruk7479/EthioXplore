/**
 * Photography used by the demo screens.
 *
 * Everything here is a stable Unsplash photo id rather than a random placeholder, so the app
 * looks like a travel product instead of a wireframe. Screens that read real data (hotels,
 * events) use the pictures their owner uploaded and only fall back to these.
 */

const unsplash = (id: string, width = 800): string =>
  `https://images.unsplash.com/${id}?q=80&w=${width}&auto=format&fit=crop`;

export const Photos = {
  // Destinations and scenery
  lalibela: unsplash('photo-1566438480900-0609be27a4be'),
  simien: unsplash('photo-1580060839134-75a5edca2e99'),
  axum: unsplash('photo-1523805009345-7448845a9e53'),
  danakil: unsplash('photo-1518709268805-4e9042af9f23'),
  addis: unsplash('photo-1571407970349-bc81e7e96d47'),
  gondar: unsplash('photo-1547471080-7cc2caa01a7e'),
  bale: unsplash('photo-1533587851505-d119e13fa0d7'),
  omoValley: unsplash('photo-1516026672322-bc52d61a55d5'),
  lakeTana: unsplash('photo-1520250497591-112f2f40a3f4'),
  sofOmar: unsplash('photo-1504457047772-27faf1c00561'),
  wildlife: unsplash('photo-1516426122078-c23e76319801'),
  highlands: unsplash('photo-1469474968028-56623f02e42e'),

  // Culture
  coffee: unsplash('photo-1447933601403-0c6688de566e'),
  market: unsplash('photo-1489493887464-892be6d1daae'),
  festival: unsplash('photo-1526392060635-9d6019884377'),
  food: unsplash('photo-1596436889106-be35e843f974'),
  museum: unsplash('photo-1502920917128-1aa500764cbd'),
  church: unsplash('photo-1534177616072-ef7dc120449d'),
  hotelRoom: unsplash('photo-1590050752117-238cb0fb12b1'),
  lodge: unsplash('photo-1523482580672-f109ba8cb9be'),

  // People, for community posts and reviews
  traveller1: unsplash('photo-1507003211169-0a1dd7228f2d', 200),
  traveller2: unsplash('photo-1494790108377-be9c29b29330', 200),
  traveller3: unsplash('photo-1500648767791-00dcc994a43e', 200),
} as const;
