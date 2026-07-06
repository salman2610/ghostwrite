from weasyprint import HTML
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
import uuid
import os
import base64

SEVERITY_COLORS = {
    'critical': '#ef4444',
    'high': '#f97316',
    'medium': '#eab308',
    'low': '#3b82f6',
    'info': '#6b7280',
}

SEVERITY_BG = {
    'critical': '#fef2f2',
    'high': '#fff7ed',
    'medium': '#fefce8',
    'low': '#eff6ff',
    'info': '#f9fafb',
}

SEV_ORDER = ['critical', 'high', 'medium', 'low', 'info']

LOGO_PATH = os.path.join(os.path.dirname(__file__), "..", "assets", "logo.png")


def get_sev_index(sev):
    try:
        return SEV_ORDER.index(sev.lower() if sev else 'info')
    except ValueError:
        return 99


def get_logo_base64():
    try:
        with open(LOGO_PATH, "rb") as img:
            return base64.b64encode(img.read()).decode()
    except Exception:
        return None


def format_date(d):
    if not d:
        return 'N/A'
    if isinstance(d, str):
        try:
            d = datetime.fromisoformat(d)
        except Exception:
            return d
    return d.strftime('%d %B %Y')


def build_html(project, findings, executive_summary=''):
    counts = {s: sum(1 for f in findings if (f.get('severity') or 'info').lower() == s) for s in SEV_ORDER}

    logo_b64 = get_logo_base64()
    logo_img_tag = f'<img src="data:image/png;base64,{logo_b64}" class="logo-img" />' if logo_b64 else '<div class="cover-logo-fallback">Red<span>Scribe</span></div>'
    logo_img_tag_small = f'<img src="data:image/png;base64,{logo_b64}" class="logo-img-small" />' if logo_b64 else '<div class="page-logo">Red<span>Scribe</span></div>'

    # ---------- Findings ----------
    findings_html = ''
    sorted_findings = sorted(findings, key=lambda x: get_sev_index(x.get('severity', 'info')))

    for i, f in enumerate(sorted_findings):
        sev = (f.get('severity') or 'info').lower()
        color = SEVERITY_COLORS.get(sev, '#6b7280')
        bg = SEVERITY_BG.get(sev, '#f9fafb')
        affected = ', '.join(f.get('affected_hosts') or [])
        ports = ', '.join(str(p) for p in (f.get('affected_ports') or []))

        desc_html = ''
        if f.get('description'):
            desc_html = f'<div class="finding-section"><div class="section-label">Description</div><div class="section-text">{f["description"]}</div></div>'

        attack_html = ''
        if f.get('attack_scenario'):
            attack_html = f'<div class="finding-section attack"><div class="section-label">Attack Scenario</div><div class="section-text">{f["attack_scenario"]}</div></div>'

        impact_html = ''
        if f.get('business_impact'):
            impact_html = f'<div class="finding-section impact"><div class="section-label">Business Impact</div><div class="section-text">{f["business_impact"]}</div></div>'

        rem_html = ''
        if f.get('remediation'):
            rem_html = f'<div class="finding-section remediation"><div class="section-label">Recommendation</div><div class="section-text">{f["remediation"]}</div></div>'

        meta_parts = []
        if f.get('cvss_score') is not None:
            meta_parts.append(f'<span>CVSS {f["cvss_score"]}</span>')
        if f.get('cwe'):
            meta_parts.append(f'<span>{f["cwe"]}</span>')
        if f.get('owasp'):
            meta_parts.append(f'<span>{f["owasp"]}</span>')
        if f.get('cve'):
            meta_parts.append(f'<span>{f["cve"]}</span>')
        if f.get('source_tool'):
            meta_parts.append(f'<span>via {f["source_tool"]}</span>')
        meta_html = ''.join(meta_parts)

        evidence_html = ""
        for ev in f.get("evidence_files", []):
            upload_dir = os.path.join(os.path.dirname(__file__), "..", "uploads")
            fp = os.path.join(upload_dir, ev["file_path"])
            if os.path.exists(fp) and ev["file_name"].lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".webp")):
                with open(fp, "rb") as img:
                    b64 = base64.b64encode(img.read()).decode()
                ext = ev["file_name"].rsplit(".", 1)[-1].lower()
                evidence_html += f'<div class="finding-section"><div class="section-label">Evidence</div><img src="data:image/{ext};base64,{b64}" style="max-width:100%;border-radius:4px;margin-top:8px;" /><div style="font-size:10px;color:#999;margin-top:4px;">{ev.get("caption","") or ev["file_name"]}</div></div>'

        footer_parts = []
        if affected:
            footer_parts.append(f'<span class="tag">Host: {affected}</span>')
        if ports:
            footer_parts.append(f'<span class="tag">Port {ports}</span>')
        if f.get('cvss_vector'):
            footer_parts.append(f'<span class="tag">{f["cvss_vector"]}</span>')
        footer_html = ''.join(footer_parts)

        findings_html += f'''
<div class="finding">
    <div class="finding-header">
        <div class="finding-num">F{str(i+1).zfill(2)}</div>
        <div class="finding-title-area">
            <div class="finding-title">{f.get("title", "Untitled")}</div>
            <div class="finding-meta">{meta_html}</div>
        </div>
        <div class="sev-badge" style="color:{color};background:{bg};border:1px solid {color}40">{sev.upper()}</div>
    </div>
    {desc_html}
    {attack_html}
    {impact_html}
    {rem_html}
    {evidence_html}
    <div class="finding-footer">{footer_html}</div>
</div>'''

    summary_html = ''
    if executive_summary:
        summary_html = f'''
<div class="section">
    <div class="section-title">// executive summary</div>
    <div class="summary-text">{executive_summary}</div>
</div>'''

    risk_cards = ''
    for s in SEV_ORDER:
        c = SEVERITY_COLORS[s]
        b = SEVERITY_BG[s]
        risk_cards += f'<div class="risk-card" style="color:{c};background:{b};border-color:{c}40"><div class="risk-num">{counts[s]}</div><div class="risk-label">{s}</div></div>'

    classification = project.get("classification") or "Confidential"

    return f'''<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
@page {{ size: A4; margin: 0; }}
html, body {{ height: 100%; }}
body {{ font-family: Arial, sans-serif; background: #fff; color: #111; font-size: 13px; line-height: 1.6; }}

.logo-img {{ height: 42px; }}
.logo-img-small {{ height: 22px; }}
.cover-logo-fallback {{ font-size: 24px; font-weight: 700; }}
.cover-logo-fallback span {{ color: #BB2649; }}

.cover {{ height: 297mm; width: 210mm; display: flex; flex-direction: column; justify-content: space-between; padding: 70px; background: #080808; color: #fff; page-break-after: always; }}
.cover-classification {{ align-self: flex-start; font-size: 10px; color: #BB2649; letter-spacing: 3px; text-transform: uppercase; border: 1px solid #BB264960; padding: 5px 14px; border-radius: 4px; margin-bottom: 50px; }}
.cover-main {{ flex: 1; display: flex; flex-direction: column; justify-content: center; }}
.cover-label {{ font-size: 11px; color: #BB2649; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 20px; }}
.cover-title {{ font-size: 46px; font-weight: 700; line-height: 1.1; margin-bottom: 18px; }}
.cover-for {{ font-size: 12px; color: #666; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 8px; }}
.cover-client {{ font-size: 20px; color: #ddd; font-weight: 500; }}
.cover-footer {{ display: flex; justify-content: space-between; align-items: flex-end; padding-top: 32px; border-top: 1px solid #1a1a1a; }}
.cover-meta {{ font-size: 11px; color: #555; line-height: 1.9; }}
.cover-meta b {{ color: #ccc; font-weight: 600; }}
.cover-by {{ font-size: 10px; color: #444; text-align: right; letter-spacing: 1px; }}

.index-table {{ width: 100%; border-collapse: collapse; }}
.index-table td {{ padding: 14px 16px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }}
.index-table td:first-child {{ width: 50px; color: #999; font-weight: 600; }}
.index-table td:last-child {{ font-weight: 500; color: #111; }}

.page {{ padding: 48px 60px; page-break-after: always; }}
.page-header {{ display: flex; justify-content: space-between; align-items: center; padding-bottom: 16px; border-bottom: 1px solid #f0f0f0; margin-bottom: 40px; }}
.page-logo {{ font-size: 16px; font-weight: 700; }}
.page-logo span {{ color: #BB2649; }}
.page-project {{ font-size: 10px; color: #999; }}

.section {{ margin-bottom: 48px; }}
.section-title {{ font-size: 10px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase; color: #BB2649; margin-bottom: 20px; }}

.risk-matrix {{ display: flex; gap: 8px; margin-bottom: 32px; }}
.risk-card {{ flex: 1; padding: 16px; border-radius: 6px; text-align: center; border: 1px solid; }}
.risk-num {{ font-size: 32px; font-weight: 700; line-height: 1; }}
.risk-label {{ font-size: 9px; letter-spacing: 2px; text-transform: uppercase; margin-top: 6px; }}

.summary-text {{ background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; font-size: 13px; color: #374151; line-height: 1.8; white-space: pre-wrap; }}

.finding {{ border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 24px; overflow: hidden; page-break-inside: avoid; }}
.finding-header {{ display: flex; align-items: flex-start; gap: 16px; padding: 20px; background: #fafafa; border-bottom: 1px solid #e5e7eb; }}
.finding-num {{ font-size: 11px; color: #999; padding-top: 3px; white-space: nowrap; }}
.finding-title-area {{ flex: 1; }}
.finding-title {{ font-size: 15px; font-weight: 600; color: #111; margin-bottom: 6px; }}
.finding-meta {{ display: flex; gap: 12px; flex-wrap: wrap; }}
.finding-meta span {{ font-size: 10px; color: #999; }}
.sev-badge {{ font-size: 9px; letter-spacing: 2px; text-transform: uppercase; padding: 4px 12px; border-radius: 4px; white-space: nowrap; font-weight: 600; }}
.finding-section {{ padding: 16px 20px; border-bottom: 1px solid #f0f0f0; }}
.finding-section.impact {{ background: #faf5ff; }}
.finding-section.remediation {{ background: #f0fdf4; }}
.finding-section.attack {{ background: #fff5f5; }}
.section-label {{ font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: #999; margin-bottom: 6px; font-weight: 500; }}
.finding-section.impact .section-label {{ color: #7c3aed; }}
.finding-section.remediation .section-label {{ color: #059669; }}
.finding-section.attack .section-label {{ color: #dc2626; }}
.section-text {{ font-size: 12px; color: #374151; line-height: 1.7; white-space: pre-wrap; }}
.finding-footer {{ padding: 12px 20px; display: flex; gap: 8px; flex-wrap: wrap; background: #fafafa; }}
.tag {{ font-size: 10px; color: #6b7280; background: #f3f4f6; border: 1px solid #e5e7eb; padding: 2px 8px; border-radius: 4px; }}

.info-table {{ width: 100%; border-collapse: collapse; }}
.info-table td {{ padding: 10px 16px; border-bottom: 1px solid #f0f0f0; font-size: 13px; }}
.info-table td:first-child {{ font-size: 10px; color: #999; letter-spacing: 1px; text-transform: uppercase; width: 160px; vertical-align: top; }}

.disclaimer-box {{ background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin-bottom: 24px; font-size: 12px; color: #4b5563; line-height: 1.8; }}
.disclaimer-title {{ font-size: 13px; font-weight: 700; color: #111; margin-bottom: 10px; }}
.signature-row {{ display: flex; justify-content: space-between; margin-top: 60px; padding-top: 20px; border-top: 1px solid #e5e7eb; }}
.signature-block {{ font-size: 11px; color: #6b7280; }}
.signature-block b {{ display: block; color: #111; font-size: 13px; margin-bottom: 4px; }}
</style>
</head>
<body>

<div class="cover">
    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        {logo_img_tag}
    </div>
    <div class="cover-classification">{classification}</div>
    <div class="cover-main">
        <div class="cover-label">// penetration test report</div>
        <div class="cover-title">{project.get("name", "Security Assessment")}</div>
        <div class="cover-for">For</div>
        <div class="cover-client">{project.get("client_name", "")}</div>
    </div>
    <div class="cover-footer">
        <div class="cover-meta">
            <b>Tester:</b> {project.get("tester_name") or "N/A"}<br>
            <b>Report Date:</b> {datetime.now().strftime("%d %B %Y")}
        </div>
        <div class="cover-by">Report by<br>RedScribe</div>
    </div>
</div>

<div class="page">
    <div class="page-header">
        {logo_img_tag_small}
        <div class="page-project">{project.get("name", "")}</div>
    </div>
    <div class="section">
        <div class="section-title">// engagement details</div>
        <table class="info-table">
            <tr><td>Project</td><td>{project.get("name", "N/A")}</td></tr>
            <tr><td>Client</td><td>{project.get("client_name", "N/A")}</td></tr>
            <tr><td>Classification</td><td>{classification}</td></tr>
            <tr><td>Tester</td><td>{project.get("tester_name") or "N/A"}</td></tr>
            <tr><td>Methodology</td><td>{project.get("methodology") or "N/A"}</td></tr>
            <tr><td>Scope</td><td>{project.get("scope", "N/A")}</td></tr>
            <tr><td>Engagement Period</td><td>{format_date(project.get("start_date"))} &ndash; {format_date(project.get("end_date"))}</td></tr>
            <tr><td>Report Date</td><td>{datetime.now().strftime("%d %B %Y")}</td></tr>
            <tr><td>Total Findings</td><td>{len(findings)}</td></tr>
        </table>
    </div>
</div>

<div class="page">
    <div class="page-header">
        {logo_img_tag_small}
        <div class="page-project">Index</div>
    </div>
    <div class="section">
        <div class="section-title">// index</div>
        <table class="index-table">
            <tr><td>1</td><td>Engagement Details</td></tr>
            <tr><td>2</td><td>Executive Summary</td></tr>
            <tr><td>3</td><td>Risk Overview</td></tr>
            <tr><td>4</td><td>Detailed Findings</td></tr>
            <tr><td>5</td><td>Confidentiality &amp; Usage Disclaimer</td></tr>
        </table>
    </div>
</div>

<div class="page">
    <div class="page-header">
        {logo_img_tag_small}
        <div class="page-project">{project.get("name", "")}</div>
    </div>
    {summary_html}
    <div class="section">
        <div class="section-title">// risk overview</div>
        <div class="risk-matrix">{risk_cards}</div>
    </div>
</div>

<div class="page">
    <div class="page-header">
        {logo_img_tag_small}
        <div class="page-project">Findings &mdash; {len(findings)} total</div>
    </div>
    <div class="section">
        <div class="section-title">// detailed findings</div>
        {findings_html}
    </div>
</div>

<div class="page" style="page-break-after: auto;">
    <div class="page-header">
        {logo_img_tag_small}
        <div class="page-project">Confidentiality</div>
    </div>
    <div class="section">
        <div class="section-title">// confidentiality &amp; usage</div>
        <div class="disclaimer-box">
            <div class="disclaimer-title">Client Confidentiality</div>
            This report contains sensitive security findings related to {project.get("client_name", "the client")} and is intended
            solely for the client and authorized stakeholders. The contents of this report must not be shared, distributed, or
            disclosed to any third party without prior written consent, except to the original development or vendor team
            responsible for remediation of the identified issues. Unauthorized disclosure of this report may expose the
            application to security risks and is strongly discouraged.
        </div>
        <div class="disclaimer-box">
            <div class="disclaimer-title">Tester Confidentiality Commitment</div>
            All testing activities were conducted in a controlled and ethical manner using credentials and access explicitly
            provided by the client. All data, credentials, and information obtained during the assessment have been used
            strictly for testing purposes, will not be stored, reused, or shared outside the scope of this engagement, and
            will not be disclosed to any unauthorized parties.
        </div>
        <div class="signature-row">
            <div class="signature-block"><b>{project.get("tester_name") or "Tester"}</b>Tested By</div>
            <div class="signature-block"><b>&nbsp;</b>Verified By</div>
        </div>
    </div>
</div>

</body>
</html>'''


