from docx import Document
from docx.shared import Inches, Pt, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
import uuid
import os

SEVERITY_COLORS = {
    'critical': (239, 68, 68),      # #ef4444
    'high': (249, 115, 22),          # #f97316
    'medium': (234, 179, 8),         # #eab308
    'low': (59, 130, 246),           # #3b82f6
    'info': (107, 114, 128),         # #6b7280
}

SEVERITY_BG = {
    'critical': "fef2f2",
    'high': "fff7ed",
    'medium': "fefce8",
    'low': "eff6ff",
    'info': "f9fafb",
}

RED_SCRIBE_RED = RGBColor(0xBB, 0x26, 0x49)   # #BB2649
INK = RGBColor(0x11, 0x11, 0x11)              # #111
GRAY_TEXT = RGBColor(0x37, 0x41, 0x51)        # #374151
LABEL_GRAY = RGBColor(0x99, 0x99, 0x99)       # #999
MUTED = RGBColor(0x66, 0x66, 0x66)            # #666

SECTION_LABEL_COLORS = {
    'description': RGBColor(0x99, 0x99, 0x99),
    'attack': RGBColor(0xDC, 0x26, 0x26),      # red
    'impact': RGBColor(0x7C, 0x3A, 0xED),      # purple
    'remediation': RGBColor(0x05, 0x96, 0x69),  # green
}

SECTION_BG = {
    'description': "ffffff",
    'attack': "fff5f5",
    'impact': "faf5ff",
    'remediation': "f0fdf4",
}

SEV_ORDER = ['critical', 'high', 'medium', 'low', 'info']

LOGO_PATH = os.path.join(os.path.dirname(__file__), "..", "assets", "logo.png")


def get_sev_index(sev):
    try:
        return SEV_ORDER.index(sev.lower() if sev else 'info')
    except ValueError:
        return 99


def format_date(d):
    if not d:
        return 'N/A'
    if isinstance(d, str):
        try:
            d = datetime.fromisoformat(d)
        except Exception:
            return d
    return d.strftime('%d %B %Y')


def shade_cell(cell, fill_hex):
    """Add a solid background color to a table cell."""
    tcPr = cell._element.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)


def strip_cell_borders(cell):
    tcPr = cell._element.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    for name in ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']:
        border = OxmlElement(f'w:{name}')
        border.set(qn('w:val'), 'none')
        border.set(qn('w:sz'), '0')
        border.set(qn('w:space'), '0')
        border.set(qn('w:color'), 'auto')
        tcBorders.append(border)
    tcPr.append(tcBorders)


def set_cell_borders(cell, color="e5e7eb", sz=4, sides=('top', 'left', 'bottom', 'right')):
    tcPr = cell._element.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    for name in sides:
        border = OxmlElement(f'w:{name}')
        border.set(qn('w:val'), 'single')
        border.set(qn('w:sz'), str(sz))
        border.set(qn('w:space'), '0')
        border.set(qn('w:color'), color)
        tcBorders.append(border)
    tcPr.append(tcBorders)


def set_table_width_full(table, width_emu):
    table.autofit = False
    tbl = table._element
    tblPr = tbl.tblPr
    tblW = OxmlElement('w:tblW')
    tblW.set(qn('w:w'), str(int(width_emu / Emu(1) * 20)))  # placeholder, overridden below
    for row in table.rows:
        for cell in row.cells:
            cell.width = width_emu


def add_cell_paragraph(cell, text='', size=11, bold=False, color=None, italic=False, align=None, space_before=0, space_after=0, left_indent=None):
    para = cell.paragraphs[0] if not cell.paragraphs[0].runs and cell.paragraphs[0].text == '' else cell.add_paragraph()
    if text:
        run = para.add_run(text)
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.italic = italic
        if color is not None:
            run.font.color.rgb = color
    para.paragraph_format.space_before = Pt(space_before)
    para.paragraph_format.space_after = Pt(space_after)
    if left_indent is not None:
        para.paragraph_format.left_indent = Inches(left_indent)
    if align is not None:
        para.alignment = align
    return para


