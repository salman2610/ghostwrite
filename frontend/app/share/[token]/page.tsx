'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API_BASE } from '../../lib/api';

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
const SEVERITY_COLORS: Record<string, string> = {
  critical: '#b91c1c',
  high: '#c2410c',
  medium: '#a16207',
  low: '#1d4ed8',
  info: '#4b5563',
};

function SharePageContent() {
  const params = useParams();
  const token = params?.token as string;

  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'expired'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [data, setData] = useState<any>(null);
  const [downloading, setDownloading] = useState<'pdf' | 'docx' | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/share/${token}`)
      .then(async (res) => {
        if (res.status === 410) {
          setStatus('expired');
          return;
        }
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.detail || 'Failed to load report');
        }
        const json = await res.json();
        setData(json);
        setStatus('ready');
      })
      .catch((err) => {
        setErrorMsg(err.message || 'Failed to load report');
        setStatus('error');
      });
  }, [token]);

  const handleDownload = async (kind: 'pdf' | 'docx') => {
    setDownloading(kind);
    try {
      const url = kind === 'pdf' ? `${API_BASE}/share/${token}/pdf` : `${API_BASE}/share/${token}/docx`;
      const res = await fetch(url, { method: kind === 'pdf' ? 'POST' : 'GET' });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = kind === 'pdf' ? 'report.pdf' : 'report.docx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(objectUrl);
    } catch (e) {
      alert('Download failed. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  if (status === 'loading') {
    return (
      <div className="state-wrap">
        <div className="spinner" />
        <div className="state-text">Loading report...</div>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="state-wrap">
        <div className="state-title">Link Expired</div>
        <div className="state-text">This share link has expired or been revoked. Please request a new link.</div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="state-wrap">
        <div className="state-title">Unable to Load Report</div>
        <div className="state-text">{errorMsg}</div>
      </div>
    );
  }

  const { project, findings } = data;
  const sortedFindings = [...findings].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9)
  );
  const counts = findings.reduce((acc: Record<string, number>, f: any) => {
    acc[f.severity] = (acc[f.severity] || 0) + 1;
    return acc;
  }, {});

  const formatDate = (d: string | null) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="report">
      <div className="toolbar">
        <div className="toolbar-title">Penetration Test Report</div>
        <div className="toolbar-actions">
          <button className="dl-btn" onClick={() => handleDownload('pdf')} disabled={downloading !== null}>
            {downloading === 'pdf' ? 'Preparing...' : '↓ PDF'}
          </button>
          <button className="dl-btn" onClick={() => handleDownload('docx')} disabled={downloading !== null}>
            {downloading === 'docx' ? 'Preparing...' : '↓ DOCX'}
          </button>
        </div>
      </div>

      <div className="paper">
        <div className="cover">
          <div className="cover-label">CONFIDENTIAL — {project.classification || 'Confidential'}</div>
          <h1 className="cover-title">{project.name}</h1>
          <div className="cover-client">{project.client_name}</div>

          <div className="cover-meta">
            <div className="meta-row"><span>Tester</span><span>{project.tester_name || '—'}</span></div>
            <div className="meta-row"><span>Engagement Period</span><span>{formatDate(project.start_date)} – {formatDate(project.end_date)}</span></div>
            <div className="meta-row"><span>Methodology</span><span>{project.methodology || '—'}</span></div>
            <div className="meta-row"><span>Scope</span><span>{project.scope || '—'}</span></div>
          </div>
        </div>

        <div className="section">
          <h2 className="section-title">Findings Summary</h2>
          <div className="summary-grid">
            {['critical', 'high', 'medium', 'low', 'info'].map((sev) => (
              <div key={sev} className="summary-cell" style={{ borderColor: SEVERITY_COLORS[sev] }}>
                <div className="summary-count" style={{ color: SEVERITY_COLORS[sev] }}>{counts[sev] || 0}</div>
                <div className="summary-label">{sev}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h2 className="section-title">Detailed Findings ({sortedFindings.length})</h2>
          {sortedFindings.map((f: any, i: number) => (
            <div key={f.id} className="finding">
              <div className="finding-header">
                <span className="finding-num">{i + 1}.</span>
                <span className="finding-title">{f.title}</span>
                <span className="sev-badge" style={{ background: SEVERITY_COLORS[f.severity] }}>
                  {f.severity}
                </span>
              </div>

              <div className="finding-tags">
                {f.cvss_score != null && <span className="tag">CVSS {f.cvss_score}</span>}
                {f.cwe && <span className="tag">{f.cwe}</span>}
                {f.owasp && <span className="tag">{f.owasp}</span>}
                {f.cve && <span className="tag">{f.cve}</span>}
              </div>

              {f.affected_hosts?.length > 0 && (
                <div className="finding-field">
                  <div className="field-label">Affected Hosts</div>
                  <div className="field-value">{f.affected_hosts.join(', ')}{f.affected_ports?.length > 0 ? ` (ports: ${f.affected_ports.join(', ')})` : ''}</div>
                </div>
              )}

              {f.description && (
                <div className="finding-field">
                  <div className="field-label">Description</div>
                  <div className="field-value">{f.description}</div>
                </div>
              )}

              {f.attack_scenario && (
                <div className="finding-field">
                  <div className="field-label">Attack Scenario</div>
                  <div className="field-value">{f.attack_scenario}</div>
                </div>
              )}

              {f.business_impact && (
                <div className="finding-field">
                  <div className="field-label">Business Impact</div>
                  <div className="field-value">{f.business_impact}</div>
                </div>
              )}

              {f.remediation && (
                <div className="finding-field">
                  <div className="field-label">Remediation</div>
                  <div className="field-value">{f.remediation}</div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="footer">Generated via RedScribe — Confidential Report</div>
      </div>

      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #eef0f2; font-family: Georgia, 'Times New Roman', serif; }

        .state-wrap { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: 'Helvetica Neue', Arial, sans-serif; color: #333; padding: 24px; text-align: center; }
        .state-title { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
        .state-text { font-size: 14px; color: #666; max-width: 400px; }
        .spinner { width: 28px; height: 28px; border: 3px solid #ddd; border-top-color: #333; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 16px; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .toolbar { position: sticky; top: 0; z-index: 10; background: #1a1a1a; color: #fff; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; font-family: 'Helvetica Neue', Arial, sans-serif; }
        .toolbar-title { font-size: 14px; font-weight: 600; letter-spacing: 0.5px; }
        .toolbar-actions { display: flex; gap: 10px; }
        .dl-btn { background: #333; color: #fff; border: 1px solid #555; padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: background 0.15s; }
        .dl-btn:hover { background: #444; }
        .dl-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .paper { max-width: 860px; margin: 32px auto 60px; background: #fff; box-shadow: 0 4px 24px rgba(0,0,0,0.12); padding: 60px 70px; }

        .cover { border-bottom: 3px solid #1a1a1a; padding-bottom: 32px; margin-bottom: 40px; }
        .cover-label { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 2px; color: #b91c1c; margin-bottom: 16px; }
        .cover-title { font-size: 34px; margin: 0 0 6px; color: #111; }
        .cover-client { font-size: 18px; color: #555; margin-bottom: 28px; font-style: italic; }
        .cover-meta { font-family: 'Helvetica Neue', Arial, sans-serif; }
        .meta-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; font-size: 13px; }
        .meta-row span:first-child { color: #888; font-weight: 600; }
        .meta-row span:last-child { color: #222; text-align: right; max-width: 60%; }

        .section { margin-bottom: 40px; }
        .section-title { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 18px; font-weight: 700; color: #111; border-bottom: 2px solid #1a1a1a; padding-bottom: 8px; margin-bottom: 20px; }

        .summary-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
        .summary-cell { border: 2px solid; border-radius: 8px; text-align: center; padding: 16px 8px; font-family: 'Helvetica Neue', Arial, sans-serif; }
        .summary-count { font-size: 28px; font-weight: 800; }
        .summary-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-top: 4px; }

        .finding { margin-bottom: 32px; padding-bottom: 28px; border-bottom: 1px solid #ddd; }
        .finding-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-family: 'Helvetica Neue', Arial, sans-serif; }
        .finding-num { font-weight: 700; color: #999; }
        .finding-title { font-size: 17px; font-weight: 700; color: #111; flex: 1; }
        .sev-badge { color: #fff; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; padding: 4px 10px; border-radius: 4px; }

        .finding-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
        .tag { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 11px; background: #f0f0f0; color: #555; padding: 3px 9px; border-radius: 4px; border: 1px solid #ddd; }

        .finding-field { margin-bottom: 14px; }
        .field-label { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #999; margin-bottom: 4px; }
        .field-value { font-size: 14px; line-height: 1.65; color: #333; white-space: pre-wrap; }

        .footer { text-align: center; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 11px; color: #aaa; margin-top: 50px; }

        @media (max-width: 700px) {
          .paper { padding: 32px 24px; }
          .summary-grid { grid-template-columns: repeat(3, 1fr); }
          .cover-title { font-size: 26px; }
        }
      `}</style>
    </div>
  );
}

export default function SharePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#eef0f2' }} />}>
      <SharePageContent />
    </Suspense>
  );
}
