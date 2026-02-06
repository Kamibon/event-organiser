import HttpStatusCodes from "@src/common/constants/HttpStatusCodes"
import { NextFunction } from "express"
import { Role } from "generated/prisma/enums"

export const isOrganizer = (req, res: Response, next: NextFunction) => {
    if(req.user.role !== Role.ORGANIZER){
       return res.status(HttpStatusCodes.FORBIDDEN).end()
    }
    next()
}

export const isAdmin = (req, res: Response, next: NextFunction) => {
    if(req.user.role !== Role.ADMIN){
        res.status(HttpStatusCodes.FORBIDDEN).end()
    }
    next()
}