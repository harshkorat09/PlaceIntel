import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { prisma } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';

const router: Router = Router();

const createStudentSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    rollNo: z.string().optional().nullable(),
    cgpa: z.number().min(0).max(10).optional().nullable(),
    institute: z.enum(['DEPSTAR', 'CSPIT']).optional().nullable(),
    phone: z.string().optional().nullable(),
    branchId: z.number().int().positive().optional().nullable(),
    skillIds: z.array(z.number().int().positive()).optional(),
  }),
});

const updateStudentSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be numeric'),
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    rollNo: z.string().optional().nullable(),
    cgpa: z.number().min(0).max(10).optional().nullable(),
    institute: z.enum(['DEPSTAR', 'CSPIT']).optional().nullable(),
    phone: z.string().optional().nullable(),
    branchId: z.number().int().positive().optional().nullable(),
    skillIds: z.array(z.number().int().positive()).optional(),
  }),
});

const studentIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be numeric'),
  }),
});

function formatStudent(s: any) {
  return {
    id: s.id,
    name: s.name,
    email: s.email,
    rollNo: s.rollNo,
    cgpa: s.cgpa,
    institute: s.institute,
    phone: s.phone,
    branchId: s.branchId,
    createdAt: s.createdAt,
    branch: s.branch,
    skillIds: s.skills.map((item: any) => item.skill.id),
    skills: s.skills.map((item: any) => item.skill.name),
  };
}

const studentSelect = {
  id: true,
  name: true,
  email: true,
  rollNo: true,
  cgpa: true,
  institute: true,
  phone: true,
  branchId: true,
  createdAt: true,
  branch: {
    select: { id: true, name: true, code: true, degree: true },
  },
  skills: {
    include: {
      skill: { select: { id: true, name: true } },
    },
  },
};

router.get(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (_req: Request, res: Response) => {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      orderBy: { createdAt: 'desc' },
      select: studentSelect,
    });

    res.json({ success: true, data: students.map(formatStudent) });
  }),
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validate(createStudentSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const {
      name,
      email,
      password,
      rollNo,
      cgpa,
      institute,
      phone,
      branchId,
      skillIds,
    } = req.body;

    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      throw new ValidationError('Email already in use');
    }

    const cleanRollNo = rollNo ? String(rollNo).trim().toUpperCase() : null;
    if (cleanRollNo) {
      const existingRoll = await prisma.user.findUnique({ where: { rollNo: cleanRollNo } });
      if (existingRoll) {
        throw new ValidationError('Roll number already exists');
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        passwordHash,
        role: 'STUDENT',
        rollNo: cleanRollNo,
        cgpa: cgpa ?? null,
        institute: institute ?? null,
        phone: phone || null,
        branchId: branchId ?? null,
        ...(skillIds?.length
          ? {
              skills: {
                create: skillIds.map((skillId: number) => ({ skillId })),
              },
            }
          : {}),
      },
      select: studentSelect,
    });

    res.status(201).json({
      success: true,
      message: 'Student created',
      data: formatStudent(created),
    });
  }),
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validate(updateStudentSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const studentId = Number(req.params.id);
    const {
      name,
      email,
      password,
      rollNo,
      cgpa,
      institute,
      phone,
      branchId,
      skillIds,
    } = req.body;

    const existing = await prisma.user.findUnique({ where: { id: studentId } });
    if (!existing || existing.role !== 'STUDENT') {
      throw new NotFoundError('Student not found');
    }

    if (email && email !== existing.email) {
      const dupEmail = await prisma.user.findUnique({ where: { email } });
      if (dupEmail) throw new ValidationError('Email already in use');
    }

    const cleanRollNo =
      rollNo !== undefined ? (rollNo ? String(rollNo).trim().toUpperCase() : null) : undefined;
    if (cleanRollNo && cleanRollNo !== existing.rollNo) {
      const dupRoll = await prisma.user.findUnique({ where: { rollNo: cleanRollNo } });
      if (dupRoll) throw new ValidationError('Roll number already exists');
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name.trim();
    if (email !== undefined) updateData.email = email.trim();
    if (cleanRollNo !== undefined) updateData.rollNo = cleanRollNo;
    if (cgpa !== undefined) updateData.cgpa = cgpa;
    if (institute !== undefined) updateData.institute = institute;
    if (phone !== undefined) updateData.phone = phone || null;
    if (branchId !== undefined) updateData.branchId = branchId;
    if (password) updateData.passwordHash = await bcrypt.hash(password, 10);

    const updated = await prisma.$transaction(async (tx) => {
      if (skillIds !== undefined) {
        await tx.studentSkill.deleteMany({ where: { userId: studentId } });
        if (skillIds.length > 0) {
          await tx.studentSkill.createMany({
            data: skillIds.map((skillId: number) => ({ userId: studentId, skillId })),
          });
        }
      }

      return tx.user.update({
        where: { id: studentId },
        data: updateData,
        select: studentSelect,
      });
    });

    res.json({
      success: true,
      message: 'Student updated',
      data: formatStudent(updated),
    });
  }),
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  validate(studentIdSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const studentId = Number(req.params.id);
    const existing = await prisma.user.findUnique({ where: { id: studentId } });
    if (!existing || existing.role !== 'STUDENT') {
      throw new NotFoundError('Student not found');
    }

    await prisma.user.delete({ where: { id: studentId } });
    res.json({ success: true, message: 'Student deleted' });
  }),
);

export default router;
