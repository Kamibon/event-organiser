import { NextFunction, Response } from 'express';
import logger from 'jet-logger';
import jwt, { JwtPayload } from 'jsonwebtoken';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { ReqWithUser } from '@src/routes/common/express-types';

export const authMiddleware = (
  req: ReqWithUser,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    logger.err('Missing token');
    res.status(HttpStatusCodes.UNAUTHORIZED).json({ message: 'Missing token' });
    return;
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.err('Invalid authorization format');
    return res
      .status(HttpStatusCodes.UNAUTHORIZED)
      .json({ message: 'Invalid authorization format' });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as JwtPayload;
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(HttpStatusCodes.UNAUTHORIZED)
      .json({ message: `Token not valid, error: ${err}` })
      .end();
  }
};
