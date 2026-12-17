from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import desc, func, or_, select, update
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import AIInteraction, AuditLog, Department, Diagnosis, Encounter, ICD10Code, User
from app.schemas import (
    AuditLogOut,
    DepartmentCreate,
    DepartmentOut,
    DepartmentUpdate,
    ICD10Create,
    ICD10Out,
    ICD10Update,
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


@router.patch("/departments/{dept_id}", response_model=DepartmentOut)
def update_department(
    dept_id: str,
    payload: DepartmentUpdate,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    dept = db.get(Department, dept_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Không tìm thấy khoa/phòng")
    data = payload.model_dump(exclude_unset=True)
    if "code" in data and data["code"]:
        new_code = data["code"].upper().strip()
        if new_code != dept.code and db.scalar(select(Department).where(Department.code == new_code)):
            raise HTTPException(status_code=400, detail="Mã khoa đã tồn tại")
        data["code"] = new_code
    if "name" in data and data["name"]:
        data["name"] = data["name"].strip()
    for field, value in data.items():
        setattr(dept, field, value)
    record_audit(
        db,
        user_id=current_user.id,
        action="UPDATE_DEPARTMENT",
        resource_type="DEPARTMENT",
        resource_id=dept.id,
        details=data,
    )
    db.commit()
    db.refresh(dept)
    return dept


@router.delete("/departments/{dept_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_department(
    dept_id: str,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    dept = db.get(Department, dept_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Không tìm thấy khoa/phòng")
    enc_count = db.scalar(select(func.count(Encounter.id)).where(Encounter.department_id == dept_id))
    user_count = db.scalar(select(func.count(User.id)).where(User.department_id == dept_id))
    if enc_count or user_count:
        raise HTTPException(
            status_code=400,
            detail="Không thể xóa khoa đang có nhân viên hoặc đợt khám liên kết.",
        )
    record_audit(
        db,
        user_id=current_user.id,
        action="DELETE_DEPARTMENT",
        resource_type="DEPARTMENT",
        resource_id=dept.id,
        details={"code": dept.code, "name": dept.name},
    )
    db.delete(dept)
    db.commit()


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


@router.patch("/icd10/{code}", response_model=ICD10Out)
def update_icd10(
    code: str,
    payload: ICD10Update,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    item = db.get(ICD10Code, code.upper().strip())
    if not item:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã ICD-10")
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(item, field, value)
    record_audit(
        db,
        user_id=current_user.id,
        action="UPDATE_ICD10",
        resource_type="ICD10",
        resource_id=item.code,
        details=data,
    )
    db.commit()
    db.refresh(item)
    return item


@router.delete("/icd10/{code}", status_code=status.HTTP_204_NO_CONTENT)
def delete_icd10(
    code: str,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    code_norm = code.upper().strip()
    item = db.get(ICD10Code, code_norm)
    if not item:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã ICD-10")
    used = db.scalar(select(func.count(Diagnosis.id)).where(Diagnosis.icd10_code == code_norm))
    if used:
        raise HTTPException(
            status_code=400,
            detail="Không thể xóa mã ICD-10 đã được sử dụng trong hồ sơ chẩn đoán.",
        )
    record_audit(
        db,
        user_id=current_user.id,
        action="DELETE_ICD10",
        resource_type="ICD10",
        resource_id=code_norm,
    )
    db.delete(item)
    db.commit()


@router.get("/admin/users", response_model=list[UserOut])
def list_users(
    role: str | None = None,
    _: User = Depends(require_roles("ADMIN")),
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


@router.delete("/admin/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: str,
    current_user: User = Depends(require_roles("ADMIN")),
    db: Session = Depends(get_db),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Không thể tự xóa tài khoản đang đăng nhập")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    enc_count = db.scalar(select(func.count(Encounter.id)).where(Encounter.doctor_id == user_id))
    ai_count = db.scalar(select(func.count(AIInteraction.id)).where(AIInteraction.doctor_id == user_id))
    if enc_count or ai_count:
        raise HTTPException(
            status_code=400,
            detail="Tài khoản đã gắn với dữ liệu khám bệnh/AI — vui lòng dùng nút Khóa thay vì xóa.",
        )
    db.execute(update(AuditLog).where(AuditLog.user_id == user_id).values(user_id=None))
    record_audit(
        db,
        user_id=current_user.id,
        action="DELETE_USER",
        resource_type="USER",
        resource_id=user.id,
        details={"email": user.email, "role": user.role},
    )
    db.delete(user)
    db.commit()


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
