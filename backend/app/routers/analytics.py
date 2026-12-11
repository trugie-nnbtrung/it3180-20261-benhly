import csv
import io
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.database import get_db
from app.models import Diagnosis, Encounter, Patient, User
from app.security import require_roles
from app.services.audit import record_audit

router = APIRouter(prefix="/analytics", tags=["Analytics & Reporting"])


def _filtered_encounters(
    db: Session,
    department_id: str | None = None,
    days: int = 180,
) -> list[Encounter]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    stmt = (
        select(Encounter)
        .options(
            joinedload(Encounter.patient),
            joinedload(Encounter.department),
            selectinload(Encounter.diagnoses).joinedload(Diagnosis.icd10),
        )
        .where(Encounter.admitted_at >= cutoff)
    )
    if department_id:
        stmt = stmt.where(Encounter.department_id == department_id)
    return db.scalars(stmt).all()


@router.get("/overview")
def analytics_overview(
    department_id: str | None = None,
    days: int = Query(default=180, ge=7, le=730),
    _: User = Depends(require_roles("ANALYST", "ADMIN", "DOCTOR")),
    db: Session = Depends(get_db),
):
    encounters = _filtered_encounters(db, department_id=department_id, days=days)
    total_encounters = len(encounters)
    unique_patients = len({e.patient_id for e in encounters})
    severe_count = sum(1 for e in encounters if e.severity in {"SEVERE", "CRITICAL"})
    inpatient_durations = []
    for e in encounters:
        if e.encounter_type == "INPATIENT" and e.discharged_at and e.admitted_at:
            adm = e.admitted_at.replace(tzinfo=timezone.utc) if e.admitted_at.tzinfo is None else e.admitted_at
            dis = e.discharged_at.replace(tzinfo=timezone.utc) if e.discharged_at.tzinfo is None else e.discharged_at
            delta_days = max((dis - adm).total_seconds() / 86400.0, 0.5)
            inpatient_durations.append(delta_days)

    # 30-day readmission rate
    by_patient: dict[str, list[Encounter]] = defaultdict(list)
    for e in encounters:
        by_patient[e.patient_id].append(e)
    readmitted_patients = 0
    for plist in by_patient.values():
        plist.sort(key=lambda x: x.admitted_at)
        for i in range(1, len(plist)):
            prev_dt = plist[i - 1].admitted_at
            curr_dt = plist[i].admitted_at
            if (curr_dt - prev_dt).days <= 30:
                readmitted_patients += 1
                break

    dept_counts = Counter(e.department.name if e.department else "Khác" for e in encounters)
    severity_counts = Counter(e.severity for e in encounters)

    return {
        "total_patients": unique_patients,
        "total_encounters": total_encounters,
        "severe_rate_pct": round((severe_count / total_encounters) * 100, 1) if total_encounters else 0.0,
        "avg_length_of_stay_days": round(sum(inpatient_durations) / len(inpatient_durations), 1)
        if inpatient_durations
        else 0.0,
        "readmission_30d_rate_pct": round((readmitted_patients / unique_patients) * 100, 1)
        if unique_patients
        else 0.0,
        "by_department": [{"department": k, "count": v} for k, v in dept_counts.most_common()],
        "by_severity": [
            {"severity": s, "count": severity_counts.get(s, 0)}
            for s in ["MILD", "MODERATE", "SEVERE", "CRITICAL"]
        ],
    }


@router.get("/top-diseases")
def top_diseases(
    department_id: str | None = None,
    days: int = Query(default=180, ge=7, le=730),
    limit: int = Query(default=10, ge=3, le=20),
    _: User = Depends(require_roles("ANALYST", "ADMIN", "DOCTOR")),
    db: Session = Depends(get_db),
):
    encounters = _filtered_encounters(db, department_id=department_id, days=days)
    counter: Counter[tuple[str, str, str]] = Counter()
    for e in encounters:
        for d in e.diagnoses:
            name_vi = d.icd10.name_vi if d.icd10 else d.icd10_code
            category = d.icd10.category if d.icd10 else "Khác"
            counter[(d.icd10_code, name_vi, category)] += 1

    return [
        {"icd10_code": code, "disease_name": name, "category": cat, "count": cnt}
        for (code, name, cat), cnt in counter.most_common(limit)
    ]


