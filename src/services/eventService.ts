import { Event } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';

import { CreateEventRequest } from '@src/models/common/types';

const createEvent = async (event: CreateEventRequest) => {
  await prisma.event.create({ data: event });
};

const findAllEvents = async () => {
  return await prisma.event.findMany();
};

const findEventById = async (id: string) => {
  return await prisma.event.findUnique({ where: { id: id } });
};

const updateEvent = async (id: string, data: Event) => {
  await prisma.event.update({ where: { id: id }, data: data });
};
const deleteEvent = async (id: string) => {
  return await prisma.event.delete({ where: { id: id } });
};

export { findAllEvents, findEventById, createEvent, deleteEvent, updateEvent };
