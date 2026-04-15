import { CreateBookingRequest } from '@src/models/common/types';
import { Prisma } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';


const createBooking = async (booking: CreateBookingRequest) => {
  return await prisma.booking.create({ data: booking });
};

const findAllBookings = async () => {
  return await prisma.booking.findMany();
};

const findBookingById = async (id: string) => {
  return await prisma.booking.findUnique({ where: { id } });
};

const updateBooking = async (id: string, data: Prisma.BookingUpdateInput) => {
  await prisma.booking.update({ where: { id }, data });
};
const deleteBooking = async (id: string) => {
  return await prisma.booking.delete({ where: { id } });
};

export { createBooking, deleteBooking, findAllBookings, findBookingById, updateBooking };

