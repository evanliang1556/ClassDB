import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal from '../components/UploadModal';
import Combobox from '../components/ui/Combobox';

export default function DevDashboardPreviewPage() {
  const navigate = useNavigate();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [filters, setFilters] = useState({ university: '', course: '', professor: '', term: '', doc_type: '' });

  const mockRows = [
    { id: '1', title: 'CS 211 Midterm Review', course: 'CS 211', professor: 'Smith', type: 'Study Guide', term: 'Winter 2026' },
    { id: '2', title: 'MATH 220 Practice Set', course: 'MATH 220', professor: 'Jones', type: 'Practice Exam', term: 'Fall 2025' },
    { id: '3', title: 'EE 205 Lecture Notes', course: 'EE 205', professor: 'Lee', type: 'Lecture Notes', term: 'Spring 2025' },
  ];

  const courseOptions = [{ value: '', displayPrimary: 'All Courses' }];
  const professorOptions = [{ value: '', displayPrimary: 'All Professors' }];
  const termOptions = [{ value: '', displayPrimary: 'All Terms' }];
  const docTypeOptions = [
    { value: '', displayPrimary: 'All Types' },
    { value: 'study_guide', displayPrimary: 'Study Guide' },
    { value: 'practice_exam', displayPrimary: 'Practice Exam' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      {/* Background Orbs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[120px]"></div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl shadow-sm">
        <div className="max-w-[1500px] w-[95%] mx-auto h-16 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <span className="text-foreground font-extrabold text-2xl tracking-tighter">ClassDB</span>
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Local Preview</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="btn-secondary-premium px-4 py-2 text-sm">
              Back Home
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1500px] w-[95%] mx-auto py-8 sm:py-12 relative z-10 animate-fade-in flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
        
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-[260px] xl:w-[280px] shrink-0">
          <div className="bg-card border border-border rounded-2xl p-5 shadow-md sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h3 className="heading-premium text-2xl font-bold">Filters</h3>
            </div>
            <div className="space-y-5">
              <Combobox label="Course" placeholder="All Courses" value={filters.course} onChange={(v) => setFilters(prev => ({...prev, course: v}))} options={courseOptions} />
              <Combobox label="Professor" placeholder="All Professors" value={filters.professor} onChange={(v) => setFilters(prev => ({...prev, professor: v}))} options={professorOptions} />
              <Combobox label="Term" placeholder="All Terms" value={filters.term} onChange={(v) => setFilters(prev => ({...prev, term: v}))} options={termOptions} searchable={false} />
              <Combobox label="Document Type" placeholder="All Types" value={filters.doc_type} onChange={(v) => setFilters(prev => ({...prev, doc_type: v}))} options={docTypeOptions} searchable={false} />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 w-full min-w-0">
          <div className="mb-6 sm:mb-8">
            <h1 className="heading-premium text-3xl sm:text-4xl mb-2">Study Materials</h1>
            <p className="text-muted-foreground text-base font-medium">Browse and download verified study resources from your peers.</p>
          </div>

          {/* Contribute CTA Banner */}
          <div className="mb-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-primary/10 via-background to-accent/5 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">Help Your Classmates Excel</h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">Have great lecture notes or past practice exams? Upload them securely to help build the best community repository.</p>
            </div>
            <button
              onClick={() => setUploadOpen(true)}
              className="btn-premium px-8 py-3.5 text-base font-bold whitespace-nowrap relative z-10 shadow-lg"
            >
              Upload Material
            </button>
          </div>

          <div className="glass-card overflow-hidden border-border shadow-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-6 py-4">Title</th>
                    <th className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-6 py-4">Course</th>
                    <th className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-6 py-4">Professor</th>
                    <th className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-6 py-4">Type</th>
                    <th className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-6 py-4">Term</th>
                    <th className="text-right text-xs font-bold text-muted-foreground uppercase tracking-wider px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card/40">
                  {mockRows.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold">{row.title}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{row.course}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{row.professor}</td>
                      <td className="px-6 py-4 text-sm text-accent font-medium">{row.type}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{row.term}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="btn-secondary-premium px-3 py-1.5 text-xs">Download</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={() => {}}
        filterOptions={{ universities: [], courses: [], professors: [], terms: [] }}
      />
    </div>
  );
}