@router.get("/trends")
def disease_trends(
    department_id: str | None = None,
    days: int = Query(default=180, ge=30, le=730),
    _: User = Depends(require_roles("ANALYST", "ADMIN", "DOCTOR")),
    db: Session = Depends(get_db),
):
    encounters = _filtered_encounters(db, department_id=department_id, days=days)
    monthly: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "severe": 0})
    for e in encounters:
        key = e.admitted_at.strftime("%Y-%m")
        monthly[key]["total"] += 1
        if e.severity in {"SEVERE", "CRITICAL"}:
            monthly[key]["severe"] += 1

    return [
        {"month": m, "total": vals["total"], "severe": vals["severe"]}
        for m, vals in sorted(monthly.items())
    ]


@router.get("/demographics")
def demographics(
    department_id: str | None = None,
    days: int = Query(default=180, ge=7, le=730),
    _: User = Depends(require_roles("ANALYST", "ADMIN", "DOCTOR")),
    db: Session = Depends(get_db),
):
    encounters = _filtered_encounters(db, department_id=department_id, days=days)
    seen_patients: dict[str, Patient] = {e.patient.id: e.patient for e in encounters if e.patient}
    today = date.today()
    age_buckets = {"0-17": 0, "18-35": 0, "36-55": 0, "56-70": 0, "70+": 0}
    gender_counts = Counter()

    for p in seen_patients.values():
        age = today.year - p.date_of_birth.year - ((today.month, today.day) < (p.date_of_birth.month, p.date_of_birth.day))
        if age < 18:
            age_buckets["0-17"] += 1
        elif age <= 35:
            age_buckets["18-35"] += 1
        elif age <= 55:
            age_buckets["36-55"] += 1
        elif age <= 70:
            age_buckets["56-70"] += 1
        else:
            age_buckets["70+"] += 1
        gender_counts[p.gender] += 1

    return {
        "age_groups": [{"group": k, "count": v} for k, v in age_buckets.items()],
        "genders": [{"gender": k, "count": v} for k, v in gender_counts.items()],
    }


@router.get("/export")
def export_analytics_csv(
    department_id: str | None = None,
    days: int = Query(default=180, ge=7, le=730),
    current_user: User = Depends(require_roles("ANALYST", "ADMIN")),
    db: Session = Depends(get_db),
):
    encounters = _filtered_encounters(db, department_id=department_id, days=days)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "MaDotKham",
            "MaBenhNhan",
            "GioiTinh",
            "Khoa",
            "LoaiKham",
            "TrangThai",
            "MucDo",
            "ChanDoanChinh",
            "NgayTiepNhan",
            "NgayKetThuc",
        ]
    )
    for e in encounters:
        primary = next((d for d in e.diagnoses if d.is_primary), e.diagnoses[0] if e.diagnoses else None)
        diag_text = f"{primary.icd10_code} - {primary.icd10.name_vi}" if primary and primary.icd10 else ""
        writer.writerow(
            [
                e.encounter_code,
                e.patient.patient_code if e.patient else "",
                e.patient.gender if e.patient else "",
                e.department.name if e.department else "",
                e.encounter_type,
                e.status,
                e.severity,
                diag_text,
                e.admitted_at.strftime("%Y-%m-%d %H:%M") if e.admitted_at else "",
                e.discharged_at.strftime("%Y-%m-%d %H:%M") if e.discharged_at else "",
            ]
        )

    record_audit(
        db,
        user_id=current_user.id,
        action="EXPORT_ANALYTICS_CSV",
        resource_type="ANALYTICS",
        details={"days": days, "row_count": len(encounters)},
    )
    db.commit()

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue().encode("utf-8-sig")]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": "attachment; filename=cpas_pathology_report.csv"},
    )
