import { useEffect, useState } from 'react';
import { apiClient } from '../api/client';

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

interface StudentRecord {
  id: number;
  name: string;
  email: string;
  rollNo: string | null;
  cgpa: number | null;
  institute: string | null;
  phone: string | null;
  branchId: number | null;
  branch: BranchOption | null;
  skillIds: number[];
  skills: string[];
}

export default function Students() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [skills, setSkills] = useState<SkillOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [instituteFilter, setInstituteFilter] = useState('all');

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRollNo, setFormRollNo] = useState('');
  const [formInstitute, setFormInstitute] = useState<'CSPIT' | 'DEPSTAR'>('CSPIT');
  const [formBranchId, setFormBranchId] = useState('');
  const [formCgpa, setFormCgpa] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formSkillIds, setFormSkillIds] = useState<number[]>([]);

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<StudentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [sData, bData, skData] = await Promise.all([
        apiClient.get('/students'),
        apiClient.get('/branches'),
        apiClient.get('/skills'),
      ]);
      setStudents(Array.isArray(sData) ? sData : []);
      setBranches(Array.isArray(bData) ? bData : []);
      setSkills(Array.isArray(skData) ? skData : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load student cohort.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openAddModal = () => {
    setEditingStudent(null);
    setFormError(null);
    setFormName('');
    setFormEmail('');
    setFormRollNo('');
    setFormInstitute('CSPIT');
    setFormBranchId(branches[0] ? String(branches[0].id) : '');
    setFormCgpa('');
    setFormPhone('');
    setFormPassword('');
    setFormSkillIds([]);
    setIsModalOpen(true);
  };

  const openEditModal = (student: StudentRecord) => {
    setEditingStudent(student);
    setFormError(null);
    setFormName(student.name);
    setFormEmail(student.email);
    setFormRollNo(student.rollNo || '');
    setFormInstitute((student.institute as 'CSPIT' | 'DEPSTAR') || 'CSPIT');
    setFormBranchId(student.branchId ? String(student.branchId) : '');
    setFormCgpa(student.cgpa != null ? String(student.cgpa) : '');
    setFormPhone(student.phone || '');
    setFormPassword('');
    setFormSkillIds(student.skillIds || []);
    setIsModalOpen(true);
  };

  const toggleSkill = (skillId: number) => {
    setFormSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId],
    );
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!editingStudent && formPassword.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    if (editingStudent && formPassword && formPassword.length < 6) {
      setFormError('New password must be at least 6 characters.');
      return;
    }

    let parsedCgpa: number | null = null;
    if (formCgpa.trim() !== '') {
      parsedCgpa = parseFloat(formCgpa);
      if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
        setFormError('CGPA must be between 0 and 10.');
        return;
      }
    }

    const payload: Record<string, unknown> = {
      name: formName.trim(),
      email: formEmail.trim(),
      rollNo: formRollNo.trim() ? formRollNo.trim().toUpperCase() : null,
      institute: formInstitute,
      branchId: formBranchId ? parseInt(formBranchId, 10) : null,
      cgpa: parsedCgpa,
      phone: formPhone.trim() || null,
      skillIds: formSkillIds,
    };

    if (formPassword) {
      payload.password = formPassword;
    }

    try {
      setSaving(true);
      if (editingStudent) {
        await apiClient.put(`/students/${editingStudent.id}`, payload);
      } else {
        await apiClient.post('/students', payload);
      }
      setIsModalOpen(false);
      await fetchAll();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save student.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStudent = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiClient.delete(`/students/${deleteTarget.id}`);
      setDeleteTarget(null);
      await fetchAll();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to delete student.');
    } finally {
      setDeleting(false);
    }
  };

  const branchNames = Array.from(
    new Set(students.map((s) => s.branch?.name).filter((v): v is string => Boolean(v))),
  ).sort();

  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.rollNo || '').toLowerCase().includes(q) ||
      s.skills.some((sk) => sk.toLowerCase().includes(q));
    const matchesBranch = branchFilter === 'all' || s.branch?.name === branchFilter;
    const matchesInstitute = instituteFilter === 'all' || s.institute === instituteFilter;
    return matchesSearch && matchesBranch && matchesInstitute;
  });

  const completedProfiles = students.filter((s) => s.cgpa != null && s.branch != null).length;
  const cgpaValues = students.map((s) => s.cgpa).filter((v): v is number => v != null);
  const avgCgpa =
    cgpaValues.length > 0
      ? (cgpaValues.reduce((sum, v) => sum + v, 0) / cgpaValues.length).toFixed(2)
      : 'N/A';

  const handleExportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Name', 'Email', 'Roll No', 'Institute', 'Branch', 'CGPA', 'Phone', 'Skills'];
    const rows = filteredStudents.map((s) =>
      [
        esc(s.name),
        esc(s.email),
        esc(s.rollNo || ''),
        esc(s.institute || ''),
        esc(s.branch?.name || ''),
        esc(s.cgpa ?? ''),
        esc(s.phone || ''),
        esc(s.skills.join('; ')),
      ].join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'placeintel-student-cohort.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-space-lg gap-space-md">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider">PlaceIntel Admin</span>
            <span className="material-symbols-outlined text-[14px] text-on-surface-variant">chevron_right</span>
            <span className="font-label-uppercase text-label-uppercase text-on-surface uppercase tracking-wider font-semibold">Student Management</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-primary tracking-tight">Students & Cohort Directory</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Add, verify, update, or remove student profiles, academic CGPA records, and technical skills.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleExportCsv}
            disabled={filteredStudents.length === 0}
            className="group flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-secondary-fixed transition-colors shadow-sm disabled:opacity-50"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-primary">download</span>
            <span className="font-title-sm text-title-sm">Export CSV</span>
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors shadow-sm"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            <span className="font-title-sm text-title-sm font-semibold">Add Student</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md mb-space-lg">
        <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm">
          <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider">Total Students</span>
          <div className="font-headline-lg text-headline-lg text-primary mt-1">{students.length}</div>
        </div>
        <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm">
          <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider">Complete Profiles</span>
          <div className="font-headline-lg text-headline-lg text-primary mt-1">{completedProfiles}</div>
        </div>
        <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm">
          <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider">Average CGPA</span>
          <div className="font-headline-lg text-headline-lg text-primary mt-1">{avgCgpa}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface-container-lowest rounded-xl p-4 mb-space-md shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, roll no, email, or skill..."
            className="w-full h-10 pl-9 pr-4 bg-surface-container-low rounded-lg font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="h-10 px-3 bg-surface-container-low rounded-lg font-body-sm text-on-surface"
          >
            <option value="all">All Branches</option>
            {branchNames.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select
            value={instituteFilter}
            onChange={(e) => setInstituteFilter(e.target.value)}
            className="h-10 px-3 bg-surface-container-low rounded-lg font-body-sm text-on-surface"
          >
            <option value="all">All Institutes</option>
            <option value="CSPIT">CSPIT</option>
            <option value="DEPSTAR">DEPSTAR</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <div className="text-error p-space-xl bg-error-container/20 rounded-xl">{error}</div>
      ) : (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-label-uppercase text-label-uppercase uppercase tracking-wider">
                  <th className="py-3.5 px-6">Student</th>
                  <th className="py-3.5 px-4">Roll No</th>
                  <th className="py-3.5 px-4">Branch & Institute</th>
                  <th className="py-3.5 px-4">CGPA</th>
                  <th className="py-3.5 px-4">Skills</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container font-body-sm">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-surface-container-low/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-title-sm text-primary font-semibold">{s.name}</span>
                        <span className="text-on-surface-variant">{s.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono text-primary">{s.rollNo || '—'}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-medium">
                          {s.branch?.name || 'Unassigned'}
                        </span>
                        {s.institute && (
                          <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed text-xs font-medium">
                            {s.institute}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-title-sm text-primary">
                      {s.cgpa != null ? s.cgpa.toFixed(2) : '—'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {s.skills.length > 0 ? (
                          s.skills.slice(0, 4).map((skill) => (
                            <span key={skill} className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-xs">
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-on-surface-variant text-xs">No skills</span>
                        )}
                        {s.skills.length > 4 && (
                          <span className="px-2 py-0.5 rounded-full bg-surface-container text-primary text-xs">
                            +{s.skills.length - 4}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(s)}
                          className="p-1.5 rounded-md text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                          title="Edit student"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => {
                            setFormError(null);
                            setDeleteTarget(s);
                          }}
                          className="p-1.5 rounded-md text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors"
                          title="Delete student"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-secondary">
                      No students found matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
              <div>
                <h2 className="font-headline-sm text-primary font-bold">
                  {editingStudent ? 'Edit Student Profile' : 'Enroll New Student'}
                </h2>
                <p className="font-body-sm text-on-surface-variant">
                  {editingStudent
                    ? 'Update academic credentials, skills, or reset password.'
                    : 'Create a student account with verified branch and CGPA.'}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form
              onSubmit={handleSaveStudent}
              className="p-6 flex flex-col gap-4 max-h-[72vh] overflow-y-auto"
            >
              {formError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Aditya Vardhan"
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Email *</label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="student@charusat.edu.in"
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Roll Number</label>
                  <input
                    type="text"
                    value={formRollNo}
                    onChange={(e) => setFormRollNo(e.target.value)}
                    placeholder="22CE042"
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container uppercase focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">Institute</label>
                  <select
                    value={formInstitute}
                    onChange={(e) => setFormInstitute(e.target.value as 'CSPIT' | 'DEPSTAR')}
                    className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  >
                    <option value="CSPIT">CSPIT</option>
                    <option value="DEPSTAR">DEPSTAR</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium">CGPA (0–10)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={formCgpa}
                    onChange={(e) => setFormCgpa(e.target.value)}
                    placeholder="8.50"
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
                    <option value="">Unassigned</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.degree} {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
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

              <div className="flex flex-col gap-1.5">
                <label className="font-label-sm text-on-surface font-medium">
                  {editingStudent ? 'Reset Password (leave blank to keep unchanged)' : 'Initial Password *'}
                </label>
                <input
                  type="password"
                  required={!editingStudent}
                  minLength={6}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder={editingStudent ? 'Optional new password (min 6 chars)' : 'Minimum 6 characters'}
                  className="h-11 px-3.5 bg-surface rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-on-surface font-medium">Skills</label>
                <div className="flex flex-wrap gap-2">
                  {skills.map((sk) => {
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
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-on-surface hover:bg-surface-container font-title-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary font-title-sm font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingStudent ? 'Save Changes' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-4">
            <div className="w-12 h-12 rounded-full bg-error-container/60 text-error flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">warning</span>
            </div>
            <div>
              {formError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm mb-2">
                  {formError}
                </div>
              )}
              <h3 className="font-headline-sm text-primary font-bold">Remove Student Account?</h3>
              <p className="font-body-md text-on-surface-variant mt-1">
                Are you sure you want to permanently remove <strong>{deleteTarget.name}</strong> ({deleteTarget.email})?
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg text-on-surface hover:bg-surface-container font-title-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteStudent}
                className="px-4 py-2 rounded-lg bg-error text-on-error hover:bg-on-error-container font-title-sm font-semibold disabled:opacity-50"
              >
                {deleting ? 'Removing...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
