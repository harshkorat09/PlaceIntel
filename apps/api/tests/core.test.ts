import { afterEach, describe, expect, it, vi } from 'vitest';
import { randomBytes } from 'node:crypto';
import { calculateFitScore } from '../src/utils/fitScore.js';
import { requireAdmin } from '../src/middlewares/auth.middleware.js';
import { registerSchema } from '../src/validators/auth.validator.js';
import { updateProfileSchema } from '../src/validators/profile.validator.js';
import { getJwtSecret } from '../src/config/secrets.js';

afterEach(() => vi.unstubAllEnvs());

describe('Fit Score', () => {
  const base = {
    studentCgpa: 8,
    studentBranchId: 2,
    studentSkillIds: [1, 2, 3],
    placementCgpaCutoff: 7,
    placementBranchIds: [2],
    placementSkillIds: [1, 2, 4, 5],
  };

  it('calculates weighted CGPA and skill contributions', () => {
    expect(calculateFitScore(base)).toMatchObject({ score: 62, isEligible: true });
  });

  it('returns zero for an incomplete profile', () => {
    expect(calculateFitScore({ ...base, studentCgpa: null })).toMatchObject({ score: 0, isEligible: false });
  });

  it('returns zero when the branch is excluded', () => {
    expect(calculateFitScore({ ...base, studentBranchId: 9 })).toMatchObject({ score: 0, isEligible: false });
  });

  it('keeps a weighted score while marking a below-cutoff student ineligible', () => {
    expect(calculateFitScore({ ...base, studentCgpa: 6.5 })).toMatchObject({ score: 56, isEligible: false });
  });

  it('awards all skill points when no skills are specified', () => {
    expect(calculateFitScore({ ...base, placementSkillIds: [] })).toMatchObject({ score: 92, isEligible: true });
  });
});

describe('authorization and profile validation', () => {
  it('rejects ADMIN role on public registration payloads', () => {
    const result = registerSchema.safeParse({
      body: { email: 'student@example.edu', password: 'validpass', name: 'Student', role: 'ADMIN' },
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.body).not.toHaveProperty('role');
  });

  it('requires admin role for protected administrative operations', () => {
    const next = (error?: unknown) => error;
    expect(requireAdmin({ user: { userId: 3, role: 'STUDENT' } } as never, {} as never, next)).toBeTruthy();
    expect(requireAdmin({ user: { userId: 1, role: 'ADMIN' } } as never, {} as never, next)).toBeUndefined();
  });

  it('accepts a validated profile name update', () => {
    expect(updateProfileSchema.safeParse({ body: { name: 'Updated Student' } }).success).toBe(true);
  });

  it('requires a configured random JWT secret and has no default fallback', () => {
    vi.stubEnv('JWT_SECRET', '');
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET must be configured/);
    const secret = randomBytes(32).toString('base64url');
    vi.stubEnv('JWT_SECRET', secret);
    expect(getJwtSecret()).toBe(secret);
  });
});
