import { api } from './api';
import { Hotel, HotelDetail, HotelInput, HotelSearchParams, Room, RoomInput } from './types';

/** Drops empty values so the backend never sees `?city=&guests=undefined`. */
function cleanParams(params: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
}

/* ── Traveller ─────────────────────────────────────────────────────────── */

export async function listHotels(params: HotelSearchParams = {}): Promise<Hotel[]> {
  const { data } = await api.get<{ hotels: Hotel[] }>('/hotels', { params: cleanParams(params) });
  return data.hotels;
}

export async function getHotel(
  hotelId: string,
  params: Pick<HotelSearchParams, 'checkIn' | 'checkOut' | 'guests'> = {},
): Promise<HotelDetail> {
  const { data } = await api.get<{ hotel: HotelDetail }>(`/hotels/${hotelId}`, {
    params: cleanParams(params),
  });
  return data.hotel;
}

export async function listRooms(
  hotelId: string,
  params: Pick<HotelSearchParams, 'checkIn' | 'checkOut' | 'guests'> = {},
): Promise<Room[]> {
  const { data } = await api.get<{ rooms: Room[] }>(`/hotels/${hotelId}/rooms`, {
    params: cleanParams(params),
  });
  return data.rooms;
}

/* ── Hotel admin ───────────────────────────────────────────────────────── */

export async function listMyHotels(): Promise<HotelDetail[]> {
  const { data } = await api.get<{ hotels: HotelDetail[] }>('/hotels/mine');
  return data.hotels;
}

export async function getMyHotel(hotelId: string): Promise<HotelDetail> {
  const { data } = await api.get<{ hotel: HotelDetail }>(`/hotels/${hotelId}/manage`);
  return data.hotel;
}

export async function createHotel(input: HotelInput): Promise<HotelDetail> {
  const { data } = await api.post<{ hotel: HotelDetail }>('/hotels', input);
  return data.hotel;
}

export async function updateHotel(hotelId: string, input: Partial<HotelInput>): Promise<HotelDetail> {
  const { data } = await api.patch<{ hotel: HotelDetail }>(`/hotels/${hotelId}`, input);
  return data.hotel;
}

export async function deleteHotel(hotelId: string): Promise<void> {
  await api.delete(`/hotels/${hotelId}`);
}

export async function createRoom(hotelId: string, input: RoomInput): Promise<Room> {
  const { data } = await api.post<{ room: Room }>(`/hotels/${hotelId}/rooms`, input);
  return data.room;
}

export async function updateRoom(
  hotelId: string,
  roomId: string,
  input: Partial<RoomInput>,
): Promise<Room> {
  const { data } = await api.patch<{ room: Room }>(`/hotels/${hotelId}/rooms/${roomId}`, input);
  return data.room;
}

export async function deleteRoom(hotelId: string, roomId: string): Promise<void> {
  await api.delete(`/hotels/${hotelId}/rooms/${roomId}`);
}
