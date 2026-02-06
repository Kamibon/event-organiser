import HttpStatusCodes from "@src/common/constants/HttpStatusCodes";
import { Req } from "@src/routes/common/express-types";
import { NextFunction } from "express";
import jwt from 'jsonwebtoken';


export const authMiddleware = (req: Req, res: Response, next: NextFunction) => {
     const authHeader = req.headers.authorization;

  if (!authHeader) {
     res.status(HttpStatusCodes.UNAUTHORIZED).json({ message: 'Missing token' }).end();
  }

  const token = authHeader?.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (err) {
     res.status(HttpStatusCodes.UNAUTHORIZED).json({ message: 'Token not valid' }).end();
  }
}