from datetime import date
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Menu, Student
from ..schemas import MenuCreate
from ..email_service import send_email

router = APIRouter()


class WeeklyMenuItem(BaseModel):
    menu_date: str
    breakfast: str
    lunch: str
    dinner: str
    breakfast_price: float = 0
    lunch_price: float = 0
    dinner_price: float = 0


class WeeklyMenuCreate(BaseModel):
    items: List[WeeklyMenuItem]


@router.get("/")
def get_menu(db: Session = Depends(get_db)):
    return db.query(Menu).order_by(Menu.menu_date.asc()).all()


@router.get("/today")
def get_today_menu(db: Session = Depends(get_db)):
    today = str(date.today())
    menu = db.query(Menu).filter(Menu.menu_date == today).first()

    if not menu:
        raise HTTPException(status_code=404, detail="No menu found for today")

    return menu


@router.post("/")
def create_menu(data: MenuCreate, db: Session = Depends(get_db)):
    existing = db.query(Menu).filter(Menu.menu_date == data.menu_date).first()
    if existing:
        raise HTTPException(status_code=400, detail="Menu for this date already exists")

    menu = Menu(
        menu_date=data.menu_date,
        breakfast=data.breakfast,
        lunch=data.lunch,
        dinner=data.dinner,
        breakfast_price=data.breakfast_price,
        lunch_price=data.lunch_price,
        dinner_price=data.dinner_price,
    )

    db.add(menu)
    db.commit()
    db.refresh(menu)
    return menu


@router.put("/{menu_id}")
def update_menu(menu_id: int, data: MenuCreate, db: Session = Depends(get_db)):
    menu = db.query(Menu).filter(Menu.id == menu_id).first()
    if not menu:
        raise HTTPException(status_code=404, detail="Menu not found")

    other_same_date = (
        db.query(Menu)
        .filter(Menu.menu_date == data.menu_date, Menu.id != menu_id)
        .first()
    )
    if other_same_date:
        raise HTTPException(status_code=400, detail="Another menu already exists for this date")

    menu.menu_date = data.menu_date
    menu.breakfast = data.breakfast
    menu.lunch = data.lunch
    menu.dinner = data.dinner
    menu.breakfast_price = data.breakfast_price
    menu.lunch_price = data.lunch_price
    menu.dinner_price = data.dinner_price

    db.commit()
    db.refresh(menu)
    return menu


@router.delete("/{menu_id}")
def delete_menu(menu_id: int, db: Session = Depends(get_db)):
    menu = db.query(Menu).filter(Menu.id == menu_id).first()
    if not menu:
        raise HTTPException(status_code=404, detail="Menu not found")

    db.delete(menu)
    db.commit()
    return {"message": "Menu deleted successfully"}


@router.post("/weekly")
def add_weekly_menu(data: WeeklyMenuCreate, db: Session = Depends(get_db)):
    if not data.items:
        raise HTTPException(status_code=400, detail="No weekly menu items provided")

    for item in data.items:
        existing = db.query(Menu).filter(Menu.menu_date == item.menu_date).first()

        if existing:
            existing.breakfast = item.breakfast
            existing.lunch = item.lunch
            existing.dinner = item.dinner
            existing.breakfast_price = item.breakfast_price
            existing.lunch_price = item.lunch_price
            existing.dinner_price = item.dinner_price
        else:
            menu = Menu(
                menu_date=item.menu_date,
                breakfast=item.breakfast,
                lunch=item.lunch,
                dinner=item.dinner,
                breakfast_price=item.breakfast_price,
                lunch_price=item.lunch_price,
                dinner_price=item.dinner_price,
            )
            db.add(menu)

    db.commit()
    return {"message": "Whole week menu saved successfully"}


@router.post("/send-today-menu")
async def send_today_menu(db: Session = Depends(get_db)):
    today = str(date.today())

    menu = db.query(Menu).filter(Menu.menu_date == today).first()
    if not menu:
        raise HTTPException(status_code=404, detail="No menu found for today")

    students = db.query(Student).filter(Student.role == "student").all()
    emails = [student.email for student in students if student.email]

    if not emails:
        raise HTTPException(status_code=404, detail="No student emails found")

    total_price = menu.breakfast_price + menu.lunch_price + menu.dinner_price

    body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f7fb; padding: 20px; color: #222;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; padding: 30px; box-shadow: 0 8px 20px rgba(0,0,0,0.08);">
          <h1 style="color: #1d4ed8; margin-bottom: 10px;">Today's Menu - Mess Management System</h1>

          <p>Hello Student,</p>
          <p>Here is today's mess menu for <strong>{menu.menu_date}</strong>.</p>

          <div style="margin-top: 20px; padding: 18px; background: #eff6ff; border-radius: 10px;">
            <p><strong>Breakfast:</strong> {menu.breakfast} - ₹{menu.breakfast_price}</p>
            <p><strong>Lunch:</strong> {menu.lunch} - ₹{menu.lunch_price}</p>
            <p><strong>Dinner:</strong> {menu.dinner} - ₹{menu.dinner_price}</p>
            <p><strong>Total Price:</strong> ₹{total_price}</p>
          </div>

          <p style="margin-top: 25px;">Thank you,<br><strong>Mess Management System Team</strong></p>
        </div>
      </body>
    </html>
    """

    try:
        await send_email(
            subject=f"Today's Menu - {menu.menu_date}",
            recipients=emails,
            body=body,
        )
    except Exception as e:
        print("MENU EMAIL FAILED:", str(e))
        raise HTTPException(status_code=500, detail=f"Menu email failed: {str(e)}")

    return {"message": "Today's menu sent successfully to all students"}