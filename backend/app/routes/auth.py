import random
import string

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Student
from ..schemas import (
    LoginRequest,
    StudentCreate,
    VerifyOtpRequest,
    ChangePasswordRequest,
)
from ..security import hash_password, verify_password, create_access_token
from ..email_service import send_email

router = APIRouter()


def generate_otp():
    return str(random.randint(100000, 999999))


def generate_temp_password(length=8):
    chars = string.ascii_letters + string.digits
    return "".join(random.choice(chars) for _ in range(length))


@router.post("/register")
async def register(student: StudentCreate, db: Session = Depends(get_db)):
    existing = db.query(Student).filter(Student.email == student.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    otp = generate_otp()
    temp_password = generate_temp_password()

    new_student = Student(
        name=student.name,
        email=student.email,
        room_no=student.room_no,
        phone=student.phone,
        password=hash_password(temp_password),
        temp_password=temp_password,
        role=student.role,
        otp_code=otp,
        otp_verified=False if student.role == "student" else True,
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f7fb; padding: 20px; color: #222;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; padding: 30px;">
          <h1 style="color: #1d4ed8;">Welcome to Mess Management System</h1>
          <p>Hello <strong>{new_student.name}</strong>,</p>
          <p>Your account registration has started successfully.</p>

          <div style="margin-top: 20px; padding: 18px; background: #eff6ff; border-radius: 10px;">
            <p><strong>Email:</strong> {new_student.email}</p>
            <p><strong>OTP:</strong> {otp}</p>
            <p><strong>Temporary Password:</strong> {temp_password}</p>
          </div>

          <p style="margin-top: 20px;">
            First verify your OTP, then login using the temporary password.
          </p>

          <p>Thank you,<br><strong>Mess Management System Team</strong></p>
        </div>
      </body>
    </html>
    """

    try:
        await send_email(
            subject="Mess Management System - OTP Verification",
            recipients=[new_student.email],
            body=body,
        )
    except Exception as e:
        print("REGISTER EMAIL FAILED:", str(e))

    return {
        "message": "Registered successfully. OTP and temporary password sent to email.",
        "user_id": new_student.id,
        "email": new_student.email,
    }


@router.post("/verify-otp")
def verify_otp(data: VerifyOtpRequest, db: Session = Depends(get_db)):
    user = db.query(Student).filter(Student.email == data.email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.otp_code != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    user.otp_verified = True
    user.otp_code = None

    db.commit()
    db.refresh(user)

    return {"message": "OTP verified successfully"}


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Student).filter(Student.email == data.email).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if user.role != "admin" and not user.otp_verified:
        raise HTTPException(status_code=403, detail="Please verify OTP first")

    access_token = create_access_token(
        data={
            "sub": user.email,
            "role": user.role,
            "user_id": user.id,
            "name": user.name,
        }
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "room_no": user.room_no,
            "phone": user.phone,
            "role": user.role,
        },
    }


@router.post("/change-password/{user_id}")
def change_password(
    user_id: int,
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
):
    user = db.query(Student).filter(Student.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(data.old_password, user.password):
        raise HTTPException(status_code=400, detail="Old password is incorrect")

    user.password = hash_password(data.new_password)
    user.temp_password = None

    db.commit()
    db.refresh(user)

    return {"message": "Password changed successfully"}


@router.post("/forgot-password")
async def forgot_password(data: dict, db: Session = Depends(get_db)):
    email = data.get("email")

    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    user = db.query(Student).filter(Student.email == email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    otp = generate_otp()

    user.otp_code = otp
    user.otp_verified = False

    db.commit()
    db.refresh(user)

    body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f7fb; padding: 20px; color: #222;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; padding: 30px;">
          <h1 style="color: #dc2626;">Password Reset OTP</h1>

          <p>Hello <strong>{user.name}</strong>,</p>
          <p>You requested to reset your password.</p>

          <div style="margin-top: 20px; padding: 18px; background: #fef2f2; border-radius: 10px;">
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>OTP:</strong> {otp}</p>
          </div>

          <p style="margin-top: 20px;">
            First verify this OTP, then set your new password in the app.
          </p>

          <p>Thank you,<br><strong>Mess Management System Team</strong></p>
        </div>
      </body>
    </html>
    """

    try:
        await send_email(
            subject="Mess Management System - Forgot Password OTP",
            recipients=[user.email],
            body=body,
        )
    except Exception as e:
        print("FORGOT PASSWORD EMAIL FAILED:", str(e))

    return {
        "message": "OTP sent to your email.",
        "email": user.email,
    }


@router.post("/reset-password")
def reset_password(data: dict, db: Session = Depends(get_db)):
    email = data.get("email")
    new_password = data.get("new_password")

    if not email or not new_password:
        raise HTTPException(
            status_code=400,
            detail="Email and new password are required",
        )

    user = db.query(Student).filter(Student.email == email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not user.otp_verified:
        raise HTTPException(status_code=403, detail="Please verify OTP first")

    user.password = hash_password(new_password)
    user.temp_password = None
    user.otp_code = None

    db.commit()
    db.refresh(user)

    return {"message": "Password changed successfully. Please login."}