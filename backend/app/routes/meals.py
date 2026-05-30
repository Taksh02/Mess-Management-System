from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Meal, Student
from ..schemas import MealCreate

router = APIRouter()


@router.get("/")
def get_meals(db: Session = Depends(get_db)):
    return db.query(Meal).all()


@router.post("/")
def book_meal(data: MealCreate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    meal = Meal(**data.dict())
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal