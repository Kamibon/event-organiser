import { Request, Response } from 'express';
import { User } from 'generated/prisma/client';
import { PlainObject } from 'jet-validators';

/******************************************************************************
                                Types
******************************************************************************/

type UrlParams = Record<string, string>;

export type Req = Request<UrlParams, void, PlainObject>;
export type ReqWithUser = { user?: User } & Req;
export type Res = Response;