async def generate_pdf(project_id: str, db: AsyncSession, executive_summary: str = '') -> bytes:
    from models.models import Project, Finding, Evidence
    from sqlalchemy.orm import selectinload

    proj_result = await db.execute(select(Project).where(Project.id == uuid.UUID(project_id)))
    project = proj_result.scalar_one_or_none()

    find_result = await db.execute(select(Finding).where(Finding.project_id == uuid.UUID(project_id)).options(selectinload(Finding.evidence_files)))
    findings = find_result.scalars().all()

    project_dict = {
        "name": project.name,
        "client_name": project.client_name,
        "scope": project.scope,
        "ai_provider": project.ai_provider,
        "tester_name": project.tester_name,
        "classification": project.classification,
        "methodology": project.methodology,
        "start_date": project.start_date,
        "end_date": project.end_date,
    }

    findings_list = [{
        "title": f.title,
        "severity": f.severity.value.lower() if f.severity else "info",
        "cvss_score": f.cvss_score,
        "cvss_vector": f.cvss_vector,
        "cwe": f.cwe,
        "owasp": f.owasp,
        "cve": f.cve,
        "description": f.description,
        "business_impact": f.business_impact,
        "remediation": f.remediation,
        "attack_scenario": f.attack_scenario,
        "affected_hosts": f.affected_hosts,
        "affected_ports": f.affected_ports,
        "source_tool": f.source_tool,
        "evidence_files": [{"file_path": e.file_path, "file_name": e.file_name, "caption": e.caption} for e in f.evidence_files],
    } for f in findings]

    html = build_html(project_dict, findings_list, executive_summary)
    pdf_bytes = HTML(string=html).write_pdf()
    return pdf_bytes
