import React, { useState, useRef, useEffect } from 'react';
import { 
  LogOut, FolderPlus, Folder, FolderOpen, Upload, FileText, 
  ArrowUpAZ, ArrowDownAZ, CalendarArrowUp, Trash2, ArrowLeft, X,
  User, Mail, Phone, Calendar
} from 'lucide-react';

interface MedicalDocument { id: string; name: string; date: string; size: string; dataUrl?: string; type?: string; }
interface MedicalFolder { id: string; name: string; documents: MedicalDocument[]; createdAt: string; }
interface AccountScreenProps { onLogout: () => void; onBack: () => void; }
type SortMode = 'a-z' | 'z-a' | 'date';

const MOCK_USER = { name: 'Raj Kumar Sharma', email: 'raj.sharma@example.com', phone: '+91 98765 43210', dob: '15/03/1985' };

const cardStyle: React.CSSProperties = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: '24px 28px' };

export function AccountScreen({ onLogout, onBack }: AccountScreenProps) {
  const [folders, setFolders] = useState<MedicalFolder[]>(() => {
    const defaultSampleFolder: MedicalFolder = {
      id: 'sample-folder-1',
      name: 'March 2026 Discharge',
      createdAt: new Date().toISOString(),
      documents: [
        { id: 'doc-1', name: 'Sample Discharge Summary', date: new Date().toISOString(), size: '141 KB', dataUrl: '/documents/sample-discharge-summary.png', type: 'image/png' },
        { id: 'doc-2', name: 'Sample Follow-up Schedule', date: new Date().toISOString(), size: '134 KB', dataUrl: '/documents/sample-followup-schedule.png', type: 'image/png' },
        { id: 'doc-3', name: 'Sample Lab Report', date: new Date().toISOString(), size: '23 KB', dataUrl: '/documents/sample-lab-report.png', type: 'image/png' },
        { id: 'doc-4', name: 'Sample Prescription', date: new Date().toISOString(), size: '105 KB', dataUrl: '/documents/sample-prescription.png', type: 'image/png' }
      ]
    };

    const saved = localStorage.getItem('ds_medical_folders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) {
          // If sample folder isn't there, prepend it
          if (!parsed.find(f => f.id === 'sample-folder-1')) {
            return [defaultSampleFolder, ...parsed];
          }
          return parsed;
        }
      } catch (e) {
        // Fallback
      }
    }
    
    return [defaultSampleFolder];
  });
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('date');
  const [previewDoc, setPreviewDoc] = useState<MedicalDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('ds_medical_folders', JSON.stringify(folders));
    } catch (e) {
      console.error('Failed to save folders to localStorage - might be exceeding quota if files are too large.', e);
    }
  }, [folders]);

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    setFolders([...folders, { id: Date.now().toString(), name: newFolderName.trim(), documents: [], createdAt: new Date().toISOString() }]);
    setNewFolderName(''); setIsCreatingFolder(false);
  };
  const handleDeleteFolder = (id: string) => { setFolders(folders.filter(f => f.id !== id)); if (openFolderId === id) setOpenFolderId(null); };
  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !openFolderId) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const doc: MedicalDocument = { 
        id: Date.now().toString(), 
        name: file.name, 
        date: new Date().toISOString(), 
        size: (file.size / 1024).toFixed(1) + ' KB',
        dataUrl,
        type: file.type
      };
      setFolders(folders.map(f => f.id === openFolderId ? { ...f, documents: [...f.documents, doc] } : f));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  const handleDeleteDoc = (docId: string) => {
    if (!openFolderId) return;
    setFolders(folders.map(f => f.id === openFolderId ? { ...f, documents: f.documents.filter(d => d.id !== docId) } : f));
  };
  const getSortedDocs = (docs: MedicalDocument[]) => {
    const s = [...docs];
    if (sortMode === 'a-z') return s.sort((a, b) => a.name.localeCompare(b.name));
    if (sortMode === 'z-a') return s.sort((a, b) => b.name.localeCompare(a.name));
    return s.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };
  const openFolder = folders.find(f => f.id === openFolderId);

  const profileFields = [
    { icon: <User size={16} color="#c4721a" />, label: 'Full Name', value: MOCK_USER.name },
    { icon: <Mail size={16} color="#c4721a" />, label: 'Email', value: MOCK_USER.email },
    { icon: <Phone size={16} color="#c4721a" />, label: 'Phone', value: MOCK_USER.phone },
    { icon: <Calendar size={16} color="#c4721a" />, label: 'Date of Birth', value: MOCK_USER.dob },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#080c18 0%,#0a1020 60%,#060810 100%)', fontFamily: "'DM Sans',sans-serif", paddingTop: 80 }}>
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 65% 30%, rgba(196,114,26,0.06), transparent)', pointerEvents: 'none' }} />

      <style>{`
        .account-layout { padding: 40px 5% 80px; max-width: 1100px; margin: 0 auto; position: relative; z-index: 1; }
        .profile-header { display: flex; flex-direction: row; align-items: center; gap: 32px; }
        .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 48px; flex: 1; }
        .folders-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px,1fr)); gap: 14px; }
        .folder-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .account-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 44px; }
        @media (max-width: 768px) {
          .account-layout { padding: 24px 20px 60px; }
          .account-top h1 { display: none; }
          .profile-header { flex-direction: column; gap: 20px; align-items: flex-start; }
          .profile-grid { grid-template-columns: 1fr; gap: 16px; }
          .folders-grid { grid-template-columns: repeat(auto-fill, minmax(140px,1fr)); }
          .folder-top { flex-direction: column; align-items: flex-start; gap: 16px; }
        }
      `}</style>
      <div className="account-layout">

        {/* Top bar */}
        <div className="account-top">
          <button onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 18px', color: 'rgba(245,237,224,0.7)', fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
            <ArrowLeft size={15} /> Back
          </button>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, fontWeight: 700, color: '#f5ede0', letterSpacing: -0.5 }}>My Account</h1>
          <button onClick={onLogout} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 20px', background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: 10, color: '#f87171', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
            <LogOut size={14} /> Log Out
          </button>
        </div>

        {/* Profile card */}
        <div style={{ ...cardStyle, marginBottom: 24 }}>
          <span style={{ fontSize: 10, letterSpacing: 4, color: '#c4721a', fontWeight: 600, textTransform: 'uppercase', display: 'block', marginBottom: 20 }}>Profile</span>
          <div className="profile-header">
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(196,114,26,0.15)', border: '2px solid rgba(196,114,26,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <User size={36} color="#c4721a" />
            </div>
            <div className="profile-grid">
              {profileFields.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(196,114,26,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{f.icon}</div>
                  <div>
                    <div style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(245,237,224,0.35)', fontWeight: 600 }}>{f.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#f5ede0' }}>{f.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Folders section */}
        <div style={cardStyle}>
          <div className="folder-top">
            <span style={{ fontSize: 10, letterSpacing: 4, color: '#c4721a', fontWeight: 600, textTransform: 'uppercase' }}>Medical Folders</span>
            {!openFolderId ? (
              <button onClick={() => setIsCreatingFolder(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', background: 'linear-gradient(90deg,#7a3e0a,#c4721a)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
                <FolderPlus size={14} /> New Folder
              </button>
            ) : (
              <button onClick={() => setOpenFolderId(null)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', background: 'rgba(255,255,255,0.07)', color: 'rgba(245,237,224,0.7)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
                <ArrowLeft size={14} /> Back to Folders
              </button>
            )}
          </div>

          {/* New folder input */}
          {isCreatingFolder && (
            <div style={{ marginBottom: 20, padding: '16px 18px', background: 'rgba(196,114,26,0.07)', border: '1px solid rgba(196,114,26,0.2)', borderRadius: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreateFolder()}
                placeholder="e.g. Heart Surgery 2024, Diabetes Reports..."
                autoFocus
                style={{ flex: 1, height: 42, padding: '0 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#f5ede0', fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: 'none' }}
              />
              <button onClick={handleCreateFolder} style={{ padding: '0 18px', height: 42, background: 'linear-gradient(90deg,#7a3e0a,#c4721a)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>Create</button>
              <button onClick={() => { setIsCreatingFolder(false); setNewFolderName(''); }} style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'rgba(245,237,224,0.5)', cursor: 'pointer' }}>
                <X size={15} />
              </button>
            </div>
          )}

          {/* Folder grid */}
          {!openFolderId && (
            folders.length === 0 && !isCreatingFolder ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Folder size={28} color="rgba(245,237,224,0.2)" />
                </div>
                <p style={{ color: 'rgba(245,237,224,0.35)', fontSize: 15, fontWeight: 500 }}>No folders yet</p>
                <p style={{ color: 'rgba(245,237,224,0.2)', fontSize: 13, marginTop: 4 }}>Create a folder to start organizing your medical documents</p>
              </div>
            ) : (
              <div className="folders-grid">
                {folders.map(folder => (
                  <div key={folder.id} onClick={() => setOpenFolderId(folder.id)} style={{ position: 'relative', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '18px 16px', cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(196,114,26,0.4)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.08)'; }}
                  >
                    <Folder size={32} color="#c4721a" style={{ marginBottom: 10 }} />
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#f5ede0', marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{folder.name}</p>
                    <p style={{ fontSize: 11, color: 'rgba(245,237,224,0.35)' }}>{folder.documents.length} file{folder.documents.length !== 1 ? 's' : ''}</p>
                    <button onClick={e => { e.stopPropagation(); handleDeleteFolder(folder.id); }} style={{ position: 'absolute', top: 10, right: 10, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 8, color: '#f87171', cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
                      onFocus={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Open folder view */}
          {openFolderId && openFolder && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FolderOpen size={22} color="#c4721a" />
                  <span style={{ fontSize: 16, fontWeight: 700, color: '#f5ede0' }}>{openFolder.name}</span>
                  <span style={{ fontSize: 11, color: 'rgba(245,237,224,0.35)', background: 'rgba(255,255,255,0.06)', padding: '3px 10px', borderRadius: 20 }}>{openFolder.documents.length} files</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: 3, gap: 2 }}>
                    {(['a-z', 'z-a', 'date'] as SortMode[]).map((m, i) => (
                      <button key={m} onClick={() => setSortMode(m)} style={{ padding: '6px 10px', borderRadius: 8, background: sortMode === m ? 'rgba(196,114,26,0.6)' : 'transparent', border: 'none', color: sortMode === m ? '#fff' : 'rgba(245,237,224,0.4)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                        {i === 0 ? <ArrowUpAZ size={15} /> : i === 1 ? <ArrowDownAZ size={15} /> : <CalendarArrowUp size={15} />}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => fileInputRef.current?.click()} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 16px', background: 'linear-gradient(90deg,#7a3e0a,#c4721a)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
                    <Upload size={13} /> Upload
                  </button>
                  <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onChange={handleDocUpload} />
                </div>
              </div>

              {openFolder.documents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', border: '2px dashed rgba(255,255,255,0.07)', borderRadius: 16 }}>
                  <Upload size={28} color="rgba(245,237,224,0.2)" style={{ margin: '0 auto 12px', display: 'block' }} />
                  <p style={{ color: 'rgba(245,237,224,0.35)', fontSize: 14 }}>No documents yet</p>
                  <p style={{ color: 'rgba(245,237,224,0.2)', fontSize: 12, marginTop: 4 }}>Click Upload to add medical documents</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {getSortedDocs(openFolder.documents).map(doc => (
                    <div key={doc.id} onClick={() => setPreviewDoc(doc)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 13, cursor: 'pointer', transition: 'border-color 0.2s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(196,114,26,0.3)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(196,114,26,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <FileText size={16} color="#c4721a" />
                        </div>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#f5ede0' }}>{doc.name}</p>
                          <p style={{ fontSize: 11, color: 'rgba(245,237,224,0.35)' }}>{doc.size} · {new Date(doc.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteDoc(doc.id); }} style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 9, color: '#f87171', cursor: 'pointer' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(220,38,38,0.2)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(220,38,38,0.1)'; }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Document Preview Modal */}
        {previewDoc && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }} onClick={() => setPreviewDoc(null)}>
            <div style={{ width: '100%', maxWidth: 900, height: '90vh', background: '#fff', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }} onClick={e => e.stopPropagation()}>
              <div style={{ padding: '16px 24px', background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FileText size={20} color="#c4721a" />
                  <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{previewDoc.name}</span>
                </div>
                <button onClick={() => setPreviewDoc(null)} style={{ background: 'rgba(0,0,0,0.05)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.1)'; (e.currentTarget as HTMLButtonElement).style.color = '#0f172a'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = '#64748b'; }}
                >
                  <X size={18} />
                </button>
              </div>
              <div style={{ flex: 1, overflow: 'auto', background: '#f8fafc', padding: 24, display: 'flex', justifyContent: 'center' }}>
                {!previewDoc.dataUrl ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                    <FileText size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
                    <p>No preview available for this document.</p>
                    <p style={{ fontSize: 13, marginTop: 8, opacity: 0.7 }}>File may have been uploaded before previews were supported.</p>
                  </div>
                ) : previewDoc.type?.startsWith('image/') || previewDoc.dataUrl.endsWith('.png') || previewDoc.dataUrl.endsWith('.jpg') ? (
                  <img src={previewDoc.dataUrl} alt={previewDoc.name} style={{ maxWidth: '100%', objectFit: 'contain' }} />
                ) : previewDoc.type === 'application/pdf' ? (
                  <iframe src={previewDoc.dataUrl} style={{ width: '100%', height: '100%', border: 'none' }} title={previewDoc.name} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                    <FileText size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
                    <p>Preview not supported for this file type.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
