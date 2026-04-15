import { NextFunction, Response } from 'express';
import { Role } from 'generated/prisma/enums';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { ReqWithUser } from '@src/routes/common/express-types';

export const authorize =
  (...allowedRoles: Role[]) =>
  (req: ReqWithUser, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res
        .status(HttpStatusCodes.UNAUTHORIZED)
        .json({ message: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res
        .status(HttpStatusCodes.FORBIDDEN)
        .json({ message: 'Forbidden' });
    }

    return next();
  };
