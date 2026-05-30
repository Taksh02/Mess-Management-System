from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Attendance, Student
from ..schemas import AttendanceCreate, AttendanceUpdate
from ..email_service import send_email

router = APIRouter()


def build_absent_meals_text(attendance):
    absent_meals = []

    if not attendance.breakfast_present:
        absent_meals.append("Breakfast")
    if not attendance.lunch_present:
        absent_meals.append("Lunch")
    if not attendance.dinner_present:
        absent_meals.append("Dinner")

    return absent_meals


async def send_absent_email(student, attendance):
    absent_meals = build_absent_meals_text(attendance)

    if not absent_meals:
        return

    meals_text = ", ".join(absent_meals)

    body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f7fb; padding: 20px; color: #222;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; padding: 30px; box-shadow: 0 8px 20px rgba(0,0,0,0.08);">
          <h2 style="color: #dc2626;">Attendance Alert - Mess Management System</h2>

          <p>Hello <strong>{student.name}</strong>,</p>

          <p>Your attendance has been marked for <strong>{attendance.attendance_date}</strong>.</p>

          <div style="margin-top: 16px; padding: 16px; background: #fef2f2; border-radius: 10px;">
            <p style="margin: 8px 0;"><strong>Absent Meals:</strong> {meals_text}</p>
            <p style="margin: 8px 0;"><strong>Breakfast:</strong> {"Present" if attendance.breakfast_present else "Absent"}</p>
            <p style="margin: 8px 0;"><strong>Lunch:</strong> {"Present" if attendance.lunch_present else "Absent"}</p>
            <p style="margin: 8px 0;"><strong>Dinner:</strong> {"Present" if attendance.dinner_present else "Absent"}</p>
          </div>

          <p style="margin-top: 20px;">
            If you think this is incorrect, please contact the mess admin.
          </p>

          <p style="margin-top: 25px;">Thank you,<br><strong>Mess Management System Team</strong></p>
        </div>
      </body>
    </html>
    """

    await send_email(
        subject=f"Attendance Alert - {attendance.attendance_date}",
        recipients=[student.email],
        body=body,
    )


@router.get("/")
def get_attendance(db: Session = Depends(get_db)):
    return db.query(Attendance).all()


@router.post("/")
async def create_attendance(data: AttendanceCreate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    existing = db.query(Attendance).filter(
        Attendance.student_id == data.student_id,
        Attendance.attendance_date == data.attendance_date
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Attendance already exists for this date")

    attendance = Attendance(
        student_id=data.student_id,
        attendance_date=data.attendance_date,
        breakfast_present=data.breakfast_present,
        lunch_present=data.lunch_present,
        dinner_present=data.dinner_present,
    )

    db.add(attendance)
    db.commit()
    db.refresh(attendance)

    try:
        await send_absent_email(student, attendance)
    except Exception as e:
        print("ABSENT EMAIL FAILED:", str(e))

    return attendance


@router.put("/{attendance_id}")
async def update_attendance(attendance_id: int, data: AttendanceUpdate, db: Session = Depends(get_db)):
    attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance not found")

    student = db.query(Student).filter(Student.id == attendance.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    attendance.breakfast_present = data.breakfast_present
    attendance.lunch_present = data.lunch_present
    attendance.dinner_present = data.dinner_present

    db.commit()
    db.refresh(attendance)

    try:
        await send_absent_email(student, attendance)
    except Exception as e:
        print("ABSENT EMAIL FAILED:", str(e))

    return attendance


@router.delete("/{attendance_id}")
def delete_attendance(attendance_id: int, db: Session = Depends(get_db)):
    attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance not found")

    db.delete(attendance)
    db.commit()
    return {"message": "Attendance deleted successfully"}