def add_page_header(doc, project_label):
    """Small logo + section label row, mirrors the .page-header in pdf.py"""
    table = doc.add_table(rows=1, cols=2)
    table.autofit = True
    cell_logo, cell_label = table.rows[0].cells
    strip_cell_borders(cell_logo)
    strip_cell_borders(cell_label)

    logo_para = cell_logo.paragraphs[0]
    if os.path.exists(LOGO_PATH):
        run = logo_para.add_run()
        try:
            run.add_picture(LOGO_PATH, height=Pt(16))
        except Exception:
            r1 = logo_para.add_run("Red")
            r1.font.size = Pt(12)
            r1.font.bold = True
            r2 = logo_para.add_run("Scribe")
            r2.font.size = Pt(12)
            r2.font.bold = True
            r2.font.color.rgb = RED_SCRIBE_RED
    else:
        r1 = logo_para.add_run("Red")
        r1.font.size = Pt(12)
        r1.font.bold = True
        r2 = logo_para.add_run("Scribe")
        r2.font.size = Pt(12)
        r2.font.bold = True
        r2.font.color.rgb = RED_SCRIBE_RED

    label_para = cell_label.paragraphs[0]
    label_para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    label_run = label_para.add_run(project_label)
    label_run.font.size = Pt(9)
    label_run.font.color.rgb = LABEL_GRAY

    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    # thin rule under the header
    rule_p = doc.add_paragraph()
    rule_p.paragraph_format.space_after = Pt(20)
    pPr = rule_p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '4')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), 'f0f0f0')
    pBdr.append(bottom)
    pPr.append(pBdr)


