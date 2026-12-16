import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, User, Calendar, FileText, Upload, Download, FileSearch,
} from 'lucide-react';
import { searchMaterials, getFilterOptions, downloadMaterial, getCurrentUser, clearToken } from '../api';
import { useToast } from '../components/Toast';
import UploadModal from '../components/UploadModal';
import Combobox from '../components/ui/Combobox';
import Logo from '../components/ui/Logo';

const DOC_TYPES = {
  study_guide: { label: 'Study Guide', tint: 'bg-primary/10 text-primary border-primary/25' },
  practice_exam: { label: 'Exam', tint: 'bg-amber-400/10 text-amber-400 border-amber-400/25' },
  lecture_notes: { label: 'Notes', tint: 'bg-sky-400/10 text-sky-400 border-sky-400/25' },
  cheat_sheet: { label: 'Cheat Sheet', tint: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/25' },
  other: { label: 'Other', tint: 'bg-secondary text-muted-foreground border-border' },
};

const EMPTY_FILTERS = { university: '', course: '', professor: '', term: '', doc_type: '' };

export default function DashboardPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [user, setUser] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [filterOpts, setFilterOpts] = useState({ universities: [], courses: [], professors: [], terms: [] });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => {
        clearToken();
        navigate('/login');
      });
  }, [navigate]);

  useEffect(() => {
    getFilterOptions().then(setFilterOpts).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    searchMaterials(filters)
      .then((result) => setMaterials(result.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilterChange = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const handleDownload = async (materialId, title) => {
    try {
      const blob = await downloadMaterial(materialId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title || 'material'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      addToast(err.message || 'Failed to download file', 'error');
    }
  };

  const handleLogout = () => {
    clearToken();
    addToast('Logged out successfully', 'info');
    navigate('/');
  };

  const refreshMaterials = () => {
    setLoading(true);
    searchMaterials(filters)
      .then((result) => setMaterials(result.data || []))
      .finally(() => setLoading(false));
    addToast('Successfully uploaded! Waiting for approval.', 'success');
  };

  const courseOf = (m) => {
    const c = m.offering?.course;
    if (c) return `${c.course_number || ''} ${c.title || ''}`.trim() || null;
    return m.metadata?.custom_course || null;
  };
  const professorOf = (m) => {
    const p = m.offering?.professor;
    if (p) return `${p.first_name} ${p.last_name}`;
    return m.metadata?.custom_professor || null;
  };
  const termOf = (m) => {
    const t = m.offering?.term;
    if (t) return `${t.season} ${t.year}`;
    return m.metadata?.custom_term || null;
  };

  const opts = (list, extra = []) => [{ value: '', displayPrimary: 'All' }, ...extra, ...list];

  const courseOptions = opts(filterOpts.courses.map((c) => ({
    value: c.course_number, displayPrimary: c.course_number, displaySecondary: c.title,
  })));
  const professorOptions = opts(filterOpts.professors.map((p) => ({
    value: `${p.first_name} ${p.last_name}`, displayPrimary: `${p.first_name} ${p.last_name}`,
  })));
  const termOptions = opts(filterOpts.terms.map((t) => ({
    value: `${t.season} ${t.year}`, displayPrimary: `${t.season} ${t.year}`,
  })));
  const docTypeOptions = opts(Object.entries(DOC_TYPES).map(([value, { label }]) => ({
    value, displayPrimary: label,
  })));

  const isAdmin = user?.role === 'admin' || user?.role === 'moderator';
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* ---------------- Nav ---------------- */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="max-w-[1400px] w-[94%] mx-auto h-16 flex items-center gap-8">
          <button onClick={() => navigate('/')} className="rounded-xl focus:outline-none focus:ring-2 focus:ring-accent">
            <Logo />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            <span className="text-accent border-b-2 border-accent py-[1.35rem]">Study Materials</span>
            <a href="/#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
              How it works
            </a>
            {isAdmin && (
              <button onClick={() => navigate('/admin')} className="text-muted-foreground hover:text-foreground transition-colors">
                Admin
              </button>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-4">
            <span className="hidden lg:block text-sm text-muted-foreground font-medium truncate max-w-[16rem]">
              {user?.email}
            </span>
            <span aria-hidden="true" className="hidden lg:block w-px h-6 bg-border" />
            <button onClick={handleLogout} className="btn-secondary-premium px-4 py-2 text-sm">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-[94%] mx-auto py-9 flex flex-col lg:flex-row gap-7 items-start">
        {/* ---------------- Filters ---------------- */}
        <aside className="w-full lg:w-[17rem] shrink-0">
          <div className="rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold">Filters</h2>
            <p className="mt-1 text-sm text-muted-foreground font-medium leading-snug">
              Narrow down study materials from your peers.
            </p>

            <div className="mt-6 space-y-5">
              <Combobox label="Course" placeholder="All courses" icon={GraduationCap}
                value={filters.course} onChange={(v) => handleFilterChange('course', v)} options={courseOptions} />
              <Combobox label="Professor" placeholder="All professors" icon={User}
                value={filters.professor} onChange={(v) => handleFilterChange('professor', v)} options={professorOptions} />
              <Combobox label="Term" placeholder="All terms" icon={Calendar} searchable={false}
                value={filters.term} onChange={(v) => handleFilterChange('term', v)} options={termOptions} />
              <Combobox label="Document type" placeholder="All types" icon={FileText} searchable={false}
                value={filters.doc_type} onChange={(v) => handleFilterChange('doc_type', v)} options={docTypeOptions} />
            </div>

            {hasFilters && (
              <button
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="mt-6 w-full text-sm font-bold text-accent hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* ---------------- Content ---------------- */}
        <div className="flex-1 w-full min-w-0">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Study Materials</h1>
          <p className="mt-2 text-muted-foreground font-medium">
            Browse and download verified study resources from your peers.
          </p>

          {/* Upload prompt */}
          <div className="mt-7 rounded-2xl border border-border bg-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-16 h-16 shrink-0 rounded-2xl bg-amber-400/10 border border-amber-400/30 shadow-[0_0_28px_rgba(251,191,36,0.18)] flex items-center justify-center">
              <Upload className="w-7 h-7 text-amber-400" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">Help your classmates excel</h2>
              <p className="mt-1.5 text-sm text-muted-foreground font-medium leading-relaxed">
                Have great lecture notes or past practice exams? Upload them securely to help build the best community repository.
              </p>
            </div>
            <div className="shrink-0 text-center">
              <button onClick={() => setUploadOpen(true)} className="btn-premium px-6 py-3 whitespace-nowrap">
                Upload material
              </button>
              <p className="mt-2 text-xs text-muted-foreground font-medium">Share. Help. Make a difference.</p>
            </div>
          </div>

          {/* Materials table */}
          <div className="mt-7 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    {['Title', 'Course', 'Professor', 'Type', 'Term'].map((h) => (
                      <th key={h} scope="col" className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                    <th scope="col" className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    [...Array(3)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-secondary" />
                            <div className="h-4 w-48 bg-secondary rounded" />
                          </div>
                        </td>
                        {[...Array(4)].map((__, j) => (
                          <td key={j} className="px-5 py-5"><div className="h-4 w-20 bg-secondary rounded" /></td>
                        ))}
                        <td className="px-5 py-5"><div className="h-9 w-20 bg-secondary rounded-xl ml-auto" /></td>
                      </tr>
                    ))
                  ) : materials.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-5 py-20 text-center">
                        <div className="max-w-sm mx-auto">
                          <div className="w-16 h-16 rounded-2xl bg-secondary border border-border flex items-center justify-center mx-auto mb-5">
                            <FileSearch className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
                          </div>
                          <h3 className="font-bold text-lg mb-2">
                            {hasFilters ? 'No materials match those filters' : 'No materials yet'}
                          </h3>
                          <p className="text-muted-foreground font-medium mb-7">
                            {hasFilters
                              ? 'Try widening your search, or clear the filters.'
                              : 'Be the first to share study materials with your classmates.'}
                          </p>
                          <button onClick={() => (hasFilters ? setFilters(EMPTY_FILTERS) : setUploadOpen(true))} className="btn-premium px-6 py-3">
                            {hasFilters ? 'Clear filters' : 'Upload your first material'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    materials.map((m) => {
                      const type = DOC_TYPES[m.doc_type] || DOC_TYPES.other;
                      return (
                        <tr key={m.id} className="hover:bg-secondary/40 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-10 h-10 shrink-0 rounded-xl bg-destructive/10 border border-destructive/25 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-destructive" aria-hidden="true" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold truncate">{m.title}</p>
                                <p className="text-xs text-muted-foreground font-medium">
                                  {(m.file_size / 1024).toFixed(0)} KB
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-muted-foreground whitespace-nowrap">{courseOf(m) || '—'}</td>
                          <td className="px-5 py-4 text-sm font-medium text-muted-foreground whitespace-nowrap">{professorOf(m) || '—'}</td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold whitespace-nowrap ${type.tint}`}>
                              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                              {type.label}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-muted-foreground whitespace-nowrap">{termOf(m) || '—'}</td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => handleDownload(m.id, m.title)}
                              className="btn-secondary-premium px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                              aria-label={`Download ${m.title}`}
                            >
                              <Download className="w-4 h-4" aria-hidden="true" />
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {!loading && materials.length > 0 && (
              <div className="px-5 py-4 border-t border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {materials.length} material{materials.length !== 1 ? 's' : ''} found
                </span>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-border py-7">
        <div className="max-w-[1400px] w-[94%] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <p className="font-bold text-accent">ClassDB</p>
            <p className="text-xs text-muted-foreground font-medium">Verified study materials from your peers.</p>
          </div>
          <div className="flex items-center gap-5 text-xs font-medium text-muted-foreground">
            <a href="/#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="/terms" className="hover:text-foreground transition-colors">Terms</a>
            <a href="/privacy" className="hover:text-foreground transition-colors">Privacy</a>
          </div>
        </div>
      </footer>

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={refreshMaterials}
        filterOptions={filterOpts}
      />
    </div>
  );
}
