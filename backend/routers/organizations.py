import uuid
import secrets
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from models.database import get_db
from models.models import User, Organization, OrgMember, OrgInvite, OrgRole, Project
from routers.auth import get_current_user

router = APIRouter(prefix="/orgs", tags=["organizations"])


# ---------- Schemas ----------

class OrgCreate(BaseModel):
    name: str


class InviteCreate(BaseModel):
    role: OrgRole = OrgRole.tester
    expires_in_days: int = 7


class InviteAccept(BaseModel):
    token: str


# ---------- Helpers ----------

async def get_membership_or_403(org_id: str, user_id, db: AsyncSession, required_roles: Optional[List[OrgRole]] = None):
    result = await db.execute(
        select(OrgMember).where(
            OrgMember.org_id == uuid.UUID(org_id),
            OrgMember.user_id == user_id,
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=403, detail="Not a member of this organization")
    if required_roles and member.role not in required_roles:
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    return member


# ---------- Routes ----------

@router.get("/me")
async def list_my_orgs(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(OrgMember, Organization)
        .join(Organization, OrgMember.org_id == Organization.id)
        .where(OrgMember.user_id == current_user.id)
    )
    rows = result.all()
    return [
        {
            "org_id": str(org.id),
            "name": org.name,
            "role": member.role,
            "is_owner": org.owner_id == current_user.id,
        }
        for member, org in rows
    ]


@router.post("/")
async def create_org(
    data: OrgCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    org = Organization(name=data.name, owner_id=current_user.id)
    db.add(org)
    await db.flush()

    member = OrgMember(org_id=org.id, user_id=current_user.id, role=OrgRole.admin)
    db.add(member)
    await db.commit()
    await db.refresh(org)

    return {"org_id": str(org.id), "name": org.name, "role": "admin"}


@router.get("/{org_id}/members")
async def list_members(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await get_membership_or_403(org_id, current_user.id, db)

    result = await db.execute(
        select(OrgMember, User)
        .join(User, OrgMember.user_id == User.id)
        .where(OrgMember.org_id == uuid.UUID(org_id))
    )
    rows = result.all()
    return [
        {
            "user_id": str(u.id),
            "name": u.name,
            "email": u.email,
            "role": m.role,
            "joined_at": str(m.joined_at),
        }
        for m, u in rows
    ]


@router.delete("/{org_id}/members/{user_id}")
async def remove_member(
    org_id: str,
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await get_membership_or_403(org_id, current_user.id, db, required_roles=[OrgRole.admin])

    if user_id == str(current_user.id):
        raise HTTPException(status_code=400, detail="Cannot remove yourself. Transfer ownership first.")

    result = await db.execute(
        select(OrgMember).where(
            OrgMember.org_id == uuid.UUID(org_id),
            OrgMember.user_id == uuid.UUID(user_id),
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    await db.delete(member)
    await db.commit()
    return {"removed": True}


@router.put("/{org_id}/members/{user_id}/role")
async def change_member_role(
    org_id: str,
    user_id: str,
    role: OrgRole,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await get_membership_or_403(org_id, current_user.id, db, required_roles=[OrgRole.admin])

    result = await db.execute(
        select(OrgMember).where(
            OrgMember.org_id == uuid.UUID(org_id),
            OrgMember.user_id == uuid.UUID(user_id),
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    member.role = role
    await db.commit()
    return {"user_id": user_id, "role": role}


@router.post("/{org_id}/invites")
async def create_invite(
    org_id: str,
    data: InviteCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await get_membership_or_403(org_id, current_user.id, db, required_roles=[OrgRole.admin])

    token = secrets.token_urlsafe(24)
    invite = OrgInvite(
        org_id=uuid.UUID(org_id),
        token=token,
        role=data.role,
        created_by=current_user.id,
        expires_at=datetime.utcnow() + timedelta(days=data.expires_in_days),
    )
    db.add(invite)
    await db.commit()

    return {
        "token": token,
        "role": data.role,
        "expires_at": str(invite.expires_at),
        "invite_url": f"/join?token={token}",
    }


@router.get("/{org_id}/invites")
async def list_invites(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await get_membership_or_403(org_id, current_user.id, db, required_roles=[OrgRole.admin])

    result = await db.execute(
        select(OrgInvite).where(OrgInvite.org_id == uuid.UUID(org_id))
    )
    invites = result.scalars().all()
    return [
        {
            "token": i.token,
            "role": i.role,
            "expires_at": str(i.expires_at),
            "used_by": str(i.used_by) if i.used_by else None,
            "used_at": str(i.used_at) if i.used_at else None,
            "is_expired": i.expires_at < datetime.utcnow(),
        }
        for i in invites
    ]


@router.delete("/invites/{token}")
async def revoke_invite(
    token: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(OrgInvite).where(OrgInvite.token == token))
    invite = result.scalar_one_or_none()
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")

    await get_membership_or_403(str(invite.org_id), current_user.id, db, required_roles=[OrgRole.admin])

    await db.delete(invite)
    await db.commit()
    return {"revoked": True}


@router.post("/invites/accept")
async def accept_invite(
    data: InviteAccept,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(OrgInvite).where(OrgInvite.token == data.token))
    invite = result.scalar_one_or_none()

    if not invite:
        raise HTTPException(status_code=404, detail="Invalid invite link")
    if invite.used_by:
        raise HTTPException(status_code=400, detail="Invite already used")
    if invite.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Invite has expired")

    existing = await db.execute(
        select(OrgMember).where(
            OrgMember.org_id == invite.org_id,
            OrgMember.user_id == current_user.id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="You are already a member of this organization")

    member = OrgMember(org_id=invite.org_id, user_id=current_user.id, role=invite.role)
    db.add(member)

    invite.used_by = current_user.id
    invite.used_at = datetime.utcnow()

    await db.commit()

    org_result = await db.execute(select(Organization).where(Organization.id == invite.org_id))
    org = org_result.scalar_one_or_none()

    return {"joined": True, "org_id": str(invite.org_id), "org_name": org.name if org else None, "role": invite.role}
