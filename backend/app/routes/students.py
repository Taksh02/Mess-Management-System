from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import pandas as pd
import io

from ..database import get_db
from ..models import Student
from ..schemas import StudentCreate
from ..security import hash_password

router = APIRouter()


@router.get("/")
def get_students(db: Session = Depends(get_db)):
    students = db.query(Student).order_by(Student.id.desc()).all()
    return students


@router.post("/")
def add_student(student: StudentCreate, db: Session = Depends(get_db)):
    existing = db.query(Student).filter(Student.email == student.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    role = (student.role or "student").lower().strip()
    if role not in ["admin", "staff", "student"]:
        role = "student"

    password_to_use = student.password.strip() if student.password and student.password.strip() else "123456"

    new_student = Student(
        name=student.name.strip(),
        email=student.email.strip().lower(),
        room_no=(student.room_no or "").strip(),
        phone=(student.phone or "").strip(),
        password=hash_password(password_to_use),
        role=role,
        otp_verified=True,
        otp_code=None,
        temp_password=None,
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return {
        "message": "User added successfully",
        "student": new_student
    }


@router.put("/{student_id}")
def update_student(student_id: int, student: StudentCreate, db: Session = Depends(get_db)):
    existing_student = db.query(Student).filter(Student.id == student_id).first()

    if not existing_student:
        raise HTTPException(status_code=404, detail="Student not found")

    email_owner = (
        db.query(Student)
        .filter(Student.email == student.email.strip().lower(), Student.id != student_id)
        .first()
    )
    if email_owner:
        raise HTTPException(status_code=400, detail="Email already used by another user")

    role = (student.role or existing_student.role or "student").lower().strip()
    if role not in ["admin", "staff", "student"]:
        role = "student"

    existing_student.name = student.name.strip()
    existing_student.email = student.email.strip().lower()
    existing_student.room_no = (student.room_no or "").strip()
    existing_student.phone = (student.phone or "").strip()
    existing_student.role = role

    if student.password and student.password.strip():
        existing_student.password = hash_password(student.password.strip())

    db.commit()
    db.refresh(existing_student)

    return {
        "message": "User updated successfully",
        "student": existing_student
    }


@router.delete("/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db)):
    existing_student = db.query(Student).filter(Student.id == student_id).first()

    if not existing_student:
        raise HTTPException(status_code=404, detail="Student not found")

    db.delete(existing_student)
    db.commit()

    return {"message": "User deleted successfully"}


@router.post("/import")
async def import_students_excel(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="Only .xlsx file allowed")

    try:
        content = await file.read()
        df = pd.read_excel(io.BytesIO(content))

        df.columns = [str(col).strip().lower() for col in df.columns]

        required_columns = ["name", "email", "room_no", "phone", "role"]
        for col in required_columns:
            if col not in df.columns:
                raise HTTPException(status_code=400, detail=f"Missing column: {col}")

        added_count = 0
        skipped_count = 0

        for _, row in df.iterrows():
            name = str(row.get("name", "")).strip()
            email = str(row.get("email", "")).strip().lower()
            room_no = str(row.get("room_no", "")).strip()
            phone = str(row.get("phone", "")).strip()
            role = str(row.get("role", "student")).strip().lower()

            if not name or not email:
                skipped_count += 1
                continue

            if role not in ["admin", "staff", "student"]:
                role = "student"

            existing = db.query(Student).filter(Student.email == email).first()
            if existing:
                skipped_count += 1
                continue

            new_student = Student(
                name=name,
                email=email,
                room_no=room_no,
                phone=phone,
                password=hash_password("123456"),
                role=role,
                otp_verified=True,
                otp_code=None,
                temp_password=None,
            )

            db.add(new_student)
            added_count += 1

        db.commit()

        return {
            "message": f"{added_count} users imported successfully, {skipped_count} skipped"
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")