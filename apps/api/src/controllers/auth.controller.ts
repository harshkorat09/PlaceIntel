import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { UnauthorizedError, ValidationError, NotFoundError } from '../utils/errors.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { getJwtSecret } from '../config/secrets.js';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const jwtSecret = getJwtSecret();
  const { email, password, name, rollNo, cgpa, institute, phone, branchId } = req.body;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ValidationError('Email already in use');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      // Public self-registration must never grant administrator privileges.
      role: 'STUDENT',
      rollNo,
      cgpa,
      institute,
      phone,
      branchId
    }
  });

  const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: '1d' });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } }
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const jwtSecret = getJwtSecret();
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: '1d' });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } }
  });
});

export const me = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) throw new UnauthorizedError('Unauthorized');

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, cgpa: true, institute: true, rollNo: true, phone: true, branchId: true }
  });
  
  if (!user) throw new NotFoundError('User not found');

  res.status(200).json({ success: true, data: { user } });
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) throw new UnauthorizedError('Unauthorized');

  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User not found');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  res.status(200).json({ success: true, message: 'Password updated successfully' });
});
