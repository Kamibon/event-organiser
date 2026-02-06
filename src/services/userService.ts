import * as bcrypt from 'bcrypt';
import { User } from 'generated/prisma/client';
import { prisma } from 'lib/prisma';

const createUser = async (user: User) => {
  const existingUser = await findUserByEmail(user.email);
  if (existingUser) throw new Error('User already exists');

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(user.password, salt);
  await prisma.user.create({ data: { ...user, password: hashedPassword } });
};

const findAllUsers = async () => {
  return await prisma.user.findMany();
};

const findUserById = async (id: string) => {
  return await prisma.user.findUnique({ where: { id: id } });
};

const findUserByEmail = async (email: string) => {
  return await prisma.user.findUnique({ where: { email: email } });
};

const updateUser = async (id: string, data: User) => {
  await prisma.user.update({ where: { id: id }, data: data });
};
const deleteUser = async (id: string) => {
  return await prisma.user.delete({ where: { id: id } });
};

export {
  findAllUsers,
  findUserById,
  findUserByEmail,
  createUser,
  deleteUser,
  updateUser,
};
