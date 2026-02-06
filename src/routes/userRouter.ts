import { Router } from 'express';
import { User } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { authMiddleware } from '@src/middlewares/authMiddleware';
import { isAdmin } from '@src/middlewares/rolesMiddleware';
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
  try {
    const token = await loginUser(req.body.email, req.body.password);
    res.send(token);
  } catch (error) {
    res.status(HttpStatusCodes.UNAUTHORIZED).send(error.message);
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
    res.status(HttpStatusCodes.BAD_REQUEST);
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
userRouter.get(path, authMiddleware, isAdmin, async (req, res) => {
  const users = await findAllUsers();
  res.send(users);
});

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
  const user = await findUserById(req.params.id as string);
  if (user) {
    res.send(user);
  } else {
    res.status(HttpStatusCodes.NOT_FOUND).send('User not found');
  }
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
userRouter.delete(path + '/:id', authMiddleware, async (req, res) => {
  const user = await findUserById(req.params.id as string);
  if (user) {
    const events = await prisma.event.findMany({
      where: { organizerId: req.params.id as string },
    });

    if (events.length > 0) {
      res.status(HttpStatusCodes.FORBIDDEN).send("Can't delete users with organized events")
    }
    await deleteUser(req.params.id as string);
    res.send('User deleted');
  } else {
    res.status(HttpStatusCodes.NOT_FOUND).send('User not found');
  }
});

userRouter.put(path + '/:id', authMiddleware, async (req, res) => {
  const user = await findUserById(req.params.id as string);
  if (user) {
    await updateUser(req.params.id as string, req.body as User);
  } else {
    res.status(HttpStatusCodes.NOT_FOUND).send('User not found');
  }
});
