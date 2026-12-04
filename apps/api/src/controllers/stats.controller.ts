import type { Request, Response } from 'express';
import { prisma } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalCompanies, totalPlacements, allPlacements, students, upcomingDrives] =
    await Promise.all([
      prisma.company.count(),
      prisma.placement.count(),
      prisma.placement.findMany({
        include: {
          skills: { include: { skill: true } },
          branches: { include: { branch: true } },
          company: true,
        },
      }),
      prisma.user.findMany({
        where: { role: 'STUDENT' },
        select: {
          id: true,
          cgpa: true,
          institute: true,
          branch: { select: { name: true } },
          skills: { include: { skill: { select: { name: true } } } },
        },
      }),
      prisma.placement.findMany({
        where: {
          OR: [{ driveDate: { gte: new Date() } }, { deadline: { gte: new Date() } }],
        },
        orderBy: [{ driveDate: 'asc' }, { deadline: 'asc' }],
        take: 5,
        include: { company: true },
      }),
    ]);

  const packageDistribution: Record<
    '< 5 LPA' | '5 - 10 LPA' | '10 - 20 LPA' | '20+ LPA' | 'Not Specified',
    number
  > = {
    '< 5 LPA': 0,
    '5 - 10 LPA': 0,
    '10 - 20 LPA': 0,
    '20+ LPA': 0,
    'Not Specified': 0,
  };

  const skillDemand: Record<string, number> = {};
  const branchDistribution: Record<string, number> = {};
  const driveStatusDistribution: Record<string, number> = {};
  const yearWiseTrends: Record<string, number> = {};
  const yearWiseCtcSum: Record<string, number> = {};
  const yearWiseCtcCount: Record<string, number> = {};
  const yearWisePlacementCounts: Record<string, number> = {};
  const companyParticipation: Record<string, number> = {};

  let highestPackage = 0;
  let packageSum = 0;
  let packageCount = 0;

  allPlacements.forEach((p) => {
    // Status breakdown
    const statusKey = p.status || 'Upcoming';
    driveStatusDistribution[statusKey] = (driveStatusDistribution[statusKey] || 0) + 1;

    // Package distribution (only classify numeric packages; keep null separate)
    const ctc = p.maxPackage ?? p.minPackage;
    if (ctc == null || ctc <= 0) {
      packageDistribution['Not Specified']++;
    } else {
      highestPackage = Math.max(highestPackage, ctc);
      packageSum += ctc;
      packageCount++;
      if (ctc < 5) packageDistribution['< 5 LPA']++;
      else if (ctc <= 10) packageDistribution['5 - 10 LPA']++;
      else if (ctc <= 20) packageDistribution['10 - 20 LPA']++;
      else packageDistribution['20+ LPA']++;
    }

    // Skill Demand
    p.skills.forEach((s) => {
      const name = s.skill.name;
      skillDemand[name] = (skillDemand[name] || 0) + 1;
    });

    // Branch Distribution (eligible drives per branch)
    p.branches.forEach((b) => {
      const name = b.branch.name;
      branchDistribution[name] = (branchDistribution[name] || 0) + 1;
    });

    // Year-wise Trends
    const year = p.deadline.getFullYear().toString();
    yearWisePlacementCounts[year] = (yearWisePlacementCounts[year] || 0) + 1;
    if (ctc != null && ctc > 0) {
      yearWiseCtcSum[year] = (yearWiseCtcSum[year] || 0) + ctc;
      yearWiseCtcCount[year] = (yearWiseCtcCount[year] || 0) + 1;
    }

    // Company Participation
    const companyName = p.company?.name;
    if (companyName) {
      companyParticipation[companyName] = (companyParticipation[companyName] || 0) + 1;
    }
  });

  for (const year in yearWisePlacementCounts) {
    const sum = yearWiseCtcSum[year] || 0;
    const count = yearWiseCtcCount[year] || 0;
    yearWiseTrends[year] = count > 0 ? parseFloat((sum / count).toFixed(2)) : 0;
  }

  // Student cohort metrics
  const cgpaDistribution: Record<'< 6.0' | '6.0 - 7.0' | '7.0 - 8.0' | '8.0 - 9.0' | '9.0+', number> = {
    '< 6.0': 0,
    '6.0 - 7.0': 0,
    '7.0 - 8.0': 0,
    '8.0 - 9.0': 0,
    '9.0+': 0,
  };
  const studentBranchDistribution: Record<string, number> = {};
  const studentSkillSupply: Record<string, number> = {};
  const instituteDistribution: Record<string, number> = {};

  let cgpaSum = 0;
  let cgpaCount = 0;

  students.forEach((st) => {
    if (st.cgpa != null) {
      cgpaSum += st.cgpa;
      cgpaCount++;
      if (st.cgpa < 6.0) cgpaDistribution['< 6.0']++;
      else if (st.cgpa < 7.0) cgpaDistribution['6.0 - 7.0']++;
      else if (st.cgpa < 8.0) cgpaDistribution['7.0 - 8.0']++;
      else if (st.cgpa < 9.0) cgpaDistribution['8.0 - 9.0']++;
      else cgpaDistribution['9.0+']++;
    }

    const branchName = st.branch?.name || 'Unassigned';
    studentBranchDistribution[branchName] = (studentBranchDistribution[branchName] || 0) + 1;

    if (st.institute) {
      instituteDistribution[st.institute] = (instituteDistribution[st.institute] || 0) + 1;
    }

    st.skills.forEach((sk) => {
      const name = sk.skill.name;
      studentSkillSupply[name] = (studentSkillSupply[name] || 0) + 1;
    });
  });

  const avgPackage = packageCount > 0 ? parseFloat((packageSum / packageCount).toFixed(2)) : 0;
  const avgStudentCgpa = cgpaCount > 0 ? parseFloat((cgpaSum / cgpaCount).toFixed(2)) : 0;

  res.json({
    success: true,
    data: {
      totalCompanies,
      totalPlacements,
      totalStudents: students.length,
      avgStudentCgpa,
      highestPackage: parseFloat(highestPackage.toFixed(2)),
      avgPackage,
      packageDistribution,
      skillDemand,
      studentSkillSupply,
      branchDistribution,
      studentBranchDistribution,
      cgpaDistribution,
      instituteDistribution,
      driveStatusDistribution,
      yearWiseTrends,
      yearWisePlacementCounts,
      companyParticipation,
      upcomingDrives,
    },
  });
});
