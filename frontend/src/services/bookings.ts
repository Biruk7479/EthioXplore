import { api } from './api';
import { Booking, CreateBookingInput } from './types';

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const { data } = await api.post<{ booking: Booking }>('/bookings', input);
  return data.booking;
}

export async function listMyBookings(): Promise<Booking[]> {
  const { data } = await api.get<{ bookings: Booking[] }>('/bookings');
  return data.bookings;
}

export async function getBooking(bookingId: string): Promise<Booking> {
  const { data } = await api.get<{ booking: Booking }>(`/bookings/${bookingId}`);
  return data.booking;
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  const { data } = await api.post<{ booking: Booking }>(`/bookings/${bookingId}/cancel`);
  return data.booking;
}

/** Every booking across the hotels the signed-in admin owns. */
export async function listOwnerBookings(): Promise<Booking[]> {
  const { data } = await api.get<{ bookings: Booking[] }>('/bookings/owned');
  return data.bookings;
}

export async function listHotelBookings(hotelId: string): Promise<Booking[]> {
  const { data } = await api.get<{ bookings: Booking[] }>(`/hotels/${hotelId}/bookings`);
  return data.bookings;
}
