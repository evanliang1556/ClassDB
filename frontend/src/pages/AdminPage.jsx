import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Combobox from '../components/ui/Combobox';
import Logo from '../components/ui/Logo';
import {
  getAdminStats,
  getAdminMaterials,
  approveMaterial,
  rejectMaterial,
  deleteMaterial,
  getAdminUsers,
  updateUserRole,
  getOfferings,
  getCurrentUser,
  downloadMaterial,
  clearToken,
} from '../api';

export default function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('materials');
  const [stats, setStats] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [users, setUsers] = useState([]);
  const [offerings, setOfferings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Auth check
  useEffect(() => {
    getCurrentUser().catch(() => {
      clearToken();
      navigate('/login');
    });
  }, [navigate]);

  // Load stats
  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, [actionMsg]);

  // Load offerings once
  useEffect(() => {
    getOfferings()
      .then((d) => setOfferings(d.offerings || []))
      .catch(() => {});
  }, []);

  // Load tab data
  useEffect(() => {
    setLoading(true);
    setError('');
    if (activeTab === 'materials') {
      getAdminMaterials(statusFilter)
        .then((d) => setMaterials(d.data || []))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    } else {
      getAdminUsers()
        .then((d) => setUsers(d.data || []))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }
  }, [activeTab, statusFilter, actionMsg]);

  const flash = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleApprove = async (id, offeringId, customCourse = null, customProfessor = null, customTerm = null) => {
    try {
      await approveMaterial(id, offeringId || null, customCourse, customProfessor, customTerm);
      flash('Material approved ✓');
    } catch (e) {
      flash(`Error: ${e.message}`);
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectMaterial(id);
      flash('Material rejected');
    } catch (e) {
      flash(`Error: ${e.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this material and its file?')) return;
    try {
      await deleteMaterial(id);
      flash('Material deleted');
    } catch (e) {
      flash(`Error: ${e.message}`);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      flash(`Role updated to ${newRole}`);
    } catch (e) {
      flash(`Error: ${e.message}`);
    }
  };

  const tabs = [
    { id: 'materials', label: 'Materials', icon: '📄' },
    { id: 'users', label: 'Users', icon: '👥' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[120px]"></div>
      </div>

      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border shadow-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-muted-foreground font-bold text-sm uppercase tracking-widest border-l border-border pl-3">
              Admin
            </span>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-muted-foreground hover:text-primary text-sm font-bold transition-colors cursor-pointer"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 animate-fade-in">
        {actionMsg && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-bold shadow-sm animate-slide-up">
            {actionMsg}
          </div>
        )}

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Users', value: stats.total_users, color: 'text-primary', bg: 'bg-primary/10' },
              { label: 'Total Materials', value: stats.total_materials, color: 'text-accent', bg: 'bg-accent/10' },
              { label: 'Pending Review', value: stats.pending_materials, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
              { label: 'Approved', value: stats.approved_materials, color: 'text-green-500', bg: 'bg-green-500/10' },
            ].map((s) => (
              <div key={s.label} className="glass-card border-border p-5 shadow-sm">
                <div className={`w-8 h-8 rounded-lg mb-3 ${s.bg}`}></div>
                <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">{s.label}</p>
                <p className={`text-3xl font-black mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 mb-8 bg-muted/50 p-1.5 rounded-xl w-fit shadow-inner">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-card text-primary shadow-sm border border-border/50'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 px-5 py-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium shadow-sm">
            {error}
          </div>
        )}

        {activeTab === 'materials' && (
          <div>
            <div className="flex gap-2 mb-6">
              {['pending', 'approved', 'rejected', ''].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === s
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'text-muted-foreground hover:bg-muted bg-card border border-border'
                  }`}
                >
                  {(s || 'All').toUpperCase()}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-muted-foreground text-center font-bold py-12">Loading…</div>
            ) : materials.length === 0 ? (
              <div className="text-muted-foreground text-center font-medium py-12 bg-card/60 rounded-2xl border border-dashed border-border">No materials found</div>
            ) : (
              <div className="space-y-4">
                {materials.map((m) => (
                  <MaterialCard
                    key={m.id}
                    material={m}
                    offerings={offerings}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            {loading ? (
              <div className="text-muted-foreground text-center font-bold py-12">Loading…</div>
            ) : (
              <div className="glass-card overflow-hidden border-border shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-muted-foreground font-bold uppercase tracking-wider text-xs px-6 py-4">Email</th>
                      <th className="text-muted-foreground font-bold uppercase tracking-wider text-xs px-6 py-4">Verified</th>
                      <th className="text-muted-foreground font-bold uppercase tracking-wider text-xs px-6 py-4">Role</th>
                      <th className="text-muted-foreground font-bold uppercase tracking-wider text-xs px-6 py-4">Joined</th>
                      <th className="text-right text-muted-foreground font-bold uppercase tracking-wider text-xs px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 text-foreground font-bold">{u.email}</td>
                        <td className="px-6 py-4">
                          {u.is_verified ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-500/10 text-green-500 border border-green-500/20">✓</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              u.role === 'admin'
                                ? 'bg-primary/10 text-primary border-primary/20'
                                : u.role === 'moderator'
                                ? 'bg-accent/10 text-accent border-accent/20'
                                : 'bg-muted text-muted-foreground border-border'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground font-medium">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="bg-input text-foreground font-medium rounded-lg px-3 py-1.5 text-xs border border-border shadow-sm focus:ring-accent focus:border-accent"
                          >
                            <option value="student">student</option>
                            <option value="moderator">moderator</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MaterialCard({ material, offerings, onApprove, onReject, onDelete }) {
  const [selectedOffering, setSelectedOffering] = useState(material.metadata?.custom_course || '');
  const [customProfessor, setCustomProfessor] = useState(material.metadata?.custom_professor || '');
  const [customTerm, setCustomTerm] = useState(material.metadata?.custom_term || '');
  const [previewError, setPreviewError] = useState('');
  const m = material;

  const handleApproveClick = () => {
    onApprove(
      m.id, 
      null, 
      selectedOffering.trim() || null, 
      customProfessor.trim() || null, 
      customTerm.trim() || null
    );
  };

  // Files are no longer publicly reachable, so preview fetches the PDF with the
  // admin's session token and opens it from a blob URL.
  // ponytail: a popup blocker can swallow window.open after an await. Rare for a
  // click-initiated fetch; if it bites, fall back to a download link.
  const handlePreview = async () => {
    try {
      const blob = await downloadMaterial(m.id);
      window.open(URL.createObjectURL(blob), '_blank', 'noopener');
    } catch (err) {
      setPreviewError(err.message || 'Failed to load preview');
    }
  };

  const statusColors = {
    pending: 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20',
    approved: 'bg-green-500/10 text-green-500 border border-green-500/20',
    rejected: 'bg-destructive/10 text-destructive border border-destructive/20',
  };

  return (
    <div className="glass-card border-border p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-foreground font-bold truncate text-lg">{m.title}</h3>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColors[m.status] || ''}`}>
              {m.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 md:gap-4 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1"><span className="text-muted/50">📄</span> {m.doc_type}</span>
            <span className="flex items-center gap-1"><span className="text-muted/50">📊</span> {(m.file_size / 1024).toFixed(0)} KB</span>
            <span className="flex items-center gap-1"><span className="text-muted/50">👤</span> {m.uploader?.email || 'Unknown'}</span>
            <span className="flex items-center gap-1"><span className="text-muted/50">📅</span> {new Date(m.created_at).toLocaleDateString()}</span>
            {m.offering && (
              <span className="text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-md">
                🎓 {m.offering.course?.course_number} — {m.offering.professor?.last_name}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button onClick={handlePreview} className="btn-secondary-premium px-4 py-2 text-xs font-bold">
            Preview
          </button>
          {previewError && (
            <span className="text-destructive text-xs font-bold">{previewError}</span>
          )}
          {m.status === 'pending' && (
            <>
              <button
                onClick={handleApproveClick}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-green-500 text-white shadow-md shadow-green-500/20 hover:bg-green-600 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                Approve
              </button>
              <button
                onClick={() => onReject(m.id)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 hover:bg-yellow-500/20 transition-colors cursor-pointer"
              >
                Reject
              </button>
            </>
          )}
          <button
            onClick={() => onDelete(m.id)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 transition-colors cursor-pointer ml-auto md:ml-2"
          >
            Delete
          </button>
        </div>
      </div>

      {m.status === 'pending' && (!m.offering) && (
        <div className="mt-4 pt-4 border-t border-border bg-muted/30 -mx-5 -mb-5 px-5 py-4 rounded-b-2xl space-y-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground block mb-1">Course</label>
            <input 
              type="text" 
              value={selectedOffering} 
              onChange={(e) => setSelectedOffering(e.target.value)} 
              placeholder="e.g. CS 111" 
              className="w-full bg-input text-foreground rounded-lg px-3 py-1.5 text-sm border border-border focus:border-primary outline-none" 
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">Professor</label>
              <input 
                type="text" 
                value={customProfessor} 
                onChange={(e) => setCustomProfessor(e.target.value)} 
                className="w-full bg-input text-foreground rounded-lg px-3 py-1.5 text-sm border border-border focus:border-primary outline-none" 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">Term</label>
              <input 
                type="text" 
                value={customTerm} 
                onChange={(e) => setCustomTerm(e.target.value)} 
                className="w-full bg-input text-foreground rounded-lg px-3 py-1.5 text-sm border border-border focus:border-primary outline-none" 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
