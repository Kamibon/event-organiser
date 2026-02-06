import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from 'lib/prisma';  
import dotenv from 'dotenv';
import { findUserByEmail } from './userService';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret';  

export const loginUser = async (email: string, password: string) => {
    const user = await findUserByEmail(email)
    if (!user) {
        throw new Error('Invalid email or password');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
        throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '1h' } 
    );

    return { token };
};