def add_section_title(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(16)
    run = p.add_run(f"// {text}")
    run.font.size = Pt(9)
    run.font.bold = True
    run.font.color.rgb = RED_SCRIBE_RED


# ---------------------------------------------------------------------------
# 1. COVER PAGE
# ---------------------------------------------------------------------------

def add_cover_page(doc, project):
    """Minimal cover: logo, classification, title, client, tester/date footer."""
    section = doc.sections[0]
    page_w = section.page_width - section.left_margin - section.right_margin

    outer = doc.add_table(rows=1, cols=1)
    outer.autofit = False
    cell = outer.rows[0].cells[0]
    cell.width = page_w
    shade_cell(cell, "080808")
    strip_cell_borders(cell)

    # Force enough vertical room by padding with spacer paragraphs.
    cell.paragraphs[0].paragraph_format.space_before = Pt(24)

    # Logo row
    logo_para = cell.paragraphs[0]
    if os.path.exists(LOGO_PATH):
        run = logo_para.add_run()
        try:
            run.add_picture(LOGO_PATH, height=Pt(26))
        except Exception:
            r1 = logo_para.add_run("Red")
            r1.font.size = Pt(20)
            r1.font.bold = True
            r1.font.color.rgb = RGBColor(255, 255, 255)
            r2 = logo_para.add_run("Scribe")
            r2.font.size = Pt(20)
            r2.font.bold = True
            r2.font.color.rgb = RED_SCRIBE_RED
    else:
        r1 = logo_para.add_run("Red")
        r1.font.size = Pt(20)
        r1.font.bold = True
        r1.font.color.rgb = RGBColor(255, 255, 255)
        r2 = logo_para.add_run("Scribe")
        r2.font.size = Pt(20)
        r2.font.bold = True
        r2.font.color.rgb = RED_SCRIBE_RED

    # Classification badge
    classification = project.get("classification") or "Confidential"
    class_para = cell.add_paragraph()
    class_para.paragraph_format.space_before = Pt(50)
    class_para.paragraph_format.space_after = Pt(40)
    class_run = class_para.add_run(f"  {classification.upper()}  ")
    class_run.font.size = Pt(9)
    class_run.font.color.rgb = RED_SCRIBE_RED
    class_run.font.bold = True

    # Label
    label_para = cell.add_paragraph()
    label_para.paragraph_format.space_after = Pt(14)
    label_run = label_para.add_run("// PENETRATION TEST REPORT")
    label_run.font.size = Pt(10)
    label_run.font.color.rgb = RED_SCRIBE_RED

    # Title
    title_para = cell.add_paragraph()
    title_para.paragraph_format.space_after = Pt(20)
    title_run = title_para.add_run(project.get("name", "Security Assessment"))
    title_run.font.size = Pt(34)
    title_run.font.bold = True
    title_run.font.color.rgb = RGBColor(255, 255, 255)

    # For / client
    for_para = cell.add_paragraph()
    for_para.paragraph_format.space_after = Pt(4)
    for_run = for_para.add_run("FOR")
    for_run.font.size = Pt(9)
    for_run.font.color.rgb = RGBColor(102, 102, 102)

    client_para = cell.add_paragraph()
    client_para.paragraph_format.space_after = Pt(120)
    client_run = client_para.add_run(project.get("client_name", ""))
    client_run.font.size = Pt(16)
    client_run.font.color.rgb = RGBColor(221, 221, 221)

    # Footer: tester / date  +  "Report by RedScribe"
    footer_table = cell.add_table(1, 2)
    footer_table.autofit = True
    fc1, fc2 = footer_table.rows[0].cells
    strip_cell_borders(fc1)
    strip_cell_borders(fc2)
    shade_cell(fc1, "080808")
    shade_cell(fc2, "080808")

    p1 = fc1.paragraphs[0]
    r = p1.add_run(f"Tester: {project.get('tester_name') or 'N/A'}\n")
    r.font.size = Pt(9)
    r.font.color.rgb = RGBColor(150, 150, 150)
    r2 = p1.add_run(f"Report Date: {datetime.now().strftime('%d %B %Y')}")
    r2.font.size = Pt(9)
    r2.font.color.rgb = RGBColor(150, 150, 150)

    p2 = fc2.paragraphs[0]
    p2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r3 = p2.add_run("Report by\nRedScribe")
    r3.font.size = Pt(8)
    r3.font.color.rgb = RGBColor(68, 68, 68)

    doc.add_page_break()


# ---------------------------------------------------------------------------
# 2. ENGAGEMENT DETAILS
# ---------------------------------------------------------------------------

def add_engagement_page(doc, project, findings):
    add_page_header(doc, project.get("name", ""))
    add_section_title(doc, "engagement details")

    rows = [
        ("Project", project.get("name", "N/A")),
        ("Client", project.get("client_name", "N/A")),
        ("Classification", project.get("classification") or "Confidential"),
        ("Tester", project.get("tester_name") or "N/A"),
        ("Methodology", project.get("methodology") or "N/A"),
        ("Scope", project.get("scope") or "N/A"),
        ("Engagement Period", f'{format_date(project.get("start_date"))} \u2013 {format_date(project.get("end_date"))}'),
        ("Report Date", datetime.now().strftime("%d %B %Y")),
        ("Total Findings", str(len(findings))),
    ]

    table = doc.add_table(rows=len(rows), cols=2)
    table.autofit = True
    for i, (label, value) in enumerate(rows):
        label_cell, value_cell = table.rows[i].cells
        set_cell_borders(label_cell, color="f0f0f0", sz=4, sides=('bottom',))
        set_cell_borders(value_cell, color="f0f0f0", sz=4, sides=('bottom',))
        lp = label_cell.paragraphs[0]
        lr = lp.add_run(label.upper())
        lr.font.size = Pt(8)
        lr.font.color.rgb = LABEL_GRAY
        lp.paragraph_format.space_before = Pt(6)
        lp.paragraph_format.space_after = Pt(6)

        vp = value_cell.paragraphs[0]
        vr = vp.add_run(value)
        vr.font.size = Pt(11)
        vr.font.color.rgb = INK
        vp.paragraph_format.space_before = Pt(6)
        vp.paragraph_format.space_after = Pt(6)

    doc.add_page_break()


# ---------------------------------------------------------------------------
# 3. INDEX
# ---------------------------------------------------------------------------

def add_index_page(doc, project):
    add_page_header(doc, "Index")
    add_section_title(doc, "index")

    items = [
        ("1", "Engagement Details"),
        ("2", "Executive Summary"),
        ("3", "Risk Overview"),
        ("4", "Detailed Findings"),
        ("5", "Confidentiality & Usage Disclaimer"),
    ]
    table = doc.add_table(rows=len(items), cols=2)
    table.autofit = True
    for i, (num, label) in enumerate(items):
        num_cell, label_cell = table.rows[i].cells
        set_cell_borders(num_cell, color="f0f0f0", sz=4, sides=('bottom',))
        set_cell_borders(label_cell, color="f0f0f0", sz=4, sides=('bottom',))
        np = num_cell.paragraphs[0]
        nr = np.add_run(num)
        nr.font.size = Pt(11)
        nr.font.bold = True
        nr.font.color.rgb = LABEL_GRAY
        np.paragraph_format.space_before = Pt(8)
        np.paragraph_format.space_after = Pt(8)

        lp = label_cell.paragraphs[0]
        lr = lp.add_run(label)
        lr.font.size = Pt(12)
        lr.font.color.rgb = INK
        lp.paragraph_format.space_before = Pt(8)
        lp.paragraph_format.space_after = Pt(8)

    doc.add_page_break()


# ---------------------------------------------------------------------------
# 4. EXECUTIVE SUMMARY + RISK OVERVIEW (shared page)
# ---------------------------------------------------------------------------

def add_summary_risk_page(doc, project, findings, executive_summary=''):
    add_page_header(doc, project.get("name", ""))

    if executive_summary:
        add_section_title(doc, "executive summary")
        box = doc.add_table(rows=1, cols=1)
        box.autofit = True
        cell = box.rows[0].cells[0]
        shade_cell(cell, "f9fafb")
        set_cell_borders(cell, color="e5e7eb", sz=4)
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(10)
        run = p.add_run(executive_summary)
        run.font.size = Pt(11)
        run.font.color.rgb = GRAY_TEXT
        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    add_section_title(doc, "risk overview")
    counts = {s: sum(1 for f in findings if (f.get('severity') or 'info').lower() == s) for s in SEV_ORDER}

    risk_table = doc.add_table(rows=2, cols=len(SEV_ORDER))
    risk_table.autofit = True
    for i, sev in enumerate(SEV_ORDER):
        count_cell = risk_table.rows[0].cells[i]
        label_cell = risk_table.rows[1].cells[i]
        bg = SEVERITY_BG[sev]
        shade_cell(count_cell, bg)
        shade_cell(label_cell, bg)
        set_cell_borders(count_cell, color=SEVERITY_BG[sev], sz=4)
        set_cell_borders(label_cell, color=SEVERITY_BG[sev], sz=4)

        cp = count_cell.paragraphs[0]
        cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cp.paragraph_format.space_before = Pt(10)
        cr = cp.add_run(str(counts[sev]))
        cr.font.size = Pt(24)
        cr.font.bold = True
        cr.font.color.rgb = RGBColor(*SEVERITY_COLORS[sev])

        lp = label_cell.paragraphs[0]
        lp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        lp.paragraph_format.space_after = Pt(10)
        lr = lp.add_run(sev.upper())
        lr.font.size = Pt(8)
        lr.font.bold = True
        lr.font.color.rgb = RGBColor(*SEVERITY_COLORS[sev])

    doc.add_page_break()


# ---------------------------------------------------------------------------
# 5. DETAILED FINDINGS (card style)
# ---------------------------------------------------------------------------

def add_finding_section(card_cell, label, text, kind):
    """A colored sub-section (description/attack/impact/remediation) inside a finding card."""
    wrap = card_cell.add_table(rows=1, cols=1)
    wrap.autofit = True
    inner = wrap.rows[0].cells[0]
    shade_cell(inner, SECTION_BG[kind])
    set_cell_borders(inner, color="f0f0f0", sz=4, sides=('bottom',))

    label_p = inner.paragraphs[0]
    label_p.paragraph_format.space_before = Pt(8)
    label_p.paragraph_format.space_after = Pt(4)
    label_run = label_p.add_run(label.upper())
    label_run.font.size = Pt(7.5)
    label_run.font.bold = True
    label_run.font.color.rgb = SECTION_LABEL_COLORS[kind]

    text_p = inner.add_paragraph()
    text_p.paragraph_format.space_after = Pt(8)
    text_run = text_p.add_run(text)
    text_run.font.size = Pt(10.5)
    text_run.font.color.rgb = GRAY_TEXT


def add_findings_page(doc, findings, upload_dir=None):
    add_page_header(doc, f"Findings \u2014 {len(findings)} total")
    add_section_title(doc, "detailed findings")

    sorted_findings = sorted(findings, key=lambda x: get_sev_index(x.get('severity', 'info')))

    for i, f in enumerate(sorted_findings):
        sev = (f.get('severity') or 'info').lower()
        color = RGBColor(*SEVERITY_COLORS.get(sev, SEVERITY_COLORS['info']))

        # Outer card table (1 col) so each finding renders as a bordered block.
        card = doc.add_table(rows=1, cols=1)
        card.autofit = True
        card_cell = card.rows[0].cells[0]
        set_cell_borders(card_cell, color="e5e7eb", sz=6)

        # --- Header row: number/title/meta on the left, severity badge on the right ---
        header_table = card_cell.add_table(rows=1, cols=2)
        header_table.autofit = True
        htitle_cell, hbadge_cell = header_table.rows[0].cells
        shade_cell(htitle_cell, "fafafa")
        shade_cell(hbadge_cell, "fafafa")
        set_cell_borders(htitle_cell, color="e5e7eb", sz=4, sides=('bottom',))
        set_cell_borders(hbadge_cell, color="e5e7eb", sz=4, sides=('bottom',))

        title_p = htitle_cell.paragraphs[0]
        title_p.paragraph_format.space_before = Pt(10)
        num_run = title_p.add_run(f"F{str(i+1).zfill(2)}  ")
        num_run.font.size = Pt(10)
        num_run.font.color.rgb = LABEL_GRAY
        title_run = title_p.add_run(f.get('title', 'Untitled'))
        title_run.font.size = Pt(13)
        title_run.font.bold = True
        title_run.font.color.rgb = INK

        meta_parts = []
        if f.get('cvss_score') is not None:
            meta_parts.append(f"CVSS {f['cvss_score']}")
        if f.get('cwe'):
            meta_parts.append(f['cwe'])
        if f.get('owasp'):
            meta_parts.append(f['owasp'])
        if f.get('cve'):
            meta_parts.append(f['cve'])
        if f.get('source_tool'):
            meta_parts.append(f"via {f['source_tool']}")
        if meta_parts:
            meta_p = htitle_cell.add_paragraph()
            meta_p.paragraph_format.space_after = Pt(10)
            meta_run = meta_p.add_run("   ".join(meta_parts))
            meta_run.font.size = Pt(8.5)
            meta_run.font.color.rgb = LABEL_GRAY

        badge_p = hbadge_cell.paragraphs[0]
        badge_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        badge_p.paragraph_format.space_before = Pt(10)
        badge_p.paragraph_format.space_after = Pt(10)
        badge_run = badge_p.add_run(f" {sev.upper()} ")
        badge_run.font.size = Pt(8)
        badge_run.font.bold = True
        badge_run.font.color.rgb = color

        # --- Body sections ---
        if f.get('description'):
            add_finding_section(card_cell, "Description", f['description'], 'description')
        if f.get('attack_scenario'):
            add_finding_section(card_cell, "Attack Scenario", f['attack_scenario'], 'attack')
        if f.get('business_impact'):
            add_finding_section(card_cell, "Business Impact", f['business_impact'], 'impact')
        if f.get('remediation'):
            add_finding_section(card_cell, "Recommendation", f['remediation'], 'remediation')

        # --- Evidence images ---
        for ev in f.get("evidence_files", []) or []:
            if not upload_dir:
                continue
            fp = os.path.join(upload_dir, ev["file_path"])
            if os.path.exists(fp) and ev["file_name"].lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".webp")):
                ev_wrap = card_cell.add_table(rows=1, cols=1)
                ev_cell = ev_wrap.rows[0].cells[0]
                set_cell_borders(ev_cell, color="f0f0f0", sz=4, sides=('bottom',))
                label_p = ev_cell.paragraphs[0]
                label_p.paragraph_format.space_before = Pt(8)
                label_run = label_p.add_run("EVIDENCE")
                label_run.font.size = Pt(7.5)
                label_run.font.bold = True
                label_run.font.color.rgb = LABEL_GRAY
                img_p = ev_cell.add_paragraph()
                img_run = img_p.add_run()
                try:
                    img_run.add_picture(fp, width=Inches(5.5))
                except Exception:
                    pass
                caption = ev.get("caption") or ev["file_name"]
                cap_p = ev_cell.add_paragraph()
                cap_p.paragraph_format.space_after = Pt(8)
                cap_run = cap_p.add_run(caption)
                cap_run.font.size = Pt(8)
                cap_run.font.color.rgb = LABEL_GRAY

        # --- Footer tags ---
        affected = ', '.join(f.get('affected_hosts') or [])
        ports = ', '.join(str(p) for p in (f.get('affected_ports') or []))
        tags = []
        if affected:
            tags.append(f"Host: {affected}")
        if ports:
            tags.append(f"Port {ports}")
        if f.get('cvss_vector'):
            tags.append(f['cvss_vector'])
        if tags:
            footer_wrap = card_cell.add_table(rows=1, cols=1)
            footer_cell = footer_wrap.rows[0].cells[0]
            shade_cell(footer_cell, "fafafa")
            fp = footer_cell.paragraphs[0]
            fp.paragraph_format.space_before = Pt(8)
            fp.paragraph_format.space_after = Pt(8)
            fr = fp.add_run("   ".join(tags))
            fr.font.size = Pt(8.5)
            fr.font.color.rgb = MUTED

        doc.add_paragraph().paragraph_format.space_after = Pt(14)

    doc.add_page_break()


