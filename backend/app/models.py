from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float
from .database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    room_no = Column(String(20), nullable=True)
    phone = Column(String(20), nullable=True)
    password = Column(String(255), nullable=False)
    role = Column(String(20), default="student")

    # 🔥 ADD THESE
    otp_code = Column(String(10), nullable=True)
    otp_verified = Column(Boolean, default=False)
    temp_password = Column(String(255), nullable=True)

class Menu(Base):
    __tablename__ = "menu"

    id = Column(Integer, primary_key=True, index=True)
    menu_date = Column(String(20), unique=True, nullable=False)
    breakfast = Column(String(255), nullable=False)
    lunch = Column(String(255), nullable=False)
    dinner = Column(String(255), nullable=False)
    breakfast_price = Column(Float, default=0)
    lunch_price = Column(Float, default=0)
    dinner_price = Column(Float, default=0)


class Meal(Base):
    __tablename__ = "meals"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    date = Column(String(20), nullable=False)
    breakfast_booked = Column(Boolean, default=False)
    lunch_booked = Column(Boolean, default=False)
    dinner_booked = Column(Boolean, default=False)
    breakfast_taken = Column(Boolean, default=False)
    lunch_taken = Column(Boolean, default=False)
    dinner_taken = Column(Boolean, default=False)


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    title = Column(String(150), nullable=False)
    description = Column(String(500), nullable=False)
    status = Column(String(30), default="Pending")
    created_at = Column(String(30), nullable=True)


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    month = Column(String(20), nullable=False)
    total_amount = Column(Float, default=0)
    paid_amount = Column(Float, default=0)
    due_amount = Column(Float, default=0)
    status = Column(String(30), default="Unpaid")
    receipt_image = Column(String(255), nullable=True)
    verified = Column(Boolean, default=False)


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    quantity = Column(Float, default=0)
    unit = Column(String(20), nullable=False)
    price_per_unit = Column(Float, default=0)
    low_stock_limit = Column(Float, default=0)


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    attendance_date = Column(String(20), nullable=False)
    breakfast_present = Column(Boolean, default=False)
    lunch_present = Column(Boolean, default=False)
    dinner_present = Column(Boolean, default=False)
    
class MessTiming(Base):
    __tablename__ = "mess_timings"

    id = Column(Integer, primary_key=True, index=True)
    breakfast_start = Column(String(20), nullable=False, default="7:30 AM")
    breakfast_end = Column(String(20), nullable=False, default="9:30 AM")
    lunch_start = Column(String(20), nullable=False, default="12:30 PM")
    lunch_end = Column(String(20), nullable=False, default="2:30 PM")
    dinner_start = Column(String(20), nullable=False, default="7:30 PM")
    dinner_end = Column(String(20), nullable=False, default="9:30 PM")    