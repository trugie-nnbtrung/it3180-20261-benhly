from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import desc, or_, select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import AuditLog, Department, ICD10Code, User
from app.schemas import (
    AuditLogOut,
    DepartmentCreate,
    DepartmentOut,
    ICD10Create,
    ICD10Out,
    UserCreate,
    UserOut,
    UserUpdate,
)
from app.security import get_current_user, hash_password, require_roles
from app.services.audit import record_audit

router = APIRouter(tags=["Admin & Master Data"])


@router.get("/departments", response_model=list[DepartmentOut])
def list_departments(
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.scalars(select(Department).order_by(Department.name)).all()


@router.post("/departments", response_model=DepartmentOut, status_code=status.HTTP_201_CREATED)
def create_department(
    payload: DepartmentCreate,
    request: Request,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    exists = db.scalar(select(Department).where(Department.code == payload.code.upper()))
    if exists:
        raise HTTPException(status_code=400, detail="Mã khoa đã tồn tại")
    dept = Department(code=payload.code.upper(), name=payload.name.strip())
    db.add(dept)
    db.flush()
    record_audit(
        db,
        user_id=current_user.id,
        action="CREATE_DEPARTMENT",
        resource_type="DEPARTMENT",
        resource_id=dept.id,
        details={"code": dept.code, "name": dept.name},
        ip_address=request.client.host if request.client else None,
    )
    db.commit()
    db.refresh(dept)
    return dept


@router.get("/icd10", response_model=list[ICD10Out])
def search_icd10(
    q: str = Query(default="", max_length=100),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(ICD10Code)
    if q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                ICD10Code.code.ilike(like),
                ICD10Code.name_vi.ilike(like),
                ICD10Code.name_en.ilike(like),
                ICD10Code.category.ilike(like),
            )
        )
    return db.scalars(stmt.order_by(ICD10Code.code).limit(50)).all()


@router.post("/icd10", response_model=ICD10Out, status_code=status.HTTP_201_CREATED)
def create_icd10(
    payload: ICD10Create,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    code = payload.code.upper().strip()
    if db.get(ICD10Code, code):
        raise HTTPException(status_code=400, detail="Mã ICD-10 đã tồn tại")
    item = ICD10Code(
        code=code,
        name_vi=payload.name_vi.strip(),
        name_en=payload.name_en.strip(),
        category=payload.category.strip(),
    )
    db.add(item)
    record_audit(
        db,
        user_id=current_user.id,
        action="CREATE_ICD10",
        resource_type="ICD10",
        resource_id=code,
    )
    db.commit()
    return item


@router.get("/admin/users", response_model=list[UserOut])
def list_users(
    role: str | None = None,
    _: User = Depends(require_roles("ADMIN", "NURSE", "DOCTOR")),
    db: Session = Depends(get_db),
):
    stmt = select(User).options(joinedload(User.department)).order_by(User.full_name)
    if role:
        stmt = stmt.where(User.role == role)
    return db.scalars(stmt).all()


@router.post("/admin/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    request: Request,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    email = payload.email.strip().lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=400, detail="Email đã tồn tại")
    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        role=payload.role,
        department_id=payload.department_id,
    )
    db.add(user)
    db.flush()
    record_audit(
        db,
        user_id=current_user.id,
        action="CREATE_USER",
        resource_type="USER",
        resource_id=user.id,
        details={"email": email, "role": user.role},
        ip_address=request.client.host if request.client else None,
    )
    db.commit()
    return db.scalar(select(User).options(joinedload(User.department)).where(User.id == user.id))


@router.patch("/admin/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: str,
    payload: UserUpdate,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    record_audit(
        db,
        user_id=current_user.id,
        action="UPDATE_USER",
        resource_type="USER",
        resource_id=user.id,
        details=payload.model_dump(exclude_unset=True),
    )
    db.commit()
    return db.scalar(select(User).options(joinedload(User.department)).where(User.id == user.id))


@router.get("/admin/audit-logs", response_model=list[AuditLogOut])
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    _: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    stmt = (
        select(AuditLog)
        .options(joinedload(AuditLog.user))
        .order_by(desc(AuditLog.created_at))
        .limit(limit)
    )
    logs = db.scalars(stmt).all()
    return [
        AuditLogOut(
            id=log.id,
            user_id=log.user_id,
            user_name=log.user.full_name if log.user else "Hệ thống",
            action=log.action,
            resource_type=log.resource_type,
            resource_id=log.resource_id,
            details=log.details,
            ip_address=log.ip_address,
            created_at=log.created_at,
        )
        for log in logs
    ]
