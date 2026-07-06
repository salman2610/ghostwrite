from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response, StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta
from models.database import get_db
from models.models import User, Project, Finding, ReportShare
from routers.auth import get_current_user
from exporters.pdf import generate_pdf
from exporters.docx import generate_docx
from pydantic import BaseModel
from typing import Optional
import uuid
import secrets

router = APIRouter()


class ShareCreateRequest(BaseModel):
    expires_in_days: Optional[int] = None  # None = never expires


class ShareResponse(BaseModel):
    id: uuid.UUID
    token: str
    created_at: datetime
    expires_at: Optional[datetime]
    revoked: bool

    class Config:
        from_attributes = True


async def get_owned_project(project_id: str, current_user: User, db: AsyncSession) -> Project:
    result = await db.execute(
        select(Project).where(
            Project.id == uuid.UUID(project_id),
            Project.user_id == current_user.id
        )
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


async def get_valid_share(token: str, db: AsyncSession) -> ReportShare:
    result = await db.execute(
        select(ReportShare).where(ReportShare.token == token)
    )
    share = result.scalar_one_or_none()
    if not share:
        raise HTTPException(status_code=404, detail="Share link not found")
    if share.revoked:
        raise HTTPException(status_code=410, detail="This share link has been revoked")
    if share.expires_at and share.expires_at < datetime.utcnow():
        raise HTTPException(status_code=410, detail="This share link has expired")
    return share


# ---------- Authenticated management endpoints ----------

@router.post("/projects/{project_id}/share", response_model=ShareResponse)
async def create_share(
    project_id: str,
    data: ShareCreateRequest = ShareCreateRequest(),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    project = await get_owned_project(project_id, current_user, db)

    expires_at = None
    if data.expires_in_days:
        expires_at = datetime.utcnow() + timedelta(days=data.expires_in_days)

    share = ReportShare(
        id=uuid.uuid4(),
        project_id=project.id,
        token=secrets.token_urlsafe(32),
        created_by=current_user.id,
        expires_at=expires_at,
        revoked=False,
    )
    db.add(share)
    await db.commit()
    await db.refresh(share)
    return share


@router.get("/projects/{project_id}/shares", response_model=list[ShareResponse])
async def list_shares(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    project = await get_owned_project(project_id, current_user, db)
    result = await db.execute(
        select(ReportShare).where(ReportShare.project_id == project.id).order_by(ReportShare.created_at.desc())
    )
    return result.scalars().all()


@router.delete("/shares/{share_id}")
async def revoke_share(
    share_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ReportShare).where(ReportShare.id == uuid.UUID(share_id))
    )
    share = result.scalar_one_or_none()
    if not share:
        raise HTTPException(status_code=404, detail="Share not found")

    # Confirm ownership via project
    project = await get_owned_project(str(share.project_id), current_user, db)

    share.revoked = True
    await db.commit()
    return {"status": "revoked"}


# ---------- Public endpoints (no auth) ----------

@router.get("/share/{token}")
async def get_shared_report(token: str, db: AsyncSession = Depends(get_db)):
    share = await get_valid_share(token, db)

    result = await db.execute(select(Project).where(Project.id == share.project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    findings_result = await db.execute(
        select(Finding).where(Finding.project_id == project.id).order_by(Finding.sort_order)
    )
    findings = findings_result.scalars().all()

    return {
        "project": {
            "name": project.name,
            "client_name": project.client_name,
            "scope": project.scope,
            "methodology": project.methodology,
            "tester_name": project.tester_name,
            "classification": project.classification,
            "start_date": project.start_date,
            "end_date": project.end_date,
        },
        "findings": [
            {
                "id": str(f.id),
                "title": f.title,
                "severity": f.severity,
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
                "status": f.status,
            }
            for f in findings
        ],
    }


@router.post("/share/{token}/pdf")
async def download_shared_pdf(token: str, db: AsyncSession = Depends(get_db)):
    share = await get_valid_share(token, db)
    try:
        pdf_bytes = await generate_pdf(str(share.project_id), db, '')
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": 'attachment; filename="report.pdf"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")


@router.get("/share/{token}/docx")
async def download_shared_docx(token: str, db: AsyncSession = Depends(get_db)):
    share = await get_valid_share(token, db)
    try:
        docx_bytes = await generate_docx(str(share.project_id), db)
        return StreamingResponse(
            iter([docx_bytes]),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": "attachment; filename=report.docx"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
