import { Router } from 'express';
import { Booking } from 'generated/prisma/client';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { CreateBookingRequest } from '@src/models/common/types';
import {
  createBooking,
  deleteBooking,
  findAllBookings,
  findBookingById,
  updateBooking,
} from '@src/services/bookingService';
import { findUserById } from '@src/services/userService';
import { findEventById } from '@src/services/eventService';
import { authMiddleware } from '@src/middlewares/authMiddleware';

export const bookingRouter = Router();
const path = '/api/bookings';

/**
 * @swagger
 * tags:
 *   - name: Bookings
 *     description: Operazioni relative alle prenotazioni
 */

bookingRouter.use(authMiddleware)

/**
 * @swagger
 * /bookings:
 *   post:
 *     tags:
 *       - Bookings
 *     description: Crea una nuova prenotazione
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 description: ID dell'utente che effettua la prenotazione
 *               eventId:
 *                 type: string
 *                 description: ID dell'evento per cui si sta effettuando la prenotazione
 *               status:
 *                 type: string
 *                 enum:
 *                   - confirmed
 *                   - cancelled
 *                 description: Stato della prenotazione. Può essere `confirmed` o `cancelled`.
 *             required:
 *               - userId
 *               - eventId
 *               - status
 *     responses:
 *       201:
 *         description: Prenotazione creata con successo
 *       400:
 *         description: Richiesta errata, uno o più parametri mancanti o non validi
 *       500:
 *         description: Errore interno del server
 */
bookingRouter.post(path, async (req, res) => {
  try {
    const request = req.body as CreateBookingRequest;
    const user = await findUserById(request.userId);
    if (!user) throw new Error('This user does not exist');

    const event = await findEventById(request.eventId)
    if(!event) throw new Error('This event does not exist')

    const result = await createBooking(request);
    res.status(201).send(result);
  } catch (error) {
    res.status(HttpStatusCodes.BAD_REQUEST).send(error.message);
  }
});

/**
 * @swagger
 * /bookings:
 *   get:
 *     tags:
 *       - Bookings
 *     description: Recupera tutte le prenotazioni
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista di prenotazioni
 */
bookingRouter.get(path, async (req, res) => {
  const bookings = await findAllBookings();
  res.send(bookings);
});

/**
 * @swagger
 * /bookings/{id}:
 *   get:
 *     tags:
 *       - Bookings
 *     description: Recupera una prenotazione tramite il suo id
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID della prenotazione
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: La prenotazione con l'id ricercato
 */
bookingRouter.get(path + '/:id', async (req, res) => {
  const booking = await findBookingById(req.params.id as string);
  if (booking) {
    res.send(booking);
  } else {
    res.status(HttpStatusCodes.NOT_FOUND).send('Booking not found');
  }
});


/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     tags:
 *       - Bookings
 *     description: Elimina una prenotazione tramite il suo id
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
 *         description: Prenotazione eliminata
 */
bookingRouter.delete(path + '/:id', async (req, res) => {
  try {
    const booking = await findBookingById(req.params.id as string);
    if (booking) {
      await deleteBooking(req.params.id as string)
      res.send('Prenotazione eliminata con successo')
    } else {
      throw new Error('Booking not found');
    }
  } catch (error) {
    res.status(HttpStatusCodes.NOT_FOUND).send(error.message);
  }
})

bookingRouter.put(path + '/:id', async (req, res) => {
  try {
    const booking = await findBookingById(req.params.id as string);
    if (booking) {
      await updateBooking(req.params.id as string, req.body as Booking)
    } else {
      throw new Error('Booking not found');
    }
  } catch (error) {
    res.status(HttpStatusCodes.NOT_FOUND).send(error.message);
  }
});
