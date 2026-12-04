import { useState, useEffect } from 'react';
import { companyService } from '../api/companyService';
import type { Company } from '../api/types';

export default function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteModalCompany, setDeleteModalCompany] = useState<Company | null>(null);
  const [detailModalCompany, setDetailModalCompany] = useState<Company | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('');
  const [newCompanyWebsite, setNewCompanyWebsite] = useState('');
  const [newCompanyDescription, setNewCompanyDescription] = useState('');
  const [newCompanyLocation, setNewCompanyLocation] = useState('');
  const [newCompanySize, setNewCompanySize] = useState('');
  const [newCompanyFoundedYear, setNewCompanyFoundedYear] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [editCompanyId, setEditCompanyId] = useState<string | null>(null);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const data = await companyService.getCompanies();
      setCompanies(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload: any = {
        name: newCompanyName,
        sector: newCompanyIndustry || 'Technology',
        website: newCompanyWebsite || undefined,
        description: newCompanyDescription || undefined,
        location: newCompanyLocation || undefined,
        size: newCompanySize || undefined,
        foundedYear: newCompanyFoundedYear ? parseInt(newCompanyFoundedYear) : undefined
      };
      
      if (editCompanyId) {
        await companyService.updateCompany(editCompanyId, payload);
      } else {
        await companyService.createCompany(payload);
      }
      setIsAddModalOpen(false);
      resetForm();
      fetchCompanies();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Failed to save company.');
    }
  };
  
  const resetForm = () => {
    setNewCompanyName('');
    setNewCompanyIndustry('');
    setNewCompanyWebsite('');
    setNewCompanyDescription('');
    setNewCompanyLocation('');
    setNewCompanySize('');
    setNewCompanyFoundedYear('');
    setEditCompanyId(null);
  };

  const handleEditOpen = (company: any) => {
    setEditCompanyId(company.id);
    setNewCompanyName(company.name);
    setNewCompanyIndustry(company.sector || '');
    setNewCompanyWebsite(company.website || '');
    setNewCompanyDescription(company.description || '');
    setNewCompanyLocation(company.location || '');
    setNewCompanySize(company.size || '');
    setNewCompanyFoundedYear(company.foundedYear ? String(company.foundedYear) : '');
    setIsAddModalOpen(true);
  };

  const handleDeleteCompany = async () => {
    if (!deleteModalCompany) return;
    setFormError(null);
    try {
      await companyService.deleteCompany(deleteModalCompany.id);
      setDeleteModalCompany(null);
      fetchCompanies();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Failed to delete company.');
    }
  };

  const sectors = Array.from(new Set(companies.map((c) => c.sector).filter(Boolean))).sort();

  const filteredCompanies = companies.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.sector || '').toLowerCase().includes(q) ||
      (c.location || '').toLowerCase().includes(q);
    const matchesSector = sectorFilter === 'all' || c.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  const handleDownloadDirectory = () => {
    const escapeCsv = (val: unknown) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = ['Name', 'Sector', 'Location', 'Size', 'Founded Year', 'Website', 'Description'];
    const rows = filteredCompanies.map((c) => [
      escapeCsv(c.name),
      escapeCsv(c.sector),
      escapeCsv(c.location || ''),
      escapeCsv(c.size || ''),
      escapeCsv(c.foundedYear || ''),
      escapeCsv(c.website || ''),
      escapeCsv(c.description || ''),
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'placeintel-companies-directory.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Header & Breadcrumb Context */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-space-lg gap-space-md">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider">PlaceIntel Admin</span>
            <span className="material-symbols-outlined text-[14px] text-on-surface-variant">chevron_right</span>
            <span className="font-label-uppercase text-label-uppercase text-on-surface uppercase tracking-wider font-semibold">Corporate Directory</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-primary tracking-tight">Companies & Corporate Partners</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Manage registered recruiting enterprises, accreditation credentials, and placement drives.
          </p>
        </div>
        
        {/* Page Primary Actions */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleDownloadDirectory}
            disabled={filteredCompanies.length === 0}
            className="group flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-secondary-fixed transition-colors shadow-sm disabled:opacity-50"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-primary">download</span>
            <span className="font-title-sm text-title-sm">Download Directory</span>
          </button>
          <button 
            className="group flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-all shadow-sm" 
            type="button"
            onClick={() => {
              resetForm();
              setFormError(null);
              setIsAddModalOpen(true);
            }}
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span className="font-title-sm text-title-sm font-semibold">Add Company</span>
          </button>
        </div>
      </div>

      {/* Search & Sector Filter */}
      <div className="bg-surface-container-lowest rounded-xl p-4 mb-space-md shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, sector, or location..."
            className="w-full h-10 pl-9 pr-4 bg-surface-container-low rounded-lg font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20"
          />
        </div>
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="h-10 px-3 bg-surface-container-low rounded-lg font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20"
        >
          <option value="all">All Sectors</option>
          {sectors.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <div className="text-error p-space-xl bg-error-container/20 rounded-xl">{error}</div>
      ) : (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant">
                  <th className="py-3.5 px-6 font-label-uppercase text-label-uppercase uppercase tracking-wider">Enterprise & Domain</th>
                  <th className="py-3.5 px-4 font-label-uppercase text-label-uppercase uppercase tracking-wider">Location</th>
                  <th className="py-3.5 px-6 font-label-uppercase text-label-uppercase uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-0" id="companiesTableBody">
                {filteredCompanies.map(company => (
                  <tr key={company.id} className="hover:bg-surface-container-low/60 transition-colors group">
                    <td className="py-4 px-6 align-middle">
                      <button
                        type="button"
                        onClick={() => setDetailModalCompany(company)}
                        className="flex items-center gap-3.5 text-left"
                      >
                        <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary font-bold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
                          {company.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-title-sm text-title-sm text-primary font-semibold truncate group-hover:underline">{company.name}</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{company.sector}</span>
                        </div>
                      </button>
                    </td>
                    <td className="py-4 px-4 align-middle">
                      <span className="inline-flex items-center text-body-sm">
                        {company.location || 'Not Specified'}
                      </span>
                    </td>
                    <td className="py-4 px-6 align-middle text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button className="p-1.5 rounded-md text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors" onClick={() => setDetailModalCompany(company)} title="View details" type="button">
                          <span className="material-symbols-outlined text-[18px]">visibility</span>
                        </button>
                        <button className="p-1.5 rounded-md text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors" onClick={() => { setFormError(null); handleEditOpen(company); }} title="Edit listing" type="button">
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button className="p-1.5 rounded-md text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors" onClick={() => { setFormError(null); setDeleteModalCompany(company); }} title="Delete listing" type="button">
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredCompanies.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-12 text-center text-secondary">
                      {companies.length === 0 ? 'No companies found. Add one to begin.' : 'No companies match your search or filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: Add New Company Dialog */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm transition-opacity duration-200 ${isAddModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'} p-4 overflow-y-auto`}>
        <div className={`bg-surface-container-lowest rounded-2xl w-full max-w-2xl mx-auto my-8 shadow-2xl overflow-hidden transform transition-transform duration-200 flex flex-col ${isAddModalOpen ? 'scale-100' : 'scale-95'}`}>
          <div className="p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
            <div className="flex flex-col">
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase tracking-wider">Corporate Accreditation</span>
              <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
                {editCompanyId ? 'Edit Recruiting Enterprise' : 'Add Recruiting Enterprise'}
              </h2>
            </div>
            <button className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors" onClick={() => setIsAddModalOpen(false)} type="button">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          <div className="overflow-y-auto max-h-[60vh]">
            <form className="p-6 flex flex-col gap-6" id="companyForm" onSubmit={handleAddCompany}>
              {formError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  {formError}
                </div>
              )}
              
              <div className="flex flex-col gap-4 border-b border-surface-container pb-6">
                <h3 className="font-title-md text-primary">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="companyName">Legal Company Name *</label>
                    <input 
                      className="h-11 px-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container" 
                      id="companyName" 
                      placeholder="e.g. Cisco Systems India" 
                      required 
                      type="text"
                      value={newCompanyName}
                      onChange={e => setNewCompanyName(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="industrySector">Industry Sector</label>
                    <input 
                      className="h-11 px-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container" 
                      id="industrySector" 
                      placeholder="e.g. Cybersecurity, Fintech" 
                      type="text"
                      value={newCompanyIndustry}
                      onChange={e => setNewCompanyIndustry(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="website">Website URL</label>
                    <input 
                      className="h-11 px-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container" 
                      id="website" 
                      placeholder="https://..." 
                      type="url"
                      value={newCompanyWebsite}
                      onChange={e => setNewCompanyWebsite(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <h3 className="font-title-md text-primary">Company Profile</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="description">Description / About</label>
                    <textarea 
                      className="p-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container min-h-[100px]" 
                      id="description" 
                      placeholder="Brief overview of the company..." 
                      value={newCompanyDescription}
                      onChange={e => setNewCompanyDescription(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="location">Headquarters / Location</label>
                    <input 
                      className="h-11 px-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container" 
                      id="location" 
                      placeholder="e.g. San Jose, CA" 
                      type="text"
                      value={newCompanyLocation}
                      onChange={e => setNewCompanyLocation(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="size">Company Size</label>
                    <input 
                      className="h-11 px-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container" 
                      id="size" 
                      placeholder="e.g. 10,000+ employees" 
                      type="text"
                      value={newCompanySize}
                      onChange={e => setNewCompanySize(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-regular text-label-regular text-on-surface font-medium" htmlFor="foundedYear">Founded Year</label>
                    <input 
                      className="h-11 px-3.5 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 transition-all border border-surface-container" 
                      id="foundedYear" 
                      placeholder="e.g. 1984" 
                      type="number"
                      min="1800"
                      max={new Date().getFullYear()}
                      value={newCompanyFoundedYear}
                      onChange={e => setNewCompanyFoundedYear(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div className="p-6 bg-surface-container-low border-t border-surface-container-high flex items-center justify-end gap-3">
            <button className="px-4 py-2.5 rounded-lg text-on-surface hover:bg-surface-container font-title-sm text-title-sm transition-colors" onClick={() => setIsAddModalOpen(false)} type="button">
              Cancel
            </button>
            <button form="companyForm" className="px-5 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary font-title-sm text-title-sm font-semibold transition-all" type="submit">
              {editCompanyId ? 'Save Changes' : 'Confirm & Register'}
            </button>
          </div>
        </div>
      </div>

      {/* MODAL 2: Delete Confirmation Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm transition-opacity duration-200 ${deleteModalCompany ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className={`bg-surface-container-lowest rounded-2xl w-full max-w-md mx-4 shadow-2xl overflow-hidden transform transition-transform duration-200 p-6 flex flex-col gap-4 ${deleteModalCompany ? 'scale-100' : 'scale-95'}`}>
          <div className="w-12 h-12 rounded-full bg-error-container/60 text-error flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">warning</span>
          </div>
          <div className="flex flex-col gap-1">
            {formError && (
              <div className="p-3 rounded-lg bg-error-container text-on-error-container font-body-sm flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {formError}
              </div>
            )}
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Remove Corporate Partner?</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Are you sure you want to remove {deleteModalCompany?.name} from the active placement roster?
            </p>
          </div>
          <div className="pt-2 flex items-center justify-end gap-3">
            <button className="px-4 py-2 rounded-lg text-on-surface hover:bg-surface-container font-title-sm text-title-sm transition-colors" onClick={() => setDeleteModalCompany(null)} type="button">
              Cancel
            </button>
            <button className="px-4 py-2 rounded-lg bg-error text-on-error hover:bg-on-error-container font-title-sm text-title-sm font-semibold transition-colors" onClick={handleDeleteCompany} type="button">
              Confirm Deletion
            </button>
          </div>
        </div>
      </div>
      {/* MODAL 3: Company Details Modal */}
      {detailModalCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary font-bold flex items-center justify-center text-sm">
                  {detailModalCompany.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-headline-sm text-primary font-bold">{detailModalCompany.name}</h2>
                  <span className="font-body-sm text-on-surface-variant">{detailModalCompany.sector}</span>
                </div>
              </div>
              <button onClick={() => setDetailModalCompany(null)} className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high" type="button">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4 font-body-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">Location</span>
                  <div className="font-title-sm text-primary mt-0.5">{detailModalCompany.location || 'Not specified'}</div>
                </div>
                <div>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">Company Size</span>
                  <div className="font-title-sm text-primary mt-0.5">{detailModalCompany.size || 'Not specified'}</div>
                </div>
                <div>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">Founded Year</span>
                  <div className="font-title-sm text-primary mt-0.5">{detailModalCompany.foundedYear || 'Not specified'}</div>
                </div>
                <div>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">Website</span>
                  <div className="font-title-sm text-primary mt-0.5 truncate">
                    {detailModalCompany.website ? (
                      <a href={detailModalCompany.website} target="_blank" rel="noreferrer" className="underline hover:opacity-80">
                        {detailModalCompany.website}
                      </a>
                    ) : 'Not specified'}
                  </div>
                </div>
              </div>
              <div>
                <span className="font-label-uppercase text-label-uppercase text-on-surface-variant uppercase">Overview</span>
                <p className="text-on-surface mt-1 leading-relaxed">
                  {detailModalCompany.description || 'No description provided.'}
                </p>
              </div>
            </div>
            <div className="p-4 bg-surface-container-low border-t border-surface-container-high flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const comp = detailModalCompany;
                  setDetailModalCompany(null);
                  setFormError(null);
                  handleEditOpen(comp);
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-title-sm hover:bg-primary"
              >
                Edit Company
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
