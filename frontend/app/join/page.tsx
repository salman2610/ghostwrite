'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../lib/api';

function JoinPageContent() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token');

  const [status, setStatus] = useState<'loading' | 'ready' | 'joining' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [orgName, setOrgName] = useState('');

  useEffect(() => {
    if (!token) { setStatus('error'); setMessage('Invalid invite link — no token found.'); return; }
    const authToken = localStorage.getItem('token');
    if (!authToken) {
      localStorage.setItem('pending_invite', token);
      router.push('/login?redirect=/join?token=' + token);
      return;
    }
    setStatus('ready');
  }, [token]);

  const handleJoin = async () => {
    setStatus('joining');
    try {
      const res = await api.post('/orgs/invites/accept', { token });
      setOrgName(res.data.org_name || 'the workspace');
      setStatus('success');
    } catch (e: any) {
      setMessage(e?.response?.data?.detail || 'Failed to join. The link may be expired or already used.');
      setStatus('error');
    }
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #050505; color: #fff; font-family: 'Inter', sans-serif; }
        .wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 48px; max-width: 440px; width: 100%; text-align: center; box-shadow: 0 40px 80px rgba(0,0,0,0.6); }
        .logo { height: 40px; margin-bottom: 32px; }
        .eyebrow { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: rgba(255,23,68,0.7); letter-spacing: 4px; text-transform: uppercase; margin-bottom: 16px; }
        .title { font-size: 26px; font-weight: 900; letter-spacing: -1px; margin-bottom: 10px; }
        .sub { font-size: 14px; color: rgba(255,255,255,0.4); line-height: 1.65; margin-bottom: 36px; }
        .btn { width: 100%; background: linear-gradient(135deg, #ff1744, #990000); color: #fff; border: none; padding: 16px; font-size: 14px; font-weight: 700; cursor: pointer; border-radius: 8px; transition: all 0.3s; box-shadow: 0 8px 24px rgba(255,23,68,0.3); }
        .btn:hover { box-shadow: 0 12px 32px rgba(255,23,68,0.5); transform: translateY(-1px); }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .success-icon { font-size: 48px; margin-bottom: 20px; }
        .error-msg { font-size: 13px; color: rgba(255,23,68,0.8); background: rgba(255,23,68,0.06); border: 1px solid rgba(255,23,68,0.15); border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; line-height: 1.5; }
        .link-btn { background: none; border: none; color: rgba(255,255,255,0.4); font-size: 13px; cursor: pointer; margin-top: 16px; transition: color 0.2s; text-decoration: underline; }
        .link-btn:hover { color: rgba(255,255,255,0.7); }
        .spinner { display: inline-block; width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.1); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; margin-bottom: 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="wrap">
        <div className="card">
          <img src="/logo.png" alt="RedScribe" className="logo" />

          {status === 'loading' && (
            <>
              <div className="spinner" />
              <div className="sub">Validating invite link...</div>
            </>
          )}

          {status === 'ready' && (
            <>
              <div className="eyebrow">You've been invited</div>
              <div className="title">Join a RedScribe Workspace</div>
              <div className="sub">Click below to accept the invite and join the team.</div>
              <button className="btn" onClick={handleJoin}>Accept Invite & Join →</button>
              <br />
              <button className="link-btn" onClick={() => router.push('/dashboard')}>Not now</button>
            </>
          )}

          {status === 'joining' && (
            <>
              <div className="spinner" />
              <div className="sub">Joining workspace...</div>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="success-icon">🎉</div>
              <div className="eyebrow">Welcome aboard</div>
              <div className="title">You're in!</div>
              <div className="sub">You've successfully joined <strong>{orgName}</strong>.</div>
              <button className="btn" onClick={() => router.push('/dashboard')}>Go to Dashboard →</button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="eyebrow" style={{ color: 'rgba(255,23,68,0.7)' }}>Invalid Invite</div>
              <div className="title">Link not valid</div>
              <div className="error-msg">{message}</div>
              <button className="btn" style={{ background: 'rgba(255,255,255,0.06)', boxShadow: 'none' }} onClick={() => router.push('/dashboard')}>Back to Dashboard</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#050505', color: '#fff' }}>
        Loading...
      </div>
    }>
      <JoinPageContent />
    </Suspense>
  );
}
