from pydantic import BaseModel
from typing import Optional


class StudentCreate(BaseModel):
    name: str
    email: str
    room_no: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None
    role: str = "student"


class LoginRequest(BaseModel):
    email: str
    password: str


class MenuCreate(BaseModel):
    menu_date: str
    breakfast: str
    lunch: str
    dinner: str
    breakfast_price: float = 0
    lunch_price: float = 0
    dinner_price: float = 0


class MealCreate(BaseModel):
    student_id: int
    date: str
    breakfast_booked: bool = False
    lunch_booked: bool = False
    dinner_booked: bool = False


class ComplaintCreate(BaseModel):
    student_id: int
    title: str
    description: str


class PaymentCreate(BaseModel):
    student_id: int
    month: str
    total_amount: float
    paid_amount: float


class PaymentVerify(BaseModel):
    paid_amount: float


class ExtraCreate(BaseModel):
    student_id: int
    item_name: str
    quantity: int
    price: float
    date: str


class NoticeCreate(BaseModel):
    title: str
    message: str
    date: str


class InventoryCreate(BaseModel):
    item_name: str
    category: str
    quantity: float
    unit: str
    price_per_unit: float
    low_stock_limit: float


class InventoryUpdate(BaseModel):
    item_name: str
    category: str
    quantity: float
    unit: str
    price_per_unit: float
    low_stock_limit: float


class AttendanceCreate(BaseModel):
    student_id: int
    attendance_date: str
    breakfast_present: bool = False
    lunch_present: bool = False
    dinner_present: bool = False


class AttendanceUpdate(BaseModel):
    breakfast_present: bool = False
    lunch_present: bool = False
    dinner_present: bool = False


class VerifyOtpRequest(BaseModel):
    email: str
    otp: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str  
    
class MessTimingCreate(BaseModel):
    breakfast_start: str
    breakfast_end: str
    lunch_start: str
    lunch_end: str
    dinner_start: str
    dinner_end: str    