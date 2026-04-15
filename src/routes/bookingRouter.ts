import { Router } from 'express';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { HttpError } from '@src/common/utils/httpError';
import { authMiddleware } from '@src/middlewares/authMiddleware';
import { CreateBookingRequest } from '@src/models/common/types';
import {
  createBooking,
  deleteBooking,
  findAllBookings,
  findBookingById,
  updateBooking,
} from '@src/services/bookingService';
import { findEventById } from '@src/services/eventService';
import { findUserById } from '@src/services/userService';

export const bookingRouter = Router();
const path = '/api/bookings';

const getBookingOr404 = async (id: string) => {
  const booking = await findBookingById(id);
  if (!booking) {
    throw new HttpError(HttpStatusCodes.NOT_FOUND, 'Booking not found');
  }
  return booking;
};

/**
 * @swagger
 * tags:
 *   - name: Bookings
 *     description: Operazioni relative alle prenotazioni
 */

bookingRouter.use(authMiddleware);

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
 *                   - CONFIRMED
 *                   - CANCELLED
 *                 description: Stato della prenotazione. Può essere `CONFIRMED` o `CANCELLED`.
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
  const request = req.body as CreateBookingRequest;
  const user = await findUserById(request.userId);
  if (!user)
    throw new HttpError(HttpStatusCodes.NOT_FOUND, 'This user does not exist');

  const event = await findEventById(request.eventId);
  if (!event) {
    throw new HttpError(HttpStatusCodes.NOT_FOUND, 'Event does not exist');
  }

  const result = await createBooking(request);

  return res.status(201).json(result);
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
bookingRouter.get(path, async (_req, res) => {
  const bookings = await findAllBookings();
  return res.status(HttpStatusCodes.OK).json(bookings);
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
  const booking = await getBookingOr404(req.params.id as string);

  return res.status(HttpStatusCodes.OK).json(booking);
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
 *       204:
 *         description: Prenotazione eliminata
 */
bookingRouter.delete(path + '/:id', async (req, res) => {
  const booking = await getBookingOr404(req.params.id as string);

  if(req.user.id !== booking.userId) throw new Error("You can't delete a booking from another user")

  await deleteBooking(req.params.id as string);

  return res
    .status(HttpStatusCodes.NO_CONTENT)
    .json({ message: 'Booking deleted successfully' });
});

bookingRouter.put(path + '/:id', async (req, res) => {
  const booking = await getBookingOr404(req.params.id as string);

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const updated = await updateBooking(req.params.id as string, req.body);

  return res.status(HttpStatusCodes.OK).json(updated);
});
