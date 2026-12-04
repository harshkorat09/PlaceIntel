import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { PlaceIntelNavbar, type NavItem } from './PlaceIntelNavbar';
import { profileService } from '../api/profileService';

export function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [profileMeta, setProfileMeta] = useState<{
    name?: string;
    rollNo?: string | null;
    branch?: string;
  }>({});

  useEffect(() => {
    let active = true;
    if (!user) return;
    profileService
      .getProfile('me')
      .then((prof) => {
        if (!active) return;
        setProfileMeta({
          name: prof.name,
          rollNo: prof.rollNo,
          branch: prof.branch,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.userId]);

  const userName = profileMeta.name || user?.name || user?.email || 'Student';
  const subParts = [profileMeta.rollNo, profileMeta.branch].filter(Boolean);
  const subIdentifier = subParts.length > 0 ? subParts.join(' • ') : user?.email || 'Student';

  const navItems: NavItem[] = [
    { label: 'Dashboard', path: '/', isEnd: true },
    { label: 'Drives', path: '/placements' },
    { label: 'Companies', path: '/companies' },
    { label: 'Analytics', path: '/analytics' },
    { label: 'Ask PlaceIntel', path: '/ask-placeintel', icon: 'psychology', isSpecial: true },
  ];

  return (
    <div className="bg-background font-body-md text-on-surface antialiased min-h-screen flex flex-col w-full overflow-x-hidden relative">
      <PlaceIntelNavbar
        navItems={navItems}
        userRoleLabel="Candidate"
        userRoleIcon="school"
        userIdentifier={userName}
        userSubIdentifier={subIdentifier}
        roleType="STUDENT"
      />

      {/* Main Content Area */}
      <main className="w-full pt-24 flex-grow flex flex-col bg-background relative z-0">
        {children}
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-lowest py-4 px-4 sm:px-6 lg:px-8 border-t border-surface-container mt-auto relative z-10">
        <div className="w-full flex flex-col sm:flex-row items-center justify-between text-secondary font-label-regular text-xs gap-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
            <span>System Active &bull; CHARUSAT Placement Portal</span>
          </div>
          <span>PlaceIntel Institutional Intelligence</span>
        </div>
      </footer>
    </div>
  );
}
