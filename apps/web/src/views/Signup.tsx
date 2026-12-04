import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

interface BranchOption {
  id: number;
  name: string;
  code: string;
  degree: string;
}

export default function Signup() {
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    rollno: '',
    branchId: '',
    institute: 'CSPIT',
    cgpa: '',
    password: '',
    confirmPassword: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    apiClient
      .get('/branches')
      .then((list) => {
        const items: BranchOption[] = Array.isArray(list) ? list : [];
        setBranches(items);
        if (items.length > 0) {
          setFormData((prev) =>
            prev.branchId ? prev : { ...prev, branchId: String(items[0].id) },
          );
        }
      })
      .catch(console.error);
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    const parsedCgpa = parseFloat(formData.cgpa);
    if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
      setErrorMessage('CGPA must be a number between 0 and 10.');
      return;
    }

    setIsLoading(true);
    try {
      const payload: Record<string, unknown> = {
        name: formData.fullname.trim(),
        email: formData.email.trim(),
        password: formData.password,
        rollNo: formData.rollno.trim().toUpperCase(),
        cgpa: parsedCgpa,
        institute: formData.institute,
      };
      if (formData.branchId) {
        payload.branchId = parseInt(formData.branchId, 10);
      }

      const res = await apiClient.post('/auth/register', payload);

      if (res && res.token) {
        login(res.token, res.user);
        navigate('/');
      } else {
        setErrorMessage('Registration failed. Please check your details and try again.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.message || 'An error occurred during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/60 text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-white focus:border-primary-container focus:ring-2 focus:ring-primary-container/15 transition-all disabled:opacity-60';

  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface antialiased flex items-center justify-center px-4 py-8 lg:px-8">
      <div className="w-full max-w-[1160px] grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT BRAND PANEL — Minimalist Deep Navy */}
        <aside
          className="lg:col-span-5 text-on-primary rounded-[28px] p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden shadow-sm"
          style={{
            background: 'linear-gradient(155deg, #07203F 0%, #031024 100%)',
          }}
        >
          <div
            className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-25"
            style={{
              background:
                'radial-gradient(circle, rgba(245, 243, 225, 0.22) 0%, transparent 70%)',
            }}
          />

          {/* Top Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">hub</span>
            </div>
            <div>
              <span className="font-title-md text-lg text-white font-bold tracking-tight block leading-none">
                PlaceIntel
              </span>
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#BAC7D5] block mt-1">
                Placement Intelligence
              </span>
            </div>
          </div>

          {/* Center Minimalist Copy */}
          <div className="relative z-10 my-10 lg:my-12">
            <h1 className="text-3xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]">
              Your placement journey{' '}
              <span className="text-[#F5F3E1]">starts here.</span>
            </h1>
            <p className="text-sm text-[#BAC7D5] mt-4 leading-relaxed max-w-sm">
              Track campus drives, check instant eligibility, and get source-cited answers from official notices.
            </p>

            <ul className="mt-8 space-y-4">
              <li className="flex items-center gap-3 text-sm text-[#E5E3D2]">
                <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#F5F3E1] shrink-0">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                </span>
                <span>Instant eligibility & Fit Score matching</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-[#E5E3D2]">
                <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#F5F3E1] shrink-0">
                  <span className="material-symbols-outlined text-[16px]">description</span>
                </span>
                <span>Verified TPO notices & deadlines</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-[#E5E3D2]">
                <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#F5F3E1] shrink-0">
                  <span className="material-symbols-outlined text-[16px]">psychology</span>
                </span>
                <span>AI placement assistant with citations</span>
              </li>
            </ul>
          </div>

          {/* Minimal Footer */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#BAC7D5]">
            <span>CHARUSAT University</span>
            <span>Student Portal</span>
          </div>
        </aside>

        {/* RIGHT REGISTRATION CARD */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-[28px] p-7 sm:p-10 shadow-sm border border-outline-variant/40 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                Student Registration
              </span>
              <h2 className="font-headline-md text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                Create your account
              </h2>
              <p className="font-body-sm text-secondary mt-1">
                Enter your academic details to personalize eligible drives and Fit Scores.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-xl bg-error-container text-on-error-container flex items-start gap-2.5 text-sm">
                <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={handleSignup}>
              {/* Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="fullname">
                    Full Name
                  </label>
                  <input
                    className={inputClass}
                    id="fullname"
                    placeholder="e.g. Harsh Patel"
                    required
                    type="text"
                    value={formData.fullname}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="email">
                    Institutional Email
                  </label>
                  <input
                    className={inputClass}
                    id="email"
                    placeholder="student@charusat.edu.in"
                    required
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Academic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="rollno">
                    Roll Number / ID
                  </label>
                  <input
                    className={`${inputClass} uppercase`}
                    id="rollno"
                    placeholder="22CE042"
                    required
                    type="text"
                    value={formData.rollno}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="institute">
                    Institute
                  </label>
                  <select
                    className={inputClass}
                    id="institute"
                    value={formData.institute}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  >
                    <option value="CSPIT">CSPIT</option>
                    <option value="DEPSTAR">DEPSTAR</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="branchId">
                    Department / Branch
                  </label>
                  <select
                    className={inputClass}
                    id="branchId"
                    value={formData.branchId}
                    onChange={handleInputChange}
                    disabled={isLoading || branches.length === 0}
                    required
                  >
                    {branches.length === 0 ? (
                      <option value="">Loading branches...</option>
                    ) : (
                      branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.degree} {b.name} ({b.code})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="cgpa">
                    Current CGPA
                  </label>
                  <div className="relative">
                    <input
                      className={`${inputClass} pr-14 font-medium`}
                      id="cgpa"
                      placeholder="e.g. 8.75"
                      required
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={formData.cgpa}
                      onChange={handleInputChange}
                      disabled={isLoading}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-secondary">
                      / 10.0
                    </span>
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      className={`${inputClass} pr-10`}
                      id="password"
                      placeholder="Minimum 6 characters"
                      required
                      minLength={6}
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleInputChange}
                      disabled={isLoading}
                    />
                    <button
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface p-1"
                      onClick={() => setShowPassword(!showPassword)}
                      type="button"
                      disabled={isLoading}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface font-medium" htmlFor="confirmPassword">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      className={`${inputClass} pr-10`}
                      id="confirmPassword"
                      placeholder="Repeat password"
                      required
                      minLength={6}
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      disabled={isLoading}
                    />
                    <button
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface p-1"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      type="button"
                      disabled={isLoading}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showConfirmPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
                <input
                  className="mt-0.5 w-4 h-4 rounded accent-primary-container cursor-pointer"
                  type="checkbox"
                  defaultChecked
                  required
                  disabled={isLoading}
                />
                <span className="font-body-sm text-secondary leading-snug">
                  I confirm that my academic details match my official university record.
                </span>
              </label>

              <button
                className="w-full h-12 rounded-xl bg-primary-container text-on-primary font-title-sm flex items-center justify-center gap-2 hover:bg-primary transition-colors disabled:opacity-60"
                type="submit"
                disabled={isLoading}
              >
                <span>{isLoading ? 'Creating account...' : 'Create account'}</span>
                {!isLoading && (
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                )}
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-surface-container flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-secondary">
            <div>
              Already registered?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary-container hover:underline ml-1"
              >
                Log in
              </Link>
            </div>
            <span className="text-xs text-on-surface-variant">
              CHARUSAT Placement Cell
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
