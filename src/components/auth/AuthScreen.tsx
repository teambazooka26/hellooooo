import React, { useState } from 'react';
import { ArrowLeft, User, Mail, Lock, Phone, Calendar, PhoneCall } from 'lucide-react';

type AuthMode = 'login' | 'signup';

interface AuthScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%', height: 52, paddingLeft: 44, paddingRight: 16,
  borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#f5ede0', fontSize: 15,
  fontFamily: "'DM Sans',sans-serif", outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 0.2s',
};
const labelStyle: React.CSSProperties = {
  fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(245,237,224,0.45)', fontWeight: 600, display: 'block', marginBottom: 6,
};
const iconWrap: React.CSSProperties = {
  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'rgba(245,237,224,0.3)',
};

function Field({ label, icon, type = 'text', value, onChange, placeholder }: { label: string; icon: React.ReactNode; type?: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: 'relative' }}>
        <span style={iconWrap}>{icon}</span>
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ ...inputStyle, borderColor: focused ? 'rgba(196,114,26,0.6)' : 'rgba(255,255,255,0.1)' }}
          autoComplete="off"
        />
      </div>
    </div>
  );
}

export function AuthScreen({ onBack, onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (mode === 'signup') {
      if (!fullName.trim() || !email.trim() || !phone.trim() || !dob.trim() || !emergencyContact.trim() || !password || !confirmPassword) { setError('Please fill in all required fields.'); return; }
      if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    } else {
      if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    }
    onSuccess();
  };

  const toggleMode = () => { setMode(m => m === 'login' ? 'signup' : 'login'); setError(''); setPassword(''); setConfirmPassword(''); };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#080c18 0%,#0a1020 60%,#060810 100%)', fontFamily: "'DM Sans',sans-serif", display: 'flex', alignItems: 'flex-start', paddingTop: 80 }}>
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 65% 40%, rgba(196,114,26,0.06), transparent)', pointerEvents: 'none' }} />

      {/* Left decorative column */}
      <div style={{ flex: '0 0 auto', width: '8%', minWidth: 60 }} />

      {/* Back button — top left */}
      <button onClick={onBack} style={{ position: 'fixed', top: 88, left: 32, display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 18px', color: 'rgba(245,237,224,0.7)', fontSize: 14, fontWeight: 500, cursor: 'pointer', zIndex: 10, fontFamily: "'DM Sans',sans-serif" }}>
        <ArrowLeft size={15} /> Back
      </button>

      <style>{`
        .auth-layout {
          flex: 1; display: flex; align-items: flex-start; gap: 10%;
          padding: 56px 6% 80px 4%; max-width: 1000px;
          position: relative; z-index: 1;
        }
        .auth-info {
          flex: 0 0 auto; max-width: 300px; padding-top: 16px;
        }
        .auth-form {
          flex: 1; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px; padding: 36px 32px; max-width: 480px;
          position: relative; overflow: hidden; width: 100%; box-sizing: border-box;
        }
        @media (max-width: 850px) {
          .auth-layout {
            flex-direction: column; gap: 40px; padding: 32px 20px 60px; align-items: center;
          }
          .auth-info { max-width: 100%; text-align: center; }
          .auth-info p { margin-left: auto; margin-right: auto; }
          .auth-form { padding: 32px 20px; }
        }
      `}</style>

      {/* Main layout: info on left, form on right */}
      <div className="auth-layout">
        {/* Left info panel */}
        <div className="auth-info">
          <span style={{ fontSize: 10, letterSpacing: 5, textTransform: 'uppercase', color: '#c4721a', fontWeight: 600, display: 'block', marginBottom: 14 }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </span>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(32px,4vw,52px)', fontWeight: 700, color: '#f5ede0', letterSpacing: -1, lineHeight: 1.1, marginBottom: 18 }}>
            {mode === 'login' ? 'Sign in to\nyour account' : 'Join\nDischargeShield'}
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(245,237,224,0.4)', fontWeight: 300, lineHeight: 1.75 }}>
            {mode === 'login' ? 'Access your saved discharge summaries and recovery plans.' : 'Sign up to securely store and manage your medical discharge papers.'}
          </p>
          <div style={{ marginTop: 36, padding: '18px 20px', background: 'rgba(196,114,26,0.08)', border: '1px solid rgba(196,114,26,0.2)', borderRadius: 14 }}>
            <div style={{ fontSize: 11, color: '#c4721a', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>🔒 Secure &amp; Private</div>
            <div style={{ fontSize: 13, color: 'rgba(245,237,224,0.4)', lineHeight: 1.65 }}>Your medical data is encrypted and never shared with third parties.</div>
          </div>
        </div>

        {/* Form */}
        <div className="auth-form">
          <div style={{ position: 'absolute', top: -60, right: -60, width: 180, height: 180, background: 'rgba(196,114,26,0.07)', borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none' }} />

          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#f5ede0', marginBottom: 28, position: 'relative' }}>
            {mode === 'login' ? 'Log In' : 'Create Account'}
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'relative' }}>
            {error && (
              <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.25)', color: '#f87171', fontSize: 13, textAlign: 'center' }}>{error}</div>
            )}

            {mode === 'signup' && <Field label="Full Name" icon={<User size={16} />} value={fullName} onChange={setFullName} placeholder="John Doe" />}
            <Field label="Email Address" icon={<Mail size={16} />} type="email" value={email} onChange={setEmail} placeholder="john@example.com" />
            {mode === 'signup' && <Field label="Phone Number" icon={<Phone size={16} />} type="tel" value={phone} onChange={setPhone} placeholder="+91 98765 43210" />}
            {mode === 'signup' && <Field label="Date of Birth" icon={<Calendar size={16} />} value={dob} onChange={setDob} placeholder="DD/MM/YYYY" />}
            {mode === 'signup' && <Field label="Emergency Contact" icon={<PhoneCall size={16} />} type="tel" value={emergencyContact} onChange={setEmergencyContact} placeholder="+91 98765 43210" />}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={labelStyle}>Password</label>
                {mode === 'login' && <a href="#" style={{ fontSize: 12, color: '#c4721a', textDecoration: 'none' }}>Forgot password?</a>}
              </div>
              <div style={{ position: 'relative' }}>
                <span style={iconWrap}><Lock size={16} /></span>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={inputStyle} />
              </div>
            </div>

            {mode === 'signup' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <label style={labelStyle}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <span style={iconWrap}><Lock size={16} /></span>
                  <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" style={inputStyle} />
                </div>
              </div>
            )}

            <button type="submit" style={{ height: 52, marginTop: 8, background: 'linear-gradient(90deg,#7a3e0a,#c4721a)', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 15, fontWeight: 700, borderRadius: 12, border: 'none', cursor: 'pointer', letterSpacing: 0.3, boxShadow: '0 4px 20px rgba(196,114,26,0.35)', transition: 'opacity 0.2s' }}>
              {mode === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </form>

          <p style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'rgba(245,237,224,0.35)', position: 'relative' }}>
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button onClick={toggleMode} style={{ color: '#c4721a', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans',sans-serif" }}>
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
