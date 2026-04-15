import { HttpError } from "@src/common/utils/httpError";
import { Req } from "@src/routes/common/express-types";
import { NextFunction, Response } from "express";
import logger from 'jet-logger'

export const errorHandler = (err : Error, _req: Req, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    logger.err(err.message)
    return res.status(err.status).json({ message: err.message });
  }

  return res.status(500).json({ message: "Internal server error" });
};