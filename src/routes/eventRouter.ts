import { Response, Router } from 'express';
import { Event, Role } from 'generated/prisma/client';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { HttpError } from '@src/common/utils/httpError';
import { authMiddleware } from '@src/middlewares/authMiddleware';
import { authorize } from '@src/middlewares/rolesMiddleware';
import { CreateEventRequest } from '@src/models/common/types';
import {
  createEvent,
  deleteEvent,
  findAllEvents,
  findEventById,
  updateEvent,
} from '@src/services/eventService';
import { findUserById } from '@src/services/userService';

import { ReqWithUser } from './common/express-types';

export const eventRouter = Router();
const path = '/api/events';

eventRouter.use(authMiddleware);

const getEventOr404 = async (id: string) => {
  const event = await findEventById(id);
  if (!event) {
    throw new HttpError(HttpStatusCodes.NOT_FOUND, 'Event not found');
  }
  return event;
};

/**
 * @swagger
 * tags:
 *   - name: Events
 *     description: Operazioni relative agli eventi
 */

/**
 * @swagger
 * /events:
 *   post:
 *     tags:
 *       - Events
 *     description: Crea un evento
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: nome dell'evento
 *               description:
 *                 type: string
 *                 description: descrizione dell'evento
 *               location:
 *                 type: string
 *                 description: luogo dell'evento
 *               date:
 *                 type: string
 *                 description: data dell'evento
 *               totalSeats:
 *                 type: number
 *                 description: posti totali dell'evento
 *               availableSeats:
 *                 type: number
 *                 description: posti disponibili dell'evento
 *               organizerId:
 *                 type: string
 *                 description: nome dell'evento
 *             required:
 *               - email
 *               - password
 *     responses:
 *       201:
 *         description: Evento creato con successo!
 */
eventRouter.post(
  path,
  authorize(Role.ORGANIZER),
  async (req: ReqWithUser, res: Response) => {
    try {
      const request = req.body as unknown as CreateEventRequest;
      const organizer = await findUserById(req.user!.userId);
      if (!organizer) throw new Error('This organizer does not exist');

      if (request.totalSeats <= 0 || request.availableSeats <= 0)
        throw new Error("You can't create an event with no seats");

      if (!request.location.trim())
        throw new Error('You must specify a location');

      if (new Date(request.date) < new Date())
        throw new Error("You can't create an event with a date before today");

      const result = await createEvent({
        ...request,
        organizerId: req.user!.userId,
      });
      res.status(201).send(result);
    } catch (error) {
      if (error instanceof Error) {
        throw new HttpError(HttpStatusCodes.BAD_REQUEST, error.message);
      } else {
        throw new HttpError(
          HttpStatusCodes.INTERNAL_SERVER_ERROR,
          'Unknown error',
        );
      }
    }
  },
);

/**
 * @swagger
 * /events:
 *   get:
 *     tags:
 *       - Events
 *     description: Recupera tutti gli eventi
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista di eventi
 */
eventRouter.get(path, async (req, res) => {
  try {
    const events = await findAllEvents();
    res.send(events);
  } catch (error) {
    if (error instanceof Error) {
      throw new HttpError(HttpStatusCodes.BAD_REQUEST, error.message);
    } else {
      throw new HttpError(
        HttpStatusCodes.INTERNAL_SERVER_ERROR,
        'Unknown error',
      );
    }
  }
});

/**
 * @swagger
 * /events/{id}:
 *   get:
 *     tags:
 *       - Events
 *     description: Recupera un evento tramite il suo id
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID dell'evento
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: L'evento con l'id ricercato
 */
eventRouter.get(path + '/:id', async (req, res) => {
  const event = await getEventOr404(req.params.id as string);
  res.send(event);
});

/**
 * @swagger
 * /events/{id}:
 *   delete:
 *     tags:
 *       - Events
 *     description: Elimina un evento tramite il suo id
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID dell'evento
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       204:
 *         description: Evento eliminato
 *       404:
 *         description: Evento non trovato
 *       403:
 *         description: Forbidden
 */
eventRouter.delete(
  path + '/:id',
  authorize(Role.ORGANIZER),
  async (req: ReqWithUser, res: Response) => {
    try {
      const event = await getEventOr404(req.params.id);

      if (event.organizerId !== req.user!.userId)
        throw new HttpError(
          HttpStatusCodes.FORBIDDEN,
          'You are not the organizer of this event',
        );
      await deleteEvent(req.params.id);
      res.status(HttpStatusCodes.NO_CONTENT).send('Event deleted successfully');
    } catch (error) {
      throw new HttpError(HttpStatusCodes.NOT_FOUND, 'Event not found');
    }
  },
);

/**
 * @swagger
 * /events/{id}:
 *   put:
 *     tags:
 *       - Events
 *     description: Modifica un evento tramite il suo id
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID dell'evento
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Evento modificato
 *       404:
 *         description: Evento non trovato
 *       403:
 *         description: Forbidden
 */
eventRouter.put(
  path + '/:id',
  authorize(Role.ORGANIZER),
  async (req: ReqWithUser, res) => {
    try {
      const event = await getEventOr404(req.params.id);
      if (req.user?.id !== event.organizerId) {
        throw new HttpError(
          HttpStatusCodes.FORBIDDEN,
          'You are not the organizer of this event',
        );
      }
      await updateEvent(req.params.id, req.body as Event);
      res.send('Event updated successfully');
    } catch (error) {
      throw new HttpError(HttpStatusCodes.NOT_FOUND, 'Event not found');
    }
  },
);
