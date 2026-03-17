import React, { useState, useRef } from 'react';
import { Upload, FileText, ArrowLeft, Download } from 'lucide-react';

interface UploadScreenProps {
  onUpload: (file: File) => void;
  onSample: () => void;
  onBack: () => void;
}

export function UploadScreen({ onUpload, onSample, onBack }: UploadScreenProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files[0]; if (file) onUpload(file);
  };
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (file) onUpload(file);
  };

  const sampleDocs = [
    { name: 'Hospital Discharge Summary', desc: 'Complete discharge report with diagnosis and procedures', file: '/sample-discharge-summary.pdf', accent: '#0d9488' },
    { name: 'Prescription', desc: 'Detailed medication list with dosages and instructions', file: '/sample-prescription.pdf', accent: '#1d4ed8' },
    { name: 'Lab Test Report', desc: 'Blood investigation results with reference ranges', file: '/sample-lab-report.pdf', accent: '#d97706' },
    { name: 'Follow-Up Schedule', desc: 'Post-discharge recovery plan and appointments', file: '/sample-followup-schedule.pdf', accent: '#7c3aed' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#080c18 0%,#0a1020 60%,#060810 100%)', fontFamily: "'DM Sans',sans-serif", paddingTop: 80 }}>
      {/* Subtle glow */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(ellipse 60% 40% at 60% 30%, rgba(196,114,26,0.06), transparent)', pointerEvents: 'none' }} />

      <style>{`
        .upload-layout {
          position: relative; z-index: 1; padding: 48px 5% 80px 8%; max-width: 1100px; margin-left: auto; margin-right: 0;
        }
        .sample-docs-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
        }
        @media (max-width: 768px) {
          .upload-layout { padding: 24px 20px 60px; margin: 0 auto; }
          .sample-docs-grid { grid-template-columns: 1fr; }
        }
      `}</style>
      <div className="upload-layout">

        {/* Back */}
        <button onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 18px', color: 'rgba(245,237,224,0.7)', fontSize: 14, fontWeight: 500, cursor: 'pointer', marginBottom: 48, fontFamily: "'DM Sans',sans-serif" }}>
          <ArrowLeft size={15} /> Back to Home
        </button>

        {/* Title */}
        <div style={{ marginBottom: 40 }}>
          <span style={{ fontSize: 10, letterSpacing: 5, textTransform: 'uppercase', color: '#c4721a', fontWeight: 600, display: 'block', marginBottom: 10 }}>Step 1 of 2</span>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(32px,5vw,60px)', fontWeight: 700, color: '#f5ede0', letterSpacing: -1, lineHeight: 1.1, marginBottom: 12 }}>Upload Your<br/><span style={{ color: '#c4721a' }}>Discharge Paper</span></h1>
          <p style={{ fontSize: 16, color: 'rgba(245,237,224,0.45)', fontWeight: 300, maxWidth: 480, lineHeight: 1.7 }}>Upload your document and our AI will convert it into a clear, easy-to-follow recovery plan.</p>
        </div>

        <div style={{ maxWidth: 640 }}>
          {/* Drop Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
            style={{
              border: `2px dashed ${isDragging ? '#c4721a' : 'rgba(196,114,26,0.3)'}`,
              borderRadius: 20, padding: '52px 20px', textAlign: 'center', cursor: 'pointer',
              background: isDragging ? 'rgba(196,114,26,0.08)' : 'rgba(255,255,255,0.03)',
              transition: 'all 0.25s', marginBottom: 20,
            }}
          >
            <div style={{ width: 56, height: 56, borderRadius: 16, background: isDragging ? 'rgba(196,114,26,0.2)' : 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Upload size={26} color={isDragging ? '#c4721a' : 'rgba(245,237,224,0.5)'} />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f5ede0', marginBottom: 8 }}>Drag & drop your discharge paper here</h2>
            <p style={{ fontSize: 14, color: 'rgba(245,237,224,0.4)', marginBottom: 6 }}>or click to browse your files</p>
            <p style={{ fontSize: 12, color: 'rgba(245,237,224,0.25)' }}>Supports PDF, PNG, JPG · Max 10MB · We don't store your data</p>
            <input ref={fileInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileSelect} className="hidden" />
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '16px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: 13, color: 'rgba(245,237,224,0.3)' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          </div>

          {/* Sample */}
          <button onClick={onSample} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 16, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', marginBottom: 36, fontFamily: "'DM Sans',sans-serif" }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(196,114,26,0.5)'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(196,114,26,0.06)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.09)'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(196,114,26,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileText size={20} color="#c4721a" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#f5ede0', marginBottom: 3 }}>Try with a sample discharge paper</div>
              <div style={{ fontSize: 13, color: 'rgba(245,237,224,0.4)' }}>See how DischargeShield simplifies a real-world example</div>
            </div>
          </button>

          {/* Sample Downloads */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Download size={16} color="rgba(245,237,224,0.4)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(245,237,224,0.6)', letterSpacing: 3, textTransform: 'uppercase' }}>Sample Documents</span>
            </div>
            <div className="sample-docs-grid">
              {sampleDocs.map((doc, i) => (
                <a key={i} href={doc.file} download style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, textDecoration: 'none', transition: 'all 0.2s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = doc.accent + '55'; (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.06)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.03)'; }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: doc.accent + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                    <FileText size={16} color={doc.accent} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#f5ede0', marginBottom: 3 }}>{doc.name}</div>
                    <div style={{ fontSize: 11, color: 'rgba(245,237,224,0.35)', lineHeight: 1.5 }}>{doc.desc}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: doc.accent, marginTop: 5, display: 'flex', alignItems: 'center', gap: 4 }}><Download size={11} /> PDF</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