# ---------------------------------------------------------------------------
# 6. CONFIDENTIALITY & USAGE
# ---------------------------------------------------------------------------

def add_confidentiality_page(doc, project):
    add_page_header(doc, "Confidentiality")
    add_section_title(doc, "confidentiality & usage")

    client_name = project.get("client_name") or "the client"

    def disclaimer_box(title, body):
        wrap = doc.add_table(rows=1, cols=1)
        wrap.autofit = True
        cell = wrap.rows[0].cells[0]
        shade_cell(cell, "f9fafb")
        set_cell_borders(cell, color="e5e7eb", sz=4)
        tp = cell.paragraphs[0]
        tp.paragraph_format.space_before = Pt(12)
        tp.paragraph_format.space_after = Pt(6)
        tr = tp.add_run(title)
        tr.font.size = Pt(11)
        tr.font.bold = True
        tr.font.color.rgb = INK

        bp = cell.add_paragraph()
        bp.paragraph_format.space_after = Pt(12)
        br = bp.add_run(body)
        br.font.size = Pt(10)
        br.font.color.rgb = GRAY_TEXT
        doc.add_paragraph().paragraph_format.space_after = Pt(6)

    disclaimer_box(
        "Client Confidentiality",
        f"This report contains sensitive security findings related to {client_name} and is intended "
        "solely for the client and authorized stakeholders. The contents of this report must not be shared, "
        "distributed, or disclosed to any third party without prior written consent, except to the original "
        "development or vendor team responsible for remediation of the identified issues. Unauthorized "
        "disclosure of this report may expose the application to security risks and is strongly discouraged."
    )

    disclaimer_box(
        "Tester Confidentiality Commitment",
        "All testing activities were conducted in a controlled and ethical manner using credentials and access "
        "explicitly provided by the client. All data, credentials, and information obtained during the "
        "assessment have been used strictly for testing purposes, will not be stored, reused, or shared outside "
        "the scope of this engagement, and will not be disclosed to any unauthorized parties."
    )

    sig_table = doc.add_table(rows=2, cols=2)
    sig_table.autofit = True
    for c in sig_table.rows[0].cells:
        set_cell_borders(c, color="e5e7eb", sz=4, sides=('top',))

    tested_name_p = sig_table.rows[0].cells[0].paragraphs[0]
    tested_name_p.paragraph_format.space_before = Pt(14)
    r = tested_name_p.add_run(project.get("tester_name") or "Tester")
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = INK
    tested_label_p = sig_table.rows[1].cells[0].paragraphs[0]
    r2 = tested_label_p.add_run("Tested By")
    r2.font.size = Pt(9)
    r2.font.color.rgb = MUTED

    verified_name_p = sig_table.rows[0].cells[1].paragraphs[0]
    verified_name_p.paragraph_format.space_before = Pt(14)
    r3 = verified_name_p.add_run(" ")
    r3.font.size = Pt(12)
    verified_label_p = sig_table.rows[1].cells[1].paragraphs[0]
    r4 = verified_label_p.add_run("Verified By")
    r4.font.size = Pt(9)
    r4.font.color.rgb = MUTED


