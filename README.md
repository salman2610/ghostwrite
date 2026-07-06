<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=32&pause=1000&color=BB2649&center=true&vCenter=true&width=700&lines=RedScribe;AI-Powered+Pentest+Reporting;Raw+scans+%E2%86%92+Client+reports%2C+fast." alt="RedScribe" />

<br/>

**Turn raw pentest chaos into client-ready reports in minutes, not hours.**

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)

[![License](https://img.shields.io/badge/License-MIT-BB2649?style=flat-square)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Active_Development-22C55E?style=flat-square)]()
[![AI](https://img.shields.io/badge/AI-Gemini_%7C_Ollama-7B2FBE?style=flat-square)]()
[![Built by](https://img.shields.io/badge/Built_by-Pentester-BB2649?style=flat-square)]()

<br/>

[![Live Demo](https://img.shields.io/badge/🚀_LIVE_DEMO-redscribe--2291.vercel.app-BB2649?style=for-the-badge&logoColor=white)](https://redscribe-2291.vercel.app/)

</div>

<div align="center">

![](https://img.shields.io/badge/-‎-BB2649?style=flat-square) ![](https://img.shields.io/badge/-‎-CC0000?style=flat-square) ![](https://img.shields.io/badge/-‎-7B2FBE?style=flat-square) ![](https://img.shields.io/badge/-‎-3B82F6?style=flat-square) ![](https://img.shields.io/badge/-‎-22C55E?style=flat-square) ![](https://img.shields.io/badge/-‎-EAB308?style=flat-square)

</div>

---

## 🔴 What is RedScribe?

RedScribe is an **AI-powered pentest reporting platform** built by a pentester, for pentesters.

Upload your scan files → AI parses, deduplicates, and enriches every finding → export a professional PDF/DOCX report in minutes.

> *"The tool you wish existed when you started your first VAPT engagement."*

Most pentesters spend **30–40% of engagement time** writing reports. RedScribe cuts that to under an hour.

---

## ✨ Features

![](https://img.shields.io/badge/-‎-BB2649?style=flat-square&labelColor=BB2649)

<table>
<tr>
<td width="50%">

### 🔍 Smart Parsing
- **Nmap XML** — full service/OS/script detection
- **Burp Suite** — issues export with request/response
- **Nessus** — vulnerability scan results
- Nikto, SSLScan, ffuf, Nuclei — coming soon

</td>
<td width="50%">

### 🤖 AI Enrichment
- Business impact generation
- Remediation steps (specific & actionable)
- Attack scenario narratives
- CVSS score & vector suggestion
- CWE / OWASP mapping
- Executive summary generation

</td>
</tr>
<tr>
<td width="50%">

### 📄 Report Export
- Structured, multi-page PDF export (cover, index, risk overview, findings, confidentiality)
- DOCX (Word) export
- Severity heatmap & risk score
- Client-facing **share links** — no login required

</td>
<td width="50%">

### 🔐 Security & Collaboration
- JWT authentication
- Multi-user team accounts (orgs, roles, invite links)
- Role-based access: Admin / Tester / Client Viewer
- Per-user & per-org project isolation
- Self-hostable, air-gapped ready

</td>
</tr>
</table>

---

## 🧠 AI Provider Support

![](https://img.shields.io/badge/-‎-7B2FBE?style=flat-square&labelColor=7B2FBE)

RedScribe uses an abstracted AI provider layer, so swapping providers is a config change, not a rewrite:

| Provider | Model | Status |
|---|---|---|
| 🔵 Google Gemini | gemini-2.0-flash | ✅ Primary |
| 🦙 Ollama (Local) | llama3.2, mistral | ✅ Fallback — free, private, no limits |
| 🟣 Anthropic / 🟢 OpenAI / 🟠 Groq | — | 🔜 Planned via the same provider interface |

---

## 🚀 Quick Start

![](https://img.shields.io/badge/-‎-3B82F6?style=flat-square&labelColor=3B82F6)

> Just want to look around first? The frontend is live at **[redscribe-2291.vercel.app](https://redscribe-2291.vercel.app/)** — note the backend currently runs locally, so hosted login/API calls won't resolve until deployment is finished (see Roadmap).

### Docker (Recommended)

```bash
git clone https://github.com/salman2610/redscribe.git
cd redscribe
docker-compose up -d
```

Frontend → `http://localhost:3000`
Backend API → `http://localhost:8000/docs`

---

### Manual Setup

**Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm run build && npm start
```
> ⚠️ Use `npm run build && npm start` rather than `npm run dev` — Turbopack dev mode is significantly heavier on RAM (800MB–1.5GB vs ~200MB) and can be unstable on lower-memory machines.

---

## 🏗️ Architecture

![](https://img.shields.io/badge/-‎-22C55E?style=flat-square&labelColor=22C55E)

```
┌─────────────────────┐         ┌──────────────────────┐
│   Next.js Frontend  │ ◄──────► │   FastAPI Backend    │
│   (Port 3000)       │  REST   │   (Port 8000)        │
└─────────────────────┘         └──────────┬───────────┘
                                            │
                               ┌────────────▼───────────┐
                               │     PostgreSQL DB       │
                               └────────────┬───────────┘
                                            │
                    ┌───────────────────────▼──────────────────────┐
                    │              AI Provider Layer                │
                    │           Gemini (primary) │ Ollama            │
                    └──────────────────────────────────────────────┘
```

---

## 🔥 Workflow Features

![](https://img.shields.io/badge/-‎-EAB308?style=flat-square&labelColor=EAB308)

RedScribe is designed around a real offensive security workflow — not just scan uploading. Every feature below reflects how pentesters actually work.

### ✍️ Manual Findings

Scanner-independent. Add any finding by hand with full structure:

- Title, severity, CVSS score & vector
- CWE / OWASP category / CVE
- Affected hosts & ports
- Description, evidence, remediation, attack scenario
- **AI Rewrite** buttons (Technical / Executive / Compliance / Concise) beside key fields

> No tool detected it? Add it manually. RedScribe never limits you to what scanners find.

---

### 🔎 Finding Detail Modal

Click any finding and get the full picture in one view — edit inline, upload evidence, trigger AI rewrite, and delete, all without leaving the page.

---

### 📎 Evidence Upload System

Attach screenshots and files directly to a finding. Evidence is stored server-side and embedded automatically into the exported PDF — not left in a folder on your desktop.

---

### 👁️ Live Report Preview

Split-screen report editor at `/projects/[id]/preview`:

```
┌──────────────────────┬──────────────────────┐
│   Findings List /    │   Live Report Preview │
│   Editor Panel        │                       │
│  [Edit findings]  ──►│  [See output live]    │
└──────────────────────┴──────────────────────┘
```

What you edit appears formatted in the preview instantly — no more "export to see how it looks."

---

### 📋 Finding Templates

20+ pre-built templates (SQLi, XSS, CSRF, RCE, SSRF, Auth Bypass, IDOR, and more) with a searchable gallery. Select a template, fields pre-fill, edit what's specific, done.

---

### 📊 Severity Heatmap & Risk Score

Auto-generated severity distribution chart and an overall risk score calculated from CVSS across all findings, shown on the project page and carried into the exported report.

---

### 🖥️ Asset Management

Track hostname, IP, OS, open ports, and services per asset — populated from scan imports or entered manually.

---

### ⛓️ Attack Chain Builder

Visually chain findings into a narrative attack path with per-step severity and notes:

```
Weak Password Policy → Admin Panel Access → IDOR in User API → Sensitive Data Exposure
```

---

### 📁 Engagement Metadata

Client name, tester name(s), classification, methodology, scope, and start/end dates — the details that turn a finding list into a real client deliverable.

---

### ↕️ Reorder Findings

Drag-and-drop reordering (via `@dnd-kit`) so your report tells the story you want, not just a CVSS-sorted list. Order persists to the database and reflects instantly in the live preview.

---

### 🎨 AI Rewrite Modes

One finding, four audiences — **Technical**, **Executive**, **Compliance**, **Concise** — generated on demand for Description, Business Impact, and Remediation fields.

---

### 👥 Team Accounts & Collaboration

Multi-user organizations with role-based access:

| Role | Access |
|---|---|
| **Admin** | Full control — manage members, generate invites, all projects |
| **Tester** | Create and edit findings/projects within the org |
| **Client Viewer** | Read-only access to shared projects |

- Token-based invite links (`/join?token=...`) with configurable expiry
- Workspace switcher for users belonging to multiple orgs
- Project visibility: private (owner only) or org-shared

---

### 🔗 Client-Facing Share Links

Generate an unguessable, no-login-required link to a project's report:

- Clean, print-style read-only web view (`/share/[token]`)
- One-click PDF and DOCX download straight from the shared page
- Revocable at any time; optional expiry per link
- Nothing to install or explain to the client — just send the link

---

## 📁 Project Structure

![](https://img.shields.io/badge/-‎-CC0000?style=flat-square&labelColor=CC0000)

```
redscribe/
├── backend/
│   ├── main.py                 # FastAPI app — all routers registered here
│   ├── models/
│   │   ├── models.py           # SQLAlchemy models (incl. Organization, OrgMember, OrgInvite, ReportShare)
│   │   └── database.py         # DB engine, get_db, create_tables
│   ├── routers/
│   │   ├── auth.py             # JWT auth
│   │   ├── projects.py         # Project CRUD — org-aware
│   │   ├── findings.py         # Findings CRUD + reorder
│   │   ├── evidence.py         # Evidence upload/list/delete
│   │   ├── templates.py        # Finding templates
│   │   ├── uploads.py          # Nmap / Burp / Nessus parsers
│   │   ├── reports.py          # PDF / DOCX export
│   │   ├── ai.py                # Enrich, executive summary, rewrite, improve
│   │   ├── assets.py            # Asset management
│   │   ├── attack_chains.py     # Attack chain builder
│   │   ├── organizations.py     # Org management, members, invites
│   │   └── share.py             # Client-facing report share links
│   ├── exporters/
│   │   ├── pdf.py               # WeasyPrint — cover, index, risk overview, findings, confidentiality
│   │   └── docx.py              # DOCX generator
│   ├── providers/
│   │   ├── base.py
│   │   ├── gemini.py            # Primary AI provider
│   │   └── ollama.py            # Local fallback
│   └── seeds/
│       └── templates.py         # 20+ pre-built vuln templates
│
└── frontend/
    └── app/
        ├── login/ register/     # Auth pages
        ├── dashboard/            # Project list
        ├── projects/[id]/        # Project detail + live preview
        ├── settings/team/        # Org/team management
        ├── join/                 # Invite acceptance page
        ├── share/[token]/        # Public, no-login report view
        └── lib/api.ts             # Axios API client
```

---

## 🗺️ Roadmap

![](https://img.shields.io/badge/-‎-BB2649?style=flat-square&labelColor=BB2649)

### Core Platform
- [x] JWT Authentication
- [x] Project Management
- [x] Findings CRUD
- [x] Nmap XML Parser
- [x] Burp Suite Parser
- [x] Nessus Parser
- [x] AI Enrichment (Gemini + Ollama)
- [x] Executive Summary Generation
- [x] Project Dashboard UI
- [x] Findings Detail UI with severity coding

### Workflow Features
- [x] Manual Finding Creation
- [x] Finding Detail Modal with full context
- [x] Evidence Upload System
- [x] Live Report Preview (split-screen editor)
- [x] Finding Templates Library (20+)
- [x] Engagement Metadata
- [x] Drag-and-drop Finding Reorder
- [x] Asset Management
- [x] Attack Chain Builder
- [x] AI Rewrite Modes (Technical / Executive / Compliance / Concise)
- [ ] AI Rewrite buttons on the *create* finding form (currently edit-modal only)
- [ ] Screenshot Annotation (arrows, highlights, blur/redact)

### Export & Reporting
- [x] PDF Export (structured: cover, index, risk overview, findings, confidentiality)
- [x] DOCX Export
- [x] Severity Heatmap & Risk Score
- [x] Client-facing Share Links (PDF/DOCX download, public view)
- [ ] DOCX export parity with new PDF structure (cover/index/confidentiality)
- [ ] Report Themes (Offensive Red, Executive White, Enterprise Blue, Minimal Dark)
- [ ] Custom Branding (logo, colors)

### Collaboration
- [x] Multi-user Team Accounts (orgs, roles, invite links)
- [x] Role-based Access Control (Admin / Tester / Client Viewer)
- [ ] Project status / lifecycle (draft → active → in_review → finalized → delivered)

### Extended Parser Support
- [ ] Nikto Parser
- [ ] SSLScan Parser
- [ ] Nuclei Parser
- [ ] ffuf Parser
- [ ] OpenVAS / Amass / WhatWeb

### Platform
- [ ] Public backend deployment (currently local-only)
- [ ] Onboarding flow for first-time users
- [ ] Global search (findings/projects by CVE, CWE, host, keyword)
- [ ] Stripe Billing

---

## 🛠️ API Reference

![](https://img.shields.io/badge/-‎-3B82F6?style=flat-square&labelColor=3B82F6)

Full interactive docs at `http://localhost:8000/docs` when running locally.

```
Auth:
POST   /auth/login                          Login
POST   /auth/register                       Register

Projects:
GET    /projects/                           List owned + org-shared projects
POST   /projects/                           Create project
GET    /projects/{id}                       Get project
PUT    /projects/{id}                       Update project
DELETE /projects/{id}                       Delete project

Findings:
GET    /findings/project/{project_id}                 List findings (ordered)
POST   /findings/project/{project_id}                 Create finding
PUT    /findings/{id}                                  Update finding
DELETE /findings/{id}                                  Delete finding
POST   /findings/project/{project_id}/reorder          Reorder findings

Evidence:
GET    /evidence/findings/{finding_id}      List evidence
POST   /evidence/findings/{finding_id}      Upload evidence
DELETE /evidence/{id}                       Delete evidence

Templates:
GET    /templates/                          List templates
POST   /templates/                          Create template
DELETE /templates/{id}                      Delete template

Reports:
POST   /reports/pdf/{project_id}            Export PDF
GET    /reports/docx/{project_id}           Export DOCX

Uploads:
POST   /uploads/nmap/{project_id}           Upload Nmap XML
POST   /uploads/burp/{project_id}           Upload Burp XML
POST   /uploads/nessus/{project_id}         Upload Nessus scan

AI:
POST   /ai/enrich/{finding_id}              AI enrich single finding
POST   /ai/enrich-all/{project_id}          Enrich all findings
POST   /ai/executive-summary/{project_id}   Generate executive summary
POST   /ai/rewrite                          Rewrite text in chosen tone
POST   /ai/improve                          AI improve single field

Assets:
GET    /assets/project/{project_id}         List assets
POST   /assets/project/{project_id}         Create asset
DELETE /assets/{id}                          Delete asset

Attack Chains:
GET    /attack-chains/project/{project_id}   List attack chains
POST   /attack-chains/project/{project_id}   Create attack chain
PUT    /attack-chains/{id}                    Update attack chain
DELETE /attack-chains/{id}                    Delete attack chain

Organizations & Team:
GET    /orgs/me                              List my orgs with roles
POST   /orgs/                                Create org
GET    /orgs/{org_id}/members                 List members
DELETE /orgs/{org_id}/members/{user_id}       Remove member
PUT    /orgs/{org_id}/members/{user_id}/role  Update member role
POST   /orgs/{org_id}/invites                  Create invite link
GET    /orgs/{org_id}/invites                  List invites
DELETE /orgs/invites/{token}                   Revoke invite
POST   /orgs/invites/accept                    Accept invite

Client Share Links:
POST   /projects/{project_id}/share           Create share link
GET    /projects/{project_id}/shares          List share links
DELETE /shares/{share_id}                      Revoke share link
GET    /share/{token}                          Public: view shared report (no auth)
POST   /share/{token}/pdf                      Public: download PDF (no auth)
GET    /share/{token}/docx                     Public: download DOCX (no auth)
```

---

## 🤝 Contributing

Contributions welcome! Open an issue before submitting a PR.

```bash
git checkout -b feature/your-feature
git commit -m "feat: add your feature"
git push origin feature/your-feature
```

---

## 👤 Author

Built by **[Salmanul Faris P](https://github.com/salman2610)** — Cybersecurity Engineer & Penetration Tester (CPT)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/p-salmanul-faris-68b733249/)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-BB2649?style=flat-square&logo=githubpages)](https://salman2610.github.io)
[![Instagram](https://img.shields.io/badge/Instagram-Follow-E4405F?style=flat-square&logo=instagram)](https://www.instagram.com/salmanulfaris26)

---

## 📜 License

MIT License — use it, fork it, build on it.

---

<div align="center">

⭐ **Star this repo if you find it useful** — it helps more people discover it!

*RedScribe — Built by a pentester. For pentesters.*

</div>
