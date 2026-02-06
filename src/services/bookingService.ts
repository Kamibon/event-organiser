import { Booking } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';

import { CreateBookingRequest } from '@src/models/common/types';

const createBooking = async (booking: CreateBookingRequest) => {
  await prisma.booking.create({ data: booking });
};

const findAllBookings = async () => {
  return await prisma.booking.findMany();
};

const findBookingById = async (id: string) => {
  return await prisma.booking.findUnique({ where: { id: id } });
};

const updateBooking = async (id: string, data: Booking) => {
  await prisma.booking.update({ where: { id: id }, data: data });
};
const deleteBooking = async (id: string) => {
  return await prisma.booking.delete({ where: { id: id } });
};

export { findAllBookings, findBookingById, createBooking, deleteBooking, updateBooking };
