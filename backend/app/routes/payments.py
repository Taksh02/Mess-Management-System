import os
import shutil

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel

from ..database import get_db
from ..models import Payment, Student, Menu, Attendance
from ..schemas import PaymentCreate, PaymentVerify
from ..email_service import send_email

router = APIRouter()

UPLOAD_DIR = "uploads/receipts"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class MonthlyBillCreate(BaseModel):
    month: str  # format: YYYY-MM


@router.get("/")
def get_payments(db: Session = Depends(get_db)):
    return db.query(Payment).all()


@router.post("/")
def create_payment(data: PaymentCreate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    due_amount = data.total_amount - data.paid_amount

    if data.paid_amount <= 0:
        status = "Unpaid"
    elif due_amount <= 0:
        status = "Paid"
        due_amount = 0
    else:
        status = "Partial"

    payment = Payment(
        student_id=data.student_id,
        month=data.month,
        total_amount=data.total_amount,
        paid_amount=data.paid_amount,
        due_amount=due_amount,
        status=status,
        verified=False,
        receipt_image=None,
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


@router.put("/verify/{payment_id}")
def verify_payment(payment_id: int, data: PaymentVerify, db: Session = Depends(get_db)):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    payment.paid_amount = data.paid_amount
    payment.due_amount = payment.total_amount - payment.paid_amount

    if payment.due_amount <= 0:
        payment.paid_amount = payment.total_amount
        payment.due_amount = 0
        payment.status = "Paid"
    elif payment.paid_amount == 0:
        payment.status = "Unpaid"
    else:
        payment.status = "Partial"

    payment.verified = True

    db.commit()
    db.refresh(payment)
    return {"message": "Payment verified successfully", "payment": payment}


@router.post("/upload-receipt/{payment_id}")
async def upload_receipt(
    payment_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    student = db.query(Student).filter(Student.id == payment.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    filename = f"payment_{payment_id}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    payment.receipt_image = f"/uploads/receipts/{filename}"
    payment.status = "Pending"
    payment.verified = False

    db.commit()
    db.refresh(payment)

    try:
        body = f"""
        <html>
        <body>
            <h2>Payment Screenshot Uploaded</h2>
            <p><strong>Student:</strong> {student.name}</p>
            <p><strong>Email:</strong> {student.email}</p>
            <p><strong>Month:</strong> {payment.month}</p>
            <p><strong>Total Amount:</strong> ₹{payment.total_amount}</p>
            <p><strong>Paid Amount:</strong> ₹{payment.paid_amount}</p>
            <p><strong>Status:</strong> Pending Verification</p>
            <p>Admin should verify this payment.</p>
        </body>
        </html>
        """
        await send_email(
            subject="Payment Screenshot Submitted",
            recipients=["takshbarot248@gmail.com", student.email],
            body=body
        )
    except Exception as e:
        print("EMAIL FAILED AFTER SCREENSHOT:", str(e))

    return {
        "message": "Screenshot uploaded successfully. Waiting for admin verification.",
        "payment": payment,
    }


@router.post("/send-bill/{payment_id}")
async def send_bill(payment_id: int, db: Session = Depends(get_db)):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    student = db.query(Student).filter(Student.id == payment.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f7fb; padding: 20px; color: #222;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; padding: 30px;">
          <h2 style="color: #1d4ed8;">Monthly Bill - Mess Management System</h2>
          <p>Hello <strong>{student.name}</strong>,</p>
          <p>Here is your bill for <strong>{payment.month}</strong>.</p>

          <div style="margin-top: 20px; padding: 18px; background: #eff6ff; border-radius: 10px;">
            <p><strong>Total Amount:</strong> ₹{payment.total_amount}</p>
            <p><strong>Paid Amount:</strong> ₹{payment.paid_amount}</p>
            <p><strong>Due Amount:</strong> ₹{payment.due_amount}</p>
            <p><strong>Status:</strong> {payment.status}</p>
          </div>

          <p style="margin-top: 25px;">Thank you,<br><strong>Mess Management System Team</strong></p>
        </div>
      </body>
    </html>
    """

    try:
        await send_email(
            subject=f"Mess Bill - {payment.month}",
            recipients=[student.email],
            body=body,
        )
    except Exception as e:
        print("BILL EMAIL FAILED:", str(e))
        raise HTTPException(status_code=500, detail=f"Bill email failed: {str(e)}")

    return {"message": "Bill sent successfully"}


@router.post("/generate-monthly-bills-from-attendance")
def generate_monthly_bills_from_attendance(data: MonthlyBillCreate, db: Session = Depends(get_db)):
    month = data.month  # YYYY-MM

    students = db.query(Student).filter(Student.role == "student").all()
    created = 0
    updated = 0

    for student in students:
        attendance_records = db.query(Attendance).filter(
            Attendance.student_id == student.id,
            Attendance.attendance_date.like(f"{month}-%")
        ).all()

        total_amount = 0

        for record in attendance_records:
            menu = db.query(Menu).filter(Menu.menu_date == record.attendance_date).first()
            if not menu:
                continue

            if record.breakfast_present:
                total_amount += float(menu.breakfast_price or 0)

            if record.lunch_present:
                total_amount += float(menu.lunch_price or 0)

            if record.dinner_present:
                total_amount += float(menu.dinner_price or 0)

        existing = db.query(Payment).filter(
            Payment.student_id == student.id,
            Payment.month == month
        ).first()

        if existing:
            existing.total_amount = total_amount
            existing.due_amount = max(total_amount - existing.paid_amount, 0)

            if existing.paid_amount <= 0:
                existing.status = "Unpaid"
            elif existing.due_amount <= 0:
                existing.status = "Paid"
                existing.due_amount = 0
            else:
                existing.status = "Partial"

            updated += 1
        else:
            payment = Payment(
                student_id=student.id,
                month=month,
                total_amount=total_amount,
                paid_amount=0,
                due_amount=total_amount,
                status="Unpaid" if total_amount > 0 else "Paid",
                verified=False,
                receipt_image=None,
            )
            db.add(payment)
            created += 1

    db.commit()

    return {
        "message": f"Monthly bills generated from attendance successfully. Created: {created}, Updated: {updated}"
    }