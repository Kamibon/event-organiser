import { Router } from 'express';
import { Role, User } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { HttpError } from '@src/common/utils/httpError';
import { authMiddleware } from '@src/middlewares/authMiddleware';
import { authorize } from '@src/middlewares/rolesMiddleware';
import { LoginRequest } from '@src/models/common/types';
import { loginUser } from '@src/services/authService';
import {
  createUser,
  deleteUser,
  findAllUsers,
  findUserByEmail,
  findUserById,
  updateUser,
} from '@src/services/userService';

export const userRouter = Router();
const path = '/api/users';

const getUserOr404 = async (id: string) => {
  const user = await findUserById(id);
  if (!user) {
    throw new HttpError(HttpStatusCodes.NOT_FOUND, 'Event not found');
  }
  return user;
};

/**
 * @swagger
 * tags:
 *   - name: Users
 *     description: Operazioni relative agli utenti
 */

/**
 * @swagger
 * /users/login:
 *   post:
 *     tags:
 *       - Users
 *     description: Login con email e password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 description: email dell'utente
 *               password:
 *                 type: string
 *                 description: password dell'utente
 *             required:
 *               - email
 *               - password
 *     responses:
 *       201:
 *         description: Utente loggato con successo!
 */
userRouter.post(path + '/login', async (req, res) => {
  const request = (await req.body) as LoginRequest;
  try {
    const token = await loginUser(request.email, request.password);
    res.send(token);
  } catch (error) {
    res.status(HttpStatusCodes.UNAUTHORIZED).send('Credentials not valid');
  }
});

/**
 * @swagger
 * /users:
 *   post:
 *     tags:
 *       - Users
 *     description: Registra un nuovo utente con ruolo specificato
 *     security:
 *       - BearerAuth: []  # La route richiede autenticazione tramite Bearer token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Indirizzo email dell'utente
 *               password:
 *                 type: string
 *                 description: Password dell'utente
 *               role:
 *                 type: string
 *                 enum:
 *                   - USER
 *                   - ORGANIZER
 *                   - ADMIN
 *                 description: Ruolo dell'utente.
 *             required:
 *               - email
 *               - password
 *               - role
 *     responses:
 *       201:
 *         description: Utente registrato con successo
 *       400:
 *         description: Parametri errati o mancanti
 *       401:
 *         description: Non autorizzato (Token Bearer mancante o non valido)
 *       500:
 *         description: Errore interno del server
 */
userRouter.post(path, async (req, res) => {
  try {
    const request = req.body as User;
    if (await findUserByEmail(request.email))
      throw new Error('This email already exists');
    const result = createUser(request);
    res.status(HttpStatusCodes.CREATED).send(result);
  } catch (error) {
    res.status(HttpStatusCodes.BAD_REQUEST).send(error);
  }
});

/**
 * @swagger
 * /users:
 *   get:
 *     tags:
 *       - Users
 *     description: Recupera tutti gli utenti
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista di utenti
 */
userRouter.get(
  path,
  authMiddleware,
  authorize(Role.ADMIN),
  async (req, res) => {
    try {
      const users = await findAllUsers();
      res.send(users);
    } catch (error) {
      if (error instanceof Error) {
        throw new HttpError(
          HttpStatusCodes.INTERNAL_SERVER_ERROR,
          error.message,
        );
      } else {
        res.send('Unknown error');
      }
    }
  },
);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     tags:
 *       - Users
 *     description: Recupera un utente tramite il suo id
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
 *         description: L'utente con l'id ricercato
 */
userRouter.get(path + '/:id', authMiddleware, async (req, res) => {
  const user = await getUserOr404(req.params.id);
  res.send(user);
});

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     tags:
 *       - Users
 *     description: Elimina un utente tramite il suo id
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
 *         description: Utente eliminato
 */
userRouter.delete(path + '/:id', authorize(Role.ADMIN), async (req, res) => {
  const user = await getUserOr404(req.params.id);

  const events = await prisma.event.findMany({
    where: { organizerId: req.params.id },
  });

  if (events.length > 0) {
    throw new HttpError(
      HttpStatusCodes.FORBIDDEN,
      "Can't delete users with organized events",
    );
  }
  await deleteUser(req.params.id);
  res.send('User deleted');
});

userRouter.put(path + '/:id', authMiddleware, async (req, res) => {
  const user = await getUserOr404(req.params.id);
  await updateUser(req.params.id, req.body as User);
});
