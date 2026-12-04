import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../api/client';
import { profileService } from '../api/profileService';
import type { StudentProfileData } from '../api/types';

export function StudentSettings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfileData | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    profileService
      .getProfile('me')
      .then(setProfile)
      .catch(() => {});
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: 'error',
        text: 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'New passwords do not match.',
      });
      return;
    }

    try {
      setSavingPassword(true);
      await apiClient.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({
        type: 'success',
        text: 'Password updated successfully.',
      });
    } catch (err: any) {
      setPasswordMessage({
        type: 'error',
        text: err?.message || 'Failed to update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen px-4 sm:px-6 lg:px-8 py-8 pb-space-3xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-2xl pb-space-lg border-b border-surface-container-high">
        <div className="space-y-space-xxs">
          <div className="flex items-center gap-space-xs text-secondary mb-space-xxs">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span className="font-label-uppercase text-label-uppercase tracking-wider">PlaceIntel Student</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">Account &amp; Security</h1>
          <p className="font-body-md text-body-md text-secondary max-w-2xl">
            View your academic account details and manage your login password.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
        <div className="lg:col-span-8 flex flex-col gap-space-xl">
          <section className="bg-surface-container-lowest rounded-2xl p-space-xl shadow-sm border border-surface-variant/50">
            <div className="flex items-center justify-between pb-space-md mb-space-lg border-b border-surface-container-high">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">badge</span>
                </div>
                <div>
                  <h3 className="font-title-md text-title-md text-primary">Institutional Account Details</h3>
                  <p className="font-body-sm text-body-sm text-secondary">Verified student account parameters</p>
                </div>
              </div>
              <span className="font-label-uppercase text-label-uppercase px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed">
                Active Student
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg mb-space-lg">
              <div className="space-y-1.5">
                <label className="block font-label-uppercase text-label-uppercase text-secondary">
                  Student Roll Number
                </label>
                <div className="relative flex items-center">
                  <input
                    className="w-full h-11 px-3 bg-surface-container-low text-on-surface font-title-sm text-title-sm rounded-lg focus:outline-none cursor-not-allowed"
                    readOnly
                    type="text"
                    value={profile?.rollNo || `ID-${user?.userId || ''}`}
                  />
                  <div className="absolute right-3 flex items-center gap-1 text-emerald-700">
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block font-label-uppercase text-label-uppercase text-secondary">
                  Official Academic Email
                </label>
                <div className="relative flex items-center">
                  <input
                    className="w-full h-11 px-3 bg-surface-container-low text-on-surface font-title-sm text-title-sm rounded-lg focus:outline-none cursor-not-allowed"
                    readOnly
                    type="email"
                    value={profile?.email || user?.email || ''}
                  />
                  <span className="material-symbols-outlined text-outline text-[18px] absolute right-3">lock</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block font-label-uppercase text-label-uppercase text-secondary">Institute</label>
                <input
                  className="w-full h-11 px-3 bg-surface-container-low text-on-surface font-title-sm text-title-sm rounded-lg focus:outline-none cursor-not-allowed"
                  readOnly
                  type="text"
                  value={profile?.institute || 'Not set'}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-label-uppercase text-label-uppercase text-secondary">Branch</label>
                <input
                  className="w-full h-11 px-3 bg-surface-container-low text-on-surface font-title-sm text-title-sm rounded-lg focus:outline-none cursor-not-allowed"
                  readOnly
                  type="text"
                  value={profile?.branch || 'Not set'}
                />
              </div>
            </div>

            <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col md:flex-row md:items-center justify-between gap-space-md">
              <div className="flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-primary-container text-[24px] mt-0.5">security</span>
                <div>
                  <div className="flex items-center gap-space-xs">
                    <span className="font-title-sm text-title-sm text-primary">Authentication Method</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> Validated
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-secondary">Secured by JWT Token Authentication</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Change Password */}
        <div className="lg:col-span-4">
          <section className="bg-surface-container-lowest rounded-2xl p-space-xl shadow-sm border border-surface-variant/50">
            <div className="flex items-center gap-space-sm pb-space-md mb-space-lg border-b border-surface-container-high">
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[20px]">key</span>
              </div>
              <div>
                <h3 className="font-title-md text-title-md text-primary">Change Password</h3>
                <p className="font-body-sm text-body-sm text-secondary">Update your login credentials</p>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
              {passwordMessage && (
                <div
                  className={`p-3 rounded-lg font-body-sm ${
                    passwordMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  {passwordMessage.text}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="font-label-regular text-label-regular text-on-surface font-medium">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-11 px-3.5 bg-surface-container-low rounded-lg font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label-regular text-label-regular text-on-surface font-medium">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-11 px-3.5 bg-surface-container-low rounded-lg font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label-regular text-label-regular text-on-surface font-medium">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-11 px-3.5 bg-surface-container-low rounded-lg font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="mt-2 h-11 rounded-lg bg-primary-container text-on-primary font-title-sm hover:bg-primary transition-colors disabled:opacity-50"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
