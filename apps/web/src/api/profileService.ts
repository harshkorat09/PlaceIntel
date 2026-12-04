import type { StudentProfileData } from './types';
import { apiClient } from './client';

function mapProfile(data: any): StudentProfileData {
  return {
    id: String(data.id),
    name: data.name,
    email: data.email,
    rollNo: data.rollNo ?? null,
    institute: data.institute ?? null,
    phone: data.phone ?? null,
    branchId: data.branchId ?? data.branch?.id ?? null,
    branch: data.branch?.name || '',
    cgpa: data.cgpa ?? null,
    skillIds: data.skills ? data.skills.map((s: any) => s.skill.id) : [],
    skills: data.skills ? data.skills.map((s: any) => s.skill.name) : [],
  };
}

export const profileService = {
  async getProfile(_studentId: string): Promise<StudentProfileData> {
    const data = await apiClient.get('/profile');
    return mapProfile(data);
  },

  async updateProfile(
    _studentId: string,
    data: Partial<StudentProfileData> & { skillIds?: number[] },
  ): Promise<StudentProfileData> {
    const payload: Record<string, unknown> = {};
    if (data.name !== undefined) payload.name = data.name;
    if (data.cgpa !== undefined && data.cgpa !== null) payload.cgpa = data.cgpa;
    if (data.phone !== undefined) payload.phone = data.phone ?? '';

    if (data.branchId !== undefined && data.branchId !== null) {
      payload.branchId = data.branchId;
    } else if (data.branch) {
      const branches = await apiClient.get('/branches');
      const b = Array.isArray(branches) ? branches.find((x: any) => x.name === data.branch) : null;
      if (b) payload.branchId = b.id;
    }

    if (data.skillIds !== undefined) {
      payload.skills = data.skillIds;
    } else if (data.skills) {
      const allSkills = await apiClient.get('/skills');
      payload.skills = Array.isArray(allSkills)
        ? data.skills
            .map((name) => allSkills.find((s: any) => s.name === name)?.id)
            .filter(Boolean)
        : [];
    }

    const updated = await apiClient.put('/profile', payload);
    return mapProfile(updated);
  },
};
