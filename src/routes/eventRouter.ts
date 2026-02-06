import { Router } from 'express';
import { Event } from 'generated/prisma/client';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { authMiddleware } from '@src/middlewares/authMiddleware';
import { isOrganizer } from '@src/middlewares/rolesMiddleware';
import { CreateEventRequest } from '@src/models/common/types';
import {
  createEvent,
  deleteEvent,
  findAllEvents,
  findEventById,
  updateEvent,
} from '@src/services/eventService';
import { findUserById } from '@src/services/userService';

export const eventRouter = Router();
const path = '/api/events';

eventRouter.use(authMiddleware);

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
 *         description: Utente loggato con successo!
 */
eventRouter.post(path, isOrganizer, async (req, res) => {
  try {
    const request = req.body as CreateEventRequest;
    const organizer = await findUserById(req.user.userId);
    if (!organizer) throw new Error('This organizer does not exist');

    const result = await createEvent({ ...request, organizerId: req.user.userId });
    res.status(201).send(result);
  } catch (error) {
    res.status(HttpStatusCodes.BAD_REQUEST).send(error.message);
  }
});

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
  const events = await findAllEvents();
  res.send(events);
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
  const event = await findEventById(req.params.id as string);
  if (event) {
    res.send(event);
  } else {
    res.status(HttpStatusCodes.NOT_FOUND).send('Event not found');
  }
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
 *         description: ID dell'utente
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Evento eliminato
 */
eventRouter.delete(path + '/:id', isOrganizer, async(req, res)=>{
  try {
    const event = await findEventById(req.params.id as string);
    if (event) {
      if(event.organizerId !== req.user.userId ) res.status(HttpStatusCodes.FORBIDDEN).send('You are not the organizer of this event')
      await deleteEvent(req.params.id as string);
      res.send('Evento eliminato con successo')
    } else {
      throw new Error('Event not found');
    }
  } catch (error) {
    res.status(HttpStatusCodes.NOT_FOUND).send(error.message);
  }
})

eventRouter.put(path + '/:id', isOrganizer, async (req, res) => {
  try {
    const event = await findEventById(req.params.id as string);
    if (event) {
      await updateEvent(req.params.id as string, req.body as Event);
      res.send('Evento aggiornato con successo')
    } else {
      throw new Error('Event not found');
    }
  } catch (error) {
    res.status(HttpStatusCodes.NOT_FOUND).send(error.message);
  }
});
