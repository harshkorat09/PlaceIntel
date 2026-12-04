import { useState, useEffect } from 'react';
import { profileService } from '../api/profileService';
import { apiClient } from '../api/client';
import type { StudentProfileData } from '../api/types';

interface BranchOption {
  id: number;
  name: string;
  code: string;
  degree: string;
}

interface SkillOption {
  id: number;
  name: string;
}

export function StudentProfile() {
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [allSkills, setAllSkills] = useState<SkillOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formCgpa, setFormCgpa] = useState('');
  const [formBranchId, setFormBranchId] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formSkillIds, setFormSkillIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [profData, branchData, skillData] = await Promise.all([
          profileService.getProfile('me'),
          apiClient.get('/branches'),
          apiClient.get('/skills'),
        ]);
        setProfile(profData);
        setBranches(Array.isArray(branchData) ? branchData : []);
        setAllSkills(Array.isArray(skillData) ? skillData : []);
      } catch (err: any) {
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const openEditModal = () => {
    if (!profile) return;
    setFormError(null);
    setFormName(profile.name || '');
    setFormCgpa(profile.cgpa != null ? String(profile.cgpa) : '');
    setFormBranchId(profile.branchId ? String(profile.branchId) : '');
    setFormPhone(profile.phone || '');
    setFormSkillIds(profile.skillIds || []);
    setIsEditOpen(true);
  };

  const toggleSkill = (skillId: number) => {
    setFormSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId],
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let parsedCgpa: number | undefined;
    if (formCgpa.trim() !== '') {
      parsedCgpa = parseFloat(formCgpa);
      if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
        setFormError('CGPA must be between 0 and 10.');
        return;
      }
    }

    try {
      setSaving(true);
      const updated = await profileService.updateProfile('me', {
        name: formName.trim(),
        cgpa: parsedCgpa,
        branchId: formBranchId ? parseInt(formBranchId, 10) : undefined,
        phone: formPhone.trim(),
        skillIds: formSkillIds,
      });
      setProfile(updated);
      setIsEditOpen(false);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex w-full min-h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex w-full min-h-[60vh] items-center justify-center flex-col gap-4">
        <span className="material-symbols-outlined text-[48px] text-error">error</span>
        <h2 className="font-headline-sm text-error">{error || 'Profile not found'}</h2>
      </div>
    );
  }

  const monogram = profile.name ? profile.name.substring(0, 2).toUpperCase() : 'ST';

  return (
    <div className="flex flex-col w-full min-h-screen">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-space-2xl">
        {/* Page Header & Action Bar */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center gap-space-xs flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-uppercase text-label-uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
                {profile.rollNo ? `Roll No: ${profile.rollNo}` : `Student ID: ${profile.id}`}
              </span>
              {profile.institute && (
                <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-label-uppercase text-label-uppercase">
                  {profile.institute}
                </span>
              )}
            </div>
            <h1 className="font-headline-lg text-headline-lg text-primary-container tracking-tight">
              Student Placement Profile
            </h1>
            <p className="font-body-md text-body-md text-secondary">
              Keep your CGPA, branch, and skills up to date for accurate Fit Score & eligibility matching.
            </p>
          </div>
          <div className="flex items-center flex-wrap gap-space-sm">
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex items-center gap-space-xs px-5 py-2.5 rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-all group"
            >
              <span className="material-symbols-outlined text-[18px]">edit_document</span>
              <span>Edit Profile</span>
              <span className="material-symbols-outlined text-[16px] transition-transform duration-200 group-hover:translate-x-0.5">arrow_forward</span>
            </button>
          </div>
        </header>

        {/* Top Grid: Dossier Summary */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-12 bg-surface-container-lowest rounded-2xl p-space-xl shadow-sm flex flex-col justify-between gap-space-lg">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-lg">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-primary-container flex items-center justify-center text-on-primary font-headline-md text-headline-md tracking-tight shadow-md">
                  {monogram}
                </div>
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-headline-md text-headline-md text-primary-container tracking-tight">
                  {profile.name}
                </h2>
                <p className="font-body-md text-body-md text-secondary">
                  {profile.branch ? `B.Tech ${profile.branch}` : 'Branch not set'} • {profile.institute || 'CHARUSAT University'}
                </p>
                <div className="flex flex-wrap items-center gap-space-md text-secondary font-label-regular text-label-regular pt-1">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">mail</span>
                    {profile.email}
                  </span>
                  {profile.phone && (
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">call</span>
                      {profile.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Academic Key Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-md bg-surface-container-low/70 rounded-xl p-space-md">
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-secondary">Cumulative GPA</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="font-headline-md text-headline-md text-primary-container font-semibold">
                    {profile.cgpa != null ? profile.cgpa.toFixed(2) : 'Not set'}
                  </span>
                  {profile.cgpa != null && <span className="font-body-sm text-body-sm text-secondary">/ 10.0</span>}
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-secondary">Department Branch</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="font-headline-sm text-headline-sm text-primary-container font-semibold">
                    {profile.branch || 'Not set'}
                  </span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-secondary">Roll Number</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="font-headline-sm text-headline-sm text-primary-container font-semibold font-mono">
                    {profile.rollNo || 'Not set'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Skill Tags */}
        <section className="bg-surface-container-lowest rounded-2xl p-space-xl shadow-sm flex flex-col gap-space-lg">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h3 className="font-headline-sm text-headline-sm text-primary-container">Verified Competencies & Skills</h3>
              <span className="font-body-sm text-body-sm text-secondary mt-1">
                Used directly in your Fit Score and AI Placement Assistant recommendations.
              </span>
            </div>
            <button
              type="button"
              onClick={openEditModal}
              className="text-sm font-semibold text-primary-container hover:underline"
            >
              Update Skills
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills && profile.skills.length > 0 ? (
              profile.skills.map((skill, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-primary-container font-title-sm text-title-sm">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-secondary font-body-sm">No skills added yet. Click "Update Skills" to add yours.</span>
            )}
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
              <div>
                <h2 className="font-headline-sm text-primary font-bold">Edit Placement Profile</h2>
                <p className="font-body-sm text-on-surface-variant">
                  Update your academic profile and technical skills.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Full Name *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="Optional"
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Branch</label>
                  <select
                    value={formBranchId}
                    onChange={(e) => setFormBranchId(e.target.value)}
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  >
                    <option value="">Select Branch</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.degree} {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Current CGPA (0–10)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={formCgpa}
                    onChange={(e) => setFormCgpa(e.target.value)}
                    placeholder="e.g. 8.75"
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-on-surface font-medium">Technical Skills</label>
                <div className="flex flex-wrap gap-2">
                  {allSkills.map((sk) => {
                    const selected = formSkillIds.includes(sk.id);
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => toggleSkill(sk.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                          selected
                            ? 'bg-primary-container text-on-primary border-primary-container'
                            : 'bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container'
                        }`}
                      >
                        {sk.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 rounded-lg text-on-surface hover:bg-surface-container font-title-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary font-title-sm font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
