from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Student
from ..schemas import ExtraCreate

router = APIRouter()

extras_data = []


@router.get("/")
def get_extras():
    return extras_data


@router.post("/")
def add_extra(data: ExtraCreate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    item = {
        "id": len(extras_data) + 1,
        "student_id": data.student_id,
        "item_name": data.item_name,
        "quantity": data.quantity,
        "price": data.price,
        "date": data.date,
    }
    extras_data.append(item)
    return item