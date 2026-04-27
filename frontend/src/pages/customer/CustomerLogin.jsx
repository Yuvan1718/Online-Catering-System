// src/pages/customer/CustomerLogin.jsx
import React, { useState } from 'react';
import { customerAPI } from '../../utils/api';
import { useNavigate } from 'react-router-dom';

const inp = {
  width: '100%', padding: '11px 14px', borderRadius: 8,
  border: '1.5px solid #E2E8F0', outline: 'none',
  fontSize: '0.875rem', color: '#0F172A', background: '#fff',
  transition: 'border-color 0.15s, box-shadow 0.15s', fontFamily: 'inherit',
};
const focusInp = e => Object.assign(e.target.style, { borderColor: '#0EA5E9', boxShadow: '0 0 0 3px rgba(14,165,233,0.12)' });
const blurInp  = e => Object.assign(e.target.style, { borderColor: '#E2E8F0', boxShadow: 'none' });

export default function CustomerAuth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = isLogin
        ? await customerAPI.login({ email: form.email, password: form.password })
        : await customerAPI.register(form);
      localStorage.setItem('catering_token', res.data.token);
      localStorage.setItem('customer', JSON.stringify(res.data.user));
      const redirectTo = localStorage.getItem('redirect_after_login') || '/';
      localStorage.removeItem('redirect_after_login');
      navigate(redirectTo);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">

      {/* Left panel — branding */}
      <div className="auth-side hide-md">
        {/* decorative circles */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(14,165,233,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(14,165,233,0.06)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 20, padding: '6px 14px', marginBottom: 32 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0EA5E9', display: 'inline-block' }} />
            <span style={{ fontSize: '0.72rem', color: '#38BDF8', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Customer Portal</span>
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 300, color: '#fff', lineHeight: 1.15, marginBottom: 20 }}>
            Authentic Catering<br />
            <span style={{ color: '#38BDF8' }}>Crafted for You</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', lineHeight: 1.75, maxWidth: 340 }}>
            Browse our curated menu, explore catering packages, and request a custom quote for your next event.
          </p>

          <div style={{ display: 'flex', gap: 24, marginTop: 48 }}>
            {[['🍽️', 'Full Menu'], ['📦', 'Packages'], ['📋', 'Easy Quotes']].map(([icon, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-panel">
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 6 }}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748B' }}>
            {isLogin ? 'Sign in to your customer account' : 'Register to start ordering'}
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220,38,38,0.07)', border: '1px solid rgba(220,38,38,0.2)',
            borderRadius: 8, padding: '10px 14px', marginBottom: 20,
            fontSize: '0.84rem', color: '#DC2626', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {!isLogin && (
            <div>
              <label style={labelStyle}>Full Name</label>
              <input style={inp} name="name" placeholder="Your full name" value={form.name} onChange={handleChange} onFocus={focusInp} onBlur={blurInp} />
            </div>
          )}

          <div>
            <label style={labelStyle}>Email address</label>
            <input style={inp} type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} onFocus={focusInp} onBlur={blurInp} />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <input style={{ ...inp, paddingRight: 44 }} type={showPwd ? 'text' : 'password'} name="password" placeholder="••••••••" value={form.password} onChange={handleChange} onFocus={focusInp} onBlur={blurInp} />
              <button type="button" onClick={() => setShowPwd(s => !s)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#94A3B8', lineHeight: 1,
              }}>
                {showPwd ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div>
              <label style={labelStyle}>Phone <span style={{ color: '#94A3B8', fontWeight: 400 }}>(optional)</span></label>
              <input style={inp} name="phone" placeholder="+1 555 000 0000" value={form.phone} onChange={handleChange} onFocus={focusInp} onBlur={blurInp} />
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            marginTop: 4, width: '100%', height: 46, borderRadius: 8, border: 'none',
            background: loading ? '#94A3B8' : 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            color: '#fff', fontWeight: 600, fontSize: '0.9rem', cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 4px 14px rgba(14,165,233,0.35)',
            transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            {loading && <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />}
            {loading ? 'Please wait…' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: '0.875rem', color: '#64748B' }}>
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button onClick={() => { setIsLogin(l => !l); setError(''); }} style={{
            background: 'none', border: 'none', color: '#0EA5E9', fontWeight: 600,
            cursor: 'pointer', fontSize: '0.875rem', padding: 0,
          }}>
            {isLogin ? 'Register' : 'Sign In'}
          </button>
        </p>

        <button onClick={() => navigate('/')} style={{
          marginTop: 16, background: 'none', border: 'none', color: '#94A3B8',
          fontSize: '0.8rem', cursor: 'pointer', textAlign: 'center',
        }}>
          ← Back to portal
        </button>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block', fontSize: '0.72rem', fontWeight: 600,
  letterSpacing: '0.06em', textTransform: 'uppercase', color: '#334155', marginBottom: 6,
};
