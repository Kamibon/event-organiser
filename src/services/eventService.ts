import { CreateEventRequest } from '@src/models/common/types';
import { Prisma } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';


const createEvent = async (event: CreateEventRequest) => {
  return await prisma.event.create({ data: event });
};

const findAllEvents = async () => {
  return await prisma.event.findMany();
};

const findEventById = async (id: string) => {
  return await prisma.event.findUnique({ where: { id } });
};

const updateEvent = async (id: string, data: Prisma.EventUpdateInput) => {
  await prisma.event.update({ where: { id }, data });
};
const deleteEvent = async (id: string) => {
  return await prisma.event.delete({ where: { id } });
};

export { createEvent, deleteEvent, findAllEvents, findEventById, updateEvent };

