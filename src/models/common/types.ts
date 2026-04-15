import { BookingStatus } from "generated/prisma/enums";

export interface Entity {
  id: number; // @PK
  created: Date | string; // @audit
}

export interface LoginRequest {
  email: string
  password: string
}

export interface CreateEventRequest {  
  title: string,
  description: string
  location: string
  date: string
  totalSeats: number,
  availableSeats: number,
  organizerId: string
}

export interface CreateBookingRequest {
  userId: string
  eventId: string
  status: BookingStatus
}
