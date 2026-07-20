'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const email = emailRef.current?.value || '';
    const password = passwordRef.current?.value || '';
    if (!email || !password) {
      setError('Email and password required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await auth.login(email, password);
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #141212; font-family: 'Inter', sans-serif; }
        .page { min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; background: #141212; }
        .left { position: relative; display: flex; flex-direction: column; justify-content: space-between; padding: 56px; overflow: hidden; background: #100e0e; border-right: 1px solid rgba(242,239,233,0.08); }
        .left::before { content: ''; position: absolute; top: -200px; left: -200px; width: 600px; height: 600px; background: radial-gradient(circle, rgba(178,58,72,0.1) 0%, transparent 70%); pointer-events: none; }
        .left::after { content: ''; position: absolute; bottom: -100px; right: -100px; width: 400px; height: 400px; background: radial-gradient(circle, rgba(201,162,39,0.06) 0%, transparent 70%); pointer-events: none; }
        .grain { position: absolute; inset: 0; opacity: 0.5; background-image: radial-gradient(rgba(255,255,255,0.02) 1px, transparent 1px); background-size: 3px 3px; pointer-events: none; }

        .logo-area { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; }
        .case-tag { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; letter-spacing: 2px; color: #C9A227; display: flex; align-items: center; gap: 7px; text-transform: uppercase; }
        .case-tag::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #C9A227; box-shadow: 0 0 8px #C9A227; }

        .hero-area { position: relative; z-index: 1; }
        .hero-label { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #B23A48; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 26px; }
        .hero-title { font-family: 'Fraunces', serif; font-weight: 600; font-size: 52px; line-height: 1.05; letter-spacing: -1.5px; color: #F2EFE9; margin-bottom: 22px; }
        .hero-title em { font-style: normal; color: #B23A48; }
        .hero-desc { font-family: 'Inter', sans-serif; font-size: 14px; color: rgba(242,239,233,0.55); line-height: 1.75; max-width: 380px; }

        .features { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 12px; border-top: 1px dashed rgba(242,239,233,0.12); padding-top: 24px; }
        .feature { display: flex; align-items: center; gap: 12px; font-family: 'JetBrains Mono', monospace; font-size: 11.5px; color: rgba(242,239,233,0.5); }
        .feature-dot { width: 5px; height: 5px; border-radius: 50%; background: #B23A48; flex-shrink: 0; }

        .right { display: flex; align-items: center; justify-content: center; padding: 48px; background: #141212; position: relative; }
        .form-box { width: 100%; max-width: 380px; }
        .form-eyebrow { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; letter-spacing: 2px; text-transform: uppercase; color: #C9A227; margin-bottom: 14px; }
        .form-title { font-family: 'Fraunces', serif; font-size: 32px; font-weight: 600; color: #F2EFE9; letter-spacing: -0.5px; margin-bottom: 6px; }
        .form-sub { font-family: 'JetBrains Mono', monospace; font-size: 11.5px; color: rgba(242,239,233,0.4); margin-bottom: 40px; }
        .error-box { background: rgba(178,58,72,0.1); border: 1px solid rgba(178,58,72,0.35); color: #e0a3ab; font-family: 'JetBrains Mono', monospace; font-size: 12px; padding: 12px 16px; border-radius: 4px; margin-bottom: 24px; }
        .field { margin-bottom: 20px; }
        .field label { display: block; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: rgba(242,239,233,0.4); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 8px; }
        .field input { width: 100%; background: #0c0a0a; border: 1px solid rgba(242,239,233,0.12); color: #F2EFE9; font-family: 'JetBrains Mono', monospace; font-size: 14px; padding: 14px 16px; border-radius: 4px; outline: none; transition: border-color 0.2s; }
        .field input:focus { border-color: #B23A48; }
        .field input::placeholder { color: rgba(242,239,233,0.25); }
        .submit-btn { width: 100%; background: #B23A48; color: #F2EFE9; border: none; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; letter-spacing: 0.3px; padding: 15px; border-radius: 4px; cursor: pointer; margin-top: 8px; transition: background 0.2s; }
        .submit-btn:hover { background: #c94f5e; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .divider { display: flex; align-items: center; gap: 16px; margin: 28px 0; }
        .divider-line { flex: 1; height: 1px; background: rgba(242,239,233,0.1); }
        .divider-text { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: rgba(242,239,233,0.3); letter-spacing: 2px; }
        .register-link { text-align: center; font-family: 'JetBrains Mono', monospace; font-size: 12px; color: rgba(242,239,233,0.4); }
        .register-link a { color: #B23A48; text-decoration: none; font-weight: 500; }
        .register-link a:hover { text-decoration: underline; }
        @media (max-width: 768px) { .page { grid-template-columns: 1fr; } .left { display: none; } }
      `}</style>

      <div className="page">
        <div className="left">
          <div className="grain" />
          <div className="logo-area">
            <img src="/logo_login.png" alt="RedScribe" style={{height:"56px", objectFit:"contain"}} />
            <div className="case-tag">Case RS-2026-0614</div>
          </div>

          <div className="hero-area">
            <div className="hero-label">// built for operators</div>
            <h1 className="hero-title">
              Raw scans.<br />
              <em>Client-ready</em><br />
              reports.
            </h1>
            <p className="hero-desc">
              Upload your Nmap, Burp, and Nessus outputs.
              AI parses, enriches, and structures every finding.
              Export professional reports in minutes.
            </p>
          </div>

          <div className="features">
            {['Nmap & Burp XML parsing', 'AI enrichment via Ollama / Gemini / Claude', 'CVSS scoring & OWASP mapping', 'Executive summary generation', 'PDF & DOCX export'].map(f => (
              <div key={f} className="feature">
                <div className="feature-dot" />
                {f}
              </div>
            ))}
          </div>
        </div>

        <div className="right">
          <div className="form-box">
            <div className="form-eyebrow">// declassified access</div>
            <h2 className="form-title">Sign in</h2>
            <p className="form-sub">// enter your credentials to continue</p>

            {error && <div className="error-box">⚠ {error}</div>}

            <div className="field">
              <label>Email</label>
              <input
                ref={emailRef}
                type="email"
                placeholder="operator@company.com"
                onKeyDown={handleKeyDown}
                autoComplete="email"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                ref={passwordRef}
                type="password"
                placeholder="••••••••••"
                onKeyDown={handleKeyDown}
                autoComplete="current-password"
              />
            </div>
            <button
              type="button"
              className="submit-btn"
              disabled={loading}
              onClick={handleLogin}
            >
              {loading ? 'Authenticating...' : 'Sign in →'}
            </button>

            <div className="divider">
              <div className="divider-line" />
              <div className="divider-text">OR</div>
              <div className="divider-line" />
            </div>

            <div className="register-link">
              New to RedScribe? <a href="/register">Create account</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