# ---------------------------------------------------------------------------
# ENTRYPOINT
# ---------------------------------------------------------------------------

async def generate_docx(project_id: str, db: AsyncSession, executive_summary: str = '') -> bytes:
    """Generate DOCX report — structure mirrors exporters/pdf.py."""
    from models.models import Project, Finding
    from sqlalchemy.orm import selectinload

    proj_result = await db.execute(select(Project).where(Project.id == uuid.UUID(project_id)))
    project = proj_result.scalar_one_or_none()

    find_result = await db.execute(
        select(Finding)
        .where(Finding.project_id == uuid.UUID(project_id))
        .options(selectinload(Finding.evidence_files))
    )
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
        "evidence_files": [
            {"file_path": e.file_path, "file_name": e.file_name, "caption": e.caption}
            for e in f.evidence_files
        ],
    } for f in findings]

    upload_dir = os.path.join(os.path.dirname(__file__), "..", "uploads")

    doc = Document()
    style = doc.styles['Normal']
    style.font.name = 'Arial'
    style.font.size = Pt(11)

    add_cover_page(doc, project_dict)
    add_engagement_page(doc, project_dict, findings_list)
    add_index_page(doc, project_dict)
    add_summary_risk_page(doc, project_dict, findings_list, executive_summary)
    add_findings_page(doc, findings_list, upload_dir=upload_dir)
    add_confidentiality_page(doc, project_dict)

    from io import BytesIO
    docx_bytes = BytesIO()
    doc.save(docx_bytes)
    return docx_bytes.getvalue()
