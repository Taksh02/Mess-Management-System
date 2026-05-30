from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Student, Menu, Complaint, Payment

router = APIRouter()


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    today = str(date.today())

    total_students = db.query(Student).filter(Student.role == "student").count()
    total_admins = db.query(Student).filter(Student.role == "admin").count()
    total_users = db.query(Student).count()

    today_menu = db.query(Menu).filter(Menu.menu_date == today).first()

    pending_complaints = db.query(Complaint).filter(Complaint.status == "Pending").count()
    total_complaints = db.query(Complaint).count()

    unpaid_bills = db.query(Payment).filter(Payment.status == "Unpaid").count()
    partial_bills = db.query(Payment).filter(Payment.status == "Partial").count()
    pending_verification = db.query(Payment).filter(Payment.verified == False).count()

    total_due = sum([p.due_amount for p in db.query(Payment).all()])
    total_collected = sum([p.paid_amount for p in db.query(Payment).all()])

    return {
        "total_users": total_users,
        "total_students": total_students,
        "total_admins": total_admins,
        "today_menu": {
            "menu_date": today_menu.menu_date if today_menu else None,
            "breakfast": today_menu.breakfast if today_menu else None,
            "lunch": today_menu.lunch if today_menu else None,
            "dinner": today_menu.dinner if today_menu else None,
        },
        "complaints": {
            "total": total_complaints,
            "pending": pending_complaints,
        },
        "payments": {
            "unpaid": unpaid_bills,
            "partial": partial_bills,
            "pending_verification": pending_verification,
            "total_due": total_due,
            "total_collected": total_collected,
        },
    }