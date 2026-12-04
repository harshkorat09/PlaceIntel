import { useState, useEffect } from 'react';
import { analyticsService } from '../api/analyticsService';
import type { AnalyticsData } from '../api/types';
import {
  DonutChart,
  GroupedBarChart,
  VerticalBarChart,
} from '../components/AnalyticsCharts';

const PACKAGE_COLORS: Record<string, string> = {
  '< 5 LPA': '#667085',
  '5 - 10 LPA': '#4A5F81',
  '10 - 20 LPA': '#07203F',
  '20+ LPA': '#1B5E20',
  'Not Specified': '#C4C6CF',
};

const COMPANY_PALETTE = ['#07203F', '#4A5F81', '#1B5E20', '#7388AD', '#9E7B2F', '#667085'];

const CGPA_COLORS: Record<string, string> = {
  '< 6.0': '#BA1A1A',
  '6.0 - 7.0': '#9E7B2F',
  '7.0 - 8.0': '#4A5F81',
  '8.0 - 9.0': '#07203F',
  '9.0+': '#1B5E20',
};

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const stats = await analyticsService.getDescriptiveAnalytics();
        setData(stats);
      } catch (err: any) {
        setError(err.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex w-full min-h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex w-full min-h-[60vh] items-center justify-center flex-col gap-4">
        <span className="material-symbols-outlined text-[48px] text-error">error</span>
        <h2 className="font-headline-sm text-error">{error || 'Failed to load analytics'}</h2>
      </div>
    );
  }

  const upcomingDrivesList = Array.isArray(data.upcomingDrives) ? data.upcomingDrives : [];

  // Package donut slices
  const packageSlices = Object.entries(data.packageDistribution || {}).map(([label, value]) => ({
    label,
    value,
    color: PACKAGE_COLORS[label] || '#07203F',
  }));

  // Year-wise vertical bar chart (with avg CTC label)
  const yearItems = Object.entries(data.yearWisePlacementCounts || {})
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, count]) => ({
      label: year,
      value: count,
      secondaryValue: data.yearWiseTrends?.[year] || 0,
    }));

  // Branch grouped chart: Eligible Drives vs Registered Students
  const allBranches = Array.from(
    new Set([
      ...Object.keys(data.branchDistribution || {}),
      ...Object.keys(data.studentBranchDistribution || {}),
    ]),
  ).sort();

  const branchGroupedItems = allBranches.map((branch) => ({
    label: branch,
    primary: data.branchDistribution?.[branch] || 0,
    secondary: data.studentBranchDistribution?.[branch] || 0,
  }));

  // CGPA readiness histogram
  const cgpaOrder = ['< 6.0', '6.0 - 7.0', '7.0 - 8.0', '8.0 - 9.0', '9.0+'];
  const cgpaItems = cgpaOrder.map((bucket) => ({
    label: bucket,
    value: data.cgpaDistribution?.[bucket] || 0,
    color: CGPA_COLORS[bucket],
  }));

  // Skill Supply vs Employer Demand (top 6 skills)
  const skillKeys = Array.from(
    new Set([
      ...Object.keys(data.skillDemand || {}),
      ...Object.keys(data.studentSkillSupply || {}),
    ]),
  )
    .sort(
      (a, b) =>
        (data.skillDemand?.[b] || 0) +
        (data.studentSkillSupply?.[b] || 0) -
        ((data.skillDemand?.[a] || 0) + (data.studentSkillSupply?.[a] || 0)),
    )
    .slice(0, 6);

  const skillGroupedItems = skillKeys.map((skill) => ({
    label: skill.length > 10 ? `${skill.slice(0, 9)}…` : skill,
    primary: data.skillDemand?.[skill] || 0,
    secondary: data.studentSkillSupply?.[skill] || 0,
  }));

  // Company participation donut
  const companySlices = Object.entries(data.companyParticipation || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value], idx) => ({
      label,
      value,
      color: COMPANY_PALETTE[idx % COMPANY_PALETTE.length],
    }));

  // Instant takeaway highlights
  const topSkillEntry = Object.entries(data.skillDemand || {}).sort((a, b) => b[1] - a[1])[0];
  const topBranchEntry = Object.entries(data.branchDistribution || {}).sort((a, b) => b[1] - a[1])[0];
  const readyStudents =
    (data.cgpaDistribution?.['7.0 - 8.0'] || 0) +
    (data.cgpaDistribution?.['8.0 - 9.0'] || 0) +
    (data.cgpaDistribution?.['9.0+'] || 0);

  const handleExportAnalytics = () => {
    const lines = [
      'Category,Label,Value',
      `Summary,Total Companies,${data.totalCompanies}`,
      `Summary,Total Placements,${data.totalPlacements}`,
      `Summary,Total Students,${data.totalStudents ?? 0}`,
      `Summary,Average Student CGPA,${data.avgStudentCgpa ?? 0}`,
      `Summary,Highest Package (LPA),${data.highestPackage ?? 0}`,
      `Summary,Average Package (LPA),${data.avgPackage ?? 0}`,
      ...packageSlices.map((s) => `Package Tier,"${s.label}",${s.value}`),
      ...allBranches.map(
        (b) => `Branch Drives,"${b}",${data.branchDistribution?.[b] || 0}`,
      ),
      ...allBranches.map(
        (b) => `Branch Students,"${b}",${data.studentBranchDistribution?.[b] || 0}`,
      ),
      ...Object.entries(data.skillDemand || {}).map(([k, v]) => `Skill Demand,"${k}",${v}`),
      ...Object.entries(data.studentSkillSupply || {}).map(
        ([k, v]) => `Student Skill Supply,"${k}",${v}`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'placeintel-analytics-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col w-full pb-space-3xl gap-space-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm">
        <div className="flex flex-col">
          <div className="flex items-center gap-space-xs font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider mb-space-xs">
            <span>PlaceIntel</span>
            <span className="text-outline-variant">/</span>
            <span className="text-primary font-semibold">Institutional Intelligence</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Placement & Cohort Analytics
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            Visual overview of recruiter demand, package tiers, branch readiness, and student skill alignment.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportAnalytics}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container text-on-primary font-title-sm hover:bg-primary transition-colors self-start lg:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          Export Report CSV
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm border border-surface-container-low">
          <div className="flex items-center justify-between">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">
              Drives & Partners
            </span>
            <span className="material-symbols-outlined text-primary-container text-[22px]">domain</span>
          </div>
          <div className="font-headline-lg text-primary mt-2">
            {data.totalPlacements}{' '}
            <span className="font-body-md text-on-surface-variant font-normal">
              across {data.totalCompanies} companies
            </span>
          </div>
          <div className="mt-3 text-xs text-on-surface-variant">
            {upcomingDrivesList.length} upcoming scheduled drive(s)
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm border border-surface-container-low">
          <div className="flex items-center justify-between">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">
              Student Cohort
            </span>
            <span className="material-symbols-outlined text-primary-container text-[22px]">groups</span>
          </div>
          <div className="font-headline-lg text-primary mt-2">
            {data.totalStudents ?? 0}{' '}
            <span className="font-body-md text-on-surface-variant font-normal">
              registered
            </span>
          </div>
          <div className="mt-3 text-xs text-on-surface-variant">
            Avg CGPA: <strong className="text-primary">{data.avgStudentCgpa || 'N/A'}</strong> · {readyStudents} with CGPA ≥ 7.0
          </div>
        </div>

        <div className="bg-primary-container text-on-primary p-space-lg rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-label-uppercase text-label-uppercase text-on-primary-container uppercase">
              Compensation Peak
            </span>
            <span className="material-symbols-outlined text-on-primary-container text-[22px]">workspace_premium</span>
          </div>
          <div className="font-headline-lg mt-2">
            {data.highestPackage ? `₹${data.highestPackage} LPA` : 'N/A'}
          </div>
          <div className="mt-3 text-xs text-on-primary-container">
            {data.avgPackage ? `Average offered: ₹${data.avgPackage} LPA` : 'Add package figures to drives to track CTC'}
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm border border-surface-container-low">
          <div className="flex items-center justify-between">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">
              Instant Highlights
            </span>
            <span className="material-symbols-outlined text-primary-container text-[22px]">insights</span>
          </div>
          <div className="mt-2 flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Top Branch:</span>
              <span className="font-semibold text-primary">
                {topBranchEntry ? `${topBranchEntry[0]} (${topBranchEntry[1]} drives)` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Top Skill:</span>
              <span className="font-semibold text-primary">
                {topSkillEntry ? `${topSkillEntry[0]} (${topSkillEntry[1]} drives)` : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 1: Package Donut + Year-wise Column Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-xl">
        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low">
          <div className="mb-space-lg">
            <h2 className="font-title-lg text-title-lg text-primary">Package Tier Breakdown</h2>
            <p className="font-body-sm text-on-surface-variant">
              Distribution of drives across compensation brackets (hover segments to inspect)
            </p>
          </div>
          <DonutChart
            slices={packageSlices}
            centerLabel={String(data.totalPlacements)}
            centerSublabel="Total Drives"
          />
        </div>

        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low">
          <div className="mb-space-lg flex items-start justify-between gap-2">
            <div>
              <h2 className="font-title-lg text-title-lg text-primary">Drives & Avg CTC by Year</h2>
              <p className="font-body-sm text-on-surface-variant">
                Annual recruitment volume with average LPA label when packages are set
              </p>
            </div>
          </div>
          <VerticalBarChart
            items={yearItems}
            unitLabel=" drives"
            secondaryUnitLabel=" LPA avg"
            emptyText="No yearly placement records yet."
          />
        </div>
      </div>

      {/* Row 2: Branch Supply vs Opportunity + Student CGPA Histogram */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-xl">
        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low">
          <div className="mb-space-md">
            <h2 className="font-title-lg text-title-lg text-primary">
              Branch Cohort vs Drive Eligibility
            </h2>
            <p className="font-body-sm text-on-surface-variant">
              Side-by-side comparison of open drives per branch vs enrolled students
            </p>
          </div>
          <GroupedBarChart
            items={branchGroupedItems}
            primaryLabel="Eligible Drives"
            secondaryLabel="Registered Students"
            primaryColor="#07203F"
            secondaryColor="#7388AD"
            emptyText="No branch data available yet."
          />
        </div>

        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low">
          <div className="mb-space-md">
            <h2 className="font-title-lg text-title-lg text-primary">
              Student CGPA Readiness Distribution
            </h2>
            <p className="font-body-sm text-on-surface-variant">
              Academic performance spread across registered students
            </p>
          </div>
          <VerticalBarChart
            items={cgpaItems}
            emptyText="Add students with CGPA to view academic readiness."
          />
        </div>
      </div>

      {/* Row 3: Skill Supply vs Demand + Recruiter Share + Upcoming Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-xl">
        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low">
          <div className="mb-space-md">
            <h2 className="font-title-lg text-title-lg text-primary">Skill Demand vs Supply</h2>
            <p className="font-body-sm text-on-surface-variant">
              Employer requirements vs student skills (spot skill gaps instantly)
            </p>
          </div>
          <GroupedBarChart
            items={skillGroupedItems}
            primaryLabel="Drives Requiring"
            secondaryLabel="Students Skilled"
            primaryColor="#1B5E20"
            secondaryColor="#7388AD"
            emptyText="No skill mappings recorded yet."
          />
        </div>

        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low">
          <div className="mb-space-lg">
            <h2 className="font-title-lg text-title-lg text-primary">Recruiter Drive Share</h2>
            <p className="font-body-sm text-on-surface-variant">
              Share of total placement drives by company
            </p>
          </div>
          <DonutChart
            slices={companySlices}
            centerLabel={String(data.totalCompanies)}
            centerSublabel="Companies"
            emptyText="No company participation recorded."
          />
        </div>

        <div className="bg-surface-container-lowest p-space-xl rounded-2xl shadow-sm border border-surface-container-low flex flex-col">
          <div className="mb-space-lg">
            <h2 className="font-title-lg text-title-lg text-primary">Upcoming Scheduled Drives</h2>
            <p className="font-body-sm text-on-surface-variant">
              Nearest deadlines & campus recruitment dates
            </p>
          </div>
          {upcomingDrivesList.length === 0 ? (
            <div className="text-secondary py-space-md text-center my-auto font-body-sm">
              No upcoming drives scheduled.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {upcomingDrivesList.map((drive: any) => (
                <div
                  key={drive.id}
                  className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-title-sm text-primary font-semibold truncate">
                      {drive.company?.name || 'Company'}
                    </div>
                    <div className="font-body-sm text-on-surface-variant truncate">
                      {drive.position}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-label-sm text-primary font-semibold">
                      {drive.driveDate
                        ? new Date(drive.driveDate).toISOString().split('T')[0]
                        : new Date(drive.deadline).toISOString().split('T')[0]}
                    </div>
                    <div className="font-label-regular text-on-surface-variant text-xs">
                      Cutoff: {drive.cgpaCutoff} CGPA
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